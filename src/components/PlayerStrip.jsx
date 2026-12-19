import React from 'react';
import { AvatarBadge } from './Icons';
import Piece from './Piece';

export default function PlayerStrip({
  name,
  elo,
  subtitle,
  avatarType = 'pawn',
  avatarBg = '#4f7a38',
  pieceColor = 'w', // color of the player's own pieces
  isPlayer = false,
  capturedPieces = [], // enemy piece types captured by this player
  advantage = 0,
  isThinking = false,
  accuracy = null, // optional % accuracy badge in Analysis mode
  rightSlot = null,
}) {
  const capturedColor = pieceColor === 'w' ? 'b' : 'w';

  return (
    <div className="flex items-center justify-between gap-2 py-1.5 px-0.5 min-h-[46px] w-full">
      <div className="flex items-center gap-2.5 min-w-0">
        <AvatarBadge
          type={avatarType}
          color={pieceColor}
          bg={avatarBg}
          size={38}
          isPlayer={isPlayer}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap leading-tight">
            <span className="font-display font-bold text-[13.5px] sm:text-[14px] text-[#f5f5f5] truncate">
              {name}
            </span>
            {elo !== undefined && elo !== null && (
              <span className="text-[11.5px] font-semibold text-[#989795]">
                ({elo})
              </span>
            )}
            {subtitle && (
              <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#3c3a37] text-[#c3c2c1]">
                {subtitle}
              </span>
            )}
            {isThinking && (
              <span className="inline-flex items-center gap-0.5 ml-1" aria-label="Đang suy nghĩ">
                <span className="w-1.5 h-1.5 rounded-full bg-[#81b64c] animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#81b64c] animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#81b64c] animate-bounce" />
              </span>
            )}
          </div>

          {/* Captured pieces row + material lead */}
          <div className="flex items-center gap-0.5 mt-0.5 min-h-[16px]">
            {capturedPieces.map((type, idx) => (
              <Piece
                key={`${type}-${idx}`}
                color={capturedColor}
                type={type}
                className="w-[15px] h-[15px] -mr-[3px] opacity-90"
              />
            ))}
            {advantage > 0 && (
              <span className="text-[11.5px] font-bold text-[#c3c2c1] ml-1.5">
                +{advantage}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Optional accuracy pill or clock/status slot */}
      <div className="flex items-center gap-2 shrink-0">
        {accuracy !== null && accuracy !== undefined && (
          <div
            className="px-2.5 py-1 rounded-[6px] font-display font-extrabold text-[12.5px] border border-white/10"
            style={{
              backgroundColor: pieceColor === 'w' ? '#eeeed2' : '#1b1a18',
              color: pieceColor === 'w' ? '#262421' : '#f5f5f5',
            }}
            title="Độ chính xác"
          >
            {Number(accuracy).toFixed(1)}%
          </div>
        )}
        {rightSlot}
      </div>
    </div>
  );
}
