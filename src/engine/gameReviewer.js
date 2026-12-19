// Full Game Review scanner powered by Stockfish 19 (with automatic fallback)
// Produces Chess.com-style move classifications, accuracy %, eval graph points,
// best-move arrows, and friendly Vietnamese explanations for beginners.

import { Chess } from 'chess.js';
import { chessEngine } from './stockfishEngine';
import { isBookMoveLine } from '../data/openings';
import {
  evalToWinPercent,
  scoreToCp,
  PIECE_NAMES_VI,
  PIECE_VALUES_MAP,
  uciToSan,
} from '../utils/chessHelpers';

// Compute material balance for a given color on a Chess board
function materialOf(chess, color) {
  let sum = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (sq && sq.color === color && sq.type !== 'k') {
        sum += PIECE_VALUES_MAP[sq.type] || 0;
      }
    }
  }
  return sum;
}

// Compute Chess.com-inspired move accuracy (0..100) from win% loss
function moveAccuracyFromLoss(winLoss) {
  const loss = Math.max(0, winLoss);
  const acc = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, acc));
}

function summarizeAccuracy(accs) {
  if (!accs.length) return 100;
  const avg = accs.reduce((a, b) => a + b, 0) / accs.length;
  return Math.max(10, Math.min(100, Math.round(avg * 10) / 10));
}

function generateExplanation({
  classification,
  moveObj,
  bestSan,
  bestUci,
  prevEvalWhite,
  currEvalWhite,
  side,
  openingName,
  afterChess,
  beforeChess,
}) {
  const sign = side === 'w' ? 1 : -1;
  const prevCp = scoreToCp(prevEvalWhite) * sign;
  const currCp = scoreToCp(currEvalWhite) * sign;
  const prevMate = prevEvalWhite?.type === 'mate' ? prevEvalWhite.value * sign : null;
  const currMate = currEvalWhite?.type === 'mate' ? currEvalWhite.value * sign : null;

  if (classification === 'book') {
    return openingName
      ? `Nước khai cuộc chuẩn sách thuộc "${openingName}". Tiếp tục phát triển quân và kiểm soát trung tâm.`
      : 'Nước đi khai cuộc bài bản, tuân theo nguyên tắc phát triển quân sớm.';
  }

  if (afterChess.isCheckmate()) {
    return 'Chiếu hết tuyệt đẹp! Bạn đã kết thúc ván cờ xuất sắc.';
  }

  if (classification === 'brilliant') {
    return `Nước đi thiên tài! Hy sinh quân táo bạo nhưng mở ra lợi thế áp đảo cho bên ${side === 'w' ? 'Trắng' : 'Đen'}.`;
  }

  if (classification === 'best') {
    if (moveObj.captured) {
      return `Nước đi tốt nhất! Bắt được quân ${PIECE_NAMES_VI[moveObj.captured] || 'đối phương'} và giữ vững thế chủ động.`;
    }
    if (moveObj.flags?.includes('k') || moveObj.flags?.includes('q')) {
      return 'Nước đi tốt nhất! Nhập thành đúng lúc để bảo vệ Vua và kích hoạt Xe.';
    }
    if (afterChess.isCheck()) {
      return 'Nước đi tốt nhất! Chiếu tướng kịp thời để duy trì áp lực tối đa.';
    }
    return 'Nước đi tối ưu nhất theo đánh giá của máy tính. Duy trì áp lực tốt!';
  }

  if (classification === 'good') {
    if (bestSan && bestSan !== moveObj.san) {
      return `Nước đi ổn và an toàn. Một phương án hơi sắc bén hơn là ${bestSan}.`;
    }
    return 'Nước đi hợp lý, giữ được thế trận ổn định.';
  }

  // Analyze concrete tactical reasons for inaccuracy / mistake / blunder
  const reasonParts = [];

  if (prevMate !== null && prevMate > 0 && (currMate === null || currMate <= 0)) {
    reasonParts.push(`Bỏ lỡ cơ hội chiếu hết trong ${prevMate} nước`);
  } else if (currMate !== null && currMate < 0 && (prevMate === null || prevMate >= 0)) {
    reasonParts.push(`Để lộ Vua nghiêm trọng, đối thủ có thể chiếu hết trong ${Math.abs(currMate)} nước`);
  }

  // Check if moving side hangs a piece directly (enemy can capture target square profitably)
  if (reasonParts.length === 0) {
    const enemyMoves = afterChess.moves({ verbose: true });
    const capturesOnTarget = enemyMoves.filter((m) => m.to === moveObj.to && m.captured);
    if (capturesOnTarget.length > 0 && bestUci) {
      const movedVal = PIECE_VALUES_MAP[moveObj.piece] || 1;
      const cheapestAttacker = Math.min(...capturesOnTarget.map((m) => PIECE_VALUES_MAP[m.piece] || 1));
      if (movedVal >= 3 && cheapestAttacker < movedVal) {
        reasonParts.push(`Bạn vừa đặt quân ${PIECE_NAMES_VI[moveObj.piece]} vào ô nguy hiểm, có thể bị ăn mất`);
      } else if (movedVal >= 3 && prevCp - currCp >= 200) {
        reasonParts.push(`Bạn vừa làm mất quân ${PIECE_NAMES_VI[moveObj.piece]} hoặc đánh mất lợi thế lớn`);
      }
    }
  }

  // Check if a different piece was left hanging or king exposed
  if (reasonParts.length === 0) {
    if (moveObj.piece === 'k' && !moveObj.flags?.includes('k') && !moveObj.flags?.includes('q') && beforeChess.moveNumber() <= 16) {
      reasonParts.push('Nước đi này để lộ Vua ở trung tâm khi đối thủ còn nhiều quân tấn công');
    } else if (afterChess.isCheck() === false && beforeChess.isCheck() === false && prevCp - currCp >= 280) {
      // Check if an uncaptured queen/rook/bishop/knight became capturable
      const enemyCaptures = afterChess
        .moves({ verbose: true })
        .filter((m) => m.captured && PIECE_VALUES_MAP[m.captured] >= 3)
        .sort((a, b) => PIECE_VALUES_MAP[b.captured] - PIECE_VALUES_MAP[a.captured]);
      if (enemyCaptures.length > 0) {
        const targetName = PIECE_NAMES_VI[enemyCaptures[0].captured];
        reasonParts.push(`Nước đi này bỏ rơi quân ${targetName}, tạo cơ hội cho đối thủ tấn công`);
      }
    }
  }

  // Check missed free capture
  if (reasonParts.length === 0 && bestUci && bestUci.length >= 4) {
    try {
      const tmp = new Chess(beforeChess.fen());
      const bm = tmp.move({ from: bestUci.slice(0, 2), to: bestUci.slice(2, 4), promotion: bestUci[4] });
      if (bm && bm.captured && PIECE_VALUES_MAP[bm.captured] >= 3 && !moveObj.captured) {
        reasonParts.push(`Bỏ lỡ cơ hội ăn quân ${PIECE_NAMES_VI[bm.captured]} (${bm.san})`);
      } else if (bm && (bm.flags.includes('k') || bm.flags.includes('q'))) {
        reasonParts.push('Nên ưu tiên nhập thành để giữ an toàn cho Vua sớm hơn');
      }
    } catch {
      // ignore
    }
  }

  const labelIntro =
    classification === 'blunder'
      ? 'Sai lầm nghiêm trọng!'
      : classification === 'mistake'
        ? 'Nước đi sai lầm.'
        : 'Chưa thật chính xác.';

  if (reasonParts.length === 0) {
    reasonParts.push(
      classification === 'blunder'
        ? 'Nước đi làm đảo chiều thế trận rất mạnh'
        : classification === 'mistake'
          ? 'Làm suy giảm đáng kể ưu thế chiến thuật'
          : 'Có phương án tích cực hơn giúp kiểm soát bàn cờ tốt hơn'
    );
  }

  const bestTip = bestSan && bestSan !== moveObj.san ? ` Nên đi ${bestSan}.` : '';
  return `${labelIntro} ${reasonParts[0]}.${bestTip}`;
}

export async function reviewGame({ startFen, moves, depth = 9, moveTimeMs = 260, onProgress, signal }) {
  const initialFen = startFen || new Chess().fen();
  const isDefaultStart = initialFen === new Chess().fen();
  const chess = new Chess(initialFen);

  const totalPositions = moves.length + 1;
  const evals = []; // eval after each ply index: evals[0] = start pos, evals[i+1] = after move i
  const bestMoves = []; // best UCI move at position i (before move i is played)

  // Step 1: evaluate every position in sequence (single pass -> fast & consistent!)
  const startRes = await chessEngine.analyzePosition(chess.fen(), {
    depth,
    moveTimeMs,
    multiPv: 1,
    skillLevel: 20,
    signal,
  });
  if (signal?.aborted) return null;
  evals.push(startRes?.score || { type: 'cp', value: 0 });
  bestMoves.push(startRes?.bestMove || null);
  onProgress?.({ done: 1, total: totalPositions, percent: Math.round((1 / totalPositions) * 100) });

  for (let i = 0; i < moves.length; i++) {
    if (signal?.aborted) return null;
    const m = moves[i];
    chess.move(m.san || m);
    const res = await chessEngine.analyzePosition(chess.fen(), {
      depth,
      moveTimeMs,
      multiPv: 1,
      skillLevel: 20,
      signal,
    });
    if (signal?.aborted) return null;

    let posScore = res?.score || { type: 'cp', value: 0 };
    if (chess.isCheckmate()) {
      posScore = { type: 'mate', value: chess.turn() === 'w' ? -1 : 1 };
    } else if (chess.isDraw() || chess.isStalemate()) {
      posScore = { type: 'cp', value: 0 };
    }

    evals.push(posScore);
    bestMoves.push(res?.bestMove || null);
    const done = i + 2;
    onProgress?.({
      done,
      total: totalPositions,
      percent: Math.round((done / totalPositions) * 100),
    });
  }

  // Step 2: classify every move and build rich coaching cards
  const replay = new Chess(initialFen);
  const sanSoFar = [];
  const analyzedMoves = [];
  const whiteAccs = [];
  const blackAccs = [];
  const counts = {
    w: { brilliant: 0, best: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 },
    b: { brilliant: 0, best: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 },
  };

  for (let i = 0; i < moves.length; i++) {
    const beforeFen = replay.fen();
    const beforeChess = new Chess(beforeFen);
    const side = replay.turn();
    const played = replay.move(moves[i].san || moves[i]);
    const afterFen = replay.fen();
    const afterChess = new Chess(afterFen);
    sanSoFar.push(played.san);

    const prevEval = evals[i];
    const currEval = evals[i + 1];
    const bestUci = bestMoves[i];
    const bestSan = bestUci ? uciToSan(beforeFen, bestUci) : null;
    const playedUci = `${played.from}${played.to}${played.promotion || ''}`;

    const prevCpWhite = scoreToCp(prevEval);
    const currCpWhite = scoreToCp(currEval);
    const prevWinWhite = evalToWinPercent(prevCpWhite);
    const currWinWhite = evalToWinPercent(currCpWhite);

    // Win% from the moving player's perspective
    const winBefore = side === 'w' ? prevWinWhite : 100 - prevWinWhite;
    const winAfter = side === 'w' ? currWinWhite : 100 - currWinWhite;
    const winLoss = Math.max(0, winBefore - winAfter);
    const cpLoss = Math.max(0, (side === 'w' ? 1 : -1) * (prevCpWhite - currCpWhite));

    // Check opening book match (only from standard starting position)
    const matchedOpening = isDefaultStart && i < 12 ? isBookMoveLine(sanSoFar) : null;

    let classification = 'good';
    if (matchedOpening) {
      classification = 'book';
    } else if (afterChess.isCheckmate()) {
      classification = 'best';
    } else if (bestUci === playedUci || winLoss <= 1.2) {
      // Detect rare genuine "Brilliant" sacrifice: material dropped >= 2 points AND still winning / top move
      const matBefore = materialOf(beforeChess, side) - materialOf(beforeChess, side === 'w' ? 'b' : 'w');
      const matAfter = materialOf(afterChess, side) - materialOf(afterChess, side === 'w' ? 'b' : 'w');
      const enemyCapturesMoved = afterChess
        .moves({ verbose: true })
        .some((m) => m.to === played.to && PIECE_VALUES_MAP[played.piece] >= 3 && !played.captured);
      const sideEvalAfter = (side === 'w' ? 1 : -1) * currCpWhite;
      if (
        (matAfter < matBefore - 1 || enemyCapturesMoved) &&
        bestUci === playedUci &&
        sideEvalAfter >= 150 &&
        i >= 6
      ) {
        classification = 'brilliant';
      } else {
        classification = 'best';
      }
    } else if (winLoss <= 5.5 && cpLoss < 60) {
      classification = 'good';
    } else if (winLoss <= 12 && cpLoss < 130) {
      classification = 'inaccuracy';
    } else if (winLoss <= 22 && cpLoss < 280) {
      classification = 'mistake';
    } else {
      classification = 'blunder';
    }

    // Track accuracies (book moves count as 100%)
    const moveAcc = classification === 'book' || classification === 'best' || classification === 'brilliant'
      ? 100
      : moveAccuracyFromLoss(winLoss);
    if (side === 'w') {
      whiteAccs.push(moveAcc);
    } else {
      blackAccs.push(moveAcc);
    }
    counts[side][classification] += 1;

    const explanation = generateExplanation({
      classification,
      moveObj: played,
      bestSan,
      bestUci,
      prevEvalWhite: prevEval,
      currEvalWhite: currEval,
      side,
      openingName: matchedOpening ? `${matchedOpening.nameVi} (${matchedOpening.nameEn})` : null,
      afterChess,
      beforeChess,
    });

    analyzedMoves.push({
      index: i,
      ply: i + 1,
      moveNumber: Math.floor(i / 2) + 1,
      color: side,
      san: played.san,
      from: played.from,
      to: played.to,
      uci: playedUci,
      beforeFen,
      afterFen,
      evalWhite: currEval,
      evalCp: currCpWhite,
      bestUci: bestUci && bestUci !== playedUci ? bestUci : null,
      bestSan: bestSan && bestSan !== played.san ? bestSan : null,
      classification,
      explanation,
      winLoss: Math.round(winLoss * 10) / 10,
      cpLoss: Math.round(cpLoss),
    });
  }

  const graphPoints = [
    {
      index: -1,
      label: 'Bắt đầu',
      evalWhite: evals[0],
      evalCp: scoreToCp(evals[0]),
      classification: null,
    },
    ...analyzedMoves.map((m) => ({
      index: m.index,
      label: `${m.moveNumber}${m.color === 'w' ? '.' : '...'} ${m.san}`,
      evalWhite: m.evalWhite,
      evalCp: m.evalCp,
      classification: m.classification,
      color: m.color,
    })),
  ];

  return {
    startFen: initialFen,
    startEval: evals[0],
    moves: analyzedMoves,
    graphPoints,
    accuracy: {
      w: summarizeAccuracy(whiteAccs),
      b: summarizeAccuracy(blackAccs),
    },
    counts,
    engineUsed: startRes?.engine || 'stockfish',
    analyzedAt: Date.now(),
  };
}
