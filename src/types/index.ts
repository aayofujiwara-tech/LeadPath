export interface Scenario {
  id: string;
  name: string;
  description: string;
  icon: string;
  systemContext: string;
  maxTurns: number;
}

export interface Persona {
  id: string;
  name: string;
  role: string;
  description: string;
  icon: string;
  personality: string;
  responseStyle: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface EvaluationAxis {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface EvaluationResult {
  totalScore: number;
  axes: EvaluationAxis[];
  overallFeedback: string;
  modelAnswer: string;
  detectedFlags: string[];
}

export type GamePhase = 'selection' | 'chat' | 'evaluation';

export interface GameState {
  phase: GamePhase;
  selectedScenario: Scenario | null;
  selectedPersona: Persona | null;
  messages: ChatMessage[];
  currentTurn: number;
  evaluation: EvaluationResult | null;
  isLoading: boolean;
}

/** Extensible killer-phrase flag detection */
export interface KillerPhraseFlag {
  id: string;
  label: string;
  keywords: string[];
  description: string;
}
