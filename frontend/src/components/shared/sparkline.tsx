import React from "react";

export function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  
  const width = 100;
  const height = 30;
  const padding = 2;
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min === 0 ? 1 : max - min;
  
  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - ((val - min) / range) * (height - padding * 2) - padding;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg className="w-20 h-8 flex-shrink-0 select-none overflow-visible" viewBox={`0 0 ${width} ${height}`}>
      {/* Area mapping brand opacity glow */}
      <path
        d={`M ${padding},${height} L ${points} L ${width - padding},${height} Z`}
        className="fill-brand-500/10 stroke-none"
      />
      {/* Connecting line */}
      <polyline
        fill="none"
        stroke="hsl(243, 80%, 58%)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
