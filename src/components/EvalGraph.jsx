import React from 'react';
import { CLASSIFICATION_META } from './Icons';
import { formatEvalScore } from '../utils/chessHelpers';

// Interactive Evaluation Graph: click any point to jump straight to that move!
export default function EvalGraph({ points = [], activeIndex = -1, onSelectIndex }) {
  if (!points || points.length < 2) return null;

  const width = 340;
  const height = 92;
  const midY = height / 2;
  const maxCp = 800;

  const coords = points.map((pt, i) => {
    const x = (i / (points.length - 1)) * width;
    const clamped = Math.max(-maxCp, Math.min(maxCp, pt.evalCp || 0));
    // White advantage goes UP, Black advantage goes DOWN
    const y = midY - (clamped / maxCp) * (midY - 6);
    return { x, y, pt };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const whiteArea = `0,${midY} ${linePoints} ${width},${midY}`;

  // Active marker position (points[0] has index -1, points[k] has index k-1)
  const activePos = Math.max(0, Math.min(coords.length - 1, activeIndex + 1));
  const activeCoord = coords[activePos];

  return (
    <div className="bg-[#1e1d1a] rounded-[6px] p-2 border border-[#35332f]">
      <div className="flex items-center justify-between mb-1 px-0.5">
        <span className="text-[11px] font-bold text-[#989795]">
          Biểu đồ thế trận (bấm để nhảy nước)
        </span>
        {activeCoord && (
          <span className="text-[11px] font-extrabold font-display text-[#f5f5f5]">
            {activeCoord.pt.label}: {formatEvalScore(activeCoord.pt.evalWhite, { signedMate: true })}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[84px] rounded-[4px] overflow-hidden bg-[#3a3834] cursor-pointer block"
        preserveAspectRatio="none"
        role="img"
        aria-label="Biểu đồ đánh giá thế trận ván cờ"
      >
        {/* Black half background already #3a3834; draw White filled area relative to midline */}
        <polygon points={whiteArea} fill="#f0f0ed" opacity="0.92" />

        {/* Center equilibrium line */}
        <line
          x1="0"
          y1={midY}
          x2={width}
          y2={midY}
          stroke="#81b64c"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.7"
        />

        {/* Crisp curve */}
        <polyline
          points={linePoints}
          fill="none"
          stroke="#81b64c"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Active vertical cursor line */}
        {activeCoord && (
          <line
            x1={activeCoord.x}
            y1="0"
            x2={activeCoord.x}
            y2={height}
            stroke="#f7c631"
            strokeWidth="2"
            opacity="0.95"
          />
        )}

        {/* Classification indicator dots for notable moves */}
        {coords.map(({ x, y, pt }, idx) => {
          const isNotable = ['blunder', 'mistake', 'inaccuracy', 'brilliant'].includes(pt.classification);
          if (!isNotable) return null;
          const color = CLASSIFICATION_META[pt.classification]?.color || '#f5f5f5';
          return (
            <circle
              key={`dot-${idx}`}
              cx={x}
              cy={y}
              r="3.2"
              fill={color}
              stroke="#262421"
              strokeWidth="1"
            />
          );
        })}

        {/* Invisible wide hit-columns for super easy clicking/tapping */}
        {coords.map(({ x, pt }, idx) => {
          const sliceW = width / Math.max(1, coords.length - 1);
          const rectX = idx === 0 ? 0 : x - sliceW / 2;
          const rectW = idx === 0 || idx === coords.length - 1 ? sliceW / 2 : sliceW;
          return (
            <rect
              key={`hit-${idx}`}
              x={rectX}
              y={0}
              width={Math.max(4, rectW)}
              height={height}
              fill="transparent"
              onClick={() => onSelectIndex?.(pt.index)}
            >
              <title>{`${pt.label} (${formatEvalScore(pt.evalWhite, { signedMate: true })})`}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}
