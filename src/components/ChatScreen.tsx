import { useState, useRef, useEffect } from 'react';
import { Send, Square, Loader2, MessageCircle } from 'lucide-react';
import type { ChatMessage as ChatMessageType, Scenario, Persona } from '../types';
import ChatMessage from './ChatMessage';

interface Props {
  scenario: Scenario;
  persona: Persona;
  messages: ChatMessageType[];
  currentTurn: number;
  isLoading: boolean;
  onSendMessage: (content: string) => void;
  onEndChat: () => void;
}

export default function ChatScreen({
  scenario,
  persona,
  messages,
  currentTurn,
  isLoading,
  onSendMessage,
  onEndChat,
}: Props) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Count user turns only
  const userTurns = messages.filter((m) => m.role === 'user').length;
  const maxTurns = scenario.maxTurns;
  const isAtMaxTurns = userTurns >= maxTurns;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [isLoading]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || isAtMaxTurns) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary-100 text-primary-600">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              {scenario.name}
              <span className="mx-2 text-slate-300">|</span>
              {persona.name}
              <span className="text-xs font-normal text-slate-400 ml-1">
                ({persona.role})
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              ターン {userTurns}/{maxTurns}
            </p>
          </div>
        </div>

        <button
          onClick={onEndChat}
          disabled={isLoading || messages.length < 2}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isLoading || messages.length < 2
              ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
              : 'bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer'
          }`}
        >
          <Square className="w-3.5 h-3.5" />
          対話を終了
        </button>
      </header>

      {/* Turn progress bar */}
      <div className="h-1 bg-slate-100">
        <div
          className="h-full bg-primary-500 transition-all duration-500 ease-out"
          style={{ width: `${(userTurns / maxTurns) * 100}%` }}
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            personaName={persona.name}
          />
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
              <Loader2 className="w-4 h-4 text-slate-500 animate-spin" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                <span
                  className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"
                  style={{ animationDelay: '0.3s' }}
                />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Auto-end notice */}
      {isAtMaxTurns && (
        <div className="px-6 pb-2">
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm text-amber-700 text-center">
            規定ターン数に達しました。「対話を終了」ボタンを押して評価に進んでください。
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="bg-white border-t border-slate-200 px-6 py-4">
        <div className="flex gap-3 items-end max-w-3xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading || isAtMaxTurns}
            placeholder={
              isAtMaxTurns
                ? 'ターン上限に達しました'
                : '返答を入力してください...'
            }
            rows={1}
            className="flex-1 resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-400"
            style={{ minHeight: '44px', maxHeight: '120px' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || isAtMaxTurns}
            className={`flex-shrink-0 p-3 rounded-xl transition-colors ${
              input.trim() && !isLoading && !isAtMaxTurns
                ? 'bg-primary-600 text-white hover:bg-primary-700 cursor-pointer'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
