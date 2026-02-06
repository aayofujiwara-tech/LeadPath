import { useState } from 'react';
import {
  DoorOpen,
  FileText,
  RefreshCw,
  Shield,
  Stethoscope,
  Heart,
  Play,
  ChevronRight,
} from 'lucide-react';
import type { Scenario, Persona } from '../types';
import { SCENARIOS, PERSONAS } from '../data/constants';

const SCENARIO_ICONS: Record<string, React.ReactNode> = {
  DoorOpen: <DoorOpen className="w-6 h-6" />,
  FileText: <FileText className="w-6 h-6" />,
  RefreshCw: <RefreshCw className="w-6 h-6" />,
};

const PERSONA_ICONS: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-6 h-6" />,
  Stethoscope: <Stethoscope className="w-6 h-6" />,
  Heart: <Heart className="w-6 h-6" />,
};

interface Props {
  onStart: (scenario: Scenario, persona: Persona) => void;
}

export default function SelectionScreen({ onStart }: Props) {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<string | null>(null);

  const scenario = SCENARIOS.find((s) => s.id === selectedScenario) ?? null;
  const persona = PERSONAS.find((p) => p.id === selectedPersona) ?? null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            LeadPath
            <span className="text-primary-500 ml-1">Sales Simulator</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            営業対話スキルトレーニング
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Step 1: Scenario */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary-500 text-white text-sm font-bold">
              1
            </span>
            <h2 className="text-lg font-semibold text-slate-700">
              シナリオを選択
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedScenario(s.id)}
                className={`relative text-left p-5 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                  selectedScenario === s.id
                    ? 'border-primary-500 bg-primary-50 shadow-md shadow-primary-100'
                    : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-sm'
                }`}
              >
                <div
                  className={`inline-flex p-2.5 rounded-lg mb-3 ${
                    selectedScenario === s.id
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {SCENARIO_ICONS[s.icon]}
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{s.name}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {s.description}
                </p>
                {selectedScenario === s.id && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Step 2: Persona */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary-500 text-white text-sm font-bold">
              2
            </span>
            <h2 className="text-lg font-semibold text-slate-700">
              対話相手を選択
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`relative text-left p-5 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                  selectedPersona === p.id
                    ? 'border-primary-500 bg-primary-50 shadow-md shadow-primary-100'
                    : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-sm'
                }`}
              >
                <div
                  className={`inline-flex p-2.5 rounded-lg mb-3 ${
                    selectedPersona === p.id
                      ? 'bg-primary-100 text-primary-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {PERSONA_ICONS[p.icon]}
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">
                  {p.name}
                  <span className="text-xs font-normal text-slate-400 ml-2">
                    {p.role}
                  </span>
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {p.description}
                </p>
                {selectedPersona === p.id && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Start Button */}
        <div className="flex justify-center">
          <button
            disabled={!scenario || !persona}
            onClick={() => scenario && persona && onStart(scenario, persona)}
            className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold transition-all duration-200 ${
              scenario && persona
                ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-200 cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Play className="w-5 h-5" />
            シミュレーション開始
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
