import React from 'react';
import { beachShares } from '../missionEngine';

interface TerritoryStripVisualizerProps {
  pos1: number; // e.g. 40
  pos2: number; // e.g. 60
  label1?: string;
  label2?: string;
  title?: string;
}

export const TerritoryStripVisualizer: React.FC<TerritoryStripVisualizerProps> = ({
  pos1,
  pos2,
  label1 = "Vendor 1",
  label2 = "Vendor 2",
  title = "Linear Market Territory & Spatial Competition"
}) => {
  const { midpoint, p1Share, p2Share } = beachShares(pos1, pos2);
  const sameSpot = pos1 === pos2;
  const carts = [
    { name: label1, position: pos1, share: p1Share, fill: 'bg-sky-400', text: 'text-sky-300' },
    { name: label2, position: pos2, share: p2Share, fill: 'bg-amber-400', text: 'text-amber-300' },
  ];

  return (
    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 w-full space-y-4">
      <h4 className="font-semibold text-sm text-white">{title}</h4>
      <div className="grid grid-cols-2 gap-3">
        {carts.map((cart, i) => (
          <div key={i} className={cart.text}>
            <span className="block text-xs">{cart.name} · {cart.position} km</span>
            <strong className="text-lg tabular-nums">{cart.share}%</strong>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="space-y-1">
        <div className="relative h-10">
          {carts.map((cart, i) => (
            <div key={i} style={{ left: `${cart.position}%` }} className={`absolute -translate-x-1/2 flex flex-col items-center ${i ? 'top-5' : 'top-0'}`}>
              <span className={`rounded-full w-3 h-3 ${cart.fill}`} />
              <span className={`w-px ${i ? 'h-3' : 'h-8'} ${cart.fill}`} />
            </div>
          ))}
        </div>
        <div className={`flex rounded-md overflow-hidden h-4 ${pos1 > pos2 ? 'flex-row-reverse' : ''}`}>
          {carts.map((cart, i) => (
            <div key={i} className={cart.fill} style={{ width: `${cart.share}%` }} />
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>0 km</span><span>50 km</span><span>100 km</span>
        </div>
      </div>
      <p className="text-sm text-slate-300">{sameSpot
        ? 'At the same location, the two carts split all customers equally.'
        : `Customers choose the nearer cart. The boundary falls halfway between the carts, at ${midpoint} km.`}</p>
    </div>
  );
};
