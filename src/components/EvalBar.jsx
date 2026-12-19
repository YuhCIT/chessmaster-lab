import React from 'react';
import { evalToWhitePercent, formatEvalScore } from '../utils/chessHelpers';

// Chess.com-style Evaluation Bar (vertical for desktop, horizontal for mobile)
export default function EvalBar({ score, flipped = false, orientation = 'vertical', className = '' }) {
  const whitePct = evalToWhitePercent(score);
  const label = formatEvalScore(score);
  const whiteWinning = score ? (score.type === 'mate' ? score.value > 0 : score.value >= 0) : true;

  if (orientation === 'horizontal') {
    return (
      <div
        className={`relative w-full h-[20px] rounded-[4px] overflow-hidden bg-[#403d39] shadow-inner select-none ${className}`}
        aria-label={`Đánh giá thế cờ: ${label}`}
      >
        <div
          className="h-full bg-[#f0f0ed] transition-all duration-300 ease-out"
          style={{ width: `${whitePct}%` }}
        />
        <span
          className={`absolute top-1/2 -translate-y-1/2 text-[10px] font-extrabold font-display leading-none px-1.5 ${
            whiteWinning ? 'left-0.5 text-[#302e2b]' : 'right-0.5 text-[#f5f5f5]'
          }`}
        >
          {label}
        </span>
      </div>
    );
  }

  // Vertical bar (desktop — hugs left side of board)
  return (
    <div
      className={`relative w-[24px] h-full rounded-[4px] overflow-hidden bg-[#403d39] shadow-inner select-none shrink-0 ${className}`}
      title={`Ưu thế: ${label} (${whiteWinning ? 'Trắng' : 'Đen'})`}
      aria-label={`Đánh giá thế cờ: ${label}`}
    >
      {/* White portion anchored at bottom (or top when flipped) */}
      <div
        className="absolute left-0 right-0 bg-[#f0f0ed] transition-all duration-300 ease-out"
        style={
          flipped
            ? { top: 0, height: `${whitePct}%` }
            : { bottom: 0, height: `${whitePct}%` }
        }
      />
      {/* Score text pinned at bottom or top */}
      <span
        className={`absolute left-0 right-0 text-center text-[9.5px] font-extrabold font-display leading-none px-0.5 ${
          flipped
            ? whiteWinning
              ? 'top-1.5 text-[#302e2b]'
              : 'bottom-1.5 text-[#f5f5f5]'
            : whiteWinning
              ? 'bottom-1.5 text-[#302e2b]'
              : 'top-1.5 text-[#f5f5f5]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
