import React from 'react';
import { centipedePayoff } from '../liveMatch';

export interface SequentialVisualizerProps {
  gameId: number;
  botName: string;
  botAvatar: string;
  // Current or played states
  ultimatumOffer?: number;
  trustInvestment?: number;
  auctionBid?: number;
  studentValuation?: number;
  bertrandPrice?: number;
  beautyGuess?: number;
  publicGoodsContr?: number;
  centipedeNode?: number;
  centipedePath?: Array<{ node: number; mover: 'player' | 'bot'; action: 'Pass' | 'Take' }>;
  // New props for Games 2, 5, 8, 9, 10
  launchChoice?: 'Launch' | 'Wait';
  entryChoice?: 'Enter' | 'Stay Out';
  deterrenceChoice?: 'Commit' | 'Stay Flexible';
  pieDemand?: number;
  botPieDemand?: number;
  signalingType?: 'High Quality' | 'Low Quality';
  signalingChoice?: 'Yes (Costly)' | 'No';
  // Games 21, 22, 23, 24
  cournotQuantity?: number;
  botCournotQuantity?: number;
  hotellingLocation?: number;
  botHotellingLocation?: number;
  blottoAllocations?: { a: number; b: number; c: number };
  botBlottoAllocations?: { a: number; b: number; c: number };
  cvBid?: number;
  botCvBid?: number;
  cvTrueValue?: number;
  cvPlayerSignal?: number;
  cvBotSignal?: number;
  dollarBid?: number;
  botDollarBid?: number;
  travelerClaim?: number;
  botTravelerClaim?: number;
  fisheryEffort?: number;
  botFisheryEffort?: number;
  lemonPrice?: number;
  botLemonAction?: string;
  playedOutcome?: {
    playerAction: any;
    botAction: any;
    playerPayoff: number;
    botPayoff: number;
  };
}

export const SequentialVisualizer: React.FC<SequentialVisualizerProps> = ({
  gameId,
  botName,
  botAvatar,
  ultimatumOffer = 4,
  trustInvestment = 5,
  auctionBid = 5,
  studentValuation = 8,
  bertrandPrice = 35,
  beautyGuess = 33,
  publicGoodsContr = 10,
  centipedeNode = 1,
  launchChoice = 'Launch',
  entryChoice = 'Enter',
  deterrenceChoice = 'Commit',
  pieDemand = 5,
  botPieDemand = 5,
  signalingType = 'High Quality',
  signalingChoice = 'Yes (Costly)',
  cournotQuantity = 30,
  botCournotQuantity = 30,
  hotellingLocation = 50,
  botHotellingLocation = 50,
  blottoAllocations = { a: 34, b: 33, c: 33 },
  botBlottoAllocations = { a: 50, b: 50, c: 0 },
  cvBid = 44,
  botCvBid = 42,
  cvTrueValue = 50,
  cvPlayerSignal = 52,
  cvBotSignal = 48,
  dollarBid = 0.8,
  botDollarBid = 0.9,
  travelerClaim = 98,
  botTravelerClaim = 100,
  fisheryEffort = 4,
  botFisheryEffort = 4,
  lemonPrice = 5000,
  botLemonAction: _botLemonAction,
  playedOutcome
}) => {
  // Game 16: Ultimatum Bargaining Split Bar
  if (gameId === 16) {
    const offer = playedOutcome ? Number(playedOutcome.playerAction) : ultimatumOffer;
    const wasRejected = playedOutcome?.botAction === 'Reject';
    const proposerShare = wasRejected ? 0 : Math.max(0, 10 - offer);
    const responderShare = wasRejected ? 0 : offer;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🍰</span>
            <span>How the $10 is split</span>
          </span>
          {playedOutcome && (
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                wasRejected
                  ? 'bg-rose-950 text-rose-300 border-rose-700'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-700'
              }`}
            >
              {wasRejected ? '✗ Offer Rejected ($0 / $0)' : '✓ Offer Accepted'}
            </span>
          )}
        </div>

        {/* 2-Part Color Split Bar */}
        <div className="space-y-1.5">
          <div className="h-8 w-full rounded-xl overflow-hidden flex bg-slate-900 border border-slate-800 p-0.5">
            <div
              style={{ width: `${(proposerShare / 10) * 100}%` }}
              className="bg-blue-600 h-full rounded-l-lg transition-all flex items-center justify-center text-xs font-black text-white shadow-inner"
            >
              {proposerShare > 1.5 && `You: $${proposerShare}`}
            </div>
            <div
              style={{ width: `${(responderShare / 10) * 100}%` }}
              className="bg-emerald-600 h-full rounded-r-lg transition-all flex items-center justify-center text-xs font-black text-white shadow-inner gap-1"
            >
              {responderShare > 1.5 && (
                <>
                  <span>{botAvatar}</span>
                  <span>{botName}: ${responderShare}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-300 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span>You get <strong className="text-blue-300">${proposerShare}</strong></span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>{botAvatar} The other player gets <strong className="text-emerald-300">${responderShare}</strong></span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Game 19: The Trust Game Investment Pipeline
  if (gameId === 19) {
    const sent = playedOutcome ? Number(playedOutcome.playerAction) : trustInvestment;
    const kept = 10 - sent;
    const tripled = sent * 3;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏦</span>
            <span>How your transfer works</span>
          </span>
          <span className="text-amber-400 font-bold">The amount sent triples</span>
        </div>

        {/* 3-Stage Pipeline Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">1. You send</div>
            <div className="text-xl font-black text-sky-400">{sent} pts</div>
            <div className="text-[10px] text-slate-400">You keep {kept} of 10 points</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 space-y-1">
            <div className="text-[11px] font-mono text-amber-300 uppercase">2. The trustee gets</div>
            <div className="text-xl font-black text-amber-300">{tripled} pts</div>
            <div className="text-[10px] text-amber-200/80">3 × {sent} points</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="text-[11px] font-mono text-emerald-400 uppercase">3. You get back</div>
            <div className="text-xl font-black text-emerald-400">
                {playedOutcome ? `${Number(playedOutcome.botAction)} pts` : 'Up to the trustee'}
            </div>
            <div className="text-[10px] text-slate-400">{playedOutcome ? `You finish with ${playedOutcome.playerPayoff} pts` : `Between 0 and ${tripled} points`}</div>
          </div>
        </div>
      </div>
    );
  }

  // Do not infer anyone's private bid from their strategy description.
  if (gameId === 7 || gameId === 8) {
    const secondPrice = gameId === 7;
    const bid = playedOutcome ? Number(playedOutcome.playerAction) : auctionBid;
    const otherBid = Number(playedOutcome?.botAction);
    const price = secondPrice ? Math.min(bid, otherBid) : Math.max(bid, otherBid);
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm space-y-3 text-slate-200">
        <h4 className="font-bold text-white">{secondPrice ? 'Second price' : 'First price'}</h4>
        <p>The highest bid wins. The winner pays {secondPrice ? 'the other bid' : 'their own bid'}. Equal bids split the profit.</p>
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-slate-900 p-2"><dt>Your value</dt><dd className="font-bold">${studentValuation.toFixed(2)}</dd></div>
          <div className="rounded-lg bg-sky-950 p-2"><dt>Your bid</dt><dd className="font-bold text-sky-300">${bid.toFixed(2)}</dd></div>
          <div className="col-span-2 sm:col-span-1 rounded-lg bg-amber-950 p-2"><dt>Other bid</dt><dd className="font-bold text-amber-200">{playedOutcome ? `$${otherBid.toFixed(2)}` : 'Sealed'}</dd></div>
        </dl>
        {playedOutcome && (
          <p>{bid === otherBid ? 'You tied.' : bid > otherBid ? 'You won.' : 'The other player won.'} The price was ${price.toFixed(2)}. Your profit was ${playedOutcome.playerPayoff.toFixed(2)}.</p>
        )}
      </div>
    );
  }

  // Game 14: Bertrand Duopoly Price Competition
  if (gameId === 14) {
    const studentPriceVal = playedOutcome ? Number(playedOutcome.playerAction) : bertrandPrice;
    const botPriceVal = playedOutcome ? Number(playedOutcome.botAction) : 34;
    const cost = 10;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏷️</span>
            <span>Price competition</span>
          </span>
          <span className="text-rose-400 font-bold">Cost Floor: ${cost}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Unit Cost (MC)</div>
            <div className="text-lg font-black text-slate-100">${cost}</div>
            <div className="text-[10px] text-slate-400">Zero-Profit Floor</div>
          </div>
          <div className="p-3 rounded-xl bg-sky-950/60 border border-sky-800/60">
            <div className="text-[11px] font-mono text-sky-300">Your Price</div>
            <div className="text-lg font-black text-sky-300">${studentPriceVal}</div>
            <div className="text-[10px] text-sky-200">Margin: +${Math.max(0, studentPriceVal - cost)}</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800/60">
            <div className="text-[11px] font-mono text-amber-300">{botName}'s Price</div>
            <div className="text-lg font-black text-amber-300">${botPriceVal}</div>
            <div className="text-[10px] text-amber-200">{studentPriceVal < botPriceVal ? 'You Underbid' : studentPriceVal === botPriceVal ? 'Split Market' : 'Bot Underbid'}</div>
          </div>
        </div>
      </div>
    );
  }

  // Game 11: Keynesian Beauty Contest (2/3 of Average)
  if (gameId === 11) {
    const guess = playedOutcome ? Number(playedOutcome.playerAction) : beautyGuess;
    const botGuess = playedOutcome ? Number(playedOutcome.botAction) : 30;
    const avg = Math.round(((guess + botGuess) / 2) * 10) / 10;
    const target = Math.round(avg * (2 / 3) * 10) / 10;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>💭</span>
            <span>Beauty Contest: Target vs Guesses (0 - 100)</span>
          </span>
          <span className="text-amber-400 font-bold">Target = 2/3 × Mean</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-xl bg-sky-950/60 border border-sky-800/60">
            <div className="text-[11px] font-mono text-sky-300">Your Guess</div>
            <div className="text-lg font-black text-sky-300">{guess}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-800/60">
            <div className="text-[11px] font-mono text-amber-300">{botName}'s Guess</div>
            <div className="text-lg font-black text-amber-300">{botGuess}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Average</div>
            <div className="text-lg font-black text-slate-200">{avg}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-600/70">
            <div className="text-[11px] font-mono text-emerald-300">2/3 Target</div>
            <div className="text-lg font-black text-emerald-300">{target}</div>
          </div>
        </div>
      </div>
    );
  }

  // Game 12: Public Goods Funding Pool
  if (gameId === 12) {
    const contr = playedOutcome ? Number(playedOutcome.playerAction) : publicGoodsContr;
    const botContr = playedOutcome ? Number(playedOutcome.botAction) : 8;
    const pool = (contr + botContr) * 1.6;
    const share = Math.round((pool / 2) * 10) / 10;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🌍</span>
            <span>Public Goods Pool & Return Breakdown</span>
          </span>
          <span className="text-emerald-400 font-bold">1.6× Multiplier (0.8× / player)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Your Tokens Kept</div>
            <div className="text-lg font-black text-slate-100">{20 - contr} pts</div>
            <div className="text-[10px] text-slate-400">Guaranteed Return</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60">
            <div className="text-[11px] font-mono text-amber-300">Total Group Pool</div>
            <div className="text-lg font-black text-amber-300">{Math.round(pool * 10) / 10} pts</div>
            <div className="text-[10px] text-amber-200">1.6× ({contr} + {botContr})</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 col-span-2 sm:col-span-1">
            <div className="text-[11px] font-mono text-emerald-300">Your Pool Dividend</div>
            <div className="text-lg font-black text-emerald-300">+{share} pts</div>
            <div className="text-[10px] text-emerald-200">Equal Split of Pool</div>
          </div>
        </div>
      </div>
    );
  }

  // Game 20: Centipede Sequential Node Tree
  if (gameId === 20) {
    const nodes = Array.from({ length: 6 }, (_, index) => {
      const n = index + 1;
      const [you, bot] = centipedePayoff(n);
      return { n, mover: n % 2 ? 'You' : botName, take: `You ${you} · Bot ${bot}` };
    });

    const activeNode = playedOutcome && String(playedOutcome.playerAction).startsWith('Pass')
      ? Math.min(centipedeNode + 1, 6) : centipedeNode;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🐛</span>
            <span>Centipede payoffs</span>
          </span>
          <span className="text-amber-400 font-bold">Scores: You · Bot</span>
        </div>
        <p className="text-xs text-slate-300">A sponsor funds your shared project. Each Pass earns 1 point for both players and gives the other player a turn. Take closes the project and gives the taker a 2-point bonus.</p>

        {/* 6-Node Horizontal Chain Flow */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {nodes.map((node) => {
            const isReached = node.n <= activeNode;
            const isExitNode = node.n === activeNode;
            return (
              <div
                key={node.n}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isExitNode
                    ? 'bg-amber-950/70 border-amber-500 ring-2 ring-amber-400/50 shadow-lg text-white'
                    : isReached
                    ? 'bg-slate-900 border-slate-700 text-slate-300'
                    : 'bg-slate-950/40 border-slate-900 text-slate-600 opacity-50'
                }`}
              >
                <div className="text-[10px] font-mono font-bold uppercase text-slate-400">
                  Node {node.n}
                </div>
                <div className="text-xs font-black text-sky-300 my-0.5 truncate">
                  {node.mover}
                </div>
                <div className="text-[11px] font-mono text-rose-300 font-bold">
                  Take: {node.take}
                </div>
                {isExitNode && (
                  <div className="text-[9px] font-mono bg-amber-400 text-slate-950 font-black rounded px-1 mt-1">
                    {playedOutcome ? '🎯 Exit Node' : 'Active'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs font-bold text-emerald-300">If both Pass all six turns: You 6 · Bot 6.</p>
      </div>
    );
  }

  // Game 2: Launch-or-Wait (Sequential Decision Tree)
  if (gameId === 2) {
    const activeFM = playedOutcome ? String(playedOutcome.playerAction) : launchChoice;
    const activeSM = playedOutcome ? String(playedOutcome.botAction) : entryChoice;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🚀</span>
            <span>Extensive-Form Game Tree (Sequential Entry)</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-sky-400 font-bold">You: First Mover</span>
            <span className="text-slate-600">➔</span>
            <span className="text-[11px] font-mono text-amber-400 font-bold">{botName}: Second Mover</span>
          </div>
        </div>

        {/* Tree Visualizer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* Branch A: Launch */}
          <div
            className={`rounded-xl p-3 border transition-all ${
              activeFM === 'Launch'
                ? 'bg-sky-950/30 border-sky-500/80 ring-1 ring-sky-500/30'
                : 'bg-slate-900/60 border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 mb-2.5">
              <span className="font-black text-sky-300 flex items-center gap-1.5">
                <span>🚀</span>
                <span>Branch: You choose 'Launch'</span>
              </span>
              {activeFM === 'Launch' && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-900/80 text-sky-200 border border-sky-700">
                  Chosen Root
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeFM === 'Launch' && activeSM === 'Enter'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{botAvatar}</span>
                    <span>Follower Enters (Shared Duopoly)</span>
                    <span className="text-[9px] font-mono bg-indigo-900/80 text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-700">
                      ⭐ SPNE
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">Backward induction follower best response (2 {'>'} 1)</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +2 pts</div>
                  <div className="text-amber-300">Bot: +2 pts</div>
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeFM === 'Launch' && activeSM === 'Stay Out'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{botAvatar}</span>
                    <span>Follower Stays Out</span>
                  </div>
                  <div className="text-[11px] text-slate-400">First-mover captures full monopoly</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +4 pts</div>
                  <div className="text-amber-300">Bot: +1 pt</div>
                </div>
              </div>
            </div>
          </div>

          {/* Branch B: Wait */}
          <div
            className={`rounded-xl p-3 border transition-all ${
              activeFM === 'Wait'
                ? 'bg-amber-950/30 border-amber-500/80 ring-1 ring-amber-500/30'
                : 'bg-slate-900/60 border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 mb-2.5">
              <span className="font-black text-amber-300 flex items-center gap-1.5">
                <span>⏳</span>
                <span>Branch: You choose 'Wait'</span>
              </span>
              {activeFM === 'Wait' && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-900/80 text-amber-200 border border-amber-700">
                  Chosen Root
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeFM === 'Wait' && activeSM === 'Enter'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{botAvatar}</span>
                    <span>Follower Enters (Seizes Market)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Follower captures first-mover opening (4 {'>'} 0)</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +1 pt</div>
                  <div className="text-amber-300">Bot: +4 pts</div>
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeFM === 'Wait' && activeSM === 'Stay Out'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{botAvatar}</span>
                    <span>Follower Stays Out (Both Miss Out)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Nobody enters the market</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: 0 pts</div>
                  <div className="text-amber-300">Bot: 0 pts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Game 5: Entry Deterrence & Strategic Commitment Tree
  if (gameId === 5) {
    const activeIncumbent = playedOutcome ? String(playedOutcome.playerAction) : deterrenceChoice;
    const activeEntrant = playedOutcome ? String(playedOutcome.botAction) : entryChoice;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏰</span>
            <span>Strategic Commitment & Entry Deterrence Tree</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-sky-400 font-bold">You: Incumbent</span>
            <span className="text-slate-600">➔</span>
            <span className="text-[11px] font-mono text-amber-400 font-bold">{botName}: Challenger</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {/* Branch A: Commit */}
          <div
            className={`rounded-xl p-3 border transition-all ${
              activeIncumbent === 'Commit'
                ? 'bg-indigo-950/30 border-indigo-500/80 ring-1 ring-indigo-500/30'
                : 'bg-slate-900/60 border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 mb-2.5">
              <span className="font-black text-indigo-300 flex items-center gap-1.5">
                <span>🏰</span>
                <span>Irreversible Commitment (Sunk Capital)</span>
              </span>
              <span className="text-[9px] font-mono bg-indigo-900/80 text-indigo-200 px-1.5 py-0.5 rounded border border-indigo-700">
                ⭐ SPNE Path
              </span>
            </div>

            <div className="space-y-2">
              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeIncumbent === 'Commit' && activeEntrant === 'Stay Out'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-emerald-300 flex items-center gap-1">
                    <span>✓ Challenger Stays Out (Deterred!)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Challenger avoids price war (0 {'>'} -2)</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +4 pts</div>
                  <div className="text-amber-300">Bot: 0 pts</div>
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeIncumbent === 'Commit' && activeEntrant === 'Enter'
                    ? 'bg-rose-950/80 border-rose-500 ring-2 ring-rose-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-rose-300 flex items-center gap-1">
                    <span>⚔️ Challenger Enters (Price War)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Mutually destructive price collapse</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-rose-300">You: -2 pts</div>
                  <div className="text-rose-300">Bot: -2 pts</div>
                </div>
              </div>
            </div>
          </div>

          {/* Branch B: Stay Flexible */}
          <div
            className={`rounded-xl p-3 border transition-all ${
              activeIncumbent === 'Stay Flexible'
                ? 'bg-amber-950/30 border-amber-500/80 ring-1 ring-amber-500/30'
                : 'bg-slate-900/60 border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 mb-2.5">
              <span className="font-black text-amber-300 flex items-center gap-1.5">
                <span>🔄</span>
                <span>Stay Flexible (No Sunk Commitment)</span>
              </span>
            </div>

            <div className="space-y-2">
              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeIncumbent === 'Stay Flexible' && activeEntrant === 'Enter'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1">
                    <span>Challenger Enters (Duopoly Sharing)</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Threat not credible; entry accommodated (+2 vs -2)</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +2 pts</div>
                  <div className="text-amber-300">Bot: +2 pts</div>
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border flex items-center justify-between ${
                  activeIncumbent === 'Stay Flexible' && activeEntrant === 'Stay Out'
                    ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-400/40'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-200">Challenger Stays Out</div>
                  <div className="text-[11px] text-slate-400">Challenger backed down unnecessarily</div>
                </div>
                <div className="text-right font-mono font-black text-xs">
                  <div className="text-sky-300">You: +4 pts</div>
                  <div className="text-amber-300">Bot: 0 pts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }


  // Game 9: Split-the-Pie Bargaining (Demand Overlap Bar)
  if (gameId === 9) {
    const pDemand = playedOutcome ? Number(playedOutcome.playerAction) : pieDemand;
    const bDemand = playedOutcome ? Number(playedOutcome.botAction) : botPieDemand;
    const totalDemands = Math.round((pDemand + bDemand) * 10) / 10;
    const isCompatible = totalDemands <= 10;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🥧</span>
            <span>Split-the-Pie Demand Compatibility Bar</span>
          </span>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
              isCompatible
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                : 'bg-rose-950 text-rose-300 border-rose-700'
            }`}
          >
            {isCompatible
              ? `✓ Deal Succeeded (Sum: ${totalDemands} ≤ 10)`
              : `✗ Clash! Demands Exceed 10 (Sum: ${totalDemands})`}
          </span>
        </div>

        {/* 10-Point Demand Allocation Bar */}
        <div className="space-y-1.5">
          <div className="h-8 w-full rounded-xl overflow-hidden flex bg-slate-900 border border-slate-800 p-0.5">
            <div
              style={{ width: `${Math.min(100, (pDemand / 10) * 100)}%` }}
              className="bg-blue-600 h-full rounded-l-lg transition-all flex items-center justify-center text-xs font-black text-white shadow-inner truncate px-1"
            >
              You: {pDemand} pts
            </div>
            <div
              style={{ width: `${Math.min(100 - (pDemand / 10) * 100, (bDemand / 10) * 100)}%` }}
              className={`h-full transition-all flex items-center justify-center text-xs font-black text-white shadow-inner truncate px-1 ${
                isCompatible ? 'bg-amber-600' : 'bg-rose-600'
              }`}
            >
              {botName}: {bDemand} pts
            </div>
            {isCompatible && 10 - totalDemands > 0 && (
              <div
                style={{ width: `${((10 - totalDemands) / 10) * 100}%` }}
                className="bg-slate-800/60 h-full rounded-r-lg flex items-center justify-center text-[10px] font-mono text-slate-400"
              >
                +{(10 - totalDemands).toFixed(1)} Left
              </div>
            )}
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>0 pts</span>
            <span className="text-emerald-400 font-bold">Total Pie = 10 pts</span>
            <span>10 pts</span>
          </div>
        </div>

        {/* Outcome result summary */}
        <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex items-center justify-between">
          <div className="text-slate-300">
            {isCompatible ? (
              <span>Mutual Agreement: Both players receive their requested demands.</span>
            ) : (
              <span className="text-rose-300">
                Deal Collapsed: Greedy demands triggered Outside Options (+1 pt each).
              </span>
            )}
          </div>
          <div className="font-mono font-bold text-xs">
            {isCompatible ? (
              <span className="text-emerald-300">You: +{pDemand} pts · {botName}: +{bDemand} pts</span>
            ) : (
              <span className="text-slate-400">You: 1 pt · {botName}: 1 pt</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Game 10: Costly Signaling & Asymmetric Information (Information Tree)
  if (gameId === 10) {
    const cost = signalingType === 'High Quality' ? 2 : 5;
    const signaled = (playedOutcome?.playerAction ?? signalingChoice) === 'Yes (Costly)';
    return (
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-200">
        <h4 className="font-bold text-white">Your earnings after the warranty cost</h4>
        <p>The buyer sees whether you offer a warranty. Your product quality stays private.</p>
        <table className="w-full text-center">
          <thead><tr className="text-slate-300"><th scope="col" className="text-left">Warranty</th><th scope="col">Buyer trusts</th><th scope="col">Declines</th></tr></thead>
          <tbody>
            <tr className={signaled ? 'text-sky-300' : ''}><th scope="row" className="text-left py-2">Pay {cost} pts</th><td>{10 - cost}</td><td>{3 - cost}</td></tr>
            <tr className={!signaled ? 'text-sky-300' : ''}><th scope="row" className="text-left py-2">Skip it</th><td>10</td><td>3</td></tr>
          </tbody>
        </table>
        {playedOutcome && <p>The buyer {playedOutcome.botAction === 'Trust' ? 'trusted you' : 'declined'}. You earned {playedOutcome.playerPayoff} points.</p>}
      </div>
    );
  }

  // Game 21: Cournot Duopoly Best Response & Market Clearing
  if (gameId === 21) {
    const pQ = playedOutcome ? (typeof playedOutcome.playerAction === 'number' ? playedOutcome.playerAction : parseFloat(String(playedOutcome.playerAction)) || cournotQuantity) : cournotQuantity;
    const bQ = playedOutcome ? (typeof playedOutcome.botAction === 'number' ? playedOutcome.botAction : parseFloat(String(playedOutcome.botAction)) || botCournotQuantity) : botCournotQuantity;
    const totalQ = pQ + bQ;
    const marketP = Math.max(0, 100 - totalQ);
    const pProfit = (pQ * (marketP - 10)) / 100;
    const bProfit = (bQ * (marketP - 10)) / 100;
    const bestReply = Math.max(0, Math.round(((90 - bQ) / 2) * 10) / 10);

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏭</span>
            <span>Cournot Market Equilibrium & Best-Response Analysis</span>
          </span>
          <span className="text-xs font-bold text-indigo-400">
            Market P = ${marketP.toFixed(1)} / unit
          </span>
        </div>

        {/* Aggregate Output & Price Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-blue-400">Your Output: {pQ.toFixed(1)}u</span>
            <span className="text-amber-400">{botName}: {bQ.toFixed(1)}u</span>
            <span className="text-emerald-400">Total Market Q: {totalQ.toFixed(1)} / 100u</span>
          </div>

          <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
            <div style={{ width: `${Math.min(100, (pQ / 90) * 100)}%` }} className="bg-blue-600 transition-all" />
            <div style={{ width: `${Math.min(100, (bQ / 90) * 100)}%` }} className="bg-amber-500 transition-all" />
          </div>
        </div>

        {/* Reaction Curve & Strategic Benchmarks */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Your Best Response to Bot:</span>
            <span className="font-mono text-sm font-black text-blue-300 mt-0.5 block">
              q1* = (90 - {bQ.toFixed(1)}) / 2 = {bestReply}u
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Cournot-Nash Equilibrium:</span>
            <span className="font-mono text-sm font-black text-indigo-300 mt-0.5 block">
              q1 = q2 = 30u · P = $40 (+$9.00 each)
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Cartel Joint Monopoly:</span>
            <span className="font-mono text-sm font-black text-amber-300 mt-0.5 block">
              q1 = q2 = 22.5u · P = $55 (+$10.13 each)
            </span>
          </div>
        </div>

        {playedOutcome && (
          <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-300">Profit Payoffs (scaled /100):</span>
            <span className="font-mono font-bold text-white">
              You: <strong className="text-emerald-400">+${pProfit.toFixed(2)}</strong> · {botName}: <strong className="text-amber-400">+${bProfit.toFixed(2)}</strong>
            </span>
          </div>
        )}
      </div>
    );
  }

  // Game 22: Hotelling's Spatial Competition Boardwalk Beach Territory Map
  if (gameId === 22) {
    const pLoc = playedOutcome ? (parseFloat(String(playedOutcome.playerAction).replace(/\D+/g, '')) || hotellingLocation) : hotellingLocation;
    const bLoc = playedOutcome ? (parseFloat(String(playedOutcome.botAction).replace(/\D+/g, '')) || botHotellingLocation) : botHotellingLocation;
    const midpoint = (pLoc + bLoc) / 2;
    let pShare = 50;
    let bShare = 50;
    if (pLoc < bLoc) {
      pShare = Math.round(midpoint * 10) / 10;
      bShare = Math.round((100 - midpoint) * 10) / 10;
    } else if (pLoc > bLoc) {
      bShare = Math.round(midpoint * 10) / 10;
      pShare = Math.round((100 - midpoint) * 10) / 10;
    }

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🏖️</span>
            <span>Hotelling Boardwalk Beach Catchment Map</span>
          </span>
          <span className="text-xs font-bold text-amber-400">
            Midpoint Boundary: Yard {midpoint.toFixed(1)}
          </span>
        </div>

        {/* Territory Catchment Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-blue-400">You (Pos {pLoc}): {pShare}% Beachgoers</span>
            <span className="text-amber-400">{botName} (Pos {bLoc}): {bShare}% Beachgoers</span>
          </div>

          <div className="h-6 w-full rounded-xl overflow-hidden flex border border-slate-800 relative shadow-inner">
            <div
              style={{ width: `${pLoc <= bLoc ? pShare : bShare}%` }}
              className={`${pLoc <= bLoc ? 'bg-blue-600/90' : 'bg-amber-600/90'} flex items-center justify-center text-[10px] font-mono font-bold text-white transition-all`}
            >
              {pLoc <= bLoc ? `You (${pShare}%)` : `${botName} (${bShare}%)`}
            </div>
            <div
              style={{ width: `${pLoc <= bLoc ? bShare : pShare}%` }}
              className={`${pLoc <= bLoc ? 'bg-amber-600/90' : 'bg-blue-600/90'} flex items-center justify-center text-[10px] font-mono font-bold text-white transition-all`}
            >
              {pLoc <= bLoc ? `${botName} (${bShare}%)` : `You (${pShare}%)`}
            </div>
          </div>
        </div>

        {/* Principle of Minimum Differentiation Insights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Principle of Minimum Differentiation:</span>
            <span className="text-slate-200 mt-0.5 block leading-relaxed">
              If your competitor sets up at Pos 40, placing your cart at Pos 41 gives you 59% of the beach. Both sellers gravitate to Pos 50.
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Socially Optimal Quartiles:</span>
            <span className="text-slate-200 mt-0.5 block leading-relaxed">
              To minimize total customer walking distance, stands should locate at Pos 25 and Pos 75. But competitive pressure pulls both to the center.
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Game 23: Colonel Blotto 3-Front Battlefield Clash
  if (gameId === 23) {
    const parseAlloc = (val: any): { a: number; b: number; c: number } | null => {
      if (!val) return null;
      if (typeof val === 'object' && typeof val.a === 'number' && typeof val.b === 'number' && typeof val.c === 'number') {
        return { a: val.a, b: val.b, c: val.c };
      }
      if (typeof val === 'string') {
        const match = val.match(/Passes\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
        if (match) {
          return { a: parseInt(match[1], 10), b: parseInt(match[2], 10), c: parseInt(match[3], 10) };
        }
      }
      return null;
    };

    const pAlloc = (playedOutcome && parseAlloc(playedOutcome.playerAction)) || blottoAllocations || { a: 34, b: 33, c: 33 };
    const bAlloc = (playedOutcome && parseAlloc(playedOutcome.botAction)) || botBlottoAllocations || { a: 50, b: 50, c: 0 };

    const frontResults = [
      { name: "Pass A (North)", p: pAlloc.a, b: bAlloc.a, winner: pAlloc.a > bAlloc.a ? 'Player' : bAlloc.a > pAlloc.a ? 'Bot' : 'Tie' },
      { name: "Pass B (Center)", p: pAlloc.b, b: bAlloc.b, winner: pAlloc.b > bAlloc.b ? 'Player' : bAlloc.b > pAlloc.b ? 'Bot' : 'Tie' },
      { name: "Pass C (South)", p: pAlloc.c, b: bAlloc.c, winner: pAlloc.c > bAlloc.c ? 'Player' : bAlloc.c > pAlloc.c ? 'Bot' : 'Tie' },
    ];
    const pWins = frontResults.filter(f => f.winner === 'Player').length;
    const bWins = frontResults.filter(f => f.winner === 'Bot').length;

    return (
      <div className="w-full max-w-full overflow-hidden bg-slate-950/90 rounded-2xl p-3 sm:p-5 border border-slate-800 space-y-3.5 shadow-lg select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2 gap-1.5">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>⚔️</span>
            <span>Colonel Blotto 3-Front Battlefield Matchup</span>
          </span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border self-start sm:self-auto ${
            pWins > bWins
              ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
              : bWins > pWins
              ? 'bg-rose-950 text-rose-300 border-rose-700'
              : 'bg-slate-900 text-slate-300 border-slate-700'
          }`}>
            Campaign Tally: {pWins} - {bWins} {pWins > bWins ? '(Victory)' : bWins > pWins ? '(Defeat)' : '(Tie)'}
          </span>
        </div>

        {/* 3 Front Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {frontResults.map((f, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">{f.name}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                  f.winner === 'Player'
                    ? 'bg-blue-950 text-blue-300 border border-blue-700'
                    : f.winner === 'Bot'
                    ? 'bg-amber-950 text-amber-300 border border-amber-700'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {f.winner === 'Player' ? '✓ Won' : f.winner === 'Bot' ? '✗ Lost' : '= Tie'}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-blue-400 font-medium">You: {f.p} battalions</span>
                  <span className="text-amber-400 font-medium">{botName}: {f.b} battalions</span>
                </div>
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                  <div style={{ width: `${Math.min(100, (f.p / (f.p + f.b || 1)) * 100)}%` }} className="bg-blue-500" />
                  <div style={{ width: `${Math.min(100, (f.b / (f.p + f.b || 1)) * 100)}%` }} className="bg-amber-500" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/80 p-2.5 sm:p-3 rounded-xl border border-slate-800 leading-relaxed">
          💡 <strong className="text-amber-300">Blotto Insight:</strong>{' '}
          {pWins > bWins ? (
            <span>
              Your deployment of <strong>({pAlloc.a}/{pAlloc.b}/{pAlloc.c})</strong> defeated {botName}&apos;s <strong>({bAlloc.a}/{bAlloc.b}/{bAlloc.c})</strong> by taking {pWins} of 3 passes. Concentrating forces on decisive passes overcomes an opponent, but leaving any front thinly guarded or at 0 gives away uncontested territory.
            </span>
          ) : bWins > pWins ? (
            <span>
              Your deployment of <strong>({pAlloc.a}/{pAlloc.b}/{pAlloc.c})</strong> lost to {botName}&apos;s <strong>({bAlloc.a}/{bAlloc.b}/{bAlloc.c})</strong>. In Colonel Blotto, spread-out troop lines are defeated when an opponent concentrates massed battalions on two key passes while conceding the third.
            </span>
          ) : (
            <span>
              Your deployment of <strong>({pAlloc.a}/{pAlloc.b}/{pAlloc.c})</strong> tied with {botName}&apos;s <strong>({bAlloc.a}/{bAlloc.b}/{bAlloc.c})</strong>. In Colonel Blotto, no pure strategy is unexploitable; spreading troops evenly leaves individual passes vulnerable, while heavy concentrations risk wasting battalions against conceded fronts.
            </span>
          )}
        </div>
      </div>
    );
  }

  // Game 24: Common-Value Oil Lease Auction & Winner's Curse Spectrum
  if (gameId === 24) {
    if (!playedOutcome) {
      return (
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-sm text-slate-200">
          <h4 className="font-bold text-white">Your estimate is ${cvPlayerSignal.toFixed(2)}. Your bid is ${cvBid.toFixed(2)}.</h4>
          <p>The higher bidder pays their own bid. Your profit if you win is the actual value minus your bid. A tie splits the profit.</p>
          <p>The true value, the other estimate and the other bid stay hidden until the result.</p>
        </div>
      );
    }
    const trueVal = cvTrueValue;
    const pSig = cvPlayerSignal;
    const bSig = cvBotSignal;
    const pBid = cvBid;
    const bBid = botCvBid;
    const isWinnerCurse = playedOutcome.playerPayoff < 0;

    return (
      <div className="w-full bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-lg select-none">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800/80 pb-2">
          <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>🛢️</span>
            <span>Common-Value Spectrum & Winner's Curse Danger Zone</span>
          </span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
            isWinnerCurse
              ? 'bg-rose-950 text-rose-300 border-rose-700 animate-pulse'
              : 'bg-emerald-950 text-emerald-300 border-emerald-700'
          }`}>
            {isWinnerCurse ? 'You paid too much' : pBid < bBid ? 'No purchase' : pBid === bBid ? 'Tie' : 'You won'}
          </span>
        </div>

        {/* Valuation Spectrum Line */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>$20 Min Value</span>
            <span className="font-bold text-emerald-400">True Reserve Value V: ${trueVal.toFixed(1)}</span>
            <span>$80 Max Value</span>
          </div>

          <div className="h-6 w-full bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 shadow-inner flex items-center">
            {/* Danger Zone: Any bid higher than True Value */}
            <div
              style={{ left: `${Math.max(0, ((trueVal - 20) / 60) * 100)}%`, width: `${Math.max(0, 100 - ((trueVal - 20) / 60) * 100)}%` }}
              className="absolute h-full bg-rose-950/40 border-l-2 border-rose-500 flex items-center justify-end pr-2 text-[10px] font-mono text-rose-400 font-bold pointer-events-none"
            >
              Overpayment Loss Zone (Bid &gt; V)
            </div>

            {/* True Value Pin */}
            <div
              style={{ left: `${Math.max(0, Math.min(100, ((trueVal - 20) / 60) * 100))}%` }}
              className="absolute top-0 bottom-0 w-1 bg-emerald-400 z-10"
              title={`True Value: $${trueVal}`}
            />

            {/* Player Bid Pin */}
            <div
              style={{ left: `${Math.max(0, Math.min(100, ((pBid - 20) / 60) * 100))}%` }}
              className="absolute top-0 bottom-0 w-1.5 bg-blue-500 z-20"
              title={`Your Bid: $${pBid}`}
            />
          </div>
        </div>

        {/* Signals and Bids Readout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Your Signal:</span>
            <span className="font-bold text-blue-300">${pSig.toFixed(2)}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Your Bid:</span>
            <span className={`font-bold ${pBid > trueVal ? 'text-rose-400' : 'text-emerald-400'}`}>${pBid.toFixed(2)}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">{botName} Signal:</span>
            <span className="font-bold text-amber-300">${bSig.toFixed(2)}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">{botName} Bid:</span>
            <span className="font-bold text-amber-400">${bBid.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
          When you win, the other bidder may have seen a lower estimate. A high bid can win the lease and still lose money.
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // GAME 25: THE ESCALATING DOLLAR AUCTION (Shubik 1971)
  // -------------------------------------------------------------
  if (gameId === 25) {
    const pBid = dollarBid ?? 0.8;
    const bBid = botDollarBid ?? 0.9;
    const isPlayerWinning = pBid > bBid;
    const isTied = pBid === bBid;
    const pNet = isPlayerWinning ? 1.0 - pBid : isTied ? 0.5 - pBid : -pBid;
    const bNet = bBid > pBid ? 1.0 - bBid : isTied ? 0.5 - bBid : -bBid;

    return (
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 font-sans">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">💸</span>
            <div>
              <h4 className="text-sm font-bold text-white">Dollar Auction Sunk Cost Ladder</h4>
              <p className="text-[10px] text-slate-400">War of attrition for a $1.00 bill (Second-place forfeits full bid)</p>
            </div>
          </div>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
            pBid > 1.0 ? 'bg-rose-950 text-rose-300 border-rose-800' : 'bg-emerald-950 text-emerald-300 border-emerald-800'
          }`}>
            {pBid > 1.0 ? '⚠️ Sunk Cost Escalation Phase' : 'Bargain Hunting Phase'}
          </span>
        </div>

        {/* Bid Ladder Visual */}
        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>Your Bid:</span>
              <span className="font-bold text-blue-400">${pBid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>Status:</span>
              <span className={`font-bold ${isPlayerWinning ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPlayerWinning ? 'Leading Bidder ($1 Award)' : 'Trailing (Forfeit Bid)'}
              </span>
            </div>
            <div className="flex justify-between text-white font-bold pt-1 border-t border-slate-800">
              <span>Net Payoff:</span>
              <span className={pNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {pNet >= 0 ? `+$${pNet.toFixed(2)}` : `-$${Math.abs(pNet).toFixed(2)}`}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>{botName} Bid:</span>
              <span className="font-bold text-amber-400">${bBid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400 text-[10px]">
              <span>Status:</span>
              <span className={`font-bold ${bBid > pBid ? 'text-emerald-400' : 'text-rose-400'}`}>
                {bBid > pBid ? 'Leading Bidder ($1 Award)' : 'Trailing (Forfeit Bid)'}
              </span>
            </div>
            <div className="flex justify-between text-white font-bold pt-1 border-t border-slate-800">
              <span>Net Payoff:</span>
              <span className={bNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {bNet >= 0 ? `+$${bNet.toFixed(2)}` : `-$${Math.abs(bNet).toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
          💡 <strong className="text-amber-300">Backward Induction Lesson:</strong> Rational agents recognize that entering a second bid sparks an escalatory duel with negative expected returns. The only winning move is not to bid at all!
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // GAME 26: TRAVELER'S DILEMMA (Basu 1994)
  // -------------------------------------------------------------
  if (gameId === 26) {
    const c1 = travelerClaim ?? 98;
    const c2 = botTravelerClaim ?? 100;
    let pPay = c1;
    let bPay = c2;
    if (c1 < c2) {
      pPay = c1 + 2;
      bPay = c1 - 2;
    } else if (c2 < c1) {
      pPay = c2 - 2;
      bPay = c2 + 2;
    }

    return (
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 font-sans">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧳</span>
            <div>
              <h4 className="text-sm font-bold text-white">Traveler's Dilemma Claim Inspector</h4>
              <p className="text-[10px] text-slate-400">Claims $2 to $100 with ±$2 Airline Adjustment</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-blue-950 text-blue-300 border-blue-800">
            Min Claim Recognized
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[10px] block">Your Claim:</span>
            <span className="text-xl font-black text-blue-400">${c1}</span>
            <div className="text-[11px] text-emerald-400 font-bold pt-1 border-t border-slate-800">
              Payout: ${pPay}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[10px] block">{botName} Claim:</span>
            <span className="text-xl font-black text-amber-400">${c2}</span>
            <div className="text-[11px] text-emerald-400 font-bold pt-1 border-t border-slate-800">
              Payout: ${bPay}
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
          💡 <strong className="text-amber-300">The Basu Paradox:</strong> Strict iterated dominance reduces claims to ($2, $2). In real life, humans coordinate near $100 and achieve ~50x higher payoffs than game-theoretic hyper-rationalists.
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // GAME 27: TRAGEDY OF THE COMMONS RENEWABLE FISHERY (Hardin / Ostrom)
  // -------------------------------------------------------------
  if (gameId === 27) {
    const e1 = fisheryEffort ?? 4;
    const e2 = botFisheryEffort ?? 4;
    const totalFleet = e1 + e2;
    const isOverfished = totalFleet > 12;
    const isSustainable = totalFleet <= 8;

    return (
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 font-sans">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐟</span>
            <div>
              <h4 className="text-sm font-bold text-white">Fishery Stock Regeneration & Harvest Effort</h4>
              <p className="text-[10px] text-slate-400">Total Fleet: {totalFleet} trawlers deployed</p>
            </div>
          </div>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
            isOverfished
              ? 'bg-rose-950 text-rose-300 border-rose-800'
              : isSustainable
              ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
              : 'bg-amber-950 text-amber-300 border-amber-800'
          }`}>
            {isOverfished ? '⚠️ Stock Depletion Risk' : isSustainable ? '🌿 Sustainable Quota' : '⚖️ Heavy Harvesting'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">Your Fleet:</span>
            <span className="text-base font-bold text-blue-400">{e1} boats</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">{botName} Fleet:</span>
            <span className="text-base font-bold text-amber-400">{e2} boats</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">MSY Target:</span>
            <span className="text-base font-bold text-emerald-400">6–8 total boats</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
          💡 <strong className="text-cyan-300">Bioeconomic Stock Dynamics:</strong> Breeding stocks reproduce via surplus growth. When total harvest effort exceeds reproductive capacity, the fishery crashes. Elinor Ostrom showed that community-based quota covenants can sustain maximum long-term yield without top-down privatization.
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // GAME 28: MARKET FOR LEMONS & ASYMMETRIC QUALITY (Akerlof 1970)
  // -------------------------------------------------------------
  if (gameId === 28) {
    const accepted = String(playedOutcome?.botAction).startsWith('Accept');
    const offer = lemonPrice ?? 5000;
    const cash = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-sm text-slate-200">
        <h4 className="text-white font-bold">Your offer of {cash(offer)}</h4>
        {!playedOutcome ? (
          <p>The seller knows the car’s quality. A low offer may attract cheaper cars and drive away better ones. If the seller declines, both score zero.</p>
        ) : accepted ? (
          <p>Accepted. The car is worth {cash(offer + 100 * playedOutcome.playerPayoff)} to you. Your profit is {cash(100 * playedOutcome.playerPayoff)}. Divide by 100 for your score of {playedOutcome.playerPayoff}.</p>
        ) : (
          <p>The seller declined. No money changed hands and both scores are zero.</p>
        )}
      </div>
    );
  }

  return null;
};
