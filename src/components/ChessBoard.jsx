import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import {
  FILES,
  RANKS,
  squareToCoords,
  coordsToSquare,
  getCheckSquare,
  isPromotionMove,
} from '../utils/chessHelpers';
import { unlockAudio } from '../utils/sound';
import Piece from './Piece';
import { ClassificationBadge } from './Icons';

// Helper to compute crisp SVG arrow polygon (shaft + arrowhead) on 800x800 viewBox
function buildArrowPath(fromSq, toSq, flipped) {
  const f = squareToCoords(fromSq, flipped);
  const t = squareToCoords(toSq, flipped);
  const x1 = f.col * 100 + 50;
  const y1 = f.row * 100 + 50;
  const x2 = t.col * 100 + 50;
  const y2 = t.row * 100 + 50;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 10) return null;

  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  // Start slightly off center so origin piece stays clear
  const startOffset = 22;
  const headLen = 34;
  const headHalfW = 24;
  const shaftHalfW = 10;

  const sx = x1 + ux * startOffset;
  const sy = y1 + uy * startOffset;
  const ex = x2;
  const ey = y2;
  const neckX = ex - ux * headLen;
  const neckY = ey - uy * headLen;

  const pts = [
    [sx + px * shaftHalfW, sy + py * shaftHalfW],
    [neckX + px * shaftHalfW, neckY + py * shaftHalfW],
    [neckX + px * headHalfW, neckY + py * headHalfW],
    [ex, ey],
    [neckX - px * headHalfW, neckY - py * headHalfW],
    [neckX - px * shaftHalfW, neckY - py * shaftHalfW],
    [sx - px * shaftHalfW, sy - py * shaftHalfW],
  ];

  return pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}

export default function ChessBoard({
  chess,
  fen,
  flipped = false,
  interactive = true,
  allowedColor = null, // 'w' | 'b' | null (both)
  lastMove = null, // { from, to }
  arrows = [], // [{ from, to, color }]
  badge = null, // { square, type }
  wrongSquare = null, // red flash highlight for drill mistake
  shakeKey = 0, // increment to trigger shake animation
  showCoords = true,
  onMove = null, // ({ from, to, promotion }) => boolean | void
  onIllegalMove = null, // () => void
  className = '',
}) {
  const boardRef = useRef(null);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [dragState, setDragState] = useState(null); // { from, piece, x, y, width, moved }
  const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to, color }
  const [isShaking, setIsShaking] = useState(false);

  // Trigger shake briefly when shakeKey increments
  useEffect(() => {
    if (!shakeKey) return;
    setIsShaking(true);
    const id = setTimeout(() => setIsShaking(false), 380);
    return () => clearTimeout(id);
  }, [shakeKey]);

  // Clear selection/drag when position changes externally
  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    setDragState(null);
  }, [fen]);

  const checkSquare = useMemo(() => getCheckSquare(chess), [chess, fen]);

  // Build 8x8 visual grid (top-left to bottom-right according to flipped)
  const squares = useMemo(() => {
    const boardMatrix = chess.board();
    const list = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = coordsToSquare(col, row, flipped);
        const br = flipped ? 7 - row : row;
        const bc = flipped ? 7 - col : col;
        const piece = boardMatrix[br]?.[bc] || null;
        const isLight = (row + col) % 2 === 0;
        list.push({
          sq,
          row,
          col,
          isLight,
          piece,
          rankLabel: col === 0 ? (flipped ? RANKS[7 - row] : RANKS[row]) : null,
          fileLabel: row === 7 ? (flipped ? FILES[7 - col] : FILES[col]) : null,
        });
      }
    }
    return list;
  }, [chess, fen, flipped]);

  // Compute legal targets for currently active piece (selected or dragged)
  const activeFrom = dragState?.from || selectedSquare;
  const legalTargets = useMemo(() => {
    if (!activeFrom || !interactive) return new Map();
    const moves = chess.moves({ square: activeFrom, verbose: true });
    const map = new Map();
    for (const m of moves) {
      map.set(m.to, {
        isCapture: Boolean(m.captured) || m.flags.includes('e'),
        isPromotion: m.flags.includes('p'),
      });
    }
    return map;
  }, [chess, fen, activeFrom, interactive]);

  const canPickPiece = useCallback(
    (piece) => {
      if (!interactive || !piece) return false;
      if (piece.color !== chess.turn()) return false;
      if (allowedColor && piece.color !== allowedColor) return false;
      return true;
    },
    [interactive, chess, allowedColor]
  );

  const attemptMove = useCallback(
    (from, to) => {
      if (!from || !to || from === to || !onMove) return false;
      const legal = chess.moves({ square: from, verbose: true }).some((m) => m.to === to);
      if (!legal) {
        onIllegalMove?.();
        return false;
      }
      if (isPromotionMove(chess, from, to)) {
        const piece = chess.get(from);
        setPendingPromotion({ from, to, color: piece?.color || chess.turn() });
        setSelectedSquare(null);
        return true;
      }
      onMove({ from, to });
      setSelectedSquare(null);
      return true;
    },
    [chess, onMove, onIllegalMove]
  );

  const getSquareFromPointer = useCallback(
    (clientX, clientY) => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
      const col = Math.floor((x / rect.width) * 8);
      const row = Math.floor((y / rect.height) * 8);
      return coordsToSquare(col, row, flipped);
    },
    [flipped]
  );

  const handlePointerDown = useCallback(
    (e) => {
      if (pendingPromotion) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      unlockAudio();

      const el = boardRef.current;
      if (!el || !interactive) return;

      const sq = getSquareFromPointer(e.clientX, e.clientY);
      if (!sq) return;

      const piece = chess.get(sq);

      // If tapping a legal target of an already selected piece -> move!
      if (selectedSquare && legalTargets.has(sq)) {
        e.preventDefault();
        attemptMove(selectedSquare, sq);
        return;
      }

      // If tapping a movable friendly piece -> select + start potential drag
      if (canPickPiece(piece)) {
        e.preventDefault();
        const rect = el.getBoundingClientRect();
        const sqSize = rect.width / 8;

        // If tapping same already-selected piece, mark so pointerUp without drag toggles it off
        const wasAlreadySelected = selectedSquare === sq;
        setSelectedSquare(sq);
        setDragState({
          from: sq,
          piece,
          startX: e.clientX,
          startY: e.clientY,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          sqSize,
          moved: false,
          wasAlreadySelected,
          pointerId: e.pointerId,
        });

        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // ignore pointer capture issues on older WebKit
        }
        return;
      }

      // Tapping empty / enemy illegal square clears selection
      setSelectedSquare(null);
    },
    [pendingPromotion, interactive, getSquareFromPointer, chess, selectedSquare, legalTargets, canPickPiece, attemptMove]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const el = boardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              moved: prev.moved || dist > 6,
            }
          : null
      );
    },
    [dragState]
  );

  const handlePointerUp = useCallback(
    (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const el = boardRef.current;
      if (el) {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }

      const targetSq = getSquareFromPointer(e.clientX, e.clientY);
      const { from, moved, wasAlreadySelected } = dragState;
      setDragState(null);

      if (moved) {
        if (targetSq && targetSq !== from) {
          const ok = attemptMove(from, targetSq);
          if (!ok) {
            setSelectedSquare(null);
          }
        }
      } else if (wasAlreadySelected && targetSq === from) {
        // Second tap on same piece unselects it cleanly
        setSelectedSquare(null);
      }
    },
    [dragState, getSquareFromPointer, attemptMove]
  );

  const handlePointerCancel = useCallback(() => {
    setDragState(null);
  }, []);

  const handleChoosePromotion = (promoPiece) => {
    if (!pendingPromotion) return;
    const { from, to } = pendingPromotion;
    setPendingPromotion(null);
    onMove?.({ from, to, promotion: promoPiece });
  };

  // Position badge on square corner (within board coordinates)
  const badgeStyle = useMemo(() => {
    if (!badge?.square) return null;
    const { col, row } = squareToCoords(badge.square, flipped);
    return {
      left: `${col * 12.5}%`,
      top: `${row * 12.5}%`,
    };
  }, [badge, flipped]);

  // Promotion popup placement anchored to destination file
  const promotionOverlayPos = useMemo(() => {
    if (!pendingPromotion) return null;
    const { col, row } = squareToCoords(pendingPromotion.to, flipped);
    const isTop = row === 0;
    return {
      left: `${col * 12.5}%`,
      top: isTop ? '0%' : undefined,
      bottom: !isTop ? '0%' : undefined,
      pieces: isTop ? ['q', 'n', 'r', 'b'] : ['b', 'r', 'n', 'q'],
    };
  }, [pendingPromotion, flipped]);

  return (
    <div
      className={`relative w-full aspect-square select-none ${isShaking ? 'animate-board-shake' : ''} ${className}`}
      style={{ borderRadius: '4px' }}
    >
      {/* Main 8x8 Board Grid */}
      <div
        ref={boardRef}
        className="chessboard-surface relative w-full h-full grid grid-cols-8 grid-rows-8 rounded-[4px] overflow-hidden cursor-pointer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        role="application"
        aria-label="Bàn cờ vua"
      >
        {squares.map(({ sq, row, col, isLight, piece, rankLabel, fileLabel }) => {
          const isLastFrom = lastMove?.from === sq;
          const isLastTo = lastMove?.to === sq;
          const isSelected = selectedSquare === sq;
          const isCheck = checkSquare === sq;
          const isWrong = wrongSquare === sq;
          const legalInfo = legalTargets.get(sq);
          const isDraggedOrigin = dragState?.moved && dragState?.from === sq;

          const baseBg = isLight ? '#eeeed2' : '#769656';
          const coordColor = isLight ? '#769656' : '#eeeed2';

          // Rounded outer corners matching Chess.com board
          let cornerClass = '';
          if (row === 0 && col === 0) cornerClass = 'rounded-tl-[4px]';
          if (row === 0 && col === 7) cornerClass = 'rounded-tr-[4px]';
          if (row === 7 && col === 0) cornerClass = 'rounded-bl-[4px]';
          if (row === 7 && col === 7) cornerClass = 'rounded-br-[4px]';

          return (
            <div
              key={sq}
              data-square={sq}
              className={`relative flex items-center justify-center ${cornerClass}`}
              style={{ backgroundColor: baseBg }}
            >
              {/* Last move highlight */}
              {(isLastFrom || isLastTo) && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: 'rgba(255, 255, 51, 0.5)' }}
                />
              )}

              {/* Selected square highlight */}
              {isSelected && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: 'rgba(255, 255, 51, 0.56)' }}
                />
              )}

              {/* Wrong move flash (Drill mode) */}
              {isWrong && (
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity"
                  style={{ backgroundColor: 'rgba(202, 52, 49, 0.65)' }}
                />
              )}

              {/* Check radial red glow */}
              {isCheck && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 24, 24, 0.95) 0%, rgba(215, 20, 20, 0.72) 38%, rgba(169, 0, 0, 0.25) 68%, rgba(169, 0, 0, 0) 92%)',
                  }}
                />
              )}

              {/* Rank coordinate (left column, top-left) */}
              {showCoords && rankLabel && (
                <span
                  className="absolute top-[3%] left-[5%] text-[clamp(8px,1.9cqw,12px)] sm:text-[11px] font-bold leading-none pointer-events-none z-10"
                  style={{ color: coordColor }}
                >
                  {rankLabel}
                </span>
              )}

              {/* File coordinate (bottom row, bottom-right) */}
              {showCoords && fileLabel && (
                <span
                  className="absolute bottom-[3%] right-[5%] text-[clamp(8px,1.9cqw,12px)] sm:text-[11px] font-bold leading-none pointer-events-none z-10"
                  style={{ color: coordColor }}
                >
                  {fileLabel}
                </span>
              )}

              {/* Piece */}
              {piece && !isDraggedOrigin && (
                <Piece
                  color={piece.color}
                  type={piece.type}
                  className="w-[88%] h-[88%] z-10 relative transition-transform duration-75"
                />
              )}

              {/* Legal move hints: translucent dot (empty) or hollow ring (capture) */}
              {legalInfo && !legalInfo.isCapture && (
                <div
                  className="absolute rounded-full pointer-events-none z-20"
                  style={{
                    width: '32%',
                    height: '32%',
                    backgroundColor: 'rgba(0, 0, 0, 0.19)',
                  }}
                />
              )}
              {legalInfo && legalInfo.isCapture && (
                <div
                  className="absolute inset-[4%] rounded-full pointer-events-none z-20"
                  style={{
                    border: 'clamp(4px, 0.8vw, 6px) solid rgba(0, 0, 0, 0.19)',
                  }}
                />
              )}
            </div>
          );
        })}

        {/* SVG Arrows overlay (Hint, Best Move, Opening Coach) */}
        {arrows.length > 0 && (
          <svg
            viewBox="0 0 800 800"
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            aria-hidden="true"
          >
            {arrows.map((arrow, idx) => {
              const pts = buildArrowPath(arrow.from, arrow.to, flipped);
              if (!pts) return null;
              return (
                <polygon
                  key={`${arrow.from}-${arrow.to}-${idx}`}
                  points={pts}
                  fill={arrow.color || 'rgba(129, 182, 76, 0.88)'}
                  opacity={arrow.opacity ?? 0.88}
                />
              );
            })}
          </svg>
        )}
      </div>

      {/* Classification Badge on destination square corner (outside overflow-hidden) */}
      {badge && badgeStyle && (
        <div
          key={`${badge.square}-${badge.type}`}
          className="absolute w-[12.5%] h-[12.5%] pointer-events-none z-30"
          style={badgeStyle}
        >
          <div className="absolute -top-[14%] -right-[14%] animate-badge-pop">
            <ClassificationBadge type={badge.type} size={24} className="ring-2 ring-[#262421] sm:scale-100 scale-[0.86]" />
          </div>
        </div>
      )}

      {/* Floating dragged piece following pointer/finger */}
      {dragState && dragState.moved && (
        <div
          className="absolute pointer-events-none z-40"
          style={{
            left: dragState.x,
            top: dragState.y,
            width: dragState.sqSize * 1.12,
            height: dragState.sqSize * 1.12,
            transform: 'translate(-50%, -50%)',
            filter: 'drop-shadow(0 8px 12px rgba(0, 0, 0, 0.45))',
          }}
        >
          <Piece color={dragState.piece.color} type={dragState.piece.type} className="w-full h-full" />
        </div>
      )}

      {/* Pawn Promotion Picker Overlay */}
      {pendingPromotion && promotionOverlayPos && (
        <>
          <div
            className="absolute inset-0 bg-black/40 z-40 rounded-[4px]"
            onClick={() => setPendingPromotion(null)}
          />
          <div
            className="absolute z-50 w-[12.5%] bg-[#f5f5f5] rounded-[6px] shadow-2xl border border-black/30 flex flex-col overflow-hidden animate-modal-in"
            style={{
              left: promotionOverlayPos.left,
              top: promotionOverlayPos.top,
              bottom: promotionOverlayPos.bottom,
            }}
          >
            {promotionOverlayPos.pieces.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleChoosePromotion(p)}
                className="w-full aspect-square flex items-center justify-center hover:bg-[#81b64c]/30 active:bg-[#81b64c]/50 transition-colors cursor-pointer"
                aria-label={`Phong cấp thành ${p}`}
              >
                <Piece color={pendingPromotion.color} type={p} className="w-[86%] h-[86%]" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
