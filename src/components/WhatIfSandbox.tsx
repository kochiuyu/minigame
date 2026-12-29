import React, { useState } from 'react';
import { LineChart, Grid2x2, RotateCcw, Star } from 'lucide-react';
import { GameConfig } from '../types';
import { WhatIfMissionBanner, WhatIfMathProofExpander } from './sandbox/GamePedagogyCard';
import {
  auctionPreview, beachShares, carMarket, cuttingProfit, evaluateGameVerdict,
  fisheryStock, profitText, publicPool, ultimatumSplit, type MissionVerdict,
} from './sandbox/missionEngine';
import { getCurriculumNumber } from '../data/curriculumOrder';
import { PhaseSpace2DVisualizer } from './sandbox/visualizers/PhaseSpace2DVisualizer';
import { AuctionSurplusVisualizer } from './sandbox/visualizers/AuctionSurplusVisualizer';
import { CommonsResourceVisualizer } from './sandbox/visualizers/CommonsResourceVisualizer';
import { ReactionFunctionVisualizer } from './sandbox/visualizers/ReactionFunctionVisualizer';
import { TerritoryStripVisualizer } from './sandbox/visualizers/TerritoryStripVisualizer';

interface WhatIfSandboxProps {
  game: GameConfig;
  initialValuation?: number;
  initialBid?: number;
  onApplyScenario?: (values: Record<string, number | string>) => void;
}

// 2x2 Matrix Payoff state interface
interface Matrix2x2State {
  r1Label: string;
  r2Label: string;
  c1Label: string;
  c2Label: string;
  // Player 1 (Row) payoffs: [R1C1, R1C2, R2C1, R2C2]
  a11: number;
  a12: number;
  a21: number;
  a22: number;
  // Player 2 (Col) payoffs: [R1C1, R1C2, R2C1, R2C2]
  b11: number;
  b12: number;
  b21: number;
  b22: number;
}

// Default presets for classic 2x2 games
const PRESETS: Record<string, Matrix2x2State> = {
  pd: {
    r1Label: 'Cooperate',
    r2Label: 'Defect',
    c1Label: 'Cooperate',
    c2Label: 'Defect',
    a11: 3, a12: 0, a21: 5, a22: 1,
    b11: 3, b12: 5, b21: 0, b22: 1
  },
  stag: {
    r1Label: 'Hunt Stag',
    r2Label: 'Hunt Hare',
    c1Label: 'Hunt Stag',
    c2Label: 'Hunt Hare',
    a11: 10, a12: 0, a21: 4, a22: 4,
    b11: 10, b12: 4, b21: 0, b22: 4
  },
  hawk: {
    r1Label: 'Hawk',
    r2Label: 'Dove',
    c1Label: 'Hawk',
    c2Label: 'Dove',
    a11: -10, a12: 6, a21: 0, a22: 3,
    b11: -10, b12: 0, b21: 6, b22: 3
  },
  battle: {
    r1Label: 'Opera',
    r2Label: 'Football',
    c1Label: 'Opera',
    c2Label: 'Football',
    a11: 3, a12: 0, a21: 0, a22: 2,
    b11: 2, b12: 0, b21: 0, b22: 3
  },
  pennies: {
    r1Label: 'Heads',
    r2Label: 'Tails',
    c1Label: 'Heads',
    c2Label: 'Tails',
    a11: 2, a12: 0, a21: 0, a22: 2,
    b11: 0, b12: 2, b21: 2, b22: 0
  },
  price2x2: {
    r1Label: 'High Price',
    r2Label: 'Low Price',
    c1Label: 'High Price',
    c2Label: 'Low Price',
    a11: 2, a12: 0, a21: 3, a22: 1,
    b11: 2, b12: 3, b21: 0, b22: 1
  }
};

export const WhatIfSandbox: React.FC<WhatIfSandboxProps> = ({
  game,
  initialValuation = 7,
  initialBid = 7,
  onApplyScenario: _onApplyScenario
}) => {
  // Check if this game is inherently a 2x2 normal-form matrix game or the dedicated general tool
  const isMatrixGame = [1, 3, 13, 15, 17, 18, 999].includes(game.id);

  // Active Sandbox Tab: 'game_simulator' (game-specific model) vs 'matrix_solver' (2x2 solver)
  // For game 999, open the matrix solver directly; for all individual games, open their dedicated simulation
  const [activeTab, setActiveTab] = useState<'matrix_solver' | 'game_simulator'>(
    game.id === 999 ? 'matrix_solver' : 'game_simulator'
  );

  // Initial matrix configuration based on game
  const getInitialMatrix = (): Matrix2x2State => {
    switch (game.id) {
      case 13: return PRESETS.stag;
      case 15: return PRESETS.hawk;
      case 18: return PRESETS.battle;
      case 17: return PRESETS.pennies;
      case 3: return PRESETS.price2x2;
      default: return PRESETS.pd;
    }
  };

  const [matrix, setMatrix] = useState<Matrix2x2State>(getInitialMatrix());

  // -------------------------------------------------------------
  // REAL-TIME NASH EQUILIBRIUM SOLVER (2x2 Matrix)
  // -------------------------------------------------------------
  // Best response for Player 1:
  // If Col plays C1: best is R1 if a11 > a21, R2 if a21 > a11, both if equal
  const p1_best_vs_c1 = matrix.a11 > matrix.a21 ? [true, false] : matrix.a21 > matrix.a11 ? [false, true] : [true, true];
  // If Col plays C2: best is R1 if a12 > a22, R2 if a22 > a12, both if equal
  const p1_best_vs_c2 = matrix.a12 > matrix.a22 ? [true, false] : matrix.a22 > matrix.a12 ? [false, true] : [true, true];

  // Best response for Player 2:
  // If Row plays R1: best is C1 if b11 > b12, C2 if b12 > b11, both if equal
  const p2_best_vs_r1 = matrix.b11 > matrix.b12 ? [true, false] : matrix.b12 > matrix.b11 ? [false, true] : [true, true];
  // If Row plays R2: best is C1 if b21 > b22, C2 if b22 > b21, both if equal
  const p2_best_vs_r2 = matrix.b21 > matrix.b22 ? [true, false] : matrix.b22 > matrix.b21 ? [false, true] : [true, true];

  // Pure Strategy Nash Equilibria: Cells where both players are simultaneously playing best responses
  const pureNE = {
    r1c1: p1_best_vs_c1[0] && p2_best_vs_r1[0],
    r1c2: p1_best_vs_c2[0] && p2_best_vs_r1[1],
    r2c1: p1_best_vs_c1[1] && p2_best_vs_r2[0],
    r2c2: p1_best_vs_c2[1] && p2_best_vs_r2[1]
  };

  const pureCount = [pureNE.r1c1, pureNE.r1c2, pureNE.r2c1, pureNE.r2c2].filter(Boolean).length;

  // Mixed Strategy Nash Equilibrium:
  // P1 chooses p = Prob(R1) to make P2 indifferent between C1 and C2:
  // E_P2(C1) = p * b11 + (1-p) * b21
  // E_P2(C2) = p * b12 + (1-p) * b22
  // => p * (b11 - b21 - b12 + b22) = b22 - b21
  // => p* = (b22 - b21) / ((b11 - b12) + (b22 - b21))
  const denomP = (matrix.b11 - matrix.b12) + (matrix.b22 - matrix.b21);
  const numerP = matrix.b22 - matrix.b21;
  const pStarRaw = denomP !== 0 ? numerP / denomP : -1;
  const hasValidMixedP = pStarRaw > 0 && pStarRaw < 1;

  // P2 chooses q = Prob(C1) to make P1 indifferent between R1 and R2:
  // E_P1(R1) = q * a11 + (1-q) * a12
  // E_P1(R2) = q * a21 + (1-q) * a22
  // => q * (a11 - a12 - a21 + a22) = a22 - a12
  // => q* = (a22 - a12) / ((a11 - a21) + (a22 - a12))
  const denomQ = (matrix.a11 - matrix.a21) + (matrix.a22 - matrix.a12);
  const numerQ = matrix.a22 - matrix.a12;
  const qStarRaw = denomQ !== 0 ? numerQ / denomQ : -1;
  const hasValidMixedQ = qStarRaw > 0 && qStarRaw < 1;

  const hasMixedNE = hasValidMixedP && hasValidMixedQ;
  const pStar = hasMixedNE ? pStarRaw : 0;
  const qStar = hasMixedNE ? qStarRaw : 0;

  // Expected payoffs in Mixed NE
  const expPayoffP1InMixed = hasMixedNE
    ? Math.round((qStar * matrix.a11 + (1 - qStar) * matrix.a12) * 100) / 100
    : 0;
  const expPayoffP2InMixed = hasMixedNE
    ? Math.round((pStar * matrix.b11 + (1 - pStar) * matrix.b21) * 100) / 100
    : 0;

  // -------------------------------------------------------------
  // CONTINUOUS & SPECIALIZED GAME SIMULATION STATES
  // -------------------------------------------------------------
  // Auctions (7, 8)
  const [val, setVal] = useState<number>(initialValuation);
  const [myBid, setMyBid] = useState<number>(initialBid);
  const [competitorBid, setCompetitorBid] = useState<number>(6);

  // Beauty Contest (11)
  const [beautyGuess, setBeautyGuess] = useState<number>(33);
  const [assumedClassAvg, setAssumedClassAvg] = useState<number>(45);

  // Public Goods / Commons (12 & 27)
  const [myContr, setMyContr] = useState<number>(5);
  const [peerAvgContr, setPeerAvgContr] = useState<number>(4);
  const [publicMultiplier, setPublicMultiplier] = useState<number>(1.6);

  // Repeated PD & Discount Factor delta (6)
  const [discountDelta, setDiscountDelta] = useState<number>(0.75);

  // Centipede (20)
  const [centipedePassProb, setCentipedePassProb] = useState<number>(65);

  // Cournot Duopoly (21)
  const [cournotQ1, setCournotQ1] = useState<number>(30);
  const [cournotQ2, setCournotQ2] = useState<number>(30);
  const [cournotCost, setCournotCost] = useState<number>(10);
  const [cournotDemandA, setCournotDemandA] = useState<number>(100);

  // Hotelling Beach (22)
  const [hotellingX1, setHotellingX1] = useState<number>(40);
  const [hotellingX2, setHotellingX2] = useState<number>(60);

  // Colonel Blotto (23)
  const [blottoA, setBlottoA] = useState<number>(34);
  const [blottoB, setBlottoB] = useState<number>(33);
  const [botBlottoA] = useState<number>(50);
  const [botBlottoB] = useState<number>(50);
  const [botBlottoC] = useState<number>(0);

  // Common-Value Oil Lease (24)
  const [cvTrueV, setCvTrueV] = useState<number>(50);
  const [cvPlayerSignal, setCvPlayerSignal] = useState<number>(55);
  const [cvMyBid, setCvMyBid] = useState<number>(52);
  const [cvRivalBid, setCvRivalBid] = useState<number>(48);

  // Dollar Auction (25)
  const [dollarP1Bid, setDollarP1Bid] = useState<number>(0.80);
  const [dollarP2Bid, setDollarP2Bid] = useState<number>(0.90);

  // Traveler's Dilemma (26)
  const [travelerClaim1, setTravelerClaim1] = useState<number>(98);
  const [travelerClaim2, setTravelerClaim2] = useState<number>(100);
  const [travelerRewardR, setTravelerRewardR] = useState<number>(2);

  // Fishery Commons Renewable Stock (27)
  const [fisheryEffortP1, setFisheryEffortP1] = useState<number>(4);
  const [fisheryEffortP2, setFisheryEffortP2] = useState<number>(4);
  const [carryingCapacity] = useState<number>(100);

  // Lemons Market (28)
  const [lemonBuyerPrice, setLemonBuyerPrice] = useState<number>(5000);

  // Prisoner's Dilemma Temptation & Payoffs (1)
  const [pdTemptation, setPdTemptation] = useState<number>(3);
  const [pdReward, setPdReward] = useState<number>(2);
  const [pdPunishment, setPdPunishment] = useState<number>(1);
  const [pdSucker, setPdSucker] = useState<number>(0);

  // Sequential Entry & First Mover Advantage (2)
  const [seqMarketVal, setSeqMarketVal] = useState<number>(4);
  const [seqDuopolyVal, setSeqDuopolyVal] = useState<number>(2);
  const [seqCostToEnter, setSeqCostToEnter] = useState<number>(1);
  const [seqFirstMoveChoice, setSeqFirstMoveChoice] = useState<'Launch' | 'Wait'>('Launch');

  // Simultaneous Price Competition & Price Matching Guarantee (3)
  const [bertrand2x2LowMargin, setBertrand2x2LowMargin] = useState<number>(1);
  const [bertrand2x2HighMargin, setBertrand2x2HighMargin] = useState<number>(2);
  const [hasPriceMatchPolicy, setHasPriceMatchPolicy] = useState<boolean>(false);

  // Promotion Timing 3x3 (4)
  const [promoMyDay, setPromoMyDay] = useState<'Monday' | 'Wednesday' | 'Friday'>('Monday');
  const [promoFriShare, setPromoFriShare] = useState<number>(50);

  // Entry Deterrence Strategic Commitment (5)
  const [deterCapacityInvested, setDeterCapacityInvested] = useState<boolean>(true);
  const [deterCapacityCost, setDeterCapacityCost] = useState<number>(1.5);

  // Split-the-Pie Generalized Nash Bargaining (9)
  const [pieTotalAmount, setPieTotalAmount] = useState<number>(10);
  const [pieP1ThreatPoint, setPieP1ThreatPoint] = useState<number>(1);
  const [pieP2ThreatPoint, setPieP2ThreatPoint] = useState<number>(1);
  const [pieP1Power, setPieP1Power] = useState<number>(0.5);

  // Costly Signaling (10)
  const [signalCostHigh, setSignalCostHigh] = useState<number>(2);
  const [signalCostLow, setSignalCostLow] = useState<number>(6);
  const [signalWageHigh, setSignalWageHigh] = useState<number>(8);
  const [signalWageLow, setSignalWageLow] = useState<number>(3);

  // Stag Hunt Risk Dominance (13)
  const [stagRewardS, setStagRewardS] = useState<number>(10);
  const [hareRewardH, setHareRewardH] = useState<number>(4);
  const [partnerStagProb, setPartnerStagProb] = useState<number>(50);

  // Continuous Bertrand Duopoly (14)
  const [bertrandP1, setBertrandP1] = useState<number>(35);
  const [bertrandP2, setBertrandP2] = useState<number>(35);
  const [bertrandMC, setBertrandMC] = useState<number>(10);

  // Hawk-Dove Brinkmanship (15)
  const [hdResourceVal, setHdResourceVal] = useState<number>(6);
  const [hdInjuryCost, setHdInjuryCost] = useState<number>(20);

  // Ultimatum Inequity Aversion & MAO (16)
  const [ultimatumPropose, setUltimatumPropose] = useState<number>(4);
  const [ultimatumMAO, setUltimatumMAO] = useState<number>(3);

  // Matching Pennies Asymmetric Payoffs (17)
  const [penniesMatchH, setPenniesMatchH] = useState<number>(3);
  const [penniesMatchT, setPenniesMatchT] = useState<number>(1);

  // Battle of the Sexes Coordination (18)
  const [battleOperaA, setBattleOperaA] = useState<number>(3);
  const [battleFootballB, setBattleFootballB] = useState<number>(3);

  // The Trust Game (19)
  const [trustSentAmt, setTrustSentAmt] = useState<number>(5);
  const [trustMultFactor, setTrustMultFactor] = useState<number>(3);
  const [trusteeReturnRate, setTrusteeReturnRate] = useState<number>(40);

  // Reset all sandbox values to their initial defaults
  const handleResetToDefaults = () => {
    // Reset 2x2 matrix
    setMatrix(getInitialMatrix());
    // Reset individual game sliders
    setVal(initialValuation);
    setMyBid(initialBid);
    setCompetitorBid(6);
    setBeautyGuess(33);
    setAssumedClassAvg(45);
    setMyContr(5);
    setPeerAvgContr(4);
    setPublicMultiplier(1.6);
    setDiscountDelta(0.75);
    setCentipedePassProb(65);
    setCournotQ1(30);
    setCournotQ2(30);
    setCournotCost(10);
    setCournotDemandA(100);
    setHotellingX1(40);
    setHotellingX2(60);
    setBlottoA(34);
    setBlottoB(33);
    setCvTrueV(50);
    setCvPlayerSignal(55);
    setCvMyBid(52);
    setCvRivalBid(48);
    setDollarP1Bid(0.80);
    setDollarP2Bid(0.90);
    setTravelerClaim1(98);
    setTravelerClaim2(100);
    setTravelerRewardR(2);
    setFisheryEffortP1(4);
    setFisheryEffortP2(4);
    setLemonBuyerPrice(5000);
    setPdTemptation(3);
    setPdReward(2);
    setPdPunishment(1);
    setPdSucker(0);
    setSeqMarketVal(4);
    setSeqDuopolyVal(2);
    setSeqCostToEnter(1);
    setSeqFirstMoveChoice('Launch');
    setBertrand2x2LowMargin(1);
    setBertrand2x2HighMargin(2);
    setHasPriceMatchPolicy(false);
    setPromoMyDay('Monday');
    setPromoFriShare(50);
    setDeterCapacityInvested(true);
    setDeterCapacityCost(1.5);
    setPieTotalAmount(10);
    setPieP1ThreatPoint(1);
    setPieP2ThreatPoint(1);
    setPieP1Power(0.5);
    setSignalCostHigh(2);
    setSignalCostLow(6);
    setSignalWageHigh(8);
    setSignalWageLow(3);
    setStagRewardS(10);
    setHareRewardH(4);
    setPartnerStagProb(50);
    setBertrandP1(35);
    setBertrandP2(35);
    setBertrandMC(10);
    setHdResourceVal(6);
    setHdInjuryCost(20);
    setUltimatumPropose(4);
    setUltimatumMAO(3);
    setPenniesMatchH(3);
    setPenniesMatchT(1);
    setBattleOperaA(3);
    setBattleFootballB(3);
    setTrustSentAmt(5);
    setTrustMultFactor(3);
    setTrusteeReturnRate(40);
  };

  // Load a preset into the matrix editor
  const loadPreset = (key: string) => {
    if (PRESETS[key]) {
      setMatrix({ ...PRESETS[key] });
    }
  };

  // Real-time Dilemma Verdict & Mission Evaluation
  const getCurrentVerdict = (): MissionVerdict => {
    if (activeTab === 'matrix_solver') {
      return pureCount > 0 ? {
        isSolved: true,
        statusText: "Pure strategies",
        verdictHeadline: `${pureCount} stable ${pureCount === 1 ? 'cell' : 'cells'}`,
        explanation: "In each highlighted equilibrium, neither player can earn more by changing their own move alone.",
      } : {
        isSolved: false,
        statusText: "No stable cell",
        verdictHeadline: "The players can mix their moves",
        explanation: hasMixedNE
          ? `Player 1 chooses row 1 about ${(pStar * 100).toFixed(0)}% of the time. Player 2 chooses column 1 about ${(qStar * 100).toFixed(0)}% of the time. Each mix leaves the other player indifferent.`
          : "In every cell at least one player can gain from switching.",
      };
    }

    return evaluateGameVerdict(game.id, {
      temptation: pdTemptation,
      reward: pdReward,
      punishment: pdPunishment,
      sucker: pdSucker,
      duopolyVal: seqDuopolyVal,
      costToEnter: seqCostToEnter,
      marketVal: seqMarketVal,
      firstMove: seqFirstMoveChoice,
      hasPriceMatchPolicy,
      lowMargin: bertrand2x2LowMargin,
      highMargin: bertrand2x2HighMargin,
      delta: discountDelta,
      myBid: game.id === 24 ? cvMyBid : myBid,
      trueVal: game.id === 24 ? cvTrueV : val,
      competitorBid: game.id === 24 ? cvRivalBid : competitorBid,
      myContr, peerAvgContr,
      multiplier: publicMultiplier,
      resourceVal: hdResourceVal,
      injuryCost: hdInjuryCost,
      propose: ultimatumPropose,
      mao: ultimatumMAO,
      effortP1: fisheryEffortP1,
      effortP2: fisheryEffortP2,
      buyerPrice: lemonBuyerPrice
    });
  };

  const currentVerdict = getCurrentVerdict();

  return (
    <div className="what-if-model min-w-0 bg-[#111827] text-slate-100 rounded-2xl border border-white/[0.08] p-3.5 sm:p-6 space-y-5 font-sans text-xs">
      {/* Active Game Context & Tool Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono text-slate-400">
            <span className="text-sky-400 font-semibold uppercase tracking-wider">
              {game.id === 999 ? 'Custom Tool' : `Game ${getCurriculumNumber(game.id)}`}
            </span>
            {game.category && (
              <>
                <span>·</span>
                <span>{game.category}</span>
              </>
            )}
          </div>
          <h2 className="font-bold text-xl sm:text-2xl text-slate-50 tracking-tight mt-0.5">
            {game.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          {/* Tab Switcher - Only displayed for games where 2x2 matrix analysis is actually relevant */}
          {isMatrixGame && game.id !== 999 && (
            <div className="flex items-center gap-1 bg-[#090d16] p-1 rounded-xl border border-white/[0.08] max-w-full">
              <button
                type="button"
                onClick={() => setActiveTab('game_simulator')}
                aria-pressed={activeTab === 'game_simulator'}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'game_simulator'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                <LineChart className="w-3.5 h-3.5" />
                Model
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('matrix_solver')}
                aria-pressed={activeTab === 'matrix_solver'}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'matrix_solver'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                2×2 matrix
              </button>
            </div>
          )}

          {/* Reset to Default Button */}
          <button
            type="button"
            onClick={handleResetToDefaults}
            title="Reset all slider values and parameters to their starting positions"
            className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.1] cursor-pointer transition-colors active:scale-[0.98] flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
            Reset
          </button>
        </div>
      </div>

      {/* Prominent Guiding Question, Challenge Mission & Live Dilemma Verdict */}
      <WhatIfMissionBanner
        gameId={activeTab === 'matrix_solver' ? 999 : game.id}
        gameTitle={game.title}
        gameCategory={game.category}
        verdict={currentVerdict}
      />

      {/* ========================================================================= */}
      {/* TAB 1: UNIVERSAL 2X2 PAYOFF MATRIX SLIDER & REAL-TIME NASH SOLVER */}
      {/* ========================================================================= */}
      {activeTab === 'matrix_solver' && (
        <div className="space-y-5">
          {/* Preset Buttons: only show cross-game archetypes if in the general Custom Tool (999). For specific games, show current game baseline reset. */}
          {game.id === 999 ? (
            <div className="flex items-center justify-between flex-wrap gap-2.5 pb-4 border-b border-white/[0.08]">
              <span className="text-[11px] font-mono text-slate-400 font-semibold uppercase tracking-wider">
                Canonical 2×2 Archetypes
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { key: 'pd', label: "Prisoner's Dilemma" },
                  { key: 'stag', label: 'Stag Hunt' },
                  { key: 'hawk', label: 'Hawk-Dove' },
                  { key: 'battle', label: 'Battle of Sexes' },
                  { key: 'pennies', label: 'Matching Pennies' },
                  { key: 'price2x2', label: 'Price Duopoly' }
                ].map(p => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => loadPreset(p.key)}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.08] cursor-pointer transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-white/[0.08]">
              <span className="text-xs text-slate-400">
                Matrix parameters for <strong className="text-slate-100">{game.title}</strong>
              </span>
              <button
                type="button"
                onClick={() => setMatrix(getInitialMatrix())}
                className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.08] cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3 h-3 text-sky-400" />
                <span>Reset to {game.shortTitle || game.title} Baseline</span>
              </button>
            </div>
          )}

          {/* Interactive Payoff Sliders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Live 2D Strategy Phase Map & Payoff Matrix */}
            <div className="space-y-5">
              <PhaseSpace2DVisualizer
                r1Label={matrix.r1Label}
                r2Label={matrix.r2Label}
                c1Label={matrix.c1Label}
                c2Label={matrix.c2Label}
                a11={matrix.a11} a12={matrix.a12} a21={matrix.a21} a22={matrix.a22}
                b11={matrix.b11} b12={matrix.b12} b21={matrix.b21} b22={matrix.b22}
              />

              <div className="pt-4 border-t border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                    Strategic Normal Form
                  </span>
                  <span className="text-[11px] font-mono text-amber-400 font-semibold flex items-center gap-1">
                    {pureCount > 0 ? (
                      <>
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{pureCount} Pure Nash Found</span>
                      </>
                    ) : (
                      'No Pure Nash (Mixed Only)'
                    )}
                  </span>
                </div>

              {/* 2x2 Matrix Grid */}
              <div className="space-y-2">
                {/* Header Row: Player 2 Actions */}
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                  <div className="text-slate-500 font-mono text-[10px] self-end">P1 \ P2</div>
                  <div className="text-amber-400 bg-amber-950/30 py-1 rounded border border-amber-800/40 truncate">
                    {matrix.c1Label} (q)
                  </div>
                  <div className="text-amber-400 bg-amber-950/30 py-1 rounded border border-amber-800/40 truncate">
                    {matrix.c2Label} (1-q)
                  </div>
                </div>

                {/* Row 1 */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-blue-400 font-bold text-[11px] bg-blue-950/30 py-2 px-1 rounded border border-blue-800/40 flex items-center justify-center text-center">
                    {matrix.r1Label} (p)
                  </div>
                  {/* Cell R1, C1 */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${
                    pureNE.r1c1
                      ? 'bg-amber-950/50 border-amber-400 ring-2 ring-amber-400/60 shadow-lg shadow-amber-950'
                      : 'bg-slate-900 border-slate-800'
                  }`}>
                    {pureNE.r1c1 && (
                      <div className="text-[9px] font-black text-amber-300 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
                        <span>★</span><span>Nash Equilibrium</span>
                      </div>
                    )}
                    <div className="font-mono text-base font-black">
                      <span className="text-blue-400">{matrix.a11}</span>
                      <span className="text-slate-500 mx-1">,</span>
                      <span className="text-amber-400">{matrix.b11}</span>
                    </div>
                  </div>
                  {/* Cell R1, C2 */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${
                    pureNE.r1c2
                      ? 'bg-amber-950/50 border-amber-400 ring-2 ring-amber-400/60 shadow-lg shadow-amber-950'
                      : 'bg-slate-900 border-slate-800'
                  }`}>
                    {pureNE.r1c2 && (
                      <div className="text-[9px] font-black text-amber-300 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
                        <span>★</span><span>Nash Equilibrium</span>
                      </div>
                    )}
                    <div className="font-mono text-base font-black">
                      <span className="text-blue-400">{matrix.a12}</span>
                      <span className="text-slate-500 mx-1">,</span>
                      <span className="text-amber-400">{matrix.b12}</span>
                    </div>
                  </div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-blue-400 font-bold text-[11px] bg-blue-950/30 py-2 px-1 rounded border border-blue-800/40 flex items-center justify-center text-center">
                    {matrix.r2Label} (1-p)
                  </div>
                  {/* Cell R2, C1 */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${
                    pureNE.r2c1
                      ? 'bg-amber-950/50 border-amber-400 ring-2 ring-amber-400/60 shadow-lg shadow-amber-950'
                      : 'bg-slate-900 border-slate-800'
                  }`}>
                    {pureNE.r2c1 && (
                      <div className="text-[9px] font-black text-amber-300 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
                        <span>★</span><span>Nash Equilibrium</span>
                      </div>
                    )}
                    <div className="font-mono text-base font-black">
                      <span className="text-blue-400">{matrix.a21}</span>
                      <span className="text-slate-500 mx-1">,</span>
                      <span className="text-amber-400">{matrix.b21}</span>
                    </div>
                  </div>
                  {/* Cell R2, C2 */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${
                    pureNE.r2c2
                      ? 'bg-amber-950/50 border-amber-400 ring-2 ring-amber-400/60 shadow-lg shadow-amber-950'
                      : 'bg-slate-900 border-slate-800'
                  }`}>
                    {pureNE.r2c2 && (
                      <div className="text-[9px] font-black text-amber-300 uppercase tracking-widest mb-1 flex items-center justify-center gap-1">
                        <span>★</span><span>Nash Equilibrium</span>
                      </div>
                    )}
                    <div className="font-mono text-base font-black">
                      <span className="text-blue-400">{matrix.a22}</span>
                      <span className="text-slate-500 mx-1">,</span>
                      <span className="text-amber-400">{matrix.b22}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Equilibrium Summary Callout */}
              <div className="pt-3 border-t border-white/[0.06] space-y-1 text-xs">
                <div className="font-semibold text-slate-200 flex items-center justify-between">
                  <span>Equilibrium Structure</span>
                  <span className="text-emerald-400 font-mono font-semibold">
                    {pureCount === 1 ? 'Unique Pure Nash' : pureCount > 1 ? 'Multiple Pure Nash' : 'Mixed Strategy Only'}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  {pureCount === 1 && 'Strict dominance or coordination resolves unambiguously to a single stable outcome where neither player can profitably deviate.'}
                  {pureCount > 1 && 'Coordination dilemma exists. Multiple stable pure equilibria require focal points, conventions, or pre-play communication to align.'}
                  {pureCount === 0 && 'Pure conflict / anti-coordination: no pure strategy pair is immune to mutual out-guessing. Players must randomize according to the mixed Nash probabilities below.'}
                </p>
              </div>
            </div>
            </div>

            {/* Payoff Sliders for Real-Time Sensitivity Analysis */}
            <div className="bg-[#090d16]/70 p-4 rounded-xl border border-white/[0.08] space-y-4 self-start">
              <div className="border-b border-white/[0.08] pb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Payoff Sensitivity Sliders
                </span>
                <span className="text-[11px] text-slate-500">Live equilibrium updates</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                {/* Player 1 Payoffs */}
                <div className="space-y-3">
                  <div className="text-[11px] font-mono font-semibold text-sky-400 uppercase tracking-wider border-b border-white/[0.06] pb-1.5">
                    Player 1 Payoffs (Row)
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-a11"><span className="sr-only">Player 1, </span>Row 1, column 1</label>
                      <span className="font-mono font-bold text-blue-300">{matrix.a11}</span>
                    </div>
                    <input
                      id="whatif-a11"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.a11}
                      onChange={e => setMatrix(prev => ({ ...prev, a11: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-a12"><span className="sr-only">Player 1, </span>Row 1, column 2</label>
                      <span className="font-mono font-bold text-blue-300">{matrix.a12}</span>
                    </div>
                    <input
                      id="whatif-a12"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.a12}
                      onChange={e => setMatrix(prev => ({ ...prev, a12: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-a21"><span className="sr-only">Player 1, </span>Row 2, column 1</label>
                      <span className="font-mono font-bold text-blue-300">{matrix.a21}</span>
                    </div>
                    <input
                      id="whatif-a21"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.a21}
                      onChange={e => setMatrix(prev => ({ ...prev, a21: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-a22"><span className="sr-only">Player 1, </span>Row 2, column 2</label>
                      <span className="font-mono font-bold text-blue-300">{matrix.a22}</span>
                    </div>
                    <input
                      id="whatif-a22"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.a22}
                      onChange={e => setMatrix(prev => ({ ...prev, a22: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Player 2 Payoffs */}
                <div className="space-y-3">
                  <div className="text-[11px] font-mono font-semibold text-amber-400 uppercase tracking-wider border-b border-white/[0.06] pb-1.5">
                    Player 2 Payoffs (Col)
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-b11"><span className="sr-only">Player 2, </span>Row 1, column 1</label>
                      <span className="font-mono font-bold text-amber-300">{matrix.b11}</span>
                    </div>
                    <input
                      id="whatif-b11"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.b11}
                      onChange={e => setMatrix(prev => ({ ...prev, b11: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-b12"><span className="sr-only">Player 2, </span>Row 1, column 2</label>
                      <span className="font-mono font-bold text-amber-300">{matrix.b12}</span>
                    </div>
                    <input
                      id="whatif-b12"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.b12}
                      onChange={e => setMatrix(prev => ({ ...prev, b12: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-b21"><span className="sr-only">Player 2, </span>Row 2, column 1</label>
                      <span className="font-mono font-bold text-amber-300">{matrix.b21}</span>
                    </div>
                    <input
                      id="whatif-b21"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.b21}
                      onChange={e => setMatrix(prev => ({ ...prev, b21: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-b22"><span className="sr-only">Player 2, </span>Row 2, column 2</label>
                      <span className="font-mono font-bold text-amber-300">{matrix.b22}</span>
                    </div>
                    <input
                      id="whatif-b22"
                      type="range" min="-10" max="15" step="1"
                      value={matrix.b22}
                      onChange={e => setMatrix(prev => ({ ...prev, b22: parseInt(e.target.value, 10) }))}
                      className="w-full h-1.5 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mixed Strategy Nash Derivation Strip */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Mixed Strategy Nash Equilibrium (MSNE)
              </span>
              <span className={`text-[11px] font-mono font-semibold ${
                hasMixedNE ? 'text-emerald-400' : 'text-slate-500'
              }`}>
                {hasMixedNE ? 'Valid Interior MSNE Exists' : 'No Interior MSNE in (0, 1)'}
              </span>
            </div>

            {hasMixedNE ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#090d16]/70 border border-white/[0.06] space-y-1.5">
                  <div className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wider">
                    Player 1 Mixing · Prob({matrix.r1Label})
                  </div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-2xl font-bold font-mono text-white">{(pStar * 100).toFixed(1)}%</span>
                    <span className="text-[11px] text-slate-400 font-mono">p* = {pStar.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Makes Player 2 indifferent between {matrix.c1Label} and {matrix.c2Label} · Expected Payoff:{' '}
                    <strong className="text-amber-300 font-mono tabular-nums">{expPayoffP2InMixed} pts</strong>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#090d16]/70 border border-white/[0.06] space-y-1.5">
                  <div className="text-[10px] font-mono font-semibold text-amber-400 uppercase tracking-wider">
                    Player 2 Mixing · Prob({matrix.c1Label})
                  </div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-2xl font-bold font-mono text-white">{(qStar * 100).toFixed(1)}%</span>
                    <span className="text-[11px] text-slate-400 font-mono">q* = {qStar.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Makes Player 1 indifferent between {matrix.r1Label} and {matrix.r2Label} · Expected Payoff:{' '}
                    <strong className="text-sky-300 font-mono tabular-nums">{expPayoffP1InMixed} pts</strong>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                A valid mixed strategy requires interior probabilities 0 &lt; p*, q* &lt; 1. With the current payoffs, strict dominance or pure coordination prevails without randomization.
              </p>
            )}
          </div>

          {/* Go deeper: Formal Analytical Proof */}
          <WhatIfMathProofExpander
            gameId={game.id}
            gameTitle={game.title}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SPECIALIZED GAME SIMULATORS (For continuous & dynamic models) */}
      {/* ========================================================================= */}
      {activeTab === 'game_simulator' && (
        <div className="space-y-5">

          {/* PRISONER'S DILEMMA (1) */}
          {game.id === 1 && (() => {
            const isStrictPD = pdTemptation > pdReward && pdReward > pdPunishment && pdPunishment > pdSucker && (2 * pdReward > pdTemptation + pdSucker);
            const cheatGainVsCoop = pdTemptation - pdReward;
            const cheatGainVsDefect = pdPunishment - pdSucker;
            const socialLoss = 2 * (pdReward - pdPunishment);
            const defectionDominates = pdTemptation > pdReward && pdPunishment > pdSucker;

            return (
              <div className="space-y-5">
                {/* Header & Purpose */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-50 text-sm sm:text-base tracking-tight">
                    Compare the four payoffs
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono mt-1">
                      <span className={isStrictPD ? 'text-emerald-400' : 'text-amber-400'}>
                        {isStrictPD ? 'Canonical Dilemma (T > R > P > S)' : 'Altered Game Structure'}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className={defectionDominates ? 'text-rose-400' : 'text-emerald-400'}>
                      {defectionDominates ? 'Defection strictly dominates' : pdReward >= pdTemptation ? 'Mutual cooperation is stable' : 'Check each response'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Scenario Presets Bar */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-mono text-slate-400 font-semibold uppercase tracking-wider">
                    Scenarios
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setPdTemptation(3);
                        setPdReward(2);
                        setPdPunishment(1);
                        setPdSucker(0);
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition-colors cursor-pointer"
                    >
                      Classic Dilemma (T=3, R=2, P=1, S=0)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdTemptation(2);
                        setPdReward(3);
                        setPdPunishment(1);
                        setPdSucker(0);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                    >
                      Enforced Contracts (R &gt; T)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdTemptation(4);
                        setPdReward(3);
                        setPdPunishment(0);
                        setPdSucker(1);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                    >
                      Stag Hunt Shift (S &gt; P)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPdTemptation(5);
                        setPdReward(2);
                        setPdPunishment(-2);
                        setPdSucker(-4);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                    >
                      Severe Retaliation
                    </button>
                  </div>
                </div>

                {/* Main Interactive Stage: 2D Strategy Phase Map + Payoff Sliders */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: 2D Strategy Phase Space + Matrix Grid */}
                  <div className="lg:col-span-6 space-y-3">
                    <PhaseSpace2DVisualizer
                      r1Label="Coop"
                      r2Label="Defect"
                      c1Label="Coop"
                      c2Label="Defect"
                      a11={pdReward} a12={pdSucker} a21={pdTemptation} a22={pdPunishment}
                      b11={pdReward} b12={pdTemptation} b21={pdSucker} b22={pdPunishment}
                    />

                    {/* Compact 2x2 Matrix Grid with Live Glow */}
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-2">
                      <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-mono">
                        <div className="p-1"></div>
                        <div className="p-1 text-[10px] text-amber-400 font-bold uppercase truncate">Partner: Coop</div>
                        <div className="p-1 text-[10px] text-amber-400 font-bold uppercase truncate">Partner: Defect</div>

                        {/* Row 1: Coop */}
                        <div className="p-1.5 text-[10px] text-blue-400 font-bold uppercase flex items-center justify-center">You: Coop</div>
                        <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
                          !defectionDominates && pdReward >= pdTemptation ? 'bg-emerald-950/60 border-emerald-400 ring-2 ring-emerald-400/60 shadow-lg' : 'bg-slate-800/60 border-slate-700/80'
                        }`}>
                          <span className="font-bold text-white text-sm">
                            <strong className="text-blue-300">{pdReward}</strong>, <strong className="text-amber-300">{pdReward}</strong>
                          </span>
                          <span className="text-[9px] text-emerald-400 font-sans">Social Optimum</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/80 flex flex-col items-center justify-center">
                          <span className="font-bold text-white text-sm">
                            <strong className="text-blue-300">{pdSucker}</strong>, <strong className="text-amber-300">{pdTemptation}</strong>
                          </span>
                          <span className="text-[9px] text-slate-400 font-sans">Sucker</span>
                        </div>

                        {/* Row 2: Defect */}
                        <div className="p-1.5 text-[10px] text-blue-400 font-bold uppercase flex items-center justify-center">You: Defect</div>
                        <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/80 flex flex-col items-center justify-center">
                          <span className="font-bold text-white text-sm">
                            <strong className="text-blue-300">{pdTemptation}</strong>, <strong className="text-amber-300">{pdSucker}</strong>
                          </span>
                          <span className="text-[9px] text-amber-400 font-sans">Temptation</span>
                        </div>
                        <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
                          defectionDominates ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500/60 shadow-lg' : 'bg-slate-800/60 border-slate-700/80'
                        }`}>
                          <span className="font-bold text-white text-sm">
                            <strong className="text-rose-300">{pdPunishment}</strong>, <strong className="text-rose-300">{pdPunishment}</strong>
                          </span>
                          <span className="text-[9px] text-rose-300 font-sans font-bold flex items-center gap-1">★ Nash</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Direct Payoff Scrubbers
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Drag to mutate equilibrium</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Temptation (T) */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-pd-temptation" className="font-bold text-amber-300">Temptation to Cheat (T)</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">{pdTemptation} pts</span>
                        </div>
                        <input
                          id="whatif-pd-temptation" aria-valuetext={`${pdTemptation} points`}
                          type="range" min="1" max="10" step="1" value={pdTemptation}
                          onChange={e => setPdTemptation(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Reward (R) */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-pd-reward" className="font-bold text-emerald-300">Cooperation Reward (R)</label>
                          <span className="font-mono font-black text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">{pdReward} pts</span>
                        </div>
                        <input
                          id="whatif-pd-reward" aria-valuetext={`${pdReward} points`}
                          type="range" min="0" max="8" step="1" value={pdReward}
                          onChange={e => setPdReward(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                        />
                      </div>

                      {/* Punishment (P) */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-pd-punishment" className="font-bold text-rose-300">Mutual Betrayal Penalty (P)</label>
                          <span className="font-mono font-black text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/60">{pdPunishment} pts</span>
                        </div>
                        <input
                          id="whatif-pd-punishment" aria-valuetext={`${pdPunishment} points`}
                          type="range" min="-3" max="5" step="1" value={pdPunishment}
                          onChange={e => setPdPunishment(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                        />
                      </div>

                      {/* Sucker (S) */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-pd-sucker" className="font-bold text-slate-300">Cooperating alone (S)</label>
                          <span className="font-mono font-black text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">{pdSucker} pts</span>
                        </div>
                        <input
                          id="whatif-pd-sucker" aria-valuetext={`${pdSucker} points`}
                          type="range" min="-4" max="4" step="1" value={pdSucker}
                          onChange={e => setPdSucker(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-slate-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Glanceable Unboxed Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Temptation Gap</span>
                        <span className={`text-xs font-black ${cheatGainVsCoop > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {cheatGainVsCoop > 0 ? `+${cheatGainVsCoop}` : `${cheatGainVsCoop}`}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Defense Cushion</span>
                        <span className={`text-xs font-black ${cheatGainVsDefect > 0 ? 'text-rose-400' : 'text-cyan-400'}`}>
                          {cheatGainVsDefect > 0 ? `+${cheatGainVsDefect}` : `${cheatGainVsDefect}`}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Welfare Cost</span>
                        <span className="text-xs font-black text-rose-400">
                          {socialLoss} pts
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* SEQUENTIAL ENTRY / FIRST-MOVER ADVANTAGE (2) */}
          {game.id === 2 && (() => {
            const smEnterPayoffLaunch = seqDuopolyVal - seqCostToEnter;
            const smEnterPayoffWait = seqMarketVal - seqCostToEnter;
            const smRespToLaunch = smEnterPayoffLaunch > 0 ? 'Enter' : 'Stay Out';
            const smRespToWait = smEnterPayoffWait > 0 ? 'Enter' : 'Stay Out';

            const fmPayoffIfLaunch = smRespToLaunch === 'Enter' ? seqDuopolyVal : seqMarketVal;
            const fmPayoffIfWait = smRespToWait === 'Enter' ? 1 : 0;
            const fmBestChoice = fmPayoffIfLaunch >= fmPayoffIfWait ? 'Launch' : 'Wait';

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Sequential First-Mover Advantage & Rollback Tree</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                      Backward Induction SPNE
                    </span>
                  </div>
                  <span className="font-mono text-emerald-400 font-bold">
                    SPNE: FM {fmBestChoice} → SM {fmBestChoice === 'Launch' ? smRespToLaunch : smRespToWait}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-seq-market-val">Monopoly Market Value</label>
                      <span className="font-mono font-bold text-blue-400">{seqMarketVal} pts</span>
                    </div>
                    <input
                      id="whatif-seq-market-val" aria-valuetext={`${seqMarketVal} points`}
                      type="range" min="2" max="8" step="1" value={seqMarketVal}
                      onChange={e => setSeqMarketVal(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-seq-duopoly-val">Duopoly Payoff (Both In)</label>
                      <span className="font-mono font-bold text-amber-400">{seqDuopolyVal} pts</span>
                    </div>
                    <input
                      id="whatif-seq-duopoly-val" aria-valuetext={`${seqDuopolyVal} points`}
                      type="range" min="1" max="5" step="1" value={seqDuopolyVal}
                      onChange={e => setSeqDuopolyVal(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-seq-cost-to-enter">Fixed Entry Setup Cost</label>
                      <span className="font-mono font-bold text-rose-400">{seqCostToEnter} pts</span>
                    </div>
                    <input
                      id="whatif-seq-cost-to-enter" aria-valuetext={`${seqCostToEnter} points`}
                      type="range" min="0" max="4" step="0.5" value={seqCostToEnter}
                      onChange={e => setSeqCostToEnter(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-slate-800/80">
                  <span className="text-[11px] font-bold text-slate-300">Your first move</span>
                  <div className="flex items-center gap-1.5">
                    {(['Launch', 'Wait'] as const).map(m => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={seqFirstMoveChoice === m}
                        onClick={() => setSeqFirstMoveChoice(m)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                          seqFirstMoveChoice === m ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/50' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {m === 'Launch' ? '🚀 Launch' : '⏳ Wait'}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    You earn {seqFirstMoveChoice === 'Launch' ? fmPayoffIfLaunch : fmPayoffIfWait} points.
                    Your rival earns {Math.max(0, seqFirstMoveChoice === 'Launch' ? smEnterPayoffLaunch : smEnterPayoffWait)}.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className={`p-3 rounded-xl border ${seqFirstMoveChoice === 'Launch' ? 'bg-blue-950/40 border-blue-500 text-blue-200' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    <div className="font-bold text-white mb-1 flex items-center justify-between">
                      <span>Branch A: First Mover Launches</span>
                      {fmBestChoice === 'Launch' && <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800">SPNE</span>}
                    </div>
                    <div>Rival response <strong className="text-amber-400">{smRespToLaunch}</strong> (Entry profit {smEnterPayoffLaunch.toFixed(1)} pts)</div>
                    <div>Your payoff <strong className="text-emerald-400 font-bold">{fmPayoffIfLaunch} pts</strong></div>
                  </div>
                  <div className={`p-3 rounded-xl border ${seqFirstMoveChoice === 'Wait' ? 'bg-blue-950/40 border-blue-500 text-blue-200' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    <div className="font-bold text-white mb-1 flex items-center justify-between">
                      <span>Branch B: First Mover Waits</span>
                      {fmBestChoice === 'Wait' && <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800">SPNE</span>}
                    </div>
                    <div>Rival response <strong className="text-amber-400">{smRespToWait}</strong> (Entry profit {smEnterPayoffWait.toFixed(1)} pts)</div>
                    <div>Your payoff <strong className="text-rose-400 font-bold">{fmPayoffIfWait} pts</strong></div>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  If you launch, the rival would share the market. If you wait, the rival could have the market to themselves. The rival subtracts the same entry cost in either case.
                </div>
              </div>
            );
          })()}

          {/* SIMULTANEOUS PRICE COMPETITION & PRICE MATCHING (3) */}
          {game.id === 3 && (() => {
            const highProfit = bertrand2x2HighMargin;
            const lowProfit = bertrand2x2LowMargin;
            const undercutProfit = cuttingProfit(lowProfit, hasPriceMatchPolicy);
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Bertrand Price Competition & Price-Matching Policy</span>
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                    <input
                      type="checkbox"
                      checked={hasPriceMatchPolicy}
                      onChange={e => setHasPriceMatchPolicy(e.target.checked)}
                      className="rounded accent-blue-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-bold text-cyan-300">Enable Price-Matching Policy</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-bertrand2x2-high-margin">High Price Margin</label>
                      <span className="font-mono font-bold text-blue-400">{bertrand2x2HighMargin} pts</span>
                    </div>
                    <input
                      id="whatif-bertrand2x2-high-margin" aria-valuetext={`${bertrand2x2HighMargin} points`}
                      type="range" min="2" max="6" step="1" value={bertrand2x2HighMargin}
                      onChange={e => setBertrand2x2HighMargin(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-bertrand2x2-low-margin">Low Price Margin</label>
                      <span className="font-mono font-bold text-rose-400">{bertrand2x2LowMargin} pts</span>
                    </div>
                    <input
                      id="whatif-bertrand2x2-low-margin" aria-valuetext={`${bertrand2x2LowMargin} points`}
                      type="range" min="0.5" max="3" step="0.5" value={bertrand2x2LowMargin}
                      onChange={e => setBertrand2x2LowMargin(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl border bg-slate-900 border-slate-800 text-slate-300">
                    <div className="font-bold text-white mb-0.5">Both price high</div>
                    <div>{highProfit} points each</div>
                  </div>
                  <div className="p-2.5 rounded-xl border bg-slate-900 border-slate-800 text-slate-300">
                    <div className="font-bold text-white mb-0.5">Both price low</div>
                    <div>{lowProfit} points each</div>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  {hasPriceMatchPolicy
                    ? 'Your rival matches a cut, so you split the low-price market.'
                    : 'If the rival stays high, a price cut earns 2.5 times the low margin in this model.'}
                  {' '}Your payoff from cutting is {undercutProfit} points.
                </div>
              </div>
            );
          })()}

          {/* PROMOTION TIMING (4) */}
          {game.id === 4 && (() => {
            const friShare = promoFriShare;
            const otherShare = Math.round((100 - friShare) / 2);
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Promotion Timing 3x3 Coordination & Clash Risk</span>
                  <span className="font-mono text-cyan-400 font-bold">Friday Magnet: {friShare}% of Traffic</span>
                </div>

                <div>
                  <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                    <label htmlFor="whatif-promo-fri-share">Friday Traffic Concentration</label>
                    <span className="font-mono font-bold text-cyan-400">{friShare}% (Mon: {otherShare}%, Wed: {otherShare}%)</span>
                  </div>
                  <input
                    id="whatif-promo-fri-share" aria-valuetext={`${friShare}%`}
                    type="range" min="34" max="70" step="2" value={promoFriShare}
                    onChange={e => setPromoFriShare(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono text-center">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Monday Traffic</span>
                    <span className="text-white font-bold">{otherShare} shoppers</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Wednesday Traffic</span>
                    <span className="text-white font-bold">{otherShare} shoppers</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Friday Traffic (Peak)</span>
                    <span className="text-cyan-400 font-bold">{friShare} shoppers</span>
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-slate-800/80">
                  <span className="text-[11px] font-bold text-slate-300">Test Your Day:</span>
                  <div className="flex items-center gap-1.5">
                    {(['Monday', 'Wednesday', 'Friday'] as const).map(d => (
                      <button
                        key={d}
                        type="button"
                      aria-pressed={promoMyDay === d}
                        onClick={() => setPromoMyDay(d)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                          promoMyDay === d ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400/50' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    Selected: {promoMyDay} ({promoMyDay === 'Friday' ? friShare : otherShare} shoppers)
                  </span>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  Friday draws {friShare}% of shoppers. If both stores advertise on Friday, they compete for the same audience. An earlier day attracts fewer shoppers but could give one store their full attention.
                </div>
              </div>
            );
          })()}

          {/* ENTRY DETERRENCE & STRATEGIC COMMITMENT (5) */}
          {game.id === 5 && (() => {
            const monopolyPayoff = 5;
            const duopolyPayoff = 2;
            const entrantPayoffWarWithCap = -1.5;

            const isCredibleDeterrence = deterCapacityInvested && entrantPayoffWarWithCap < 0;
            const incumbentFinalPayoff = isCredibleDeterrence ? monopolyPayoff - deterCapacityCost : duopolyPayoff;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Dixit-Spence Entry Deterrence & Credible Threats</span>
                  <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded border ${
                    isCredibleDeterrence ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {isCredibleDeterrence ? 'Rival stays out' : 'Rival enters'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <input
                        type="checkbox"
                        checked={deterCapacityInvested}
                        onChange={e => setDeterCapacityInvested(e.target.checked)}
                        className="rounded accent-blue-500 cursor-pointer"
                      />
                      <div>
                        <div className="font-bold text-white text-xs">Build Excess Production Capacity</div>
                        <div className="text-[10px] text-slate-400">Irreversible capital commitment</div>
                      </div>
                    </label>
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-deter-capacity-cost">Capital Sunk Cost (K)</label>
                      <span className="font-mono font-bold text-rose-400">{deterCapacityCost.toFixed(1)} pts</span>
                    </div>
                    <input
                      id="whatif-deter-capacity-cost" aria-valuetext={`${deterCapacityCost.toFixed(1)} points`}
                      type="range" min="0.5" max="3.0" step="0.5" value={deterCapacityCost}
                      onChange={e => setDeterCapacityCost(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Incumbent Net Payoff:</span>
                    <span className="text-emerald-400 font-bold text-sm">{incumbentFinalPayoff.toFixed(1)} pts</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Entrant Decision:</span>
                    <span className={`font-bold text-sm ${isCredibleDeterrence ? 'text-blue-400' : 'text-amber-400'}`}>
                      {isCredibleDeterrence ? 'Stay Out (Deterred)' : 'Enter (Duopoly)'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  {isCredibleDeterrence ? (
                    <span>
                      Because the incumbent has already paid the fixed capacity cost, its marginal cost in a price war is near zero. The entrant knows that entering guarantees a price war loss ({entrantPayoffWarWithCap} pts), making the incumbent's threat credible!
                    </span>
                  ) : (
                    <span>
                      Without capacity commitment, an incumbent's promise to fight a price war is an empty threat: if the rival enters, fighting costs more than accommodating. Rational rivals see through cheap talk and enter.
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {/* AUCTIONS (7 & 8) */}
          {(game.id === 7 || game.id === 8) && (() => {
            const isSecondPrice = game.id === 7;
            const { outcome, price, profit } = auctionPreview(val, myBid, competitorBid, isSecondPrice);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  <div className="min-w-0 order-last lg:order-first">
                    <AuctionSurplusVisualizer
                      isSecondPrice={isSecondPrice}
                      myBid={myBid}
                      trueValuation={val}
                      competitorBid={competitorBid}
                      maxBidRange={12}
                      title="Your profit at each bid"
                    />
                  </div>

                  <div className="min-w-0 space-y-3">
                    <p className="text-sm leading-relaxed text-slate-200">
                      {isSecondPrice ? 'The higher bidder wins and pays the lower bid.' : 'The higher bidder wins and pays their own bid.'}
                      {' '}If you lose, you pay nothing.
                    </p>
                    <dl aria-label="Auction outcome" className="grid grid-cols-3 rounded-xl bg-slate-950/80 border border-slate-700 px-2 py-3 gap-1 text-center">
                      <div>
                        <dt className="text-xs text-slate-300">Result</dt>
                        <dd className="text-sm sm:text-lg font-bold mt-1">{outcome}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-300">Sale price</dt>
                        <dd className="text-sm sm:text-lg font-bold mt-1 tabular-nums">${price.toFixed(2)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-300">{outcome === 'Tied' ? 'Avg. profit' : 'Your profit'}</dt>
                        <dd className={`text-sm sm:text-lg font-bold mt-1 tabular-nums ${profit < 0 ? 'text-rose-300' : profit > 0 ? 'text-emerald-300' : 'text-slate-100'}`}>
                          {profitText(profit)}
                        </dd>
                      </div>
                    </dl>
                    <div className="space-y-2 text-sm">
                      {/* Valuation */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-sm">
                          <label htmlFor="whatif-val" className="font-bold text-blue-300">Your value</label>
                          <span className="font-mono font-black text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">${val.toFixed(2)}</span>
                        </div>
                        <input
                          id="whatif-val" aria-valuetext={`$${val.toFixed(2)}`}
                          type="range" min="1" max="10" step="0.5" value={val}
                          onChange={e => setVal(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Your Bid */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-sm">
                          <label htmlFor="whatif-my-bid" className="font-bold text-indigo-300">Your bid</label>
                          <span className="font-mono font-black text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/60">${myBid.toFixed(2)}</span>
                        </div>
                        <input
                          id="whatif-my-bid" aria-valuetext={`$${myBid.toFixed(2)}`}
                          type="range" min="0" max="12" step="0.5" value={myBid}
                          onChange={e => setMyBid(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-800 rounded accent-indigo-500 cursor-pointer"
                        />
                      </div>

                      {/* Rival Bid */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-sm">
                          <label htmlFor="whatif-competitor-bid" className="font-bold text-amber-300">Rival’s bid</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">${competitorBid.toFixed(2)}</span>
                        </div>
                        <input
                          id="whatif-competitor-bid" aria-valuetext={`$${competitorBid.toFixed(2)}`}
                          type="range" min="0" max="12" step="0.5" value={competitorBid}
                          onChange={e => setCompetitorBid(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>
                    </div>
                    {outcome === 'Tied' && <p className="text-sm text-sky-200">
                      With equal bids you win half the time. Subtract the price from your value and halve the result to get {profitText(profit)} on average.
                    </p>}
                    <button type="button" onClick={() => setMyBid(val)} disabled={myBid === val}
                      className="rounded-lg border border-blue-400/40 min-h-11 w-full font-semibold text-sm text-sky-200 hover:bg-sky-500/10 disabled:opacity-60">
                      {myBid === val ? 'Your bid matches your value' : `Bid your value ($${val.toFixed(2)})`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* SPLIT-THE-PIE BARGAINING (9) */}
          {game.id === 9 && (() => {
            const netSurplus = Math.max(0, pieTotalAmount - pieP1ThreatPoint - pieP2ThreatPoint);
            const p1Share = Math.round((pieP1ThreatPoint + pieP1Power * netSurplus) * 10) / 10;
            const p2Share = Math.round((pieP2ThreatPoint + (1 - pieP1Power) * netSurplus) * 10) / 10;
            const nashProduct = Math.round(Math.pow(p1Share - pieP1ThreatPoint, pieP1Power) * Math.pow(p2Share - pieP2ThreatPoint, 1 - pieP1Power) * 100) / 100;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Generalized Nash Bargaining & Threat Point Leverage</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {pieTotalAmount < pieP1ThreatPoint + pieP2ThreatPoint
                      ? 'No split covers both outside options'
                      : `Agreement ($${p1Share.toFixed(1)}, $${p2Share.toFixed(1)})`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pie-total-amount">Total Pie ($)</label>
                      <span className="font-mono font-bold text-cyan-400">${pieTotalAmount}</span>
                    </div>
                    <input
                      id="whatif-pie-total-amount" aria-valuetext={`$${pieTotalAmount}`}
                      type="range" min="6" max="20" step="1" value={pieTotalAmount}
                      onChange={e => setPieTotalAmount(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pie-p1-threat-point">Your Outside Option (d1)</label>
                      <span className="font-mono font-bold text-blue-400">${pieP1ThreatPoint.toFixed(1)}</span>
                    </div>
                    <input
                      id="whatif-pie-p1-threat-point" aria-valuetext={`$${pieP1ThreatPoint.toFixed(1)}`}
                      type="range" min="0" max="4" step="0.5" value={pieP1ThreatPoint}
                      onChange={e => setPieP1ThreatPoint(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pie-p2-threat-point">Rival's Threat Option (d2)</label>
                      <span className="font-mono font-bold text-amber-400">${pieP2ThreatPoint.toFixed(1)}</span>
                    </div>
                    <input
                      id="whatif-pie-p2-threat-point" aria-valuetext={`$${pieP2ThreatPoint.toFixed(1)}`}
                      type="range" min="0" max="4" step="0.5" value={pieP2ThreatPoint}
                      onChange={e => setPieP2ThreatPoint(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pie-p1-power">Your Bargaining Power (α)</label>
                      <span className="font-mono font-bold text-emerald-400">{(pieP1Power * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      id="whatif-pie-p1-power" aria-valuetext={`${(pieP1Power * 100).toFixed(0)}%`}
                      type="range" min="0.1" max="0.9" step="0.05" value={pieP1Power}
                      onChange={e => setPieP1Power(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Gains From Trade (Surplus):</span>
                    <span className="text-white font-bold">${netSurplus.toFixed(1)} net</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Your payoff</span>
                    <span className="text-blue-400 font-bold">${p1Share.toFixed(1)} (+${(p1Share - pieP1ThreatPoint).toFixed(1)} over threat)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Nash Product Value:</span>
                    <span className="text-emerald-400 font-bold">{nashProduct}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  The players first cover their outside options, then split the remainder in proportion to their bargaining power. If both options together exceed the pie, the players walk away with their outside options.
                </div>
              </div>
            );
          })()}

          {/* COSTLY SIGNALING (10) */}
          {game.id === 10 && (() => {
            const wageDelta = signalWageHigh - signalWageLow;
            const highTypeNetGain = wageDelta - signalCostHigh;
            const lowTypeNetGain = wageDelta - signalCostLow;
            const isSeparating = signalCostHigh < wageDelta && wageDelta < signalCostLow;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Spence Costly Signaling & Market Sorting</span>
                  <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded border ${
                    isSeparating ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-amber-950 text-amber-300 border-amber-800'
                  }`}>
                    {isSeparating ? '✓ Separating Equilibrium (Credible Signal)' : '⚠️ Pooling / Overcostly (Fails to Sort)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-signal-cost-high">Signal Cost (High Type)</label>
                      <span className="font-mono font-bold text-cyan-400">${signalCostHigh}k</span>
                    </div>
                    <input
                      id="whatif-signal-cost-high" aria-valuetext={`$${signalCostHigh} thousand`}
                      type="range" min="1" max="5" step="0.5" value={signalCostHigh}
                      onChange={e => setSignalCostHigh(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-signal-cost-low">Signal Cost (Low Type)</label>
                      <span className="font-mono font-bold text-rose-400">${signalCostLow}k</span>
                    </div>
                    <input
                      id="whatif-signal-cost-low" aria-valuetext={`$${signalCostLow} thousand`}
                      type="range" min="3" max="9" step="0.5" value={signalCostLow}
                      onChange={e => setSignalCostLow(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-signal-wage-high">High-Quality Wage</label>
                      <span className="font-mono font-bold text-emerald-400">${signalWageHigh}k</span>
                    </div>
                    <input
                      id="whatif-signal-wage-high" aria-valuetext={`$${signalWageHigh} thousand`}
                      type="range" min="5" max="12" step="1" value={signalWageHigh}
                      onChange={e => setSignalWageHigh(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-signal-wage-low">Low-Quality Wage</label>
                      <span className="font-mono font-bold text-slate-400">${signalWageLow}k</span>
                    </div>
                    <input
                      id="whatif-signal-wage-low" aria-valuetext={`$${signalWageLow} thousand`}
                      type="range" min="1" max="5" step="1" value={signalWageLow}
                      onChange={e => setSignalWageLow(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-slate-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className={`p-2.5 rounded-xl border ${highTypeNetGain > 0 ? 'bg-emerald-950/40 border-emerald-700 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    <span className="text-[10px] text-slate-400 block font-sans">High Type Incentive to Signal:</span>
                    <span className="font-bold">{highTypeNetGain > 0 ? `+${highTypeNetGain.toFixed(1)}k Profit (Signals)` : `${highTypeNetGain.toFixed(1)}k (Refuses to Signal)`}</span>
                  </div>
                  <div className={`p-2.5 rounded-xl border ${lowTypeNetGain < 0 ? 'bg-emerald-950/40 border-emerald-700 text-emerald-300' : 'bg-rose-950/40 border-rose-700 text-rose-300'}`}>
                    <span className="text-[10px] text-slate-400 block font-sans">Low Type Mimicking Incentive:</span>
                    <span className="font-bold">{lowTypeNetGain < 0 ? `${lowTypeNetGain.toFixed(1)}k Loss (Cannot Mimic)` : `+${lowTypeNetGain.toFixed(1)}k Profit (Mimics High Type!)`}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  {isSeparating ? (
                    <span>
                      ✓ <strong>Spence Single-Crossing Property Satisfied:</strong> Because the diploma is cheaper for high-productivity workers (${signalCostHigh}k) than low-productivity workers (${signalCostLow}k), high types willingly signal while low types cannot afford to mimic. The signal successfully solves asymmetric information!
                    </span>
                  ) : (
                    <span>
                      ⚠️ <strong>Signaling Breakdown:</strong> Either the wage gap is too small to cover the signal cost for high types, or the cost is too cheap so low types mimic, turning the diploma into an uninformative credential pool.
                    </span>
                  )}
                </div>
              </div>
            );
          })()}

          {/* BEAUTY CONTEST (11) */}
          {game.id === 11 && (() => {
            const target23 = Math.round((2 / 3) * assumedClassAvg * 10) / 10;
            const dist = Math.abs(beautyGuess - target23);
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Keynesian Beauty Contest Reasoning Depth</span>
                  <span className="font-mono text-amber-400 font-bold">Target (2/3 Avg): {target23.toFixed(1)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-beauty-guess">Your Guess</label>
                      <span className="font-mono font-bold text-blue-400">{beautyGuess}</span>
                    </div>
                    <input
                      id="whatif-beauty-guess"
                      type="range" min="0" max="100" step="1" value={beautyGuess}
                      onChange={e => setBeautyGuess(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-assumed-class-avg">Assumed Group Average</label>
                      <span className="font-mono font-bold text-amber-400">{assumedClassAvg}</span>
                    </div>
                    <input
                      id="whatif-assumed-class-avg"
                      type="range" min="0" max="100" step="1" value={assumedClassAvg}
                      onChange={e => setAssumedClassAvg(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  Your error distance is <strong className="text-white font-mono">{dist.toFixed(1)}</strong> units.
                  Level-k reasoning staircase: Level 0 = 50 → Level 1 = 33.3 → Level 2 = 22.2 → Level 3 = 14.8 → ∞ = 0 (Unique Nash Equilibrium).
                </div>
              </div>
            );
          })()}

          {/* PUBLIC GOODS & COMMONS (12) */}
          {game.id === 12 && (() => {
            const { total, myPayoff, peerPayoff, privateReturn, sharedReturn } = publicPool(myContr, peerAvgContr, publicMultiplier);
            const freeRideDominant = privateReturn < 1;

            return (
              <div className="space-y-4 bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                {/* Header Strip with Live Metric Chips */}
                <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Sharing the public pool</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      freeRideDominant ? 'bg-rose-950 text-rose-300 border-rose-800' : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}>
                      {freeRideDominant ? 'Keeping pays more' : privateReturn === 1 ? 'Same personal payoff' : 'Giving pays more'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-emerald-400 font-bold">You: {myPayoff.toFixed(1)} pts</span>
                    <span className="text-xs font-mono text-slate-400">Peer: {peerPayoff.toFixed(1)} pts</span>
                  </div>
                </div>

                {/* 2-Column Visual Stage + Direct Scrubbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-6 rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3 text-sm">
                    <h4 className="font-semibold text-white">Where the points come from</h4>
                    <p className="text-slate-300">You each start with 20 tokens. The {total} tokens in the pool become {(total * publicMultiplier).toFixed(1)} points, split equally.</p>
                    {[
                      { name: 'You', kept: 20 - myContr, score: myPayoff },
                      { name: 'Peer', kept: 20 - peerAvgContr, score: peerPayoff },
                    ].map(({ name, kept, score }) => (
                      <div key={name} className="space-y-1.5">
                        <div className="flex justify-between font-semibold text-slate-100">
                          <span>{name}</span><span>{score.toFixed(1)} pts</span>
                        </div>
                        <div aria-hidden="true" className="flex overflow-hidden rounded-full h-2.5 bg-slate-800">
                          <span className="bg-sky-400" style={{ width: `${100 * kept / 60}%` }} />
                          <span className="bg-emerald-400" style={{ width: `${100 * sharedReturn / 60}%` }} />
                        </div>
                        <p className="text-xs"><span className="text-sky-300">{kept} kept</span> + <span className="text-emerald-300">{sharedReturn.toFixed(1)} from the pool</span></p>
                      </div>
                    ))}
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Contributions
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Scrub to alter return</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Your Contribution */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-my-contr" className="font-bold text-blue-300">Your Contribution</label>
                          <span className="font-mono font-black text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">{myContr} / 20 tokens</span>
                        </div>
                        <input
                          id="whatif-my-contr" aria-valuetext={`${myContr} of 20 tokens`}
                          type="range" min="0" max="20" step="1" value={myContr}
                          onChange={e => setMyContr(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Peer Contribution */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-peer-avg-contr" className="font-bold text-amber-300">Peer's Contribution</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">{peerAvgContr} / 20 tokens</span>
                        </div>
                        <input
                          id="whatif-peer-avg-contr" aria-valuetext={`${peerAvgContr} of 20 tokens`}
                          type="range" min="0" max="20" step="1" value={peerAvgContr}
                          onChange={e => setPeerAvgContr(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Public Multiplier */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-public-multiplier" className="font-bold text-emerald-300">Pool multiplier</label>
                          <span className="font-mono font-black text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">{publicMultiplier.toFixed(1)}x</span>
                        </div>
                        <input
                          id="whatif-public-multiplier" aria-valuetext={`${publicMultiplier.toFixed(1)}x`}
                          type="range" min="1.0" max="3.0" step="0.1" value={publicMultiplier}
                          onChange={e => setPublicMultiplier(parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Glanceable Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Per token</span>
                        <span className={`text-xs font-black ${privateReturn >= 1 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {privateReturn.toFixed(2)}x
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Pool</span>
                        <span className="text-xs font-black text-cyan-400">{total} tokens</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Combined score</span>
                        <span className="text-xs font-black text-emerald-400">{(myPayoff + peerPayoff).toFixed(1)} pts</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* REPEATED PD & DISCOUNT FACTOR (6) */}
          {game.id === 6 && (() => {
            // Payoffs: R=3, T=5, P=1, S=0
            // Grim Trigger sustains cooperation if: 3 / (1 - delta) >= 5 + (delta / (1 - delta)) * 1
            // 3/(1-d) >= 5 + d/(1-d) => 3 >= 5(1-d) + d => 3 >= 5 - 4d => 4d >= 2 => d >= 0.50
            const criticalDelta = 0.50;
            const sustainsCoop = discountDelta >= criticalDelta;
            const coopPresentVal = Math.round((3 / (1 - discountDelta)) * 10) / 10;
            const defectPresentVal = Math.round((5 + (discountDelta / (1 - discountDelta)) * 1) * 10) / 10;
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Repeated cooperation</span>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[10px] ${
                    sustainsCoop ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {sustainsCoop ? 'Cooperation can last' : 'Defecting once pays more'}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                    <label htmlFor="whatif-discount-delta">Continuation probability (δ)</label>
                    <span className="font-mono font-bold text-cyan-400">{(discountDelta * 100).toFixed(0)}% (δ = {discountDelta.toFixed(2)})</span>
                  </div>
                  <input
                    id="whatif-discount-delta" aria-valuetext={`${(discountDelta * 100).toFixed(0)}%`}
                    type="range" min="0.10" max="0.95" step="0.05" value={discountDelta}
                    onChange={e => setDiscountDelta(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Keep cooperating</span>
                    <span className="text-emerald-400 font-bold text-sm">{coopPresentVal} pts</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Defect once, then face punishment</span>
                    <span className="text-amber-400 font-bold text-sm">{defectPresentVal} pts</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  If the other player responds to a single defection by defecting forever, cooperation is worth at least as much when the chance of another round is 50% or higher.
                </p>
              </div>
            );
          })()}

          {/* STAG HUNT COORDINATION (13) */}
          {game.id === 13 && (() => {
            const S = stagRewardS;
            const H = hareRewardH;
            const p = partnerStagProb / 100;
            const expStag = p * S;
            const expHare = H;
            const riskDomThreshold = (H / S) * 100;
            const trustsStag = partnerStagProb * S >= H * 100;

            return (
              <div className="space-y-4 bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                {/* Header Strip with Live Metric Chips */}
                <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Stag Hunt Coordination: Payoff vs Risk Dominance</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      trustsStag ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {partnerStagProb * S === H * 100 ? 'Same expected score' : trustsStag ? 'Stag pays more' : 'Hare pays more'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-emerald-400 font-bold">E[Stag]: {expStag.toFixed(1)} pts</span>
                    <span className="text-xs font-mono text-amber-400 font-bold">E[Hare]: {expHare.toFixed(1)} pts</span>
                  </div>
                </div>

                {/* 2-Column Visual Stage + Direct Scrubbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: 2D Strategy Phase Space */}
                  <div className="lg:col-span-6 space-y-2">
                    <PhaseSpace2DVisualizer
                      r1Label="Stag"
                      r2Label="Hare"
                      c1Label="Stag"
                      c2Label="Hare"
                      a11={S} a12={0} a21={H} a22={H}
                      b11={S} b12={H} b21={0} b22={H}
                    />
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Payoff & Trust Scrubbers
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Scrub partner belief</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Stag Reward */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-stag-reward-s" className="font-bold text-emerald-300">Mutual Stag Reward (S)</label>
                          <span className="font-mono font-black text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">+{stagRewardS} pts</span>
                        </div>
                        <input
                          id="whatif-stag-reward-s" aria-valuetext={`+${stagRewardS} points`}
                          type="range" min="6" max="16" step="1" value={stagRewardS}
                          onChange={e => setStagRewardS(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                        />
                      </div>

                      {/* Safe Hare Reward */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-hare-reward-h" className="font-bold text-amber-300">Safe Hare Reward (H)</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">+{hareRewardH} pts</span>
                        </div>
                        <input
                          id="whatif-hare-reward-h" aria-valuetext={`+${hareRewardH} points`}
                          type="range" min="2" max="6" step="1" value={hareRewardH}
                          onChange={e => setHareRewardH(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Partner Trust Probability */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-partner-stag-prob" className="font-bold text-cyan-300">Belief Partner Plays Stag (p)</label>
                          <span className="font-mono font-black text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">{partnerStagProb}%</span>
                        </div>
                        <input
                          id="whatif-partner-stag-prob" aria-valuetext={`${partnerStagProb}%`}
                          type="range" min="0" max="100" step="5" value={partnerStagProb}
                          onChange={e => setPartnerStagProb(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Glanceable Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Trust Hurdle (p*)</span>
                        <span className="text-xs font-black text-white">{riskDomThreshold > 100 ? "Unreachable" : riskDomThreshold.toFixed(1) + "%"}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Expected Advantage</span>
                        <span className={`text-xs font-black ${expStag >= expHare ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {expStag >= expHare ? `+${(expStag - expHare).toFixed(1)} pts` : `-${(expHare - expStag).toFixed(1)} pts`}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Best reply</span>
                        <span className={`text-xs font-black ${trustsStag ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {partnerStagProb * S === H * 100 ? 'Either' : trustsStag ? 'Stag' : 'Hare'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* CONTINUOUS BERTRAND DUOPOLY PRICE WAR (14) */}
          {game.id === 14 && (() => {
            const mc = bertrandMC;
            let p1Profit = 0;
            let p2Profit = 0;
            let marketOutcome = '';

            if (bertrandP1 < bertrandP2) {
              const q = Math.max(0, 100 - bertrandP1);
              p1Profit = Math.round((bertrandP1 - mc) * q);
              p2Profit = 0;
              marketOutcome = `Firm 1 undercuts and captures 100% of demand ($${p1Profit} profit)`;
            } else if (bertrandP2 < bertrandP1) {
              const q = Math.max(0, 100 - bertrandP2);
              p2Profit = Math.round((bertrandP2 - mc) * q);
              p1Profit = 0;
              marketOutcome = `Firm 2 undercuts and captures 100% of demand ($${p2Profit} profit)`;
            } else {
              const q = Math.max(0, 100 - bertrandP1);
              p1Profit = Math.round(((bertrandP1 - mc) * q) / 2);
              p2Profit = p1Profit;
              marketOutcome = `Tied prices: 50/50 demand split ($${p1Profit} profit each)`;
            }

            const cartelProfitEach = 1012.5;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Continuous Bertrand Price Competition & Undercutting Dynamics</span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-blue-400 font-bold">P1: ${p1Profit}</span>
                    <span className="text-amber-400 font-bold">P2: ${p2Profit}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-bertrand-p1">Firm 1 Price (P1)</label>
                      <span className="font-mono font-bold text-blue-400">${bertrandP1}</span>
                    </div>
                    <input
                      id="whatif-bertrand-p1" aria-valuetext={`$${bertrandP1}`}
                      type="range" min="10" max="50" step="1" value={bertrandP1}
                      onChange={e => setBertrandP1(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-bertrand-p2">Firm 2 Price (P2)</label>
                      <span className="font-mono font-bold text-amber-400">${bertrandP2}</span>
                    </div>
                    <input
                      id="whatif-bertrand-p2" aria-valuetext={`$${bertrandP2}`}
                      type="range" min="10" max="50" step="1" value={bertrandP2}
                      onChange={e => setBertrandP2(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-bertrand-m-c">Marginal Cost (MC)</label>
                      <span className="font-mono font-bold text-rose-400">${bertrandMC}</span>
                    </div>
                    <input
                      id="whatif-bertrand-m-c" aria-valuetext={`$${bertrandMC}`}
                      type="range" min="5" max="25" step="1" value={bertrandMC}
                      onChange={e => setBertrandMC(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Current Status:</span>
                    <span className="text-white font-bold truncate block">{marketOutcome}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Bertrand-Nash Outcome:</span>
                    <span className="text-rose-400 font-bold">P* = ${mc} ($0 profit)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Cartel Monopoly Price:</span>
                    <span className="text-emerald-400 font-bold">P = $55 (+${cartelProfitEach}/firm)</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  The Bertrand Paradox demonstrates that with homogeneous goods and price competition, even just two competing firms drive prices all the way down to marginal cost (P = MC = ${mc}), destroying all economic profit. Any price above MC creates an irresistible unilateral incentive to undercut by $1 and steal 100% of the market.
                </div>
              </div>
            );
          })()}

          {/* HAWK-DOVE BRINKMANSHIP (15) */}
          {game.id === 15 && (() => {
            const V = hdResourceVal;
            const C = hdInjuryCost;
            const pHawkStar = Math.min(1, V / C);
            const pDoveStar = 1 - pHawkStar;
            const expPayoffMSNE = C > V ? (V * (C - V)) / (2 * C) : (V - C) / 2;
            const collisionProb = Math.round(Math.pow(pHawkStar, 2) * 100);

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Hawk-Dove Brinkmanship & Catastrophic Collision Risk</span>
                  <span className="font-mono text-amber-400 font-bold">
                    Equilibrium Hawk Rate: {(pHawkStar * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-hd-resource-val">Resource Value (V)</label>
                      <span className="font-mono font-bold text-emerald-400">+{hdResourceVal} pts</span>
                    </div>
                    <input
                      id="whatif-hd-resource-val" aria-valuetext={`+${hdResourceVal} points`}
                      type="range" min="4" max="14" step="1" value={hdResourceVal}
                      onChange={e => setHdResourceVal(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-hd-injury-cost">Collision / Injury Penalty (C)</label>
                      <span className="font-mono font-bold text-rose-400">-{hdInjuryCost} pts</span>
                    </div>
                    <input
                      id="whatif-hd-injury-cost" aria-valuetext={`-${hdInjuryCost} points`}
                      type="range" min="10" max="40" step="2" value={hdInjuryCost}
                      onChange={e => setHdInjuryCost(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Symmetric strategy</span>
                    <span className="text-white font-bold">{(pHawkStar * 100).toFixed(0)}% Hawk / {(pDoveStar * 100).toFixed(0)}% Dove</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Mutual Collision Risk:</span>
                    <span className="text-rose-400 font-bold">{collisionProb}% of encounters</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Expected score</span>
                    <span className="text-emerald-400 font-bold">{expPayoffMSNE.toFixed(1)} pts</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  {C > V ? 'In the symmetric mixed strategy, each player chooses Hawk with probability V divided by C. A higher injury cost makes fights less frequent.' : 'When the prize covers the cost of injury, choosing Hawk against another Hawk earns at least as much as Dove.'}
                </div>
              </div>
            );
          })()}

          {/* ULTIMATUM BARGAINING (16) */}
          {game.id === 16 && (() => {
            const offer = ultimatumPropose;
            const mao = ultimatumMAO;
            const { willAccept, proposer, responder } = ultimatumSplit(offer, mao);

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Splitting $10</span>
                  <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded border ${
                    willAccept ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}>
                    {willAccept ? 'Offer accepted' : 'Offer rejected'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-ultimatum-propose">Amount offered</label>
                      <span className="font-mono font-bold text-blue-400">${offer.toFixed(1)} / $10.0</span>
                    </div>
                    <input
                      id="whatif-ultimatum-propose" aria-valuetext={`$${offer.toFixed(1)}`}
                      type="range" min="0.5" max="9.5" step="0.5" value={ultimatumPropose}
                      onChange={e => setUltimatumPropose(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-ultimatum-m-a-o">Minimum the responder accepts</label>
                      <span className="font-mono font-bold text-amber-400">${mao.toFixed(1)}</span>
                    </div>
                    <input
                      id="whatif-ultimatum-m-a-o" aria-valuetext={`$${mao.toFixed(1)}`}
                      type="range" min="1.0" max="5.0" step="0.5" value={ultimatumMAO}
                      onChange={e => setUltimatumMAO(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Proposer gets</span>
                    <span className="text-white font-bold">${proposer.toFixed(2)}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Responder gets</span>
                    <span className="text-emerald-400 font-bold">${responder.toFixed(2)}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  The responder accepts any offer of at least ${mao.toFixed(2)}. Below that, both get $0. Try the minimum to keep the most while still reaching a deal.
                </div>
              </div>
            );
          })()}

          {/* MATCHING PENNIES (17) */}
          {game.id === 17 && (() => {
            const hBonus = penniesMatchH;
            const tBonus = penniesMatchT;
            const p2ProbH = Math.round((tBonus / (hBonus + tBonus)) * 100);
            const p1ProbH = 50;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Matching Pennies & The Mixed Strategy Invariance Paradox</span>
                  <span className="font-mono text-cyan-400 font-bold">
                    P2 Plays Heads: {p2ProbH}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pennies-match-h">Heads Match Payoff (Player 1)</label>
                      <span className="font-mono font-bold text-blue-400">+{penniesMatchH} pts</span>
                    </div>
                    <input
                      id="whatif-pennies-match-h" aria-valuetext={`+${penniesMatchH} points`}
                      type="range" min="1" max="6" step="1" value={penniesMatchH}
                      onChange={e => setPenniesMatchH(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-pennies-match-t">Tails Match Payoff (Player 1)</label>
                      <span className="font-mono font-bold text-amber-400">+{penniesMatchT} pts</span>
                    </div>
                    <input
                      id="whatif-pennies-match-t" aria-valuetext={`+${penniesMatchT} points`}
                      type="range" min="1" max="6" step="1" value={penniesMatchT}
                      onChange={e => setPenniesMatchT(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Player 1 (Matcher) Mixing:</span>
                    <span className="text-white font-bold">{p1ProbH}% Heads / {100 - p1ProbH}% Tails</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Player 2 (Mismatcher) Mixing:</span>
                    <span className="text-cyan-400 font-bold">{p2ProbH}% Heads / {100 - p2ProbH}% Tails</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  When a heads match pays Player 1 more, Player 2 chooses heads less often. This keeps Player 1 indifferent between heads and tails.
                </div>
              </div>
            );
          })()}

          {/* BATTLE OF THE SEXES (18) */}
          {game.id === 18 && (() => {
            const a = battleOperaA;
            const b = battleFootballB;
            const p1OperaProb = Math.round((b / (a + b)) * 100);
            const p2OperaProb = Math.round((a / (a + b)) * 100);
            const p1 = p1OperaProb / 100;
            const p2 = p2OperaProb / 100;
            const coordProb = Math.round((p1 * p2 + (1 - p1) * (1 - p2)) * 100);
            const clashProb = 100 - coordProb;
            const expPayoffEach = Math.round(((a * b) / (a + b)) * 10) / 10;

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Battle of the Sexes Coordination & Clash Breakdown</span>
                  <span className="font-mono text-purple-400 font-bold">
                    Clash Probability: {clashProb}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-battle-opera-a">Opera Favored Payoff (a)</label>
                      <span className="font-mono font-bold text-purple-400">+{battleOperaA} pts</span>
                    </div>
                    <input
                      id="whatif-battle-opera-a" aria-valuetext={`+${battleOperaA} points`}
                      type="range" min="2" max="6" step="1" value={battleOperaA}
                      onChange={e => setBattleOperaA(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-purple-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-battle-football-b">Football Favored Payoff (b)</label>
                      <span className="font-mono font-bold text-amber-400">+{battleFootballB} pts</span>
                    </div>
                    <input
                      id="whatif-battle-football-b" aria-valuetext={`+${battleFootballB} points`}
                      type="range" min="2" max="6" step="1" value={battleFootballB}
                      onChange={e => setBattleFootballB(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Coordination Rate:</span>
                    <span className="text-emerald-400 font-bold">{coordProb}% of rounds</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Clash Rate (0 pts):</span>
                    <span className="text-rose-400 font-bold">{clashProb}% of rounds</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Expected MSNE Payoff:</span>
                    <span className="text-white font-bold">{expPayoffEach} pts</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  If each person chooses independently, the pair misses each other about {clashProb}% of the time. Agreeing on either venue in advance avoids that risk.
                </div>
              </div>
            );
          })()}

          {/* THE TRUST GAME (19) */}
          {game.id === 19 && (() => {
            const sent = trustSentAmt;
            const mult = trustMultFactor;
            const tripledPot = sent * mult;
            const returnPct = trusteeReturnRate;
            const returned = Math.round((tripledPot * (returnPct / 100)) * 10) / 10;
            const investorFinal = Math.round((10 - sent + returned) * 10) / 10;
            const trusteeFinal = Math.round((tripledPot - returned) * 10) / 10;
            const surplusCreated = (mult - 1) * sent;
            const breakEvenRate = Math.round((1 / mult) * 100);

            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Berg-Dickhaut-McCabe Trust & Investment Surface</span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-blue-400 font-bold">Investor: {investorFinal} pts</span>
                    <span className="text-emerald-400 font-bold">Trustee: {trusteeFinal} pts</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-trust-sent-amt">Amount Invested (S)</label>
                      <span className="font-mono font-bold text-blue-400">{sent} / 10 pts</span>
                    </div>
                    <input
                      id="whatif-trust-sent-amt" aria-valuetext={`${sent} of 10 points`}
                      type="range" min="0" max="10" step="1" value={trustSentAmt}
                      onChange={e => setTrustSentAmt(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-trust-mult-factor">Investment Multiplier</label>
                      <span className="font-mono font-bold text-cyan-400">{trustMultFactor}x</span>
                    </div>
                    <input
                      id="whatif-trust-mult-factor" aria-valuetext={`${trustMultFactor}x`}
                      type="range" min="2" max="4" step="0.5" value={trustMultFactor}
                      onChange={e => setTrustMultFactor(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-trustee-return-rate">Trustee Return Rate</label>
                      <span className="font-mono font-bold text-emerald-400">{trusteeReturnRate}%</span>
                    </div>
                    <input
                      id="whatif-trustee-return-rate" aria-valuetext={`${trusteeReturnRate}%`}
                      type="range" min="0" max="100" step="5" value={trusteeReturnRate}
                      onChange={e => setTrusteeReturnRate(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Tripled Pot:</span>
                    <span className="text-cyan-400 font-bold">{tripledPot} pts</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Surplus Created:</span>
                    <span className="text-emerald-400 font-bold">+{surplusCreated} pts wealth</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Investor Break-Even:</span>
                    <span className="text-amber-400 font-bold">Return ≥ {breakEvenRate}%</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  Backward induction predicts zero investment: at the final node, a selfish trustee returns $0, so the investor sends $0. However, in lab experiments, humans send over 50% of their endowment because reciprocity and social multipliers generate net wealth (+{surplusCreated} pts) that both players share!
                </div>
              </div>
            );
          })()}

          {/* CENTIPEDE GAME (20) */}
          {game.id === 20 && (() => {
            const q = centipedePassProb / 100;
            const expN1 = 2.0;
            const expN3 = (1 - q) * 1 + q * 4;
            const expN5 = (1 - q) * 1 + q * (1 - q) * 3 + Math.pow(q, 2) * 6;
            const expTerm = (1 - q) * 1 + q * (1 - q) * 3 + Math.pow(q, 2) * (1 - q) * 5 + Math.pow(q, 3) * 6;
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex flex-wrap gap-x-2 justify-between items-center border-b border-slate-800 pb-2">
                  <label htmlFor="whatif-centipede-pass-prob" className="font-bold text-white text-sm">Chance the other player passes</label>
                  <span className="font-mono text-amber-400 font-bold">{centipedePassProb}%</span>
                </div>
                <input
                  id="whatif-centipede-pass-prob" aria-valuetext={`${centipedePassProb}%`}
                  type="range" min="0" max="100" step="5" value={centipedePassProb}
                  onChange={e => setCentipedePassProb(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                />
                <p className="text-sm text-slate-300">Your expected points if you move first. The other player has the same chance of passing each time. Six passes give you 6 points each.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Take on turn 1</span>
                    <span className="text-rose-400 font-bold">{expN1.toFixed(2)} pts</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Take on turn 3</span>
                    <span className="text-amber-400 font-bold">{expN3.toFixed(2)} pts</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Take on turn 5</span>
                    <span className="text-blue-400 font-bold">{expN5.toFixed(2)} pts</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Always pass</span>
                    <span className="text-emerald-400 font-bold">{expTerm.toFixed(2)} pts</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* COURNOT DUOPOLY (21) */}
          {game.id === 21 && (() => {
            // Cournot Best Responses: q1*(q2) = (A - c - q2) / 2
            const bestResponseQ1 = Math.max(0, (cournotDemandA - cournotCost - cournotQ2) / 2);
            const cournotNashQ = Math.max(0, (cournotDemandA - cournotCost) / 3);
            const marketP = Math.max(0, cournotDemandA - (cournotQ1 + cournotQ2));
            const myProfit = Math.round(cournotQ1 * (marketP - cournotCost));
            const rivalProfit = Math.round(cournotQ2 * (marketP - cournotCost));
            const atNash = Math.abs(cournotQ1 - cournotNashQ) <= 1.5 && Math.abs(cournotQ2 - cournotNashQ) <= 1.5;

            return (
              <div className="space-y-4 bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                {/* Header Strip with Live Metric Chips */}
                <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Cournot Quantity Duopoly & Reaction Cross</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      atNash ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-blue-950 text-blue-300 border-blue-800'
                    }`}>
                      {atNash ? '★ Cournot-Nash Fixed Point' : 'Disequilibrium Dynamics'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-blue-400 font-bold">P1 Profit: ${myProfit}</span>
                    <span className="text-xs font-mono text-amber-400 font-bold">P2 Profit: ${rivalProfit}</span>
                    <span className="text-xs font-mono text-cyan-300 font-bold">P: ${marketP.toFixed(1)}</span>
                  </div>
                </div>

                {/* 2-Column Visual Stage + Direct Scrubbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: Reaction Curves Visualizer */}
                  <div className="lg:col-span-6 space-y-2">
                    <ReactionFunctionVisualizer
                      q1={cournotQ1}
                      q2={cournotQ2}
                      cost={cournotCost}
                      demandA={cournotDemandA}
                      title="Best-Response Reaction Curves"
                    />
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Market & Output Scrubbers
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Drag to shift equilibrium</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Your Output */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-cournot-q1" className="font-bold text-blue-300">Your Output (q1)</label>
                          <span className="font-mono font-black text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">{cournotQ1} units</span>
                        </div>
                        <input
                          id="whatif-cournot-q1" aria-valuetext={`${cournotQ1} units`}
                          type="range" min="5" max="45" step="1" value={cournotQ1}
                          onChange={e => setCournotQ1(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Rival Output */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-cournot-q2" className="font-bold text-amber-300">Rival's Output (q2)</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">{cournotQ2} units</span>
                        </div>
                        <input
                          id="whatif-cournot-q2" aria-valuetext={`${cournotQ2} units`}
                          type="range" min="5" max="45" step="1" value={cournotQ2}
                          onChange={e => setCournotQ2(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Demand Intercept & Cost row */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800 space-y-1">
                          <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                            <label htmlFor="whatif-cournot-demand-a" className="font-bold text-cyan-300">Demand A</label>
                            <span className="font-mono text-cyan-400 font-bold">{cournotDemandA}</span>
                          </div>
                          <input
                            id="whatif-cournot-demand-a"
                            type="range" min="60" max="140" step="5" value={cournotDemandA}
                            onChange={e => setCournotDemandA(parseInt(e.target.value, 10))}
                            className="w-full h-1.5 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                          />
                        </div>
                        <div className="bg-slate-950/70 p-2 rounded-lg border border-slate-800 space-y-1">
                          <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                            <label htmlFor="whatif-cournot-cost" className="font-bold text-rose-300">Marginal Cost</label>
                            <span className="font-mono text-rose-400 font-bold">${cournotCost}</span>
                          </div>
                          <input
                            id="whatif-cournot-cost" aria-valuetext={`$${cournotCost}`}
                            type="range" min="0" max="30" step="2" value={cournotCost}
                            onChange={e => setCournotCost(parseInt(e.target.value, 10))}
                            className="w-full h-1.5 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Glanceable Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Nash Quantity</span>
                        <span className="text-xs font-black text-emerald-400">{cournotNashQ.toFixed(1)} u</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Best Response</span>
                        <span className="text-xs font-black text-cyan-400">{bestResponseQ1.toFixed(1)} u</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Market Price</span>
                        <span className="text-xs font-black text-amber-400">${marketP.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* HOTELLING BEACH (22) */}
          {game.id === 22 && (() => {
            const { midpoint, p1Share, p2Share } = beachShares(hotellingX1, hotellingX2);
            const together = hotellingX1 === hotellingX2;
            const atMinimumDiff = together && hotellingX1 === 50;

            return (
              <div className="space-y-4 bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                {/* Header Strip with Live Metric Chips */}
                <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Hotelling Linear City & Spatial Competition</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      atMinimumDiff ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-blue-950 text-blue-300 border-blue-800'
                    }`}>
                      {atMinimumDiff ? 'Both at the center' : together ? 'Same location, equal split' : 'Different locations'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-blue-400 font-bold">You: {p1Share.toFixed(1)}%</span>
                    <span className="text-xs font-mono text-amber-400 font-bold">Rival: {p2Share.toFixed(1)}%</span>
                  </div>
                </div>

                {/* 2-Column Visual Stage + Direct Scrubbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: Territory Strip Visualizer */}
                  <div className="lg:col-span-6 space-y-2">
                    <TerritoryStripVisualizer
                      pos1={hotellingX1}
                      pos2={hotellingX2}
                      label1="Your Cart"
                      label2="Rival Cart"
                      title="Beachfront Catchment & Customer Split"
                    />
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Cart locations
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Position 0 to 100 km</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Your Location */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-hotelling-x1" className="font-bold text-blue-300">Your Location (x1)</label>
                          <span className="font-mono font-black text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">{hotellingX1} km</span>
                        </div>
                        <input
                          id="whatif-hotelling-x1" aria-valuetext={`${hotellingX1} km`}
                          type="range" min="0" max="100" step="1" value={hotellingX1}
                          onChange={e => setHotellingX1(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Rival Location */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-hotelling-x2" className="font-bold text-amber-300">Rival's Location (x2)</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">{hotellingX2} km</span>
                        </div>
                        <input
                          id="whatif-hotelling-x2" aria-valuetext={`${hotellingX2} km`}
                          type="range" min="0" max="100" step="1" value={hotellingX2}
                          onChange={e => setHotellingX2(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Glanceable Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Boundary</span>
                        <span className="text-xs font-black text-cyan-400">{together ? 'Shared' : midpoint.toFixed(1) + ' km'}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Nash Center</span>
                        <span className="text-xs font-black text-emerald-400">50.0 km</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Share difference</span>
                        <span className={`text-xs font-black ${p1Share >= 50 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {p1Share > p2Share ? '+' : ''}{(p1Share - p2Share).toFixed(1)} pp
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* COLONEL BLOTTO (23) */}
          {game.id === 23 && (() => {
            const myAllocC = Math.max(0, 100 - blottoA - blottoB);
            const winA = blottoA > botBlottoA ? 1 : blottoA < botBlottoA ? 0 : 0.5;
            const winB = blottoB > botBlottoB ? 1 : blottoB < botBlottoB ? 0 : 0.5;
            const winC = myAllocC > botBlottoC ? 1 : myAllocC < botBlottoC ? 0 : 0.5;
            const totalWins = [winA, winB, winC].filter(result => result === 1).length;
            const totalLosses = [winA, winB, winC].filter(result => result === 0).length;
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Battle for three fronts</span>
                  <span className={`font-semibold text-sm ${totalWins >= 2 ? 'text-emerald-400' : totalLosses >= 2 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {totalWins >= 2 ? 'You win' : totalLosses >= 2 ? 'Rival wins' : 'Draw'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-blotto-a">Front A (vs {botBlottoA})</label>
                      <span className="font-mono font-bold text-blue-400">{blottoA}</span>
                    </div>
                    <input
                      id="whatif-blotto-a"
                      type="range" min="0" max="100" step="1" value={blottoA}
                      onChange={e => {
                        const newA = parseInt(e.target.value, 10);
                        setBlottoA(newA);
                        if (newA + blottoB > 100) setBlottoB(100 - newA);
                      }}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-blotto-b">Front B (vs {botBlottoB})</label>
                      <span className="font-mono font-bold text-blue-400">{blottoB}</span>
                    </div>
                    <input
                      id="whatif-blotto-b"
                      type="range" min="0" max={100 - blottoA} step="1" value={blottoB}
                      onChange={e => {
                        const newB = parseInt(e.target.value, 10);
                        setBlottoB(newB);
                      }}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px]">
                      <span>Front C (vs {botBlottoC}):</span>
                      <span className="font-mono font-bold text-blue-400">{myAllocC}</span>
                    </div>
                    <div className="p-2 text-center bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-300">
                      100 − {blottoA} − {blottoB} = {myAllocC} left for C
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className={`p-2 rounded-xl border ${winA === 1 ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    Front A: {blottoA} vs {botBlottoA} ({winA === 1 ? 'Won' : winA === 0.5 ? 'Tie' : 'Lost'})
                  </div>
                  <div className={`p-2 rounded-xl border ${winB === 1 ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    Front B: {blottoB} vs {botBlottoB} ({winB === 1 ? 'Won' : winB === 0.5 ? 'Tie' : 'Lost'})
                  </div>
                  <div className={`p-2 rounded-xl border ${winC === 1 ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                    Front C: {myAllocC} vs {botBlottoC} ({winC === 1 ? 'Won' : winC === 0.5 ? 'Tie' : 'Lost'})
                  </div>
                </div>
              </div>
            );
          })()}

          {/* COMMON-VALUE OIL LEASE (24) */}
          {game.id === 24 && (() => {
            const { outcome, profit } = auctionPreview(cvTrueV, cvMyBid, cvRivalBid, false);
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex flex-wrap gap-2 justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-semibold text-white text-sm">Oil lease</span>
                  <span className={`font-semibold text-sm ${profit > 0 ? 'text-emerald-300' : profit < 0 ? 'text-rose-300' : 'text-slate-200'}`}>
                    {outcome} · {outcome === 'Tied' ? 'Average profit' : 'Profit'} {profitText(profit)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-cv-true-v">True Value V</label>
                      <span className="font-mono font-bold text-amber-400">${cvTrueV}</span>
                    </div>
                    <input
                      id="whatif-cv-true-v" aria-valuetext={`$${cvTrueV}`}
                      type="range" min="20" max="80" step="1" value={cvTrueV}
                      onChange={e => setCvTrueV(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-cv-player-signal">Your Signal</label>
                      <span className="font-mono font-bold text-cyan-400">${cvPlayerSignal}</span>
                    </div>
                    <input
                      id="whatif-cv-player-signal" aria-valuetext={`$${cvPlayerSignal}`}
                      type="range" min="10" max="90" step="1" value={cvPlayerSignal}
                      onChange={e => setCvPlayerSignal(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-cv-my-bid">Your Sealed Bid</label>
                      <span className="font-mono font-bold text-blue-400">${cvMyBid}</span>
                    </div>
                    <input
                      id="whatif-cv-my-bid" aria-valuetext={`$${cvMyBid}`}
                      type="range" min="10" max="90" step="1" value={cvMyBid}
                      onChange={e => setCvMyBid(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-cv-rival-bid">Rival's Bid</label>
                      <span className="font-mono font-bold text-rose-400">${cvRivalBid}</span>
                    </div>
                    <input
                      id="whatif-cv-rival-bid" aria-valuetext={`$${cvRivalBid}`}
                      type="range" min="10" max="90" step="1" value={cvRivalBid}
                      onChange={e => setCvRivalBid(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
                <p className="p-3 bg-slate-900 rounded-xl text-sm text-slate-300">
                  Your signal of ${cvPlayerSignal} is an estimate. Both players are bidding for a lease worth ${cvTrueV}.
                  The winner pays their own bid. Equal bids give each player half the profit or loss on average.
                </p>
              </div>
            );
          })()}

          {/* DOLLAR AUCTION (25) */}
          {game.id === 25 && (() => {
            const tie = dollarP1Bid === dollarP2Bid;
            const p1Profit = (tie ? 0.5 : dollarP1Bid > dollarP2Bid ? 1 : 0) - dollarP1Bid;
            const p2Profit = (tie ? 0.5 : dollarP2Bid > dollarP1Bid ? 1 : 0) - dollarP2Bid;
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex flex-wrap gap-2 justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">The Dollar Auction Escalation Ladder</span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className={`font-bold ${p1Profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      You · {profitText(p1Profit)}
                    </span>
                    <span className={`font-bold ${p2Profit >= 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                      Rival · {profitText(p2Profit)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-dollar-p1-bid">Your Bid</label>
                      <span className="font-mono font-bold text-blue-400">${dollarP1Bid.toFixed(2)}</span>
                    </div>
                    <input
                      id="whatif-dollar-p1-bid" aria-valuetext={`$${dollarP1Bid.toFixed(2)}`}
                      type="range" min="0.10" max="2.50" step="0.10" value={dollarP1Bid}
                      onChange={e => setDollarP1Bid(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-dollar-p2-bid">Rival's Escalated Bid</label>
                      <span className="font-mono font-bold text-rose-400">${dollarP2Bid.toFixed(2)}</span>
                    </div>
                    <input
                      id="whatif-dollar-p2-bid" aria-valuetext={`$${dollarP2Bid.toFixed(2)}`}
                      type="range" min="0.10" max="2.50" step="0.10" value={dollarP2Bid}
                      onChange={e => setDollarP2Bid(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
                <p className="p-3 bg-slate-900 rounded-xl text-sm text-slate-300">
                  Both players pay their bids. {tie ? 'Equal bids split the dollar, so each player receives $0.50 before paying.'
                    : 'The higher bidder collects $1. Even the winner loses money when the winning bid exceeds $1.'}
                </p>
              </div>
            );
          })()}

          {/* TRAVELER'S DILEMMA (26) */}
          {game.id === 26 && (() => {
            let p1Payoff = travelerClaim1;
            let p2Payoff = travelerClaim2;
            if (travelerClaim1 < travelerClaim2) {
              p1Payoff = travelerClaim1 + travelerRewardR;
              p2Payoff = travelerClaim1 - travelerRewardR;
            } else if (travelerClaim2 < travelerClaim1) {
              p1Payoff = travelerClaim2 - travelerRewardR;
              p2Payoff = travelerClaim2 + travelerRewardR;
            }
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">Traveler's Dilemma & Basu Paradox</span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-emerald-400 font-bold">You: ${p1Payoff.toFixed(0)}</span>
                    <span className="text-slate-400">Rival: ${p2Payoff.toFixed(0)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-traveler-claim1">Your Claim</label>
                      <span className="font-mono font-bold text-blue-400">${travelerClaim1}</span>
                    </div>
                    <input
                      id="whatif-traveler-claim1" aria-valuetext={`$${travelerClaim1}`}
                      type="range" min="2" max="100" step="1" value={travelerClaim1}
                      onChange={e => setTravelerClaim1(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-traveler-claim2">Rival Claim</label>
                      <span className="font-mono font-bold text-amber-400">${travelerClaim2}</span>
                    </div>
                    <input
                      id="whatif-traveler-claim2" aria-valuetext={`$${travelerClaim2}`}
                      type="range" min="2" max="100" step="1" value={travelerClaim2}
                      onChange={e => setTravelerClaim2(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                      <label htmlFor="whatif-traveler-reward-r">Bonus / Penalty (R)</label>
                      <span className="font-mono font-bold text-emerald-400">±${travelerRewardR}</span>
                    </div>
                    <input
                      id="whatif-traveler-reward-r" aria-valuetext={`±$${travelerRewardR}`}
                      type="range" min="1" max="10" step="1" value={travelerRewardR}
                      onChange={e => setTravelerRewardR(parseInt(e.target.value, 10))}
                      className="w-full h-2 bg-slate-800 rounded accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                  If both players claim the same amount, each gets that amount. For unequal claims, start with the lower claim. Add the bonus for the lower claimant and subtract it for the other.
                </div>
              </div>
            );
          })()}

          {/* RENEWABLE OCEAN FISHERY (27) */}
          {game.id === 27 && (() => {
            const totalEffort = fisheryEffortP1 + fisheryEffortP2;
            const stockRemaining = fisheryStock(totalEffort, carryingCapacity);
            const catchPerBoat = stockRemaining * 0.4;
            const boatOperatingCost = 8;
            const p1NetProfit = Math.round(fisheryEffortP1 * (catchPerBoat - boatOperatingCost));
            const p2NetProfit = Math.round(fisheryEffortP2 * (catchPerBoat - boatOperatingCost));
            const stockHealthPct = Math.round((stockRemaining / carryingCapacity) * 100);
            const isSustainable = totalEffort <= 6;

            return (
              <div className="space-y-4 bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                {/* Header Strip with Live Metric Chips */}
                <div className="flex justify-between items-center flex-wrap gap-2 border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">Fish stock and fleet profits</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                      isSustainable ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-rose-950 text-rose-300 border-rose-800'
                    }`}>
                      {isSustainable ? 'Within limit' : 'Above limit'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold ${p1NetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      You: ${p1NetProfit}
                    </span>
                    <span className="text-xs font-mono text-slate-400">Rival: ${p2NetProfit}</span>
                    <span className={`text-xs font-mono font-bold ${stockHealthPct > 35 ? 'text-cyan-400' : 'text-rose-400'}`}>
                      Stock: {stockHealthPct}%
                    </span>
                  </div>
                </div>

                {/* 2-Column Visual Stage + Direct Scrubbers */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: Commons Logistic Growth & Harvest Visualizer */}
                  <div className="lg:col-span-6 space-y-2">
                    <CommonsResourceVisualizer
                      effortP1={fisheryEffortP1}
                      effortP2={fisheryEffortP2}
                      carryingCapacity={carryingCapacity}
                      title="Fish left after this season"
                    />
                  </div>

                  {/* Right: Direct Scrubbing Sliders & Metric Chips */}
                  <div className="lg:col-span-6 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Fleet Effort Scrubbers
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Trawler boats launched</span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {/* Your Fleet */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-fishery-effort-p1" className="font-bold text-blue-300">Your Fleet</label>
                          <span className="font-mono font-black text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">{fisheryEffortP1} trawlers</span>
                        </div>
                        <input
                          id="whatif-fishery-effort-p1" aria-valuetext={`${fisheryEffortP1} trawlers`}
                          type="range" min="0" max="10" step="1" value={fisheryEffortP1}
                          onChange={e => setFisheryEffortP1(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-blue-500 cursor-pointer"
                        />
                      </div>

                      {/* Rival Fleet */}
                      <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex flex-wrap gap-x-2 justify-between items-center text-xs">
                          <label htmlFor="whatif-fishery-effort-p2" className="font-bold text-amber-300">Rival Fleet</label>
                          <span className="font-mono font-black text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">{fisheryEffortP2} trawlers</span>
                        </div>
                        <input
                          id="whatif-fishery-effort-p2" aria-valuetext={`${fisheryEffortP2} trawlers`}
                          type="range" min="0" max="10" step="1" value={fisheryEffortP2}
                          onChange={e => setFisheryEffortP2(parseInt(e.target.value, 10))}
                          className="w-full h-2 bg-slate-800 rounded accent-amber-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Glanceable Metric Chips */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-center font-mono">
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Total Effort</span>
                        <span className="text-xs font-black text-white">{totalEffort} boats</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Remaining Biomass</span>
                        <span className={`text-xs font-black ${stockRemaining < 25 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {stockRemaining} tons
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                        <span className="text-[9px] text-slate-400 block font-sans">Revenue per boat</span>
                        <span className="text-xs font-black text-cyan-400">${catchPerBoat.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* MARKET FOR LEMONS (28) */}
          {game.id === 28 && (() => {
            const { avgQuality, buyerValue, buyerProfit, sellerShare } = carMarket(lemonBuyerPrice);
            return (
              <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white text-sm">The market for used cars</span>
                  <span className={`font-mono font-bold ${buyerProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    Buyer profit per car {sellerShare ? profitText(buyerProfit) : 'n/a'}
                  </span>
                </div>
                <div>
                  <div className="flex flex-wrap gap-x-2 justify-between text-xs">
                    <label htmlFor="whatif-lemon-buyer-price">Buyer Offer Price</label>
                    <span className="font-mono font-bold text-cyan-400">${lemonBuyerPrice.toLocaleString()}</span>
                  </div>
                  <input
                    id="whatif-lemon-buyer-price" aria-valuetext={`$${lemonBuyerPrice.toLocaleString()}`}
                    type="range" min="1000" max="9000" step="250" value={lemonBuyerPrice}
                    onChange={e => setLemonBuyerPrice(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-slate-800 rounded accent-cyan-500 cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Average seller value</span>
                    <span className="text-white font-bold">{avgQuality === null ? 'No trade' : '$' + avgQuality.toFixed(0)}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Average buyer value</span>
                    <span className="text-emerald-400 font-bold">{buyerValue === null ? 'No trade' : '$' + buyerValue.toFixed(0)}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-sans">Sellers willing to sell</span>
                    <span className="text-amber-400 font-bold">{(sellerShare * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  Seller values are evenly spread from $2,000 to $8,000. Each car is worth 20% more to the buyer than to its seller. The buyer makes one offer without seeing the car’s quality.
                </p>
              </div>
            );
          })()}

          {/* Go deeper: Formal Equilibrium Proof & Analytical Assumptions */}
          <WhatIfMathProofExpander
            gameId={game.id}
            gameTitle={game.title}
          />
        </div>
      )}
    </div>
  );
};
