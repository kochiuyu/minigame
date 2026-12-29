import React from 'react';
import { fisheryStock } from '../missionEngine';

interface CommonsResourceVisualizerProps {
  effortP1: number;
  effortP2: number;
  carryingCapacity?: number;
  title?: string;
}

export const CommonsResourceVisualizer: React.FC<CommonsResourceVisualizerProps> = ({
  effortP1,
  effortP2,
  carryingCapacity = 100,
  title = "Renewable Stock & Harvest Dynamics"
}) => {
  const totalEffort = effortP1 + effortP2;
  const stock = fisheryStock(totalEffort, carryingCapacity);
  const x = (boats: number) => 36 + (boats / 20) * 232;
  const y = (tons: number) => 130 - (tons / carryingCapacity) * 106;
  const path = [0, Math.min(20, carryingCapacity / 6), 20]
    .map(boats => `${x(boats)},${y(fisheryStock(boats, carryingCapacity))}`).join(' ');

  return (
    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 w-full space-y-2">
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      <svg viewBox="0 0 286 168" role="img" aria-label={`${totalEffort} boats leave ${stock} of ${carryingCapacity} tons of fish`} className="w-full">
        <text x="36" y="12" fontSize="11" fill="#cbd5e1">Tons remaining</text>
        {[0, carryingCapacity / 2, carryingCapacity].map(tons => (
          <g key={tons}>
            <line x1="36" x2="268" y1={y(tons)} y2={y(tons)} stroke="#334155" />
            <text x="29" y={y(tons) + 4} fontSize="11" textAnchor="end" fill="#cbd5e1">{tons}</text>
          </g>
        ))}
        {[0, 5, 10, 15, 20].map(boats => (
          <text key={boats} x={x(boats)} y="146" textAnchor="middle" fontSize="11" fill="#cbd5e1">{boats}</text>
        ))}
        <text x="152" y="164" fontSize="11" textAnchor="middle" fill="#cbd5e1">Boats in both fleets</text>
        <line x1={x(6)} x2={x(6)} y1="24" y2="130" stroke="#fbbf24" strokeDasharray="3 3" />
        <text x={x(6) + 5} y="34" fontSize="11" fill="#fbbf24">6-boat limit</text>
        <polyline fill="none" points={path} stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx={x(totalEffort)} cy={y(stock)} r="5" stroke="#0f172a" strokeWidth="2" fill="white" />
      </svg>
      <p className="text-sm text-slate-300">{totalEffort} boats leave {stock} of {carryingCapacity} tons. Each boat costs $8 to operate.</p>
    </div>
  );
};
