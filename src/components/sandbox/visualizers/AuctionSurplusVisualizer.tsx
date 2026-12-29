import React from 'react';
import { auctionBids, auctionPreview, profitText } from '../missionEngine';

interface AuctionSurplusVisualizerProps {
  isSecondPrice?: boolean;
  myBid: number;
  trueValuation: number;
  competitorBid?: number;
  maxBidRange?: number;
  title?: string;
}

export const AuctionSurplusVisualizer: React.FC<AuctionSurplusVisualizerProps> = ({
  isSecondPrice = true,
  myBid,
  trueValuation,
  competitorBid = 6,
  maxBidRange = 12,
  title = 'Profit at each possible bid',
}) => {
  const bids = auctionBids(trueValuation, competitorBid, isSecondPrice, maxBidRange);
  const current = auctionPreview(trueValuation, myBid, competitorBid, isSecondPrice);
  const highest = Math.max(1, ...bids.map(item => Math.ceil(item.profit)));
  const lowest = Math.min(0, ...bids.map(item => Math.floor(item.profit)));
  const x = (bid: number) => 48 + 296 * bid / maxBidRange;
  const y = (profit: number) => 18 + 132 * (highest - profit) / (highest - lowest);
  const baseline = y(0);
  const ticks = lowest === 0 ? [highest, 0] : [highest, 0, lowest];
  const description = `Rival bid $${competitorBid.toFixed(2)}. Your bid of $${myBid.toFixed(2)} gives ${profitText(current.profit)} ${current.outcome === 'Tied' ? 'expected ' : ''}profit. ` +
    (isSecondPrice ? 'All bids above the rival pay the same price.' : 'Higher winning bids reduce your profit.');
  return (
    <figure className="rounded-xl border border-slate-700/80 p-3 sm:p-4 bg-slate-900/80 space-y-2">
      <figcaption className="font-semibold text-sm text-slate-100">{title}</figcaption>
      <p className="text-sm leading-snug text-slate-300">Hold the rival at ${competitorBid.toFixed(2)}. Each bar is one possible bid.</p>
      <svg role="img" aria-label={description} viewBox="0 0 360 184" className="w-full">
        {ticks.map(tick => (
          <g key={tick}>
            <line x1="40" x2="352" y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? '#94a3b8' : '#334155'} />
            <text x="35" y={y(tick) + 4} textAnchor="end" fill="#cbd5e1" fontSize="12">
              {tick < 0 ? '−' : ''}${Math.abs(tick)}
            </text>
          </g>
        ))}
        <line x1={x(competitorBid)} x2={x(competitorBid)} y1="6" y2="158" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
        {bids.map(({ bid, profit }) => (
          <rect key={bid} x={x(bid) - 4} width="8" rx="2"
            y={profit === 0 ? baseline - 1.5 : Math.min(baseline, y(profit))}
            height={Math.max(3, Math.abs(baseline - y(profit)))}
            fill={profit > 0 ? '#34d399' : profit < 0 ? '#fb7185' : '#94a3b8'}>
            <title>Bid ${bid.toFixed(2)}, profit {profitText(profit)}</title>
          </rect>
        ))}
        <circle cx={x(myBid)} cy={y(current.profit)} r="5.5" stroke="#0f172a" strokeWidth="2" fill="#7dd3fc" />
        {Array.from({ length: 5 }, (_, i) => i * maxBidRange / 4).map(bid => (
          <text key={bid} x={x(bid)} y="176" fontSize="13" textAnchor="middle" fill="#cbd5e1">${bid}</text>
        ))}
      </svg>
      <div className="flex gap-x-4 gap-y-1 flex-wrap items-center text-xs text-slate-300">
        <span className="inline-flex gap-1.5 items-center"><span className="w-2.5 h-2.5 rounded-full bg-sky-300" />Your bid</span>
        <span className="inline-flex gap-1.5 items-center"><span className="h-3 border-l-2 border-dashed border-amber-400" />Rival bid</span>
      </div>
      <p className="text-sm text-slate-300">Ties give you a 50% chance of winning, so the graph counts half the profit or loss.</p>
    </figure>
  );
};
