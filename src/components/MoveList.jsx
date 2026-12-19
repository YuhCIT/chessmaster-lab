import React, { useEffect, useRef } from 'react';
import { groupMovesIntoPairs } from '../utils/chessHelpers';
import { ClassificationBadge } from './Icons';

// Chess.com-style 2-column alternating move history table
export default function MoveList({
  moves = [], // array of { san, classification? } or string SAN
  currentIndex = -1, // index into moves (-1 = initial position)
  startTurn = 'w',
  startMoveNumber = 1,
  onSelectMove = null,
  emptyText = 'Chưa có nước đi nào. Hãy đi nước đầu tiên trên bàn cờ!',
  maxHeightClass = 'flex-1 min-h-0',
}) {
  const activeRef = useRef(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [currentIndex, moves.length]);

  if (!moves || moves.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-8 text-center text-[13px] text-[#989795]">
        {emptyText}
      </div>
    );
  }

  const pairs = groupMovesIntoPairs(moves, startTurn, startMoveNumber);

  const renderCell = (entry, idx) => {
    if (!entry) return <div className="h-[30px]" />;
    const san = typeof entry === 'string' ? entry : entry.san;
    const classification = typeof entry === 'object' ? entry.classification : null;
    const isActive = idx === currentIndex;

    return (
      <button
        key={idx}
        ref={isActive ? activeRef : null}
        type="button"
        onClick={() => onSelectMove?.(idx)}
        className={`h-[30px] px-2 rounded-[4px] flex items-center gap-1.5 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
          isActive
            ? 'bg-[#484642] text-white shadow-inner ring-1 ring-white/15'
            : 'text-[#dcdbd9] hover:bg-[#3a3834] hover:text-white'
        }`}
      >
        {classification && <ClassificationBadge type={classification} size={15} />}
        <span className="truncate">{san}</span>
      </button>
    );
  };

  return (
    <div className={`overflow-y-auto chess-scroll ${maxHeightClass}`}>
      <div className="flex flex-col text-[13px]">
        {pairs.map((pair, rIdx) => (
          <div
            key={`${pair.moveNumber}-${rIdx}`}
            className={`grid grid-cols-[38px_1fr_1fr] items-center gap-1 px-2.5 py-[2px] ${
              rIdx % 2 === 0 ? 'bg-[#2b2926]' : 'bg-[#262421]'
            }`}
          >
            <span className="text-[12px] font-medium text-[#7e7d7a] tabular-nums select-none">
              {pair.moveNumber}.
            </span>
            {renderCell(pair.white, pair.whiteIndex)}
            {renderCell(pair.black, pair.blackIndex)}
          </div>
        ))}
      </div>
    </div>
  );
}
