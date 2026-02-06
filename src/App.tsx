import { useState, useCallback } from 'react';
import type {
  GameState,
  Scenario,
  Persona,
  ChatMessage,
  EvaluationResult,
} from './types';
import { generateFirstMessage, generatePersonaResponse, evaluateDialogue } from './lib/llm';
import SelectionScreen from './components/SelectionScreen';
import ChatScreen from './components/ChatScreen';
import EvaluationScreen from './components/EvaluationScreen';

function createMessage(
  role: 'user' | 'assistant',
  content: string,
): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    timestamp: Date.now(),
  };
}

const INITIAL_STATE: GameState = {
  phase: 'selection',
  selectedScenario: null,
  selectedPersona: null,
  messages: [],
  currentTurn: 0,
  evaluation: null,
  isLoading: false,
};

export default function App() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);

  // ── Start simulation ──────────────────────────────────
  const handleStart = useCallback(
    async (scenario: Scenario, persona: Persona) => {
      setError(null);
      setState((prev) => ({
        ...prev,
        phase: 'chat',
        selectedScenario: scenario,
        selectedPersona: persona,
        messages: [],
        currentTurn: 0,
        isLoading: true,
      }));

      try {
        const firstMsg = await generateFirstMessage(scenario, persona);
        setState((prev) => ({
          ...prev,
          messages: [createMessage('assistant', firstMsg)],
          isLoading: false,
        }));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '通信エラーが発生しました';
        setError(message);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [],
  );

  // ── Send user message ─────────────────────────────────
  const handleSendMessage = useCallback(
    async (content: string) => {
      const { selectedScenario, selectedPersona } = state;
      if (!selectedScenario || !selectedPersona) return;

      setError(null);
      const userMsg = createMessage('user', content);

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMsg],
        currentTurn: prev.currentTurn + 1,
        isLoading: true,
      }));

      try {
        const updatedMessages = [...state.messages, userMsg];
        const reply = await generatePersonaResponse(
          selectedScenario,
          selectedPersona,
          updatedMessages,
        );
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, createMessage('assistant', reply)],
          isLoading: false,
        }));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '通信エラーが発生しました';
        setError(message);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [state],
  );

  // ── End chat → Evaluate ───────────────────────────────
  const handleEndChat = useCallback(async () => {
    const { selectedScenario, selectedPersona, messages } = state;
    if (!selectedScenario || !selectedPersona) return;

    setError(null);
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const result: EvaluationResult = await evaluateDialogue(
        selectedScenario,
        selectedPersona,
        messages,
      );
      setState((prev) => ({
        ...prev,
        phase: 'evaluation',
        evaluation: result,
        isLoading: false,
      }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '評価処理でエラーが発生しました';
      setError(message);
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [state]);

  // ── Restart ───────────────────────────────────────────
  const handleRestart = useCallback(() => {
    setState(INITIAL_STATE);
    setError(null);
  }, []);

  return (
    <>
      {/* Global error banner */}
      {error && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-50 border-b border-red-200 px-6 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {state.phase === 'selection' && (
        <SelectionScreen onStart={handleStart} />
      )}

      {state.phase === 'chat' &&
        state.selectedScenario &&
        state.selectedPersona && (
          <ChatScreen
            scenario={state.selectedScenario}
            persona={state.selectedPersona}
            messages={state.messages}
            currentTurn={state.currentTurn}
            isLoading={state.isLoading}
            onSendMessage={handleSendMessage}
            onEndChat={handleEndChat}
          />
        )}

      {state.phase === 'evaluation' &&
        state.evaluation &&
        state.selectedScenario &&
        state.selectedPersona && (
          <EvaluationScreen
            evaluation={state.evaluation}
            scenario={state.selectedScenario}
            persona={state.selectedPersona}
            onRestart={handleRestart}
          />
        )}
    </>
  );
}
