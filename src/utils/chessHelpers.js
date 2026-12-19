import { Chess } from 'chess.js';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const PIECE_VALUES_MAP = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export const PIECE_NAMES_VI = {
  p: 'Tốt',
  n: 'Mã',
  b: 'Tượng',
  r: 'Xe',
  q: 'Hậu',
  k: 'Vua',
};

export function squareToCoords(sq, flipped = false) {
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = 8 - parseInt(sq[1], 10);
  if (flipped) {
    return { col: 7 - fileIdx, row: 7 - rankIdx };
  }
  return { col: fileIdx, row: rankIdx };
}

export function coordsToSquare(col, row, flipped = false) {
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const f = flipped ? 7 - col : col;
  const r = flipped ? row : 7 - row;
  return `${FILES[f]}${r + 1}`;
}

export function getCheckSquare(chess) {
  if (!chess || !chess.isCheck()) return null;
  const turn = chess.turn();
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === turn) {
        return piece.square;
      }
    }
  }
  return null;
}

// Compute captured pieces and material advantage for each color from a Chess instance
export function getMaterialInfo(chess) {
  const initial = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const current = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
  };

  const board = chess.board();
  for (const row of board) {
    for (const sq of row) {
      if (sq && sq.type !== 'k') {
        current[sq.color][sq.type] += 1;
      }
    }
  }

  const order = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite = [];
  const capturedByBlack = [];
  let whiteMat = 0;
  let blackMat = 0;

  for (const type of order) {
    const val = PIECE_VALUES_MAP[type];
    whiteMat += current.w[type] * val;
    blackMat += current.b[type] * val;

    const missingBlack = Math.max(0, initial[type] - current.b[type]);
    for (let i = 0; i < missingBlack; i++) capturedByWhite.push(type);

    const missingWhite = Math.max(0, initial[type] - current.w[type]);
    for (let i = 0; i < missingWhite; i++) capturedByBlack.push(type);
  }

  const diff = whiteMat - blackMat;
  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: diff > 0 ? diff : 0,
    blackAdvantage: diff < 0 ? -diff : 0,
    whiteMat,
    blackMat,
  };
}

// Format UCI string like "e2e4" or "e7e8q" to chess.js move descriptor
export function parseUci(uci) {
  if (!uci || uci.length < 4) return null;
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length > 4 ? uci[4].toLowerCase() : undefined,
  };
}

// Check if a move requires a promotion picker
export function isPromotionMove(chess, from, to) {
  const moves = chess.moves({ square: from, verbose: true });
  return moves.some((m) => m.to === to && m.flags.includes('p'));
}

// Format centipawn / mate score for EvalBar & Analysis displays (always from White's perspective)
export function formatEvalScore(score, { signedMate = false } = {}) {
  if (!score) return '0.0';
  if (score.type === 'mate') {
    const abs = Math.abs(score.value);
    if (!signedMate) return `M${abs}`;
    const sign = score.value >= 0 ? '+' : '-';
    return `${sign}M${abs}`;
  }
  const pawns = score.value / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  const sign = pawns > 0 ? '+' : '';
  return `${sign}${pawns.toFixed(1)}`;
}

// Convert eval score (White POV) into 0..100% height for White portion of EvalBar
export function evalToWhitePercent(score) {
  if (!score) return 50;
  if (score.type === 'mate') {
    return score.value > 0 ? 100 : 0;
  }
  // Smooth sigmoid similar to Chess.com / Lichess winning chances curve
  const cp = Math.max(-1200, Math.min(1200, score.value));
  const winChance = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  return Math.max(4, Math.min(96, winChance));
}

// Convert eval score to expected win % (0..100) for Accuracy computation
export function evalToWinPercent(cpWhite) {
  const clamped = Math.max(-1500, Math.min(1500, cpWhite));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

// Convert score object to numeric centipawns (for graph & comparisons)
export function scoreToCp(score) {
  if (!score) return 0;
  if (score.type === 'mate') {
    return score.value > 0 ? 1200 - Math.min(200, Math.abs(score.value) * 10) : -1200 + Math.min(200, Math.abs(score.value) * 10);
  }
  return score.value;
}

// Parse user-pasted PGN or FEN safely into startFen + verbose move list
export function parseGameInput(rawInput) {
  const input = (rawInput || '').trim();
  if (!input) {
    return { error: 'Vui lòng dán mã PGN hoặc chuỗi FEN hợp lệ.' };
  }

  // Try FEN first (contains slashes and spaces, 4-6 fields)
  if (/^([pnbrqkPNBRQK1-8]+\/){7}[pnbrqkPNBRQK1-8]+\s+[wb]/.test(input)) {
    try {
      const c = new Chess(input);
      return {
        type: 'fen',
        startFen: c.fen(),
        moves: [],
        headers: {},
      };
    } catch {
      return { error: 'Chuỗi FEN không hợp lệ. Hãy kiểm tra lại định dạng 8 hàng quân cờ.' };
    }
  }

  // Try PGN
  try {
    const c = new Chess();
    c.loadPgn(input);
    const history = c.history({ verbose: true });
    if (history.length === 0) {
      return { error: 'Không tìm thấy nước đi nào trong mã PGN này.' };
    }
    const headers = c.header ? c.header() : {};
    const startFen = headers.FEN || new Chess().fen();
    return {
      type: 'pgn',
      startFen,
      moves: history,
      headers,
      pgn: c.pgn(),
    };
  } catch {
    return {
      error: 'Không đọc được mã PGN hoặc FEN. Ví dụ PGN: "1. e4 e5 2. Nf3 Nc6 3. Bc4".',
    };
  }
}

// Group a flat verbose/SAN move array into [{ moveNumber, white, black, whiteIndex, blackIndex }]
export function groupMovesIntoPairs(moves, startTurn = 'w', startMoveNumber = 1) {
  const pairs = [];
  let idx = 0;
  let num = startMoveNumber;

  if (startTurn === 'b' && moves.length > 0) {
    pairs.push({
      moveNumber: num,
      white: null,
      whiteIndex: -1,
      black: moves[0],
      blackIndex: 0,
    });
    idx = 1;
    num += 1;
  }

  while (idx < moves.length) {
    const white = moves[idx];
    const black = idx + 1 < moves.length ? moves[idx + 1] : null;
    pairs.push({
      moveNumber: num,
      white,
      whiteIndex: idx,
      black,
      blackIndex: black ? idx + 1 : -1,
    });
    idx += 2;
    num += 1;
  }

  return pairs;
}

export function sanToUci(fen, san) {
  try {
    const c = new Chess(fen);
    const m = c.move(san);
    if (!m) return null;
    return `${m.from}${m.to}${m.promotion || ''}`;
  } catch {
    return null;
  }
}

export function uciToSan(fen, uci) {
  const parsed = parseUci(uci);
  if (!parsed) return null;
  try {
    const c = new Chess(fen);
    const m = c.move(parsed);
    return m ? m.san : null;
  } catch {
    return null;
  }
}
