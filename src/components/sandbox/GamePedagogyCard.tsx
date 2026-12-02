import React, { useState } from 'react';
import { Target, CheckCircle2, AlertTriangle, Sigma, ChevronRight } from 'lucide-react';
import { PEDAGOGY_DATA, GamePedagogy } from './pedagogyData';
import { GAME_MISSIONS, MissionVerdict } from './missionEngine';
import { getCurriculumNumber } from '../../data/curriculumOrder';

interface WhatIfMissionBannerProps {
  gameId: number;
  gameTitle: string;
  gameCategory?: string;
  verdict?: MissionVerdict;
}

export const WhatIfMissionBanner: React.FC<WhatIfMissionBannerProps> = ({
  gameId,
  gameTitle,
  gameCategory,
  verdict
}) => {
  const mission = GAME_MISSIONS[gameId] || {
    gameId,
    guidingQuestion: `How do player incentives shift the equilibrium in ${gameTitle}?`,
    challengeGoal: "Adjust the levers to test how strategy parameters shift the stable outcome.",
    targetMetricName: "Strategic Equilibrium"
  };

  const isSolved = verdict?.isSolved ?? false;

  return (
    <div className="space-y-3.5 pb-5 border-b border-white/[0.08]">
      {/* Unboxed Mission Meta Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          <Target className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="uppercase tracking-wider text-sky-400 font-semibold">Mission</span>
          <span>·</span>
          <span className="text-slate-200 font-medium">
            {gameId === 999 ? 'Custom 2×2 Sandbox' : `Game ${getCurriculumNumber(gameId)}`}
          </span>
          {gameCategory && (
            <>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline text-slate-500">{gameCategory}</span>
            </>
          )}
        </div>
        <div className="text-[11px] font-mono text-slate-400">
          Target: <span className="text-emerald-400 font-semibold">{mission.targetMetricName}</span>
        </div>
      </div>

      {/* Guiding Question Headline */}
      <h2 className="text-[15px] sm:text-base font-bold text-slate-50 tracking-tight leading-snug">
        {mission.guidingQuestion}
      </h2>

      {/* Live Visual Verdict Strip with Tabular Efficiency Meter */}
      {verdict && (
        <div
          className={`px-3.5 py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
            isSolved
              ? 'bg-emerald-500/[0.07] border-emerald-500/25 text-emerald-50'
              : 'bg-amber-500/[0.07] border-amber-500/25 text-amber-50'
          }`}
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
            {isSolved ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                    isSolved ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {verdict.statusText}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-xs font-semibold text-slate-100 truncate">
                  {verdict.verdictHeadline}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                {verdict.explanation}
              </p>
            </div>
          </div>

          {/* Visual Equilibrium Gauge */}
          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center font-mono text-xs tabular-nums">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Efficiency</span>
            <div className="w-24 bg-[#090d16] rounded-full h-1.5 overflow-hidden flex border border-white/[0.06]">
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${
                  isSolved ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                style={{ width: isSolved ? '100%' : '35%' }}
              />
            </div>
            <span className={`text-[11px] font-bold w-9 text-right ${isSolved ? 'text-emerald-300' : 'text-amber-300'}`}>
              {isSolved ? '100%' : '35%'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const WhatIfMathProofExpander: React.FC<WhatIfMissionBannerProps> = ({
  gameId,
  gameTitle: _gameTitle
}) => {
  const [isProofOpen, setIsProofOpen] = useState(false);
  const data: GamePedagogy = PEDAGOGY_DATA[gameId] || {
    role: "Strategic Decision Maker",
    objective: "Maximize expected utility while accounting for rival incentives",
    intuitionDilemma: "Individual optimization clashes with collective welfare or strategic reactions.",
    equilibriumConcept: "Nash Equilibrium where no player has a unilateral incentive to deviate.",
    policyIntervention: "Institutional rules, commitments, or information structures.",
    formalProof: {
      title: "Equilibrium Proof",
      assumptions: ["Rational agents with common knowledge of payoffs."],
      steps: ["Compute best-response correspondence for all players.", "Locate fixed point intersection."],
      conclusion: "Stable equilibrium identified."
    }
  };

  return (
    <details className="group border-t border-white/[0.08] pt-1">
      <summary
        onClick={() => setIsProofOpen(!isProofOpen)}
        className="min-h-[44px] py-2.5 font-semibold text-xs text-slate-400 cursor-pointer flex items-center justify-between hover:text-slate-100 select-none transition-colors list-none"
      >
        <div className="flex items-center gap-2">
          <Sigma className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>Formal math proof, analytical assumptions &amp; mechanism design</span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-500 group-open:rotate-90 transition-transform" />
      </summary>

      <div className="pt-3 pb-1 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-white/[0.06]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-emerald-400 uppercase tracking-wider block">
              Equilibrium Concept
            </span>
            <p className="text-slate-300 text-xs leading-relaxed">
              {data.equilibriumConcept}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wider block">
              Policy Counterfactual
            </span>
            <p className="text-slate-300 text-xs leading-relaxed">
              {data.policyIntervention}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-100 text-xs">
              Formal Proof · {data.formalProof.title}
            </span>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Analytical Model</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold">
                Assumptions
              </span>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs leading-relaxed">
                {data.formalProof.assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-semibold">
                Step-by-Step Derivation
              </span>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-200 text-[11px] font-mono bg-[#090d16] p-3.5 rounded-xl border border-white/[0.06]">
                {data.formalProof.steps.map((s, i) => (
                  <li key={i} className="leading-relaxed">{s}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="px-3.5 py-2.5 bg-blue-500/[0.07] rounded-xl border border-blue-500/20 text-xs text-slate-200">
            <span className="font-semibold text-sky-300">Conclusion: </span>
            {data.formalProof.conclusion}
          </div>
        </div>
      </div>
    </details>
  );
};

// Backward-compatibility aliases so no existing imports break
export const GameRoleContextCard = WhatIfMissionBanner;
export const GameTakeawaysAndProofCard = WhatIfMathProofExpander;
