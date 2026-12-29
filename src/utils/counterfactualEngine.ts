export interface CounterfactualComparison {
  earnedPayoff: number;
  bestPayoff: number;
  bestActionLabel: string;
  isBestResponse: boolean;
  difference: number;
  takeaway: string;
  comparisonAvailable: boolean;
}

/**
 * Computes 'What you got vs. what you could have got' counterfactual comparison
 * for every Solo Lab game against the opponent's actual move.
 */
export function computeWhatYouCouldHaveGot(
  moduleId: number,
  playerActionRaw: string | number,
  botActionRaw: string | number | any,
  earnedPayoff: number,
  context: {
    studentValuation?: number;
    botValuation?: number;
    activeBotId?: string;
    botName?: string;
    signalingType?: string;
    centipedeNode?: number;
    cvTrueValue?: number;
    cvPlayerSignal?: number;
    cvBotSignal?: number;
    isDollarGame?: boolean;
    history?: any[];
    // Only for bots whose reply is a deterministic function of an observed choice.
    responseTo?: (move: string | number) => string | number;
    carBuyerValue?: number;
  }
): CounterfactualComparison {
  const pActionStr = String(playerActionRaw);
  const bActionStr = String(botActionRaw);

  let bestPayoff = earnedPayoff;
  let bestActionLabel = pActionStr;
  let takeaway = '';
  let comparisonAvailable = true;
  // Old results can contain a label such as "30 units (P: $40)". Only
  // the first number describes the move. In particular zero is a real choice.
  const number = Number(bActionStr.replace(/,/g, '').match(/\d+(?:\.\d+)?/)?.[0] ?? NaN);
  const reply = context.responseTo;
  const money = (value: number) => `$${value.toFixed(2)}`;

  // Compare only moves offered by this game's controls. Ties, minimum bids
  // and integer steps can change which response is best.
  const bestOnGrid = (
    min: number, max: number, step: number, points: (move: number) => number,
    label: (move: number) => string
  ) => {
    let bestMove = min;
    bestPayoff = -Infinity;
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const move = Math.round((min + i * step) * 100) / 100;
      const score = Math.round(points(move) * 100) / 100;
      if (score > bestPayoff) {
        bestMove = move;
        bestPayoff = score;
      }
    }
    bestActionLabel = label(bestMove);
  };

  switch (moduleId) {
    // -------------------------------------------------------------------------
    // Module 1 & 6: Prisoner's Dilemma (One-Shot & Repeated)
    // -------------------------------------------------------------------------
    case 1:
    case 6: {
      bestPayoff = bActionStr.toLowerCase().includes('coop') ? 3 : 1;
      bestActionLabel = 'Defect';
      takeaway = moduleId === 6
        ? 'Defecting earns an extra $1 in this round. It may change how your opponent plays in later rounds.'
        : 'Against either move, defecting earns exactly 1 more point than cooperating.';
      break;
    }

    // -------------------------------------------------------------------------
    // Module 2: Launch-or-Wait (Sequential Entry)
    // -------------------------------------------------------------------------
    case 2: {
      const staysOut = (reply?.('Launch') ?? bActionStr) === 'Stay Out';
      bestPayoff = staysOut ? 4 : 2;
      bestActionLabel = 'Launch';
      takeaway = staysOut
        ? 'Launching keeps this rival out and gives you the market.'
        : 'Even when the rival enters, launching earns 2 points. Waiting earns at most 1.';
      break;
    }

    // -------------------------------------------------------------------------
    // Module 3: Simultaneous Price Competition (Bertrand 2x2)
    // -------------------------------------------------------------------------
    case 3: {
      const isBotHigh = bActionStr.toLowerCase().includes('high');
      if (isBotHigh) {
        bestPayoff = 3;
        bestActionLabel = 'Low Price';
        if (pActionStr.toLowerCase().includes('high')) {
          takeaway = 'Choosing Low Price would have earned you 1 pt more than High Price by undercutting the bot.';
        } else {
          takeaway = 'Choosing Low Price was your best response, undercutting your rival for 3 pts.';
        }
      } else {
        bestPayoff = 1;
        bestActionLabel = 'Low Price';
        if (pActionStr.toLowerCase().includes('high')) {
          takeaway = 'Choosing Low Price would have earned you 1 pt more than High Price against an undercutting rival.';
        } else {
          takeaway = 'Choosing Low Price was your best response, matching your rival to avoid getting wiped out.';
        }
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 4: Promotion Timing (3x3 Mixed Strategy)
    // -------------------------------------------------------------------------
    case 4: {
      bestPayoff = 1;
      const days = ['Monday', 'Wednesday', 'Friday'];
      const altDay = days.find(d => !bActionStr.includes(d)) ?? 'Monday';
      bestActionLabel = `Different Day (${altDay})`;

      if (earnedPayoff === 1) {
        takeaway = `Picking a different day from the bot was your best response, earning 1 pt by avoiding a schedule clash.`;
      } else {
        takeaway = `Picking ${altDay} instead of ${pActionStr} would have earned you 1 pt more by avoiding promotion clash.`;
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 5: Entry Deterrence & Strategic Commitment
    // -------------------------------------------------------------------------
    case 5: {
      const commit = (reply?.('Commit') ?? bActionStr) === 'Stay Out' ? 4 : -2;
      const flexible = (reply?.('Stay Flexible') ?? bActionStr) === 'Stay Out' ? 4 : 2;
      bestPayoff = Math.max(commit, flexible);
      bestActionLabel = commit === flexible ? 'Either move' : commit > flexible ? 'Commit' : 'Stay Flexible';
      takeaway = `Against this rival, committing earns ${commit} points and staying flexible earns ${flexible}.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 7: Second-Price Vickrey Auction
    // -------------------------------------------------------------------------
    case 7: {
      const val = context.studentValuation ?? 8;
      bestPayoff = Math.max(0, val - number);
      bestActionLabel = `Bid your value (${money(val)})`;
      takeaway = `The other bid was ${money(number)}. Bidding your value earns ${money(bestPayoff)}. Other bids can earn the same profit.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 8: First-Price Sealed-Bid Auction
    // -------------------------------------------------------------------------
    case 8: {
      const val = context.studentValuation ?? 8;
      bestOnGrid(0, 12, 0.5, bid => {
        return bid > number ? val - bid : bid === number ? (val - bid) / 2 : 0;
      }, money);
      takeaway = `The other bid was ${money(number)}. Compare losing, tying and winning at the lowest available price. This is a comparison after the bids are revealed.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 9: Split-the-Pie (Demand Game)
    // -------------------------------------------------------------------------
    case 9: {
      bestOnGrid(0, 10, 0.5, demand => demand + number <= 10 ? demand : 1, demand => `Ask for ${demand}`);
      takeaway = `The other player requested ${number}. A total above 10 gives both players 1 point.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 10: Costly Signaling & Asymmetric Information (Spence)
    // -------------------------------------------------------------------------
    case 10: {
      const signalCost = context.signalingType === 'High Quality' ? 2 : 5;
      if (context.activeBotId === 'lemon_cynic') {
        comparisonAvailable = false;
        takeaway = 'This buyer sometimes declines even after a signal. We cannot know what they would have done on a different draw.';
      } else {
        const revenue = (move: string) => (reply?.(move) ?? bActionStr) === 'Trust' ? 10 : 3;
        const signal = revenue('Yes (Costly)') - signalCost;
        const skip = revenue('No');
        bestPayoff = Math.max(signal, skip);
        bestActionLabel = signal > skip ? 'Signal' : 'Skip the signal';
        takeaway = `After the ${signalCost}-point cost, signaling earns ${signal}. Skipping the signal earns ${skip}.`;
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 11: Keynesian Beauty Contest (2/3 of Average)
    // -------------------------------------------------------------------------
    case 11: {
      const targetGuess = Math.floor(number / 2);
      bestActionLabel = `Guess ${targetGuess}`;
      bestPayoff = number === 0 ? 5 : 10;
      takeaway = number === 0
        ? 'With the other guess at zero, guessing zero ties for 5 points. A higher guess loses.'
        : `A guess of ${targetGuess} beats ${number} once the target is recalculated from both guesses.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 12: Public Goods Dilemma / Commons
    // -------------------------------------------------------------------------
    case 12: {
      const bContr = number;
      // Payoff: (20 - c) + 0.8 * (c + bContr) = 20 + 0.8*bContr - 0.2*c
      // Best individual response is c = 0
      bestPayoff = Math.round((20 + 0.8 * bContr) * 10) / 10;
      bestActionLabel = '0 pts';

      const diff = Math.round((bestPayoff - earnedPayoff) * 10) / 10;

      if (diff > 0.05) {
        takeaway = `Contributing 0 pts would have earned you ${diff} pts more by keeping your private tokens while sharing the bot's pool.`;
      } else {
        takeaway = 'Contributing 0 pts was your payoff-maximizing best response against this opponent.';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 13: Stag Hunt Coordination
    // -------------------------------------------------------------------------
    case 13: {
      const isBotStag = bActionStr.toLowerCase().includes('stag');
      if (isBotStag) {
        bestPayoff = 10;
        bestActionLabel = 'Stag';
        if (pActionStr.toLowerCase().includes('hare')) {
          takeaway = 'Choosing Stag would have earned you 6 pts more than Hare when your partner coordinated.';
        } else {
          takeaway = 'Choosing Stag was your best response, coordinating for the mutual 10 pt payoff.';
        }
      } else {
        bestPayoff = 4;
        bestActionLabel = 'Hare';
        if (pActionStr.toLowerCase().includes('stag')) {
          takeaway = 'Choosing Hare would have earned you 4 pts more than Stag when your partner defected.';
        } else {
          takeaway = 'Choosing Hare was your best response, securing 4 pts when your partner played safe.';
        }
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 14: Bertrand Price Competition (Continuous)
    // -------------------------------------------------------------------------
    case 14: {
      bestOnGrid(10, 50, 1, price => {
        const gross = (price - 10) * (100 - price);
        return price < number ? gross : price === number ? gross / 2 : 0;
      }, money);
      takeaway = 'A lower price takes all sales. Matching splits sales but keeps a larger margin than cutting by a dollar.';
      break;
    }

    // -------------------------------------------------------------------------
    // Module 15: Hawk-Dove Brinkmanship
    // -------------------------------------------------------------------------
    case 15: {
      const isBotDove = bActionStr.toLowerCase().includes('dove');
      if (isBotDove) {
        bestPayoff = 6;
        bestActionLabel = 'Hawk';
        if (pActionStr.toLowerCase().includes('dove')) {
          takeaway = 'Playing Hawk would have earned you 3 pts more by taking advantage of your opponent’s concession.';
        } else {
          takeaway = 'Playing Hawk was your best response, capturing 6 pts against a conciliatory Dove.';
        }
      } else {
        bestPayoff = 0;
        bestActionLabel = 'Dove';
        if (pActionStr.toLowerCase().includes('hawk')) {
          takeaway = 'Playing Dove would have saved you 10 pts by avoiding a mutually destructive collision.';
        } else {
          takeaway = 'Playing Dove was your best response, avoiding a -10 pt crash against an aggressive Hawk.';
        }
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 16: Ultimatum Bargaining ($10 Pie)
    // -------------------------------------------------------------------------
    case 16: {
      const minimum = context.activeBotId === 'equity_enforcer' ? 4.5
        : context.activeBotId === 'spiteful_punisher' ? 3
        : context.activeBotId === 'homo_economicus' ? 0.5 : 2.5;
      bestOnGrid(0, 10, 0.5, offer => {
        const accepted = reply ? reply(offer) === 'Accept' : offer >= minimum;
        return accepted ? 10 - offer : 0;
      }, offer => `Offer ${money(offer)}`);
      takeaway = `The smallest offer this bot accepts is ${money(10 - bestPayoff)}. A lower offer leaves both with $0.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 17: Matching Pennies (Zero-Sum)
    // -------------------------------------------------------------------------
    case 17: {
      const isBotHeads = bActionStr.toLowerCase().includes('heads');
      bestPayoff = 2;
      bestActionLabel = isBotHeads ? 'Heads' : 'Tails';

      if (earnedPayoff === 2) {
        takeaway = `Matching ${bestActionLabel} was your best response, winning +2 pts against this opponent.`;
      } else {
        takeaway = `Playing ${bestActionLabel} would have earned you 2 pts more by matching the bot's coin.`;
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 18: Battle of the Sexes
    // -------------------------------------------------------------------------
    case 18: {
      const isBotOpera = bActionStr.toLowerCase().includes('opera');
      if (isBotOpera) {
        bestPayoff = 3;
        bestActionLabel = 'Opera';
        if (pActionStr.toLowerCase().includes('football')) {
          takeaway = 'Choosing Opera would have coordinated with your partner and earned you 3 pts instead of 0 pts.';
        } else {
          takeaway = 'Choosing Opera was your best response, coordinating for 3 pts.';
        }
      } else {
        bestPayoff = 2;
        bestActionLabel = 'Football';
        if (pActionStr.toLowerCase().includes('opera')) {
          takeaway = 'Choosing Football would have coordinated with your partner and earned you 2 pts instead of 0 pts.';
        } else {
          takeaway = 'Choosing Football was your best response, conceding to avoid a 0 pt clash.';
        }
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 19: The Trust Game
    // -------------------------------------------------------------------------
    case 19: {
      if (reply) {
        bestOnGrid(0, 10, 1, sent => 10 - sent + Number(reply(sent)), sent => `Send ${sent} points`);
        takeaway = 'For each possible transfer, add the points you held back to the amount this trustee would return.';
      } else {
        comparisonAvailable = false;
        takeaway = 'A different transfer could also change the amount returned.';
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 20: Centipede Game
    // -------------------------------------------------------------------------
    case 20: {
      const myNode = context.centipedeNode ?? 1;
      const didBotTake = bActionStr.toLowerCase().includes('take');
      const takePayoff = myNode === 1 ? 2 : myNode === 3 ? 4 : 6;
      if (pActionStr.toLowerCase().includes('take')) {
        // Taking ends the game before the bot acts. Its unplayed response cannot
        // be used as an observed counterfactual, especially for a random bot.
        comparisonAvailable = false;
        takeaway = `Taking at Node ${myNode} earned ${earnedPayoff} points. Passing would have given the bot the next move, which was not played.`;
      } else if (didBotTake) {
        // If bot took right after player passed, player could have taken on their own turn
        bestPayoff = takePayoff;
        bestActionLabel = `Take at Node ${myNode}`;
        if (pActionStr.toLowerCase().includes('pass')) {
          takeaway = `Taking at Node ${myNode} would have earned you 1 pt more than letting the bot exit first.`;
        } else {
          takeaway = `Taking at Node ${myNode} was your best response, pre-empting the bot's exit.`;
        }
      } else {
        // Compare the completed path with taking at the player's decision node.
        bestPayoff = Math.max(earnedPayoff, takePayoff);
        bestActionLabel = earnedPayoff >= takePayoff ? pActionStr : `Take at Node ${myNode}`;
        takeaway = earnedPayoff >= takePayoff
          ? 'Passing let the project grow and earned at least as much as taking at your turn.'
          : `Taking at Node ${myNode} would have earned ${takePayoff - earnedPayoff} more points.`;
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 21: Cournot Duopoly Competition
    // -------------------------------------------------------------------------
    case 21: {
      bestOnGrid(10, 45, 0.5, q => Math.round(q * (90 - q - number)) / 100, q => `${q} units`);
      takeaway = `The other firm produced ${number} units. Your best available output balances selling more units against reducing the price on each one.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 22: Hotelling's Spatial Competition
    // -------------------------------------------------------------------------
    case 22: {
      bestOnGrid(0, 100, 1, x => x === number ? 50
        : x < number ? (x + number) / 2 : 100 - (x + number) / 2, x => `Location ${x}`);
      takeaway = number === 50 ? 'Matching the rival at the center gives you half the customers.'
        : 'Moving one step toward the center from the other cart captures the larger side of the beach.';
      break;
    }

    // -------------------------------------------------------------------------
    // Module 23: Colonel Blotto Resource War
    // -------------------------------------------------------------------------
    case 23: {
      bestPayoff = 1;

      // Parse opponent's actual allocation from botActionRaw
      let botA = 34;
      let botB = 33;
      let botC = 33;
      if (typeof botActionRaw === 'object' && botActionRaw !== null) {
        botA = botActionRaw.a ?? 34;
        botB = botActionRaw.b ?? 33;
        botC = botActionRaw.c ?? 33;
      } else if (typeof botActionRaw === 'string') {
        const match = botActionRaw.match(/Passes\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
        if (match) {
          botA = parseInt(match[1], 10);
          botB = parseInt(match[2], 10);
          botC = parseInt(match[3], 10);
        }
      }

      // Sort fronts by bot strength to find the two easiest passes to conquer
      const fronts = [
        { name: 'Pass A', troops: botA },
        { name: 'Pass B', troops: botB },
        { name: 'Pass C', troops: botC }
      ];
      fronts.sort((f1, f2) => f1.troops - f2.troops);
      const target1 = fronts[0];
      const target2 = fronts[1];

      // Minimal troops required to conquer each target
      const need1 = target1.troops + 1;
      const need2 = target2.troops + 1;
      const remainingForTarget2 = 100 - need1;

      bestActionLabel = `${need1} on ${target1.name}, ${remainingForTarget2} on ${target2.name}`;

      if (earnedPayoff === 1) {
        takeaway = `Your battalion allocation conquered the battlefield against ${context.botName || 'the opponent'}'s (${botA}/${botB}/${botC}) deployment for a +1 pt victory!`;
      } else {
        const action1Desc = target1.troops === 0 ? `1 battalion to ${target1.name} (beating 0)` : `${need1} battalions to ${target1.name} (beating ${target1.troops})`;
        const action2Desc = `${need2}+ to ${target2.name} (beating ${target2.troops})`;
        takeaway = `Allocating ${action1Desc} and ${action2Desc} would have conquered 2 fronts for a +1 pt win.`;
      }
      break;
    }

    // -------------------------------------------------------------------------
    // Module 24: Common-Value Auction & Winner's Curse
    // -------------------------------------------------------------------------
    case 24: {
      const trueVal = context.cvTrueValue ?? 50;
      bestOnGrid(10, 90, 0.5, bid => bid > number ? trueVal - bid
        : bid === number ? (trueVal - bid) / 2 : 0, money);
      takeaway = `The other bid was ${money(number)} and the lease was worth ${money(trueVal)}. Neither figure was known when you chose.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 25: Dollar Auction Escalation Trap
    // -------------------------------------------------------------------------
    case 25: {
      bestOnGrid(0.10, 2.50, 0.10, bid => {
        const other = Number(reply?.(bid) ?? number);
        return (bid > other ? 1 : bid === other ? 0.5 : 0) - bid;
      }, money);
      takeaway = bestPayoff < 0
        ? 'Every available bid loses money against this strategy. The best bid minimizes the loss.'
        : 'Both players pay. Count $1 for a win, $0.50 for a tie or $0 for a loss before subtracting the bid.';
      break;
    }

    // -------------------------------------------------------------------------
    // Module 26: Traveler's Dilemma
    // -------------------------------------------------------------------------
    case 26: {
      const claim = Math.max(2, number - 1);
      bestPayoff = number === 2 ? 2 : claim + 2;
      bestActionLabel = `$${claim}`;
      takeaway = number === 2
        ? 'The rival claimed the minimum. Matching pays $2 and every higher claim pays $0.'
        : `Claiming $${claim} against $${number} wins the $2 bonus, for a total of $${bestPayoff}.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 27: Renewable Ocean Fishery (Ostrom Commons)
    // -------------------------------------------------------------------------
    case 27: {
      bestOnGrid(0, 10, 1, effort => {
        const fleet = effort + number;
        return effort * (fleet > 12 ? -0.5 : fleet > 8 ? 0.9 : 2);
      }, effort => `${effort} boats`);
      takeaway = `The other fleet sent ${number} boats. The return per boat drops as the combined fleet passes 8 and 12 boats.`;
      break;
    }

    // -------------------------------------------------------------------------
    // Module 28: Market for Lemons
    // -------------------------------------------------------------------------
    case 28: {
      if (!reply || !context.carBuyerValue) {
        comparisonAvailable = false;
        takeaway = 'A different offer could change the seller’s decision.';
      } else {
        const worth = context.carBuyerValue;
        bestOnGrid(1000, 9000, 250, price =>
          String(reply(price)).startsWith('Accept') ? (worth - price) / 100 : 0,
          price => `Offer $${price.toLocaleString('en-US')}`);
        takeaway = `The car was worth $${worth.toLocaleString('en-US')} to you. Compare the lowest accepted offer with walking away at zero profit. Each $100 of profit earns $1 on the scoreboard.`;
      }
      break;
    }

    default: {
      comparisonAvailable = false;
      takeaway = 'Compare the observed moves and their payoffs.';
      break;
    }
  }

  if (([7, 8, 9, 11, 12, 14, 21, 22, 24, 25, 26, 27].includes(moduleId) && !Number.isFinite(number))
    || !Number.isFinite(bestPayoff) || bestPayoff + 0.001 < earnedPayoff) {
    // Never present an unobserved or inconsistent alternative as a best reply.
    comparisonAvailable = false;
    bestPayoff = earnedPayoff;
    bestActionLabel = pActionStr;
    takeaway = 'We could not verify an alternative move for this result.';
  }
  const isBestResponse = comparisonAvailable && earnedPayoff >= bestPayoff - 0.001;
  const difference = Math.max(0, Math.round((bestPayoff - earnedPayoff) * 100) / 100);

  return {
    earnedPayoff,
    bestPayoff,
    bestActionLabel,
    isBestResponse,
    difference,
    takeaway,
    comparisonAvailable
  };
}
