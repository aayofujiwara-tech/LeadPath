import {
  RotateCcw,
  Trophy,
  Target,
  Lightbulb,
  Flag,
  BookOpen,
} from 'lucide-react';
import type { EvaluationResult, Scenario, Persona } from '../types';
import { KILLER_PHRASE_FLAGS } from '../data/constants';
import RadarChart from './RadarChart';

interface Props {
  evaluation: EvaluationResult;
  scenario: Scenario;
  persona: Persona;
  onRestart: () => void;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-blue-600';
  if (score >= 40) return 'text-amber-600';
  return 'text-red-600';
}

function getScoreLabel(score: number): string {
  if (score >= 80) return '優秀';
  if (score >= 60) return '良好';
  if (score >= 40) return '改善余地あり';
  return '要改善';
}

function getBarColor(score: number, max: number): string {
  const pct = score / max;
  if (pct >= 0.8) return 'bg-green-500';
  if (pct >= 0.6) return 'bg-blue-500';
  if (pct >= 0.4) return 'bg-amber-500';
  return 'bg-red-500';
}

export default function EvaluationScreen({
  evaluation,
  scenario,
  persona,
  onRestart,
}: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">評価結果</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {scenario.name} × {persona.name}（{persona.role}）
            </p>
          </div>
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            もう一度挑戦
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Total Score */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
          <Trophy className="w-10 h-10 mx-auto text-amber-500 mb-3" />
          <p className="text-sm text-slate-500 mb-1">総合スコア</p>
          <p className={`text-6xl font-extrabold ${getScoreColor(evaluation.totalScore)}`}>
            {evaluation.totalScore}
            <span className="text-2xl font-normal text-slate-400">/100</span>
          </p>
          <span
            className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
              evaluation.totalScore >= 80
                ? 'bg-green-100 text-green-700'
                : evaluation.totalScore >= 60
                  ? 'bg-blue-100 text-blue-700'
                  : evaluation.totalScore >= 40
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-red-100 text-red-700'
            }`}
          >
            {getScoreLabel(evaluation.totalScore)}
          </span>
        </section>

        {/* Radar Chart + Score Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Radar */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-slate-700">スキルレーダー</h3>
            </div>
            <RadarChart axes={evaluation.axes} />
          </section>

          {/* Score Bars */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-primary-500" />
              <h3 className="font-semibold text-slate-700">評価軸別スコア</h3>
            </div>
            <div className="space-y-5">
              {evaluation.axes.map((axis) => (
                <div key={axis.key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">
                      {axis.label}
                    </span>
                    <span className="text-slate-500">
                      {axis.score}/{axis.maxScore}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${getBarColor(axis.score, axis.maxScore)}`}
                      style={{
                        width: `${(axis.score / axis.maxScore) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{axis.feedback}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Overall Feedback */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-slate-700">総合フィードバック</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
            {evaluation.overallFeedback}
          </p>
        </section>

        {/* Model Answer */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-slate-700">模範解答</h3>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-800 leading-relaxed whitespace-pre-wrap">
              {evaluation.modelAnswer}
            </p>
          </div>
        </section>

        {/* Detected Flags */}
        {evaluation.detectedFlags.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-5 h-5 text-purple-500" />
              <h3 className="font-semibold text-slate-700">
                検出されたキラーフレーズ
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {evaluation.detectedFlags.map((flagId) => {
                const flag = KILLER_PHRASE_FLAGS.find((f) => f.id === flagId);
                return (
                  <span
                    key={flagId}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-50 border border-purple-200 text-purple-700 rounded-full text-sm"
                  >
                    <Flag className="w-3 h-3" />
                    {flag?.label ?? flagId}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* Restart */}
        <div className="flex justify-center pt-4 pb-10">
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            別のシナリオに挑戦する
          </button>
        </div>
      </main>
    </div>
  );
}
