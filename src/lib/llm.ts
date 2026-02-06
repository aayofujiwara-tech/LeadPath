import type { ChatMessage, EvaluationResult, Scenario, Persona } from '../types';
import {
  buildPersonaSystemPrompt,
  buildFirstMessagePrompt,
  buildEvaluationPrompt,
} from './prompts';

// ── Configuration ─────────────────────────────────────────
type LLMProvider = 'openai' | 'anthropic';

interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
}

function getLLMConfig(): LLMConfig {
  const anthropicKey = import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined;
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;

  if (anthropicKey) {
    return {
      provider: 'anthropic',
      apiKey: anthropicKey,
      model: import.meta.env.VITE_ANTHROPIC_MODEL ?? 'claude-sonnet-4-20250514',
    };
  }
  if (openaiKey) {
    return {
      provider: 'openai',
      apiKey: openaiKey,
      model: import.meta.env.VITE_OPENAI_MODEL ?? 'gpt-4o-mini',
    };
  }

  throw new Error(
    'LLM APIキーが設定されていません。.envファイルにVITE_ANTHROPIC_API_KEYまたはVITE_OPENAI_API_KEYを設定してください。',
  );
}

// ── OpenAI ────────────────────────────────────────────────
async function callOpenAI(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  config: LLMConfig,
): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API Error: ${response.status} ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// ── Anthropic ─────────────────────────────────────────────
async function callAnthropic(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  config: LLMConfig,
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: config.model,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic API Error: ${response.status} ${err}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

// ── Unified caller ────────────────────────────────────────
async function callLLM(
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
): Promise<string> {
  const config = getLLMConfig();
  if (config.provider === 'anthropic') {
    return callAnthropic(systemPrompt, messages, config);
  }
  return callOpenAI(systemPrompt, messages, config);
}

// ── Public API ────────────────────────────────────────────

/**
 * Generate the persona's first message to start the conversation.
 */
export async function generateFirstMessage(
  scenario: Scenario,
  persona: Persona,
): Promise<string> {
  const systemPrompt = buildFirstMessagePrompt(scenario, persona);
  return callLLM(systemPrompt, [
    { role: 'user', content: 'シミュレーションを開始してください。あなたの第一声をお願いします。' },
  ]);
}

/**
 * Generate the persona's response to the user's latest message.
 */
export async function generatePersonaResponse(
  scenario: Scenario,
  persona: Persona,
  messages: ChatMessage[],
): Promise<string> {
  const systemPrompt = buildPersonaSystemPrompt(scenario, persona);
  const llmMessages = messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));
  return callLLM(systemPrompt, llmMessages);
}

/**
 * Evaluate the completed dialogue and return structured scores.
 */
export async function evaluateDialogue(
  scenario: Scenario,
  persona: Persona,
  messages: ChatMessage[],
): Promise<EvaluationResult> {
  const config = getLLMConfig();
  const systemPrompt = buildEvaluationPrompt(scenario, persona, messages);

  // Use a higher max_tokens for evaluation
  let raw: string;
  if (config.provider === 'anthropic') {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: config.model,
        system: systemPrompt,
        messages: [{ role: 'user', content: '上記の対話を評価してください。' }],
        max_tokens: 2048,
        temperature: 0.3,
      }),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Anthropic API Error: ${response.status} ${err}`);
    }
    const data = await response.json();
    raw = data.content[0].text;
  } else {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: '上記の対話を評価してください。' },
        ],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`OpenAI API Error: ${response.status} ${err}`);
    }
    const data = await response.json();
    raw = data.choices[0].message.content;
  }

  // Extract JSON from the response (handle markdown code blocks)
  const jsonMatch = raw.match(/```json\s*([\s\S]*?)\s*```/) ?? raw.match(/(\{[\s\S]*\})/);
  if (!jsonMatch) {
    throw new Error('評価結果のJSONパースに失敗しました');
  }

  const result: EvaluationResult = JSON.parse(jsonMatch[1]);
  return result;
}
