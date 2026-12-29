export interface GamePedagogy {
  role: string;
  objective: string;
  intuitionDilemma: string;
  equilibriumConcept: string;
  policyIntervention: string;
  formalProof: {
    title: string;
    assumptions: string[];
    steps: string[];
    conclusion: string;
  };
}

export const PEDAGOGY_DATA: Record<number, GamePedagogy> = {
  // 1. Prisoner's Dilemma
  1: {
    role: "Arrested Suspect / Strategic Partner",
    objective: "Minimize prison sentence / Maximize individual points",
    intuitionDilemma: "Both players achieve higher payoffs by cooperating (R = 2 each), yet each individually achieves higher payoffs by defecting regardless of what the partner chooses.",
    equilibriumConcept: "A Nash equilibrium means no player can gain by switching alone. At the starting payoffs, both players defect.",
    policyIntervention: "Increase the reward for mutual cooperation or reduce the payoff from cheating. The game changes when the two are equal.",
    formalProof: {
      title: "Comparing the two moves",
      assumptions: [
        "Each player chooses once. R is the reward for mutual cooperation, T is the gain from cheating against a cooperator, P is the mutual defection score and S is the score for cooperating alone."
      ],
      steps: [
        "Against a cooperator, compare T with R. Against a defector, compare P with S.",
        "If T > R and P > S, defection always pays more. When R > P too, mutual cooperation would leave both players better off.",
        "If R ≥ T, switching away from mutual cooperation cannot increase either score. Another equilibrium may still exist."
      ],
      conclusion: "Changing one score can remove the incentive to cheat against a cooperator, even if defection remains the best reply to defection."
    }
  },

  // 2. Sequential Entry
  2: {
    role: "First-Mover Tech Startup / Second-Mover Rival",
    objective: "Maximize long-term market valuation while factoring in rival entry reaction",
    intuitionDilemma: "Entering first seems to guarantee monopoly profits, but if duopoly entry is profitable for the rival, the market splits and entry costs are sunk.",
    equilibriumConcept: "Work backward from what the second mover would earn after each first move.",
    policyIntervention: "Change the cost of entry without changing the value of the market.",
    formalProof: {
      title: "When will the rival enter?",
      assumptions: [
        "The first mover chooses Launch or Wait. The rival enters only if their profit after the setup cost is positive."
      ],
      steps: [
        "After Launch, the rival could earn the duopoly payoff less the entry cost. If the rival stays out, the first mover receives the monopoly value.",
        "After Wait, the rival could earn the monopoly value less the cost. The first mover gets 1 if the rival enters and 0 otherwise.",
        "Compare the first mover’s two payoffs after accounting for the rival’s responses."
      ],
      conclusion: "The best first move depends on what the rival will actually do."
    }
  },

  // 3. Price Competition (Bertrand 2x2)
  3: {
    role: "Retail Competitor / Pricing Manager",
    objective: "Set retail prices to maximize operating margins without losing market share",
    intuitionDilemma: "Both stores want high margins, but cutting price by $1 steals 100% of demand, triggering a mutually destructive price war down to zero profit.",
    equilibriumConcept: "At two high prices, a store wants to cut only when doing so raises its payoff.",
    policyIntervention: "Toggle matching without changing the margins. See whether the incentive to cut changes.",
    formalProof: {
      title: "What a price cut earns",
      assumptions: [
        "Let H and L be the scores when both firms choose the same high or low price."
      ],
      steps: [
        "Keeping the high price against a high-price rival earns H.",
        "Without matching, the model awards 2.5 × L for a unilateral cut.",
        "With matching, the rival also goes low and each firm receives L."
      ],
      conclusion: "Both choosing high is stable when the payoff from cutting is no greater than H."
    }
  },

  // 4. Promotion Timing (3x3 Mixed)
  4: {
    role: "Department Store VP of Promotions",
    objective: "Select weekday promotional dates to capture shoppers while avoiding promotional clashes",
    intuitionDilemma: "Running promotions on the same day as rivals splits customer volume in half; running promotions on different days captures distinct shopper segments.",
    equilibriumConcept: "A promotion draws all of a day’s shoppers if the rival picks a different day. If both choose the same day, they split that traffic.",
    policyIntervention: "Compare sharing Friday with getting all of Monday’s shoppers. Change Friday’s popularity.",
    formalProof: {
      title: "Sharing the busier day",
      assumptions: [
        "There are 100 shoppers. Friday gets the share set by the slider. Monday and Wednesday split the rest."
      ],
      steps: [
        "When the rival chooses Friday, a Friday promotion draws half the Friday shoppers.",
        "Either other day draws half of the shoppers left over.",
        "For example, if Friday draws 60 shoppers, sharing it brings 30 and a quieter day brings 20."
      ],
      conclusion: "A clash can be worthwhile when the busy day draws more than half of all shoppers."
    }
  },

  // 5. Entry Deterrence Commitment
  5: {
    role: "Incumbent Monopolist / Market Challenger",
    objective: "Deter potential entrants through credible irreversible strategic investments",
    intuitionDilemma: "An incumbent may verbally threaten a price war if a rival enters, but once the rival actually enters, price wars hurt the incumbent, making the threat non-credible.",
    equilibriumConcept: "Subgame Perfection & Credible Commitment (Dixit): Irreversible capacity investment lowers post-entry marginal cost, making price wars rational post-entry.",
    policyIntervention: "Antitrust scrutiny of excessive excess capacity accumulation, predatory pricing enforcement, and regulatory barriers.",
    formalProof: {
      title: "Credibility via Irreversible Sunk Cost",
      assumptions: [
        "Incumbent chooses Capacity {Invest C, Do Not Invest}. Challenger chooses {Enter, Stay Out}.",
        "Without capacity: Incumbent prefers Accommodate (profit 4) over Fight (profit 1) post-entry.",
        "With capacity: Irreversible sunk investment lowers post-entry cost; Fight yields 3 while Accommodate yields 2."
      ],
      steps: [
        "Subgame without investment: Challenger knows Incumbent will Accommodate. Challenger enters.",
        "Subgame with investment: Incumbent's post-entry best response switches from Accommodate to Fight (3 > 2).",
        "Challenger anticipates Fight (profit -1 < 0) and chooses Stay Out.",
        "Incumbent compares profit: (Monopoly with capacity - C) > (Duopoly accommodation)."
      ],
      conclusion: "Burning bridges / sinking costs transforms an empty threat into a subgame-perfect deterrence."
    }
  },

  // 6. Repeated Trust (Folk Theorem)
  6: {
    role: "Long-Term Supply Chain Partner",
    objective: "Maximize the present value of ongoing mutual cooperation across indefinite rounds",
    intuitionDilemma: "Short-term defection always yields an immediate cash bonus, but forfeits all future gains from trust when the partner retaliates with a Grim Trigger.",
    equilibriumConcept: "With the specified punishment, a 50% chance of another round is enough to sustain mutual cooperation.",
    policyIntervention: "Keep the payoffs fixed and change how likely the relationship is to continue.",
    formalProof: {
      title: "Comparing entire streams of payoffs",
      assumptions: [
        "Players cooperate until a defection and then defect forever. Each round continues with probability δ."
      ],
      steps: [
        "Cooperation earns 3 each round. Its expected total is 3 ÷ (1 − δ).",
        "One defection earns 5 now, then 1 in each later round. Its expected total is 5 + δ ÷ (1 − δ).",
        "Cooperation earns at least as much when 3 ≥ 5 − 4δ, or δ ≥ 0.5."
      ],
      conclusion: "At 50%, each plan is worth 6 points. Above 50%, cooperation earns more."
    }
  },

  // 7. Vickrey 2nd-Price Auction
  7: {
    role: "You bid for an item with a private value.",
    objective: "Maximize your profit, which is your value minus what you pay if you win.",
    intuitionDilemma: "Your bid determines whether you win. The other bid sets your price when you win.",
    equilibriumConcept: "Bidding your value is weakly dominant. It always earns at least as much as another bid and sometimes earns more.",
    policyIntervention: "Compare the two pricing rules. In a second-price auction, a higher winning bid leaves your price unchanged. In a first-price auction, it raises your price.",
    formalProof: {
      title: "Why bidding your value works",
      assumptions: [
        "Let v be your value, b your bid and r your rival’s bid. Higher bids win. The winner pays the lower bid.",
        "You earn v − r if b > r and zero if b < r. If b = r, a 50% chance of winning gives expected profit (v − r) / 2."
      ],
      steps: [
        "If r < v, bidding v wins a positive profit. Another winning bid gives exactly the same profit. A tie halves it and losing gives zero.",
        "If r = v, the item costs exactly what it is worth to you. All bids earn zero.",
        "If r > v, bidding v loses and earns zero. Winning would mean paying more than your value. A tie would give half that loss on average."
      ],
      conclusion: "Bidding v does at least as well for every r. Different bids sometimes earn the same profit, so the dominance is weak."
    }
  },

  // 8. First-Price Auction
  8: {
    role: "You bid for an item with a private value.",
    objective: "Balance your chance of winning against the amount you keep if you win.",
    intuitionDilemma: "A higher bid can turn a loss into a win, but it also raises your bill.",
    equilibriumConcept: "With a fixed rival bid, compare winning, tying and losing. In a sealed auction the rival bid is unknown, so the best strategy depends on what you expect others to bid.",
    policyIntervention: "Switch to second-price rules to see how changing the winner’s payment changes bidding incentives.",
    formalProof: {
      title: "Best reply to a fixed rival bid",
      assumptions: [
        "The winner pays their own bid. Bids move in $0.50 steps and cannot exceed $12.",
        "The rival bid r is fixed for this exercise. A tied bid wins half the time."
      ],
      steps: [
        "A bid below r earns zero. A tie at r earns (v − r) / 2 on average.",
        "Any bid b above r wins and earns v − b. If r is below the cap, the least expensive winning bid is r + $0.50.",
        "Compare the available outcomes. A tie can be as good as, or better than, the smallest winning bid."
      ],
      conclusion: "The best reply depends on the rival bid. This comparison does not predict the rival’s bid in a sealed auction."
    }
  },

  // 9. Split the Pie Bargaining
  9: {
    role: "Corporate Merger Negotiator",
    objective: "Capture the maximum share of joint economic surplus while guarding against negotiation breakdown",
    intuitionDilemma: "Equal 50/50 splits feel fair, but if one party has a lucrative outside option (threat point) or superior patience, the bargaining outcome shifts dramatically.",
    equilibriumConcept: "Generalized Nash Bargaining Solution: Maximizes the asymmetric Nash product (x_1 - d_1)^alpha * (x_2 - d_2)^(1-alpha).",
    policyIntervention: "Binding arbitration, third-party mediation, and establishing institutional fallback minimums.",
    formalProof: {
      title: "Nash Bargaining Product Maximization",
      assumptions: [
        "Total surplus S. Disagreement threat points d1, d2 with d1 + d2 < S. Bargaining power alpha in (0, 1).",
        "Surplus allocation (x1, x2) subject to x1 + x2 = S, x1 >= d1, x2 >= d2."
      ],
      steps: [
        "Objective: Maximize ln[ (x1 - d1)^alpha * (S - x1 - d2)^(1-alpha) ] = alpha * ln(x1 - d1) + (1-alpha) * ln(S - x1 - d2).",
        "FOC with respect to x1: alpha / (x1 - d1) - (1 - alpha) / (S - x1 - d2) = 0.",
        "Rearranging: alpha * (S - x1 - d2) = (1 - alpha) * (x1 - d1).",
        "Solving for x1: x1* = d1 + alpha * (S - d1 - d2); x2* = d2 + (1 - alpha) * (S - d1 - d2)."
      ],
      conclusion: "Each player receives their fallback threat point plus their proportional share of net surplus."
    }
  },

  // 10. Costly Signaling (Spence)
  10: {
    role: "Job Applicant / Hiring Executive",
    objective: "Signal unobservable high productivity through education credentials that are prohibitively costly for low-skill types",
    intuitionDilemma: "Why spend years and thousands on degrees that teach no job-specific skills? Because credentials separate high-ability workers from low-ability imitators.",
    equilibriumConcept: "Separating Perfect Bayesian Equilibrium (PBE): High-ability types acquire educational signal e*, while low-ability types acquire zero education.",
    policyIntervention: "Public subsidies for skill credentialing, direct performance trials, and anti-credentialism hiring reforms.",
    formalProof: {
      title: "Spence Single-Crossing Condition",
      assumptions: [
        "Productivity theta in {theta_L, theta_H} with theta_H > theta_L. Wages w = E[theta | e].",
        "Cost of education c(e, theta) = e / theta. Note: dc/de is strictly lower for theta_H."
      ],
      steps: [
        "Incentive Compatibility for Low Type: Wage(theta_L) >= Wage(theta_H) - c(e*, theta_L) => theta_L >= theta_H - e* / theta_L => e* >= theta_L * (theta_H - theta_L).",
        "Incentive Compatibility for High Type: Wage(theta_H) - c(e*, theta_H) >= Wage(theta_L) => theta_H - e* / theta_H >= theta_L => e* <= theta_H * (theta_H - theta_L).",
        "Least-cost separating equilibrium (Riley condition): e* = theta_L * (theta_H - theta_L).",
        "High types invest in education purely to prevent pooling with low types."
      ],
      conclusion: "Education serves as an informational filter; if costs are equalized, signaling fails entirely."
    }
  },

  // 11. Beauty Contest (2/3 Average)
  11: {
    role: "Keynesian Financial Speculator",
    objective: "Guess closest to 2/3 of the average guess among all participating market players",
    intuitionDilemma: "If people guess randomly around 50, you should guess 33. But if others think of 33, you should guess 22. How deep does strategic reasoning go?",
    equilibriumConcept: "Iterated Elimination of Weakly Dominated Strategies: The unique Nash Equilibrium is 0 (or 1 in integer bounds).",
    policyIntervention: "Market circuit breakers, macro-prudential liquidity reserves, and transparency releases to anchor second-order expectations.",
    formalProof: {
      title: "Iterated Elimination of Dominated Strategies",
      assumptions: [
        "Guesses g_i in [0, 100]. Target T = (2/3) * (1/N) * sum g_i.",
        "Common knowledge of rationality."
      ],
      steps: [
        "Round 1: Maximum possible average is 100. Target cannot exceed 2/3 * 100 = 66.7. All guesses > 66.7 are strictly dominated.",
        "Round 2: Since no rational player guesses > 66.7, maximum average is 66.7. Target cannot exceed (2/3)^2 * 100 = 44.4.",
        "Round k: Maximum surviving guess is bounded by (2/3)^k * 100.",
        "As k -> infinity, (2/3)^k -> 0. The unique surviving profile is g_i = 0 for all i."
      ],
      conclusion: "In real experiments, average reasoning depth is Level 2–3 (guesses ~22–33); playing Nash (0) against humans loses!"
    }
  },

  // 12. Public Goods
  12: {
    role: "Community Member / Co-Investor",
    objective: "Maximize total individual wealth between private consumption and shared public goods",
    intuitionDilemma: "The pool multiplies each contribution and splits it between both players. That can benefit the pair while costing the contributor points.",
    equilibriumConcept: "Two players split the multiplied pool. Giving is personally profitable above a multiplier of 2 and breaks even at 2.",
    policyIntervention: "Add a matching grant to increase the multiplier. Check when private and joint incentives line up.",
    formalProof: {
      title: "Where one extra token goes",
      assumptions: [
        "Each person starts with 20 tokens. Each kept token is worth 1 point."
      ],
      steps: [
        "If total contributions are c and the multiplier is m, each player gets mc ÷ 2 from the pool.",
        "Contributing one extra token changes your score by m ÷ 2 − 1 and the other player’s score by m ÷ 2.",
        "Together, the players gain m − 1 points per extra token."
      ],
      conclusion: "Between 1 and 2, giving helps the pair while reducing the contributor’s own score."
    }
  },

  // 13. Stag Hunt
  13: {
    role: "Tribal Hunter / Collaborative Engineer",
    objective: "Choose between hunting high-value Stag (requires full team) or hunting safe Hare (solo)",
    intuitionDilemma: "Hunting Stag yields massive payoff if your partner coordinates, but leaves you with 0 if they panic. Hare guarantees food with zero partner risk.",
    equilibriumConcept: "Equilibrium Selection Conflict: Payoff Dominance (Stag, Stag) vs. Risk Dominance (Hare, Hare).",
    policyIntervention: "Focal point leadership, binding mutual vows, pre-play communication, and insurance safety nets against partner defection.",
    formalProof: {
      title: "Harsanyi-Selten Risk Dominance Threshold",
      assumptions: [
        "Payoffs: Stag/Stag = (S, S), Hare/Hare = (H, H), Stag/Hare = (0, H), Hare/Stag = (H, 0) with S > H > 0.",
        "Belief probability that partner plays Stag is p."
      ],
      steps: [
        "Expected payoff from hunting Stag: E[U(Stag)] = p * S + (1 - p) * 0 = p * S.",
        "Expected payoff from hunting Hare: E[U(Hare)] = p * H + (1 - p) * H = H.",
        "Stag is optimal iff E[U(Stag)] >= E[U(Hare)] <=> p * S >= H <=> p >= H / S = p*.",
        "If confidence p < H/S, rational agents select the risk-dominant Hare equilibrium, abandoning the social optimum."
      ],
      conclusion: "Coordination failures arise not from malice, but from strategic fear of counterpart hesitation."
    }
  },

  // 14. Continuous Bertrand Duopoly
  14: {
    role: "Industrial Commodity Pricing Executive",
    objective: "Set continuous price P in [MC, 100] to capture market demand Q = max(0, 100 - P)",
    intuitionDilemma: "Setting price above marginal cost yields profit, but if your rival sets P - 0.01, they capture the entire market and you earn zero.",
    equilibriumConcept: "The Bertrand Paradox: With identical goods and constant marginal cost, price equals marginal cost (P1 = P2 = MC) and economic profit is zero.",
    policyIntervention: "Horizontal product differentiation, capacity constraints (Edgeworth cycle), or search friction / brand loyalty.",
    formalProof: {
      title: "Bertrand Discontinuous Best-Response Jump",
      assumptions: [
        "Homogeneous good, demand Q(P) = 100 - P, constant marginal cost MC.",
        "Firm with lowest price captures 100% demand. Tied prices split demand 50/50."
      ],
      steps: [
        "If Firm 2 sets P2 > MC, Firm 1's profit is maximized by setting P1 = P2 - epsilon, capturing all demand: Pi_1 = (P2 - epsilon - MC) * Q(P2).",
        "Firm 2 responds by setting P2 = P1 - epsilon.",
        "Undercutting continues iteratively until P1 = P2 = MC.",
        "At P = MC, no firm can undercut (profit becomes negative) and neither can raise price (demand drops to 0)."
      ],
      conclusion: "Just two competitors suffice to eliminate all monopoly rents under pure price competition."
    }
  },

  // 15. Hawk-Dove Brinkmanship
  15: {
    role: "Military Commander / Territorial Competitor",
    objective: "Secure contested territory/prize V while avoiding devastating bilateral conflict cost C",
    intuitionDilemma: "Playing aggressive Hawk intimidates peaceful Doves, but when two Hawks collide, mutual injury severely exceeds the value of the prize.",
    equilibriumConcept: "Evolutionarily Stable Strategy (ESS) in Mixed Strategies: Equilibrium aggressive population fraction p*(Hawk) = V / C.",
    policyIntervention: "Clear property rights conventions ('Bourgeois strategy': defend if owner, yield if intruder) to eliminate conflict.",
    formalProof: {
      title: "ESS Mixing Probability Derivation",
      assumptions: [
        "Prize value V, catastrophic injury cost C with C > V > 0.",
        "Payoffs: Hawk vs Hawk = (V - C)/2; Hawk vs Dove = V; Dove vs Dove = V/2; Dove vs Hawk = 0."
      ],
      steps: [
        "Let p be the probability of playing Hawk. Expected payoff to Hawk: E[W_H] = p * (V - C)/2 + (1 - p) * V = V - p * (V + C)/2.",
        "Expected payoff to Dove: E[W_D] = p * 0 + (1 - p) * V/2 = (1 - p) * V/2.",
        "In mixed ESS equilibrium, E[W_H] = E[W_D]: V - p * (V + C)/2 = (1 - p) * V/2.",
        "Simplifying: V - p*V/2 - p*C/2 = V/2 - p*V/2 => V/2 = p*C/2 => p* = V / C."
      ],
      conclusion: "As the injury cost C escalates relative to prize V, the rational population must become strictly more peaceful."
    }
  },

  // 16. Ultimatum Bargaining
  16: {
    role: "Proposer / Responder",
    objective: "Propose a split of $10 that the responder will accept, or decide whether to reject an unfair offer",
    intuitionDilemma: "An offer that leaves you more money may be too small for the other player to accept.",
    equilibriumConcept: "In this illustration the responder has a known minimum. A proposer maximizing their own points offers exactly that minimum.",
    policyIntervention: "Change the minimum and compare how the best accepted offer changes.",
    formalProof: {
      title: "Splitting the $10",
      assumptions: [
        "The proposer chooses in $0.50 steps. The responder accepts offers at or above the minimum."
      ],
      steps: [
        "For an accepted offer of s, the proposer keeps $10 − s and the responder receives s.",
        "A rejected offer gives both $0.",
        "Any accepted offer above the minimum leaves the proposer less than offering the minimum would."
      ],
      conclusion: "The smallest acceptable offer depends on the responder. In an actual negotiation the proposer might have to guess it."
    }
  },

  // 17. Matching Pennies
  17: {
    role: "Attacker / Inspector",
    objective: "Out-guess the opponent's choice in a pure zero-sum strategic conflict",
    intuitionDilemma: "Any predictable pattern—like favoring Heads because it feels intuitive—is instantly detected and exploited by the opponent.",
    equilibriumConcept: "Each player mixes to leave the other player indifferent. Changing only the matcher’s rewards changes the other player’s mix.",
    policyIntervention: "Raise the reward for matching heads and check who adjusts.",
    formalProof: {
      title: "Why the two probabilities differ",
      assumptions: [
        "Player 1 earns H for a heads match, T for a tails match and zero for a mismatch. Player 2 earns the same reward on either mismatch and zero on a match."
      ],
      steps: [
        "Player 1 chooses heads half the time to make both of Player 2’s moves equally rewarding.",
        "If Player 2 chooses heads with probability q, Player 1 earns qH from heads or (1 − q)T from tails.",
        "The two are equal when q = T ÷ (H + T)."
      ],
      conclusion: "When matching heads pays more, Player 2 plays heads less often."
    }
  },

  // 18. Battle of the Sexes
  18: {
    role: "Coordinating Partner",
    objective: "Coordinate on the same event while pursuing your personal preference",
    intuitionDilemma: "Both players prefer attending the same event over being separated, but each prefers a different destination.",
    equilibriumConcept: "Two Pure Nash Equilibria (Opera, Opera) & (Football, Football), plus one Pareto-inefficient Mixed Nash Equilibrium.",
    policyIntervention: "Alternating turn-taking conventions, coin-flip arbitration, or side payments.",
    formalProof: {
      title: "Coordination & Mixed Inefficiency",
      assumptions: [
        "Payoffs: (Opera, Opera) = (3, 2); (Football, Football) = (2, 3); split = (0, 0).",
        "Let p = Prob(P1 plays Opera), q = Prob(P2 plays Opera)."
      ],
      steps: [
        "P1 chooses p to make P2 indifferent: E[U_2(Opera)] = 2p; E[U_2(Football)] = 3(1-p).",
        "Equating: 2p = 3 - 3p => p* = 3/5 = 0.60.",
        "P2 chooses q to make P1 indifferent: E[U_1(Opera)] = 3q; E[U_1(Football)] = 2(1-q).",
        "Equating: 3q = 2 - 2q => q* = 2/5 = 0.40.",
        "Expected payoff in mixed equilibrium: E[U_1] = 3 * (2/5) = 1.2 pts (drastically worse than both pure equilibria: 2 or 3 pts)."
      ],
      conclusion: "Uncoordinated mixed strategies result in frequent coordination failures and deadweight welfare loss."
    }
  },

  // 19. The Trust Game
  19: {
    role: "Investor (Trustor) / Trustee",
    objective: "Generate wealth through investment multiplication and share the returned surplus",
    intuitionDilemma: "Sending money triples the investment, creating massive social surplus. But once the trustee has the money, pure self-interest dictates keeping 100% and returning $0.",
    equilibriumConcept: "Subgame Perfection: Trustee returns 0, so Investor sends 0 (zero surplus). Empirical Outcome: Reciprocity generates substantial investment and returns.",
    policyIntervention: "Third-party escrow accounts, smart contracts, and reputational collateral.",
    formalProof: {
      title: "Backward Induction vs. Reciprocal Capital",
      assumptions: [
        "Investor sends S in [0, 10]. Multiplier M = 3. Trustee receives 3S and returns R in [0, 3S].",
        "Investor payoff: 10 - S + R. Trustee payoff: 3S - R."
      ],
      steps: [
        "Subgame at Node 2: Trustee chooses R to maximize 3S - R. Since d/dR = -1 < 0, optimal return is R* = 0.",
        "Node 1: Investor anticipates R* = 0. Investor chooses S to maximize 10 - S + 0. Since d/dS = -1 < 0, S* = 0.",
        "SPNE outcome: (S* = 0, R* = 0). Total wealth created is 10 instead of potential 30.",
        "If Trustee utility includes guilt aversion U_T = (3S - R) - gamma * max(S - R, 0), return R >= S is sustained."
      ],
      conclusion: "Without trust or enforcement, potential 300% economic multiplication is entirely forfeited."
    }
  },

  // 20. The Centipede Paradox
  20: {
    role: "Sequential Player",
    objective: "Choose when to end a six-turn shared project.",
    intuitionDilemma: "Passing adds one point to both scores, but the other player can take the bonus next.",
    equilibriumConcept: "On the last turn, taking gives 7 points instead of 6. Work backward from that choice to see why a pair of point-maximizing players who both anticipate this reasoning would stop on turn 1.",
    policyIntervention: "Use the slider to replace that prediction with a chance that the other player passes on each turn.",
    formalProof: {
      title: "Scoring a six-turn project",
      assumptions: [
        "You move first, on turns 1, 3 and 5. Each Pass adds 1 point to each score. Take ends play and gives the taker 2 extra points."
      ],
      steps: [
        "Take on turn 1 for 2 points. If you pass and the other player takes on turn 2, you get 1 and they get 3.",
        "If both pass first and you take on turn 3, you get 4. If the other player passes with probability q, planning to take on turn 3 earns (1 − q) × 1 + q × 4 on average.",
        "Apply the same reasoning to later turns. If nobody takes, each gets 6."
      ],
      conclusion: "Passing is risky because the other player gets the next chance at the bonus. The best plan depends on how often you expect them to pass."
    }
  },

  // 21. Cournot Duopoly
  21: {
    role: "Industrial Manufacturing Executive",
    objective: "Choose production quantity q_i to maximize corporate operating profit given market price P = A - b*(q_1 + q_2)",
    intuitionDilemma: "Producing more units increases your sales volume, but drives down the clearing market price for every unit sold by both firms.",
    equilibriumConcept: "Cournot-Nash Equilibrium: The intersection of reaction functions BR_1(q_2) and BR_2(q_1), producing q* = (A - c)/(3b).",
    policyIntervention: "Antitrust production quota limits, cartel surveillance, and trade import tariffs.",
    formalProof: {
      title: "Cournot Reaction Function Derivation",
      assumptions: [
        "Inverse market demand P = A - b*(q1 + q2). Constant marginal cost c with A > c.",
        "Profit for Firm 1: Pi_1 = (A - b*q1 - b*q2 - c) * q1."
      ],
      steps: [
        "First-Order Condition (FOC): dPi_1 / dq1 = A - 2b*q1 - b*q2 - c = 0.",
        "Best-Response function: BR_1(q2) = (A - c - b*q2) / (2b).",
        "Imposing symmetry q1 = q2 = q* in BR_1: q* = (A - c - b*q*) / (2b) => 2b*q* = A - c - b*q* => 3b*q* = A - c.",
        "Cournot Nash quantity: q* = (A - c) / (3b). Market price P* = (A + 2c) / 3."
      ],
      conclusion: "Cournot yields higher output and lower prices than a monopoly, but lower output than perfect competition."
    }
  },

  // 22. Hotelling Beach (Spatial)
  22: {
    role: "Storefront Location Planner",
    objective: "Pick a location on a 100 km beach to reach the most customers.",
    intuitionDilemma: "Moving closer to the rival can win more customers, but customers may prefer the carts to be spread out.",
    equilibriumConcept: "Customers go to the nearer cart. If both carts occupy the same place, each gets half of all customers.",
    policyIntervention: "Put both carts at an end, then move one a single kilometer toward the center.",
    formalProof: {
      title: "Dividing the beach",
      assumptions: [
        "The beach runs from 0 to 100 km. Customers are spread evenly and both carts charge the same price."
      ],
      steps: [
        "For distinct locations x and y, the customer halfway between them is at (x + y) ÷ 2.",
        "The cart to the left gets everyone to the left of this boundary. The other gets everyone to the right.",
        "At the same location they share customers equally. When both carts are at 50 km, moving either way reduces that cart’s share."
      ],
      conclusion: "Both at the center is a Nash equilibrium. Splitting demand equally away from the center need not be stable."
    }
  },

  // 23. Colonel Blotto (3 Fronts)
  23: {
    role: "Campaign Strategist / Field General",
    objective: "Allocate 100 troops across 3 battlefields to win the majority of fronts",
    intuitionDilemma: "Spreading troops equally (33, 33, 34) is vulnerable to a rival who concentrates (50, 50, 0); but concentrating on 2 fronts loses if the rival anticipates your vacant front.",
    equilibriumConcept: "Multi-Dimensional Resource Allocation: No pure strategy Nash equilibrium exists; optimal play requires randomized troop deployments.",
    policyIntervention: "Intelligence gathering, aerial surveillance, and dynamic real-time troop redeployment protocols.",
    formalProof: {
      title: "Cyclic Dominance in Blotto Games",
      assumptions: [
        "100 total troops. Allocations (x1, x2, x3) with sum x_i = 100.",
        "Win front i if x_i > y_i. Objective: Win at least 2 out of 3 fronts."
      ],
      steps: [
        "A balanced allocation A of (34, 33, 33) loses to B of (50, 50, 0) on fronts 1 and 2.",
        "B loses to C of (51, 30, 19) on fronts 1 and 3.",
        "A beats C on fronts 2 and 3. Each allocation beats one rival and loses to the other."
      ],
      conclusion: "Fixed troop distributions invite counter-concentration; defense requires strategic troop uncertainty."
    }
  },

  // 24. Common-Value Oil Auction
  24: {
    role: "Offshore Oil Exploration Geologist",
    objective: "Bid for drilling rights where the true oil reserve value V is identical for all bidders, but signals are noisy",
    intuitionDilemma: "A bid based on an optimistic survey may win the lease for more than it is worth.",
    equilibriumConcept: "The same lease has one true value for everyone. A survey is an estimate. The winning estimate may have been too high.",
    policyIntervention: "Hold both bids fixed and vary the true value. Then change only your signal to see why the signal itself never changes the payout.",
    formalProof: {
      title: "Winning and still losing money",
      assumptions: [
        "Two bidders submit sealed bids. The winner pays their own bid. A tie gives each bidder an equal chance of winning."
      ],
      steps: [
        "A losing bid earns zero. A winning bid b earns the true value V minus b.",
        "On a tie the expected profit is (V − b) ÷ 2.",
        "For example, if the lease is worth $50 and the winning bid is $52, the winner loses $2, even if their survey suggested a value above $52."
      ],
      conclusion: "Winning can be a warning that your estimate was unusually optimistic. A fixed discount cannot guarantee a profit."
    }
  },

  // 25. Escalating Dollar Auction
  25: {
    role: "Auction Contestant",
    objective: "Win a $1 bill in ascending bids, knowing the second-highest bidder must also pay their full bid",
    intuitionDilemma: "You bid $0.80 for $1.00. Rival bids $0.90. If you stop, you lose $0.80. If you bid $1.00, you break even. If rival bids $1.10, you bid $1.20 to lose $0.20 instead of $1.00!",
    equilibriumConcept: "Because both players pay, even the winner can lose money. The sliders compare two final bids.",
    policyIntervention: "Hold the other bid fixed. Compare stopping at your current bid with bidding just enough to win.",
    formalProof: {
      title: "Adding up the costs",
      assumptions: [
        "The prize is $1. Both players pay their own bids. A tie splits the prize."
      ],
      steps: [
        "A higher bid b earns $1 − b. A lower bid b earns −b. A tied bid earns $0.50 − b.",
        "The two payoffs add up to $1 minus both bids.",
        "At $0.80 against $0.90, losing costs $0.80. Raising to $1 would break even if the other player stopped there."
      ],
      conclusion: "The rival could also raise. A move that reduces today’s loss can start another costly round."
    }
  },

  // 26. Traveler's Dilemma (Basu)
  26: {
    role: "Airline Passenger with Damaged Luggage",
    objective: "Claim an integer valuation between $2 and $100 for identical damaged antique vases",
    intuitionDilemma: "If both claim $100, both receive $100. But if you claim $99, you get $99 + $2 reward = $101, while your rival gets $99 - $2 penalty = $97. Strict logic unravels down to $2!",
    equilibriumConcept: "When the bonus is greater than $1, either player can improve on a matching claim above $2 by claiming $1 less.",
    policyIntervention: "Set the bonus to $1 and check when matching and undercutting pay the same.",
    formalProof: {
      title: "What the lower claim earns",
      assumptions: [
        "Claims are whole dollars from $2 to $100. The bonus and penalty are the same amount R."
      ],
      steps: [
        "Equal claims pay each person the stated amount. Otherwise the lower claim sets the base payment for both.",
        "The lower claimant adds R and the higher claimant subtracts R.",
        "Against a claim of x above $2, undercutting by $1 earns x − 1 + R. That beats matching if R > 1, and ties matching if R = 1."
      ],
      conclusion: "For R > 1 both claiming $2 is the only pure equilibrium. At R = 1 other matching claims can also be stable."
    }
  },

  // 27. Renewable Fishery Commons
  27: {
    role: "Trawler Fleet Operations Director",
    objective: "Maximize annual catch profit without depleting the reproductive ocean fish biomass below collapse",
    intuitionDilemma: "Leaving fish in the ocean allows the stock to regenerate for next year. But fish you leave behind are simply caught today by rival fleets!",
    equilibriumConcept: "More boats reduce the stock available to both fleets. One fleet’s expansion can lower both fleets’ profits.",
    policyIntervention: "Try a shared limit of six boats. Compare profits when each fleet controls three boats with a less equal split.",
    formalProof: {
      title: "From boats to profit",
      assumptions: [
        "The season starts with 100 tons of fish and each boat costs $8. The six-boat limit is an illustrative target."
      ],
      steps: [
        "Subtract 6 tons per boat from the initial stock, stopping at zero.",
        "Revenue per boat is $0.40 times the number of tons remaining.",
        "Subtract the operating cost, multiply by that fleet’s number of boats and round to the nearest dollar."
      ],
      conclusion: "The sliders show a single season. They cannot tell us exactly how fast a real fishery would recover."
    }
  },

  // 28. Market for Lemons (Akerlof)
  28: {
    role: "Used Car Buyer / Dealership Owner",
    objective: "Purchase used vehicles where sellers know true quality theta in [2000, 8000], but buyers only observe the market average",
    intuitionDilemma: "Buyers are willing to pay for average quality. But owners of high-quality 'peaches' refuse to sell at the average price, leaving only 'lemons' in the market!",
    equilibriumConcept: "Only sellers whose values are covered by the offer are willing to sell. The quality of the available cars depends on that offer.",
    policyIntervention: "Compare a single offer with the idea of inspecting a car before setting a price.",
    formalProof: {
      title: "Why the average matters",
      assumptions: [
        "Seller values are uniformly distributed from $2,000 to $8,000. Each car is worth 20% more to the buyer than to the seller."
      ],
      steps: [
        "An offer P above $2,000 and below $8,000 brings in sellers with values from $2,000 to P. Their average value is ($2,000 + P) ÷ 2.",
        "The buyer’s average value is 1.2 times that average. Subtracting P gives $1,200 − 0.4 × P. This reaches zero at $3,000.",
        "At $8,000 or more everyone is willing to sell, but the buyer values the average car at just $6,000."
      ],
      conclusion: "A better selection can still be a worse deal. At an offer of $2,000 or less the model has no positive volume of trade."
    }
  }
};
