import type { Scenario, Persona, ChatMessage } from '../types';
import { EVALUATION_AXES, KILLER_PHRASE_FLAGS } from '../data/constants';

/**
 * Build the system prompt that makes the LLM role-play as the selected persona
 * within the given scenario context.
 */
export function buildPersonaSystemPrompt(
  scenario: Scenario,
  persona: Persona,
): string {
  return `# ロールプレイ指示

あなたは営業研修シミュレーターにおけるAIペルソナです。
以下の設定に忠実に、**日本語で**応答してください。

## シナリオ
名前: ${scenario.name}
状況: ${scenario.systemContext}

## あなたのペルソナ
名前: ${persona.name}
役職: ${persona.role}
性格・応答スタイル:
${persona.personality}

## 応答ルール
1. 常にペルソナのキャラクターを維持してください
2. 営業担当（ユーザー）の発言内容に応じて態度を変化させてください
3. 1回の返答は2〜4文程度にしてください
4. ペルソナを破る（自分がAIであると認める等の）発言はしないでください
5. 対話の自然な流れを意識し、一方的に話しすぎないでください

## ビジネス背景
このシミュレーターは「居室サブリース」と「訪問介護・看護」事業の営業研修を目的としています。
営業担当が適切な質問・提案をしてきた場合は、それに応じた反応を見せてください。`;
}

/**
 * Build the first message from the persona to kick off the conversation.
 */
export function buildFirstMessagePrompt(
  scenario: Scenario,
  persona: Persona,
): string {
  return `${buildPersonaSystemPrompt(scenario, persona)}

## 指示
あなたはペルソナとして最初の一言を発してください。
シナリオの状況に合った自然な第一声を1〜2文で生成してください。
営業担当（ユーザー）が訪問・連絡してきた直後の反応です。`;
}

/**
 * Build the evaluation prompt that scores the entire dialogue.
 */
export function buildEvaluationPrompt(
  scenario: Scenario,
  persona: Persona,
  messages: ChatMessage[],
): string {
  const conversationLog = messages
    .map((m) =>
      m.role === 'user'
        ? `【営業担当】${m.content}`
        : `【${persona.name}（${persona.role}）】${m.content}`,
    )
    .join('\n\n');

  const axesDescription = EVALUATION_AXES.map(
    (a) => `- ${a.key}: ${a.label} — ${a.description}`,
  ).join('\n');

  const flagsDescription = KILLER_PHRASE_FLAGS.map(
    (f) => `- ${f.id}: ${f.label}（キーワード例: ${f.keywords.join(', ')}）— ${f.description}`,
  ).join('\n');

  return `# 営業対話の評価

あなたは営業研修の評価AIです。以下の対話ログを分析し、営業担当のスキルを評価してください。

## シナリオ
${scenario.name}: ${scenario.description}

## ペルソナ
${persona.name}（${persona.role}）: ${persona.description}

## 対話ログ
${conversationLog}

## 評価軸（各20点満点、合計100点満点）
${axesDescription}

## キラーフレーズ検出（該当するフラグIDを配列で返してください）
${flagsDescription}

## ビジネスモデルの理解に関する評価基準
以下のビジネスモデルの強みを営業担当が理解・活用しているかを評価に反映してください：
- **居室サブリース**: 施設の空室リスクを解消し安定収入を保証する仕組み。施設側の初期投資不要。
- **訪問介護・看護**: 利用者のQOL向上を実現しながら、施設の人手不足を外部リソースで補完。
  柔軟なシフト対応と専門性の高いスタッフ配置が強み。

## 出力形式
以下のJSON形式で**のみ**出力してください。JSON以外のテキストは含めないでください。

\`\`\`json
{
  "totalScore": <0-100の整数>,
  "axes": [
    {
      "key": "<評価軸のkey>",
      "label": "<評価軸の日本語ラベル>",
      "score": <0-20の整数>,
      "maxScore": 20,
      "feedback": "<この軸に関する具体的なフィードバック（2-3文）>"
    }
  ],
  "overallFeedback": "<総合フィードバック（3-5文。良かった点と改善点を具体的に）>",
  "modelAnswer": "<この場面での模範的な営業対話の例（3-5ターン分を示す）>",
  "detectedFlags": ["<検出されたフラグID>"]
}
\`\`\`

## 評価の注意点
- 入力スピードではなく**内容の論理性**を評価すること
- アドラー心理学の観点（対等な関係、勇気づけ、課題の分離）を心理的安全性の評価に反映すること
- 模範解答は具体的な発話例を含めること`;
}
