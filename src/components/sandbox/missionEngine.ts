// Mission Engine for the What-If Laboratory
// Provides prominent guiding questions, challenge goals, automated solution evaluations,
// and plain-language verdicts for all 28 curriculum games + custom matrix tool.

export interface MissionVerdict {
  isSolved: boolean;
  statusText: string;
  verdictHeadline: string;
  explanation: string;
  welfareChangeText?: string;
  isParetoOptimal?: boolean;
}

export interface GameMission {
  gameId: number;
  guidingQuestion: string;
  challengeGoal: string;
  targetMetricName: string;
}

export const GAME_MISSIONS: Record<number, GameMission> = {
  1: {
    gameId: 1,
    guidingQuestion: "When is it safe for both players to cooperate?",
    challengeGoal: "Raise the reward for cooperation until neither player gains by defecting alone.",
    targetMetricName: "Equilibrium Stability"
  },
  2: {
    gameId: 2,
    guidingQuestion: "When will a rival enter this market?",
    challengeGoal: "Compare Launch and Wait. Raise the entry cost and watch the rival’s response.",
    targetMetricName: "First-Mover Monopoly Capture"
  },
  3: {
    gameId: 3,
    guidingQuestion: "Can price matching remove the incentive to cut prices?",
    challengeGoal: "Switch matching on and off. Compare the profit from a price cut with keeping the high price.",
    targetMetricName: "Price War Neutralization"
  },
  4: {
    gameId: 4,
    guidingQuestion: "Which day brings the most shoppers?",
    challengeGoal: "Change Friday’s share of traffic and compare it with Monday and Wednesday.",
    targetMetricName: "Schedule Coordination"
  },
  5: {
    gameId: 5,
    guidingQuestion: "Is it worth building extra capacity to keep a rival out?",
    challengeGoal: "Turn the investment on and off, then increase its cost and compare your payoffs.",
    targetMetricName: "Credible Entry Deterrence"
  },
  6: {
    gameId: 6,
    guidingQuestion: "How likely must another round be to make cooperation worthwhile?",
    challengeGoal: "Move the chance of continuing through 50%. Compare cooperating with defecting once.",
    targetMetricName: "Repeat Cooperation Stability"
  },
  7: {
    gameId: 7,
    guidingQuestion: "When could a different bid cost you money in a second-price auction?",
    challengeGoal: "Set your bid to your value, then move the rival’s bid above and below it.",
    targetMetricName: "Truthful bidding"
  },
  8: {
    gameId: 8,
    guidingQuestion: "How much can you earn against this rival in a first-price auction?",
    challengeGoal: "Hold the rival’s bid fixed. Try matching it, then bidding $0.50 more.",
    targetMetricName: "Profit at this rival bid"
  },
  9: {
    gameId: 9,
    guidingQuestion: "Who gets more of the pie?",
    challengeGoal: "Give one player a better outside option, then change their bargaining power.",
    targetMetricName: "Generalized Nash Surplus"
  },
  10: {
    gameId: 10,
    guidingQuestion: "When does a credential help employers tell applicants apart?",
    challengeGoal: "Compare the wage increase with the cost of studying for each type of worker.",
    targetMetricName: "Separating Equilibrium"
  },
  11: {
    gameId: 11,
    guidingQuestion: "Where is the target if the group changes its guesses?",
    challengeGoal: "Change the group average. Aim for two thirds of it and check your distance.",
    targetMetricName: "Level-k Convergence"
  },
  12: {
    gameId: 12,
    guidingQuestion: "When does contributing help your own score?",
    challengeGoal: "Hold the other contribution fixed. Add one token with the multiplier below, at and above 2.",
    targetMetricName: "Public Welfare Optimization"
  },
  13: {
    gameId: 13,
    guidingQuestion: "How much trust makes hunting stag worthwhile?",
    challengeGoal: "Raise the chance your partner hunts stag until it pays at least as much as hare.",
    targetMetricName: "Payoff Dominance Coordination"
  },
  14: {
    gameId: 14,
    guidingQuestion: "What happens if you price just below your rival?",
    challengeGoal: "Start with equal prices. Lower one price and compare profits against the cost per unit.",
    targetMetricName: "Operating Margin Protection"
  },
  15: {
    gameId: 15,
    guidingQuestion: "How does the cost of a fight change the choice between Hawk and Dove?",
    challengeGoal: "Raise the injury cost above the value of the prize. Watch the chance of a collision.",
    targetMetricName: "Anti-Brinkmanship Stability"
  },
  16: {
    gameId: 16,
    guidingQuestion: "What is the smallest offer the responder will accept?",
    challengeGoal: "Try offering exactly their minimum, then $0.50 less. Compare both payoffs.",
    targetMetricName: "Fairness Acceptance"
  },
  17: {
    gameId: 17,
    guidingQuestion: "Whose strategy changes when a match pays more?",
    challengeGoal: "Increase the reward for matching heads. Compare both players’ chances of choosing heads.",
    targetMetricName: "Minimax Exploitation Defense"
  },
  18: {
    gameId: 18,
    guidingQuestion: "How often do two people with different preferences meet?",
    challengeGoal: "Vary the two rewards and compare the chances of meeting and missing each other.",
    targetMetricName: "Coordination Success"
  },
  19: {
    gameId: 19,
    guidingQuestion: "How much must your partner return to make trust pay?",
    challengeGoal: "Send some money. Adjust the return rate until you recover what you sent.",
    targetMetricName: "Trust Gain Realization"
  },
  20: {
    gameId: 20,
    guidingQuestion: "When does passing pay off?",
    challengeGoal: "Each Pass gives both players 1 point. Take ends the project with 2 extra points for the taker. Compare your plans below.",
    targetMetricName: "Reciprocal Welfare Multiplication"
  },
  21: {
    gameId: 21,
    guidingQuestion: "What is your most profitable output for a given rival output?",
    challengeGoal: "Move the rival’s quantity. Compare your best response with the quantity where both firms are best responding.",
    targetMetricName: "Cournot Oligopoly Balance"
  },
  22: {
    gameId: 22,
    guidingQuestion: "Why do vendors move toward the middle of the beach?",
    challengeGoal: "Put both carts at 25 km. Move one toward the middle, then try starting both at 50 km.",
    targetMetricName: "Median Location Equilibrium"
  },
  23: {
    gameId: 23,
    guidingQuestion: "How can you beat a rival who splits 100 troops between two fronts?",
    challengeGoal: "Change fronts A and B. The rest go to C. Try to win two fronts against 50, 50 and 0.",
    targetMetricName: "Blotto Front Concentration"
  },
  24: {
    gameId: 24,
    guidingQuestion: "Can you win the lease and still lose money?",
    challengeGoal: "Compare the survey signal with the true value, then vary your bid.",
    targetMetricName: "Net profit"
  },
  25: {
    gameId: 25,
    guidingQuestion: "Can winning a dollar leave you worse off?",
    challengeGoal: "Try matching the rival’s bid, then going above $1. Both players pay their bids.",
    targetMetricName: "Escalation Trap Prevention"
  },
  26: {
    gameId: 26,
    guidingQuestion: "When does claiming less earn you more?",
    challengeGoal: "Start with equal claims. Lower yours by $1, then vary the bonus and penalty.",
    targetMetricName: "Undercutting Neutralization"
  },
  27: {
    gameId: 27,
    guidingQuestion: "What happens to your catch when both fleets expand?",
    challengeGoal: "Compare the remaining stock and each fleet’s profit with six boats in total, then add one.",
    targetMetricName: "Sustainable Yield Equilibrium"
  },
  28: {
    gameId: 28,
    guidingQuestion: "Does paying more for a used car help the buyer?",
    challengeGoal: "Raise the offer. Compare the share of sellers willing to sell with the buyer’s average profit.",
    targetMetricName: "Adverse Selection Prevention"
  },
  999: {
    gameId: 999,
    guidingQuestion: "When would neither player want to change their move?",
    challengeGoal: "Edit a payoff, then check where both players are making their best response.",
    targetMetricName: "Nash Equilibrium Alignment"
  }
};

export type BidOutcome = 'Won' | 'Tied' | 'Outbid';

// A two-bidder illustration with a fixed rival. Ties use each bidder's expected
// payoff under an equal chance of winning. The sale price is the winner's price.
export function auctionPreview(value: number, bid: number, rival: number, secondPrice: boolean) {
  const outcome: BidOutcome = bid === rival ? 'Tied' : bid > rival ? 'Won' : 'Outbid';
  const price = secondPrice ? Math.min(bid, rival) : Math.max(bid, rival);
  const fraction = outcome === 'Won' ? 1 : outcome === 'Tied' ? 0.5 : 0;
  const profit = fraction ? (value - price) * fraction : 0;
  return { outcome, price, profit };
}

export function profitText(profit: number): string {
  return `${profit < 0 ? '−' : profit > 0 ? '+' : ''}$${Math.abs(profit).toFixed(2)}`;
}

export function auctionBids(value: number, rival: number, secondPrice: boolean, cap = 12) {
  return Array.from({ length: Math.floor(cap * 2) + 1 }, (_, i) => {
    const bid = i / 2;
    return { bid, ...auctionPreview(value, bid, rival, secondPrice) };
  });
}

function privateAuctionVerdict(value: number, bid: number, rival: number, secondPrice: boolean): MissionVerdict {
  const { profit, outcome } = auctionPreview(value, bid, rival, secondPrice);
  if (secondPrice) {
    const truthful = auctionPreview(value, value, rival, true).profit;
    if (bid === value) return {
      isSolved: true,
      statusText: 'Truthful bid',
      verdictHeadline: 'Bidding your value is weakly dominant',
      explanation: 'For every rival bid, bidding your value earns at least as much as any other bid. Other bids can earn the same amount.',
    };
    const overbid = bid > value;
    const same = profit === truthful;
    return {
      isSolved: false,
      statusText: overbid ? 'Above your value' : 'Below your value',
      verdictHeadline: same ? 'Same profit for this rival bid' : `Bidding your value would earn $${(truthful - profit).toFixed(2)} more`,
      explanation: `At a rival bid of $${rival.toFixed(2)}, your profit is ${profitText(profit)}. Bidding your value earns ${profitText(truthful)}. ` +
        (overbid ? 'A rival bid between your value and your bid can make you overpay.'
          : 'A rival bid between your bid and your value can cost you a profitable win.'),
    };
  }

  const bids = auctionBids(value, rival, false);
  const best = bids.reduce((a, b) => b.profit > a.profit ? b : a);
  const highest = profit === best.profit;
  return {
    isSolved: highest,
    statusText: outcome === 'Tied' ? 'Split chance' : outcome,
    verdictHeadline: highest ? 'Best profit against this rival bid' : 'Another bid earns more against this rival',
    explanation: `Your ${outcome === 'Tied' ? 'expected ' : ''}profit is ${profitText(profit)}. ` +
      (highest ? 'Change the rival’s bid to see whether your bid still works.'
        : `A bid of $${best.bid.toFixed(2)} earns ${profitText(best.profit)} with this rival fixed.`) +
      ' In a sealed auction, you choose without knowing the rival’s bid.',
  };
}

// These are two-player classroom illustrations. The controls and the feedback
// use the same arithmetic, including indifference at the boundary.
export function cuttingProfit(lowMargin: number, matching: boolean) {
  return matching ? lowMargin : lowMargin * 2.5;
}

export function publicPool(own: number, peer: number, multiplier: number) {
  const total = own + peer;
  const privateReturn = multiplier / 2;
  const sharedReturn = total * privateReturn;
  return {
    total, privateReturn, sharedReturn,
    myPayoff: 20 - own + sharedReturn,
    peerPayoff: 20 - peer + sharedReturn,
  };
}

export function ultimatumSplit(offer: number, minimum: number) {
  const willAccept = offer >= minimum;
  return { willAccept, proposer: willAccept ? 10 - offer : 0, responder: willAccept ? offer : 0 };
}

export function beachShares(first: number, second: number) {
  const midpoint = (first + second) / 2;
  const p1Share = first === second ? 50 : first < second ? midpoint : 100 - midpoint;
  return { midpoint, p1Share, p2Share: 100 - p1Share };
}

export function carMarket(price: number) {
  // Uniform seller values from $2,000 to $8,000. At the lower endpoint
  // only a zero share of sellers accepts, so no conditional average exists.
  const ceiling = Math.min(price, 8000);
  const sellerShare = Math.max(0, (ceiling - 2000) / 6000);
  const avgQuality = sellerShare ? (2000 + ceiling) / 2 : null;
  const buyerValue = avgQuality === null ? null : 1.2 * avgQuality;
  return { sellerShare, avgQuality, buyerValue, buyerProfit: buyerValue === null ? 0 : buyerValue - price };
}

export function fisheryStock(boats: number, capacity = 100) {
  return Math.max(0, capacity - 6 * boats);
}

// Evaluates whether a given game's state resolves the core dilemma
export function evaluateGameVerdict(gameId: number, params: Record<string, any>): MissionVerdict {
  switch (gameId) {
    case 1: {
      const { temptation = 3, reward = 2, punishment = 1, sucker = 0 } = params;
      const stable = reward >= temptation;
      const dominant = temptation > reward && punishment > sucker;
      return {
        isSolved: stable,
        statusText: stable ? "Stable" : "Incentive to defect",
        verdictHeadline: stable ? "Mutual cooperation is a Nash equilibrium"
          : dominant ? "Defecting pays more against either move" : "A cooperator can gain by switching",
        explanation: `If the other player cooperates, you get ${reward} for cooperating and ${temptation} for defecting. ` +
          `If they defect, the two scores are ${sucker} and ${punishment}.`,
      };
    }
    case 2: {
      const { duopolyVal = 2, costToEnter = 1, marketVal = 5, firstMove = 'Launch' } = params;
      const profit = (firstMove === 'Launch' ? duopolyVal : marketVal) - costToEnter;
      return {
        isSolved: profit <= 0,
        statusText: firstMove === 'Launch' ? 'If you launch' : 'If you wait',
        verdictHeadline: profit > 0 ? 'The rival enters' : 'The rival stays out',
        explanation: `Entering would earn the rival ${profit} points after costs. Staying out earns 0.` +
          (profit === 0 ? ' In this model the rival stays out on a tie.' : ''),
      };
    }
    case 3: {
      const { hasPriceMatchPolicy = false, lowMargin = 1, highMargin = 2 } = params;
      const cut = cuttingProfit(lowMargin, hasPriceMatchPolicy);
      return {
        isSolved: cut <= highMargin,
        statusText: hasPriceMatchPolicy ? "Matching on" : "Matching off",
        verdictHeadline: cut > highMargin ? "A price cut pays more" :
          cut === highMargin ? "Both moves pay the same" : "A price cut pays less",
        explanation: `If your rival starts high, keeping the high price earns ${highMargin} points. Cutting earns ${cut}.`,
      };
    }
    case 6: {
      const { delta = 0.75 } = params;
      // The repeated-game panel has its own fixed payoffs R=3, T=5, P=1.
      const sustainable = delta >= 0.5;
      return {
        isSolved: sustainable,
        statusText: `${Math.round(delta * 100)}% chance of another round`,
        verdictHeadline: delta === 0.5 ? 'Both plans have equal value' :
          sustainable ? 'Ongoing cooperation pays more' : 'Defecting once pays more',
        explanation: 'Cooperation earns 3 points each round. Defecting earns 5 now and just 1 in every later round.',
      };
    }

    case 7:
    case 8:
      return privateAuctionVerdict(params.trueVal ?? 7, params.myBid ?? 7, params.competitorBid ?? 6, gameId === 7);

    case 12: {
      const { multiplier = 1.6, myContr = 5, peerAvgContr = 5 } = params;
      const { privateReturn } = publicPool(myContr, peerAvgContr, multiplier);
      return {
        isSolved: privateReturn >= 1,
        statusText: `${privateReturn.toFixed(2)} points back per token`,
        verdictHeadline: privateReturn === 1 ? "Your own score stays the same"
          : privateReturn > 1 ? "Giving more increases your score" : "Keeping a token pays you more",
        explanation: 'Each token costs you 1 point. The pool multiplies it, then splits the return equally between two people.',
      };
    }
    case 15: {
      const { resourceVal = 6, injuryCost = 20 } = params;
      const fight = (resourceVal - injuryCost) / 2;
      return {
        isSolved: fight < 0,
        statusText: 'Against another Hawk',
        verdictHeadline: fight === 0 ? "Either move earns zero" : fight < 0 ? 'Dove pays more' : 'Hawk pays more',
        explanation: `Two Hawks each expect ${fight} points, half the prize minus half the injury cost. A Dove facing a Hawk earns 0.`,
      };
    }
    case 16: {
      const { propose = 4, mao = 3 } = params;
      const { willAccept, proposer, responder } = ultimatumSplit(propose, mao);
      return {
        isSolved: willAccept,
        statusText: willAccept ? "Accepted" : "Rejected",
        verdictHeadline: willAccept ? "The offer meets the minimum" : "The offer is below the minimum",
        explanation: `The proposer gets $${proposer.toFixed(2)} and the responder gets $${responder.toFixed(2)}. The minimum here is $${mao.toFixed(2)}.`,
      };
    }

    case 24: {
      const { myBid = 52, trueVal = 50, competitorBid = 48 } = params;
      const { outcome, profit } = auctionPreview(trueVal, myBid, competitorBid, false);
      return {
        isSolved: profit >= 0,
        statusText: outcome,
        verdictHeadline: outcome === 'Outbid' ? 'No purchase, no profit'
          : profit < 0 ? 'Your bid exceeds the lease value'
          : profit === 0 ? 'You break even' : 'Your bid leaves a profit',
        explanation: outcome === 'Outbid'
          ? 'The rival bid more than you. The winner pays their own bid.'
          : `The lease is worth $${trueVal.toFixed(2)}. Your ${outcome === 'Tied' ? 'expected profit on a tie' : 'profit'} is ${profitText(profit)}.`,
      };
    }

    case 27: {
      const { effortP1 = 4, effortP2 = 4 } = params;
      const total = effortP1 + effortP2;
      return {
        isSolved: total <= 6,
        statusText: `${total} boats`,
        verdictHeadline: total <= 6 ? "Within the six-boat limit" : "Above the six-boat limit",
        explanation: "Each extra boat removes 6 tons of stock in this model. A smaller stock reduces the catch per boat for both fleets.",
      };
    }
    case 28: {
      const { buyerPrice = 5000 } = params;
      const { sellerShare, buyerProfit } = carMarket(buyerPrice);
      return {
        isSolved: sellerShare > 0 && buyerProfit >= 0,
        statusText: `${(sellerShare * 100).toFixed(1)}% of sellers`,
        verdictHeadline: !sellerShare ? "No market at this price" : buyerProfit < 0 ? "The buyer loses money on average"
          : buyerProfit === 0 ? "The buyer breaks even" : "The buyer makes a profit on average",
        explanation: !sellerShare ? 'An offer above $2,000 attracts a positive share of sellers.'
          : 'A higher offer attracts better cars, but the buyer pays that price for every car, including the cheaper ones.',
      };
    }

    default: {
      // Generic default
      return {
        isSolved: true,
        statusText: "EXPLORATION ACTIVE",
        verdictHeadline: "Hypothesis Simulation Live",
        explanation: "Adjust the levers to test how individual incentives shift the equilibrium outcome."
      };
    }
  }
}
