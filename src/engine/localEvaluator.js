// Fast pure-JavaScript PeSTO-style static evaluator + Alpha-Beta search fallback.
// Guarantees ChessMaster Lab always works even if a browser blocks Web Workers or WASM.
import { Chess } from 'chess.js';

const MATERIAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

// Piece-square tables from White's perspective (index 0 = a8, 63 = h1)
const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 27, 27, 10,  5,  5,
     0,  0,  0, 24, 24,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
   -50,-40,-30,-30,-30,-30,-40,-50,
   -40,-20,  0,  0,  0,  0,-20,-40,
   -30,  0, 10, 15, 15, 10,  0,-30,
   -30,  5, 15, 20, 20, 15,  5,-30,
   -30,  0, 15, 20, 20, 15,  0,-30,
   -30,  5, 10, 15, 15, 10,  5,-30,
   -40,-20,  0,  5,  5,  0,-20,-40,
   -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
   -20,-10,-10,-10,-10,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  8, 10, 10,  8,  0,-10,
   -10,  5,  5, 10, 10,  5,  5,-10,
   -10,  0, 10, 10, 10, 10,  0,-10,
   -10, 10, 10, 10, 10, 10, 10,-10,
   -10,  5,  0,  0,  0,  0,  5,-10,
   -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
   -20,-10,-10, -5, -5,-10,-10,-20,
   -10,  0,  0,  0,  0,  0,  0,-10,
   -10,  0,  5,  5,  5,  5,  0,-10,
    -5,  0,  5,  5,  5,  5,  0, -5,
     0,  0,  5,  5,  5,  5,  0, -5,
   -10,  5,  5,  5,  5,  5,  0,-10,
   -10,  0,  5,  0,  0,  0,  0,-10,
   -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -30,-40,-40,-50,-50,-40,-40,-30,
   -20,-30,-30,-40,-40,-30,-30,-20,
   -10,-20,-20,-20,-20,-20,-20,-10,
    20, 20,  0,  0,  0,  0, 20, 20,
    20, 30, 10,  0,  0, 10, 30, 20,
  ],
};

// Always returns score in centipawns from White's perspective
export function evaluatePositionStatic(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) {
    return 0;
  }

  let score = 0;
  const board = chess.board();
  let whiteBishops = 0;
  let blackBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = MATERIAL[piece.type];
      const idx = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const bonus = PST[piece.type][idx];
      if (piece.color === 'w') {
        score += base + bonus;
        if (piece.type === 'b') whiteBishops += 1;
      } else {
        score -= base + bonus;
        if (piece.type === 'b') blackBishops += 1;
      }
    }
  }

  if (whiteBishops >= 2) score += 30;
  if (blackBishops >= 2) score -= 30;

  return score;
}

function moveOrderScore(m) {
  let s = 0;
  if (m.captured) {
    s += 10 * (MATERIAL[m.captured] || 0) - (MATERIAL[m.piece] || 0);
  }
  if (m.promotion) {
    s += MATERIAL[m.promotion] || 900;
  }
  if (m.san && m.san.includes('+')) s += 50;
  if (m.flags && (m.flags.includes('k') || m.flags.includes('q'))) s += 60;
  return s;
}

function negamax(chess, depth, alpha, beta, colorSign, deadline) {
  if (Date.now() > deadline) {
    return colorSign * evaluatePositionStatic(chess);
  }
  if (chess.isCheckmate()) {
    return -90000 - depth * 100;
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return 0;
  }
  if (depth <= 0) {
    return colorSign * evaluatePositionStatic(chess);
  }

  const moves = chess.moves({ verbose: true });
  moves.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));

  let best = -Infinity;
  for (const move of moves) {
    chess.move(move);
    const val = -negamax(chess, depth - 1, -beta, -alpha, -colorSign, deadline);
    chess.undo();
    if (val > best) best = val;
    if (val > alpha) alpha = val;
    if (alpha >= beta) break;
  }
  return best;
}

export function searchLocalBestMoves(fen, { depth = 2, maxTimeMs = 700, topN = 3 } = {}) {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    const whiteScore = evaluatePositionStatic(chess);
    return {
      bestMove: null,
      score: chess.isCheckmate()
        ? { type: 'mate', value: chess.turn() === 'w' ? -1 : 1 }
        : { type: 'cp', value: whiteScore },
      lines: [],
      engine: 'local-fallback',
    };
  }

  const colorSign = chess.turn() === 'w' ? 1 : -1;
  const deadline = Date.now() + maxTimeMs;
  const effectiveDepth = Math.min(3, Math.max(1, depth));
  moves.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));

  const scored = [];
  for (const move of moves) {
    chess.move(move);
    const val = -negamax(chess, effectiveDepth - 1, -Infinity, Infinity, -colorSign, deadline);
    chess.undo();
    const uci = `${move.from}${move.to}${move.promotion || ''}`;
    const whiteCp = val * colorSign;
    scored.push({ uci, san: move.san, whiteCp, sideCp: val });
    if (Date.now() > deadline && scored.length >= 3) break;
  }

  scored.sort((a, b) => b.sideCp - a.sideCp);
  const top = scored.slice(0, topN);
  const best = top[0];

  let score;
  if (Math.abs(best.whiteCp) >= 85000) {
    const sign = best.whiteCp > 0 ? 1 : -1;
    score = { type: 'mate', value: sign * Math.max(1, effectiveDepth) };
  } else {
    score = { type: 'cp', value: Math.round(best.whiteCp) };
  }

  return {
    bestMove: best.uci,
    score,
    lines: top.map((item, idx) => ({
      multipv: idx + 1,
      move: item.uci,
      score:
        Math.abs(item.whiteCp) >= 85000
          ? { type: 'mate', value: item.whiteCp > 0 ? 1 : -1 }
          : { type: 'cp', value: Math.round(item.whiteCp) },
      pv: [item.uci],
    })),
    engine: 'local-fallback',
  };
}
