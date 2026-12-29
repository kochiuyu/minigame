import React from 'react';
import { Target, CheckCircle2, Sigma, ChevronRight } from 'lucide-react';
import { PEDAGOGY_DATA, GamePedagogy } from './pedagogyData';
import { GAME_MISSIONS, MissionVerdict } from './missionEngine';

interface WhatIfMissionBannerProps {
  gameId: number;
  gameTitle: string;
  gameCategory?: string;
  verdict?: MissionVerdict;
}

export const WhatIfMissionBanner: React.FC<WhatIfMissionBannerProps> = ({
  gameId,
  gameTitle,
  verdict
}) => {
  const mission = GAME_MISSIONS[gameId] || {
    gameId,
    guidingQuestion: `How do player incentives shift the equilibrium in ${gameTitle}?`,
    challengeGoal: "Adjust the levers to test how strategy parameters shift the stable outcome.",
    targetMetricName: "Strategic Equilibrium"
  };

  const hasFeedback = verdict && verdict.statusText !== 'EXPLORATION ACTIVE';
  return (
    <div className="space-y-3">
      <div className="flex gap-2 items-start">
        <Target aria-hidden="true" className="h-5 w-5 text-sky-300 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug text-slate-100">{mission.guidingQuestion}</h3>
          <p className="mt-1 text-sm text-slate-300 leading-relaxed">{mission.challengeGoal}</p>
        </div>
      </div>
      {hasFeedback && (
        <div className={`px-3.5 py-3 rounded-xl border ${verdict.isSolved
          ? 'bg-emerald-500/[0.07] border-emerald-500/25' : 'bg-sky-500/[0.07] border-sky-500/25'}`}>
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
            <span className={`inline-flex items-center gap-1 font-semibold text-xs ${verdict.isSolved ? 'text-emerald-300' : 'text-sky-300'}`}>
              {verdict.isSolved && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              {verdict.statusText}
            </span>
            <span className="text-sm font-semibold text-white">{verdict.verdictHeadline}</span>
          </div>
          <p className="mt-1 text-sm text-slate-200 leading-relaxed">{verdict.explanation}</p>
        </div>
      )}
    </div>
  );
};

export const WhatIfMathProofExpander: React.FC<WhatIfMissionBannerProps> = ({
  gameId,
  gameTitle: _gameTitle
}) => {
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
        className="min-h-[44px] py-2.5 font-semibold text-xs text-slate-400 cursor-pointer flex items-center justify-between hover:text-slate-100 select-none transition-colors list-none"
      >
        <div className="flex items-center gap-2">
          <Sigma className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          How the model works
        </div>
        <ChevronRight className="w-4 h-4 text-slate-500 group-open:rotate-90 transition-transform" />
      </summary>

      <div className="pt-3 pb-1 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-white/[0.06]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-emerald-400 uppercase tracking-wider block">
              Key idea
            </span>
            <p className="text-slate-300 text-xs leading-relaxed">
              {data.equilibriumConcept}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wider block">
              Try a change
            </span>
            <p className="text-slate-300 text-xs leading-relaxed">
              {data.policyIntervention}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-100 text-xs">
              {data.formalProof.title}
            </span>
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
              How to calculate it
              </span>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-200 text-[11px] font-mono bg-[#090d16] p-3.5 rounded-xl border border-white/[0.06]">
                {data.formalProof.steps.map((s, i) => (
                  <li key={i} className="leading-relaxed">{s}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="px-3.5 py-2.5 bg-blue-500/[0.07] rounded-xl border border-blue-500/20 text-xs text-slate-200">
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
