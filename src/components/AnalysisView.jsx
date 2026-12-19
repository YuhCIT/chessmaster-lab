import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
  Repeat2,
  FlaskConical,
  Undo2,
  ClipboardPaste,
  Sparkles,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { reviewGame } from '../engine/gameReviewer';
import { chessEngine } from '../engine/stockfishEngine';
import { parseGameInput, getMaterialInfo, uciToSan, formatEvalScore } from '../utils/chessHelpers';
import { playSound, soundForMove } from '../utils/sound';
import ChessBoard from './ChessBoard';
import EvalBar from './EvalBar';
import PlayerStrip from './PlayerStrip';
import MoveList from './MoveList';
import EvalGraph from './EvalGraph';
import { ClassificationBadge, CLASSIFICATION_META } from './Icons';

// Classic lively miniature PGN for 1-click demo review (contains Book, Best, Mistakes & Blunder!)
const SAMPLE_PGN = `1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. Nc3 Bg4 5. h3 Bh5 6. Nxe5 Bxd1 7. Bxf7+ Ke7 8. Nd5#`;

const BADGE_ORDER = ['brilliant', 'best', 'good', 'book', 'inaccuracy', 'mistake', 'blunder'];

export default function AnalysisView({
  incomingGame = null,
  onClearIncoming,
  soundEnabled,
}) {
  const [pgnInput, setPgnInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [showImport, setShowImport] = useState(!incomingGame);

  const [gameMeta, setGameMeta] = useState({
    title: 'Phân tích ván cờ',
    whiteName: 'Trắng',
    blackName: 'Đen',
  });
  const [startFen, setStartFen] = useState(() => new Chess().fen());
  const [rawMoves, setRawMoves] = useState([]);
  const [review, setReview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ done: 0, total: 0, percent: 0 });
  const [activeIndex, setActiveIndex] = useState(-1); // -1 = start pos
  const [flipped, setFlipped] = useState(false);

  // "Đi thử" Sandbox Mode (explore alternate lines from current move)
  const [sandboxMode, setSandboxMode] = useState(false);
  const [sandboxFen, setSandboxFen] = useState(null);
  const [sandboxLastMove, setSandboxLastMove] = useState(null);
  const [sandboxEval, setSandboxEval] = useState(null);
  const [sandboxBestArrow, setSandboxBestArrow] = useState(null);

  const scanAbortRef = useRef(null);
  const sandboxAbortRef = useRef(null);

  const cancelScan = useCallback(() => {
    if (scanAbortRef.current) {
      scanAbortRef.current.abort();
      scanAbortRef.current = null;
    }
    if (sandboxAbortRef.current) {
      sandboxAbortRef.current.abort();
      sandboxAbortRef.current = null;
    }
    setIsScanning(false);
  }, []);

  useEffect(() => () => cancelScan(), [cancelScan]);

  const startReviewFor = useCallback(
    async ({ parsed, meta }) => {
      cancelScan();
      setSandboxMode(false);
      setSandboxFen(null);
      setSandboxLastMove(null);
      setSandboxBestArrow(null);
      setSandboxEval(null);
      setInputError('');
      setGameMeta(meta);
      setStartFen(parsed.startFen);
      setRawMoves(parsed.moves);
      setReview(null);
      setActiveIndex(parsed.moves.length > 0 ? 0 : -1);
      setShowImport(false);

      if (parsed.type === 'fen' || parsed.moves.length === 0) {
        // Just analyze the single FEN position directly
        setIsScanning(true);
        setScanProgress({ done: 0, total: 1, percent: 40 });
        const ctrl = new AbortController();
        scanAbortRef.current = ctrl;
        const res = await chessEngine.analyzePosition(parsed.startFen, {
          depth: 12,
          moveTimeMs: 600,
          multiPv: 1,
          skillLevel: 20,
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) return;
        setIsScanning(false);
        setSandboxEval(res?.score || { type: 'cp', value: 0 });
        if (res?.bestMove) {
          setSandboxBestArrow({
            from: res.bestMove.slice(0, 2),
            to: res.bestMove.slice(2, 4),
            color: '#81b64c',
            opacity: 0.9,
          });
        }
        setSandboxMode(true);
        setSandboxFen(parsed.startFen);
        return;
      }

      setIsScanning(true);
      setScanProgress({ done: 0, total: parsed.moves.length + 1, percent: 2 });
      const ctrl = new AbortController();
      scanAbortRef.current = ctrl;

      const result = await reviewGame({
        startFen: parsed.startFen,
        moves: parsed.moves,
        depth: parsed.moves.length > 40 ? 7 : 9,
        moveTimeMs: parsed.moves.length > 40 ? 180 : 250,
        onProgress: (p) => setScanProgress(p),
        signal: ctrl.signal,
      });

      if (ctrl.signal.aborted || !result) return;
      setIsScanning(false);
      setReview(result);
      setActiveIndex(0);
      playSound('success', soundEnabled);
    },
    [cancelScan, soundEnabled]
  );

  // Auto-load incoming game from PlayView
  useEffect(() => {
    if (!incomingGame?.pgn) return;
    const parsed = parseGameInput(incomingGame.pgn);
    if (!parsed.error) {
      startReviewFor({
        parsed,
        meta: {
          title: incomingGame.title || 'Phân tích ván đấu',
          whiteName: incomingGame.whiteName || 'Trắng',
          blackName: incomingGame.blackName || 'Đen',
        },
      });
    }
    onClearIncoming?.();
  }, [incomingGame]);

  const handleLoadInput = (text = null) => {
    const raw = text !== null ? text : pgnInput;
    const parsed = parseGameInput(raw);
    if (parsed.error) {
      setInputError(parsed.error);
      playSound('wrong', soundEnabled);
      return;
    }
    if (text !== null) setPgnInput(text);
    const whiteName = parsed.headers?.White && parsed.headers.White !== '?' ? parsed.headers.White : 'Trắng';
    const blackName = parsed.headers?.Black && parsed.headers.Black !== '?' ? parsed.headers.Black : 'Đen';
    startReviewFor({
      parsed,
      meta: {
        title: parsed.type === 'fen' ? 'Phân tích thế cờ FEN' : 'Phân tích ván cờ',
        whiteName,
        blackName,
      },
    });
  };

  // Build displayed chess position (mainline or sandbox)
  const mainlineChess = useMemo(() => {
    const c = new Chess(startFen);
    for (let i = 0; i <= activeIndex && i < rawMoves.length; i++) {
      c.move(rawMoves[i].san || rawMoves[i]);
    }
    return c;
  }, [startFen, rawMoves, activeIndex]);

  const displayChess = useMemo(() => {
    if (sandboxMode && sandboxFen) return new Chess(sandboxFen);
    return mainlineChess;
  }, [sandboxMode, sandboxFen, mainlineChess]);

  const displayFen = displayChess.fen();
  const material = useMemo(() => getMaterialInfo(displayChess), [displayChess]);

  const activeAnalyzedMove =
    !sandboxMode && review && activeIndex >= 0 && activeIndex < review.moves.length
      ? review.moves[activeIndex]
      : null;

  const evalScore = sandboxMode
    ? sandboxEval || { type: 'cp', value: 0 }
    : activeAnalyzedMove
      ? activeAnalyzedMove.evalWhite
      : review?.startEval || { type: 'cp', value: 0 };

  const lastMove = sandboxMode
    ? sandboxLastMove
    : activeIndex >= 0 && rawMoves[activeIndex]
      ? { from: rawMoves[activeIndex].from, to: rawMoves[activeIndex].to }
      : null;

  // Arrow showing Stockfish's recommended better move
  const arrows = useMemo(() => {
    if (sandboxMode) {
      return sandboxBestArrow ? [sandboxBestArrow] : [];
    }
    if (activeAnalyzedMove?.bestUci) {
      const cls = activeAnalyzedMove.classification;
      // Show arrow clearly for inaccuracy / mistake / blunder / good alternatives
      if (['blunder', 'mistake', 'inaccuracy', 'good'].includes(cls)) {
        return [
          {
            from: activeAnalyzedMove.bestUci.slice(0, 2),
            to: activeAnalyzedMove.bestUci.slice(2, 4),
            color: cls === 'good' ? 'rgba(129, 182, 76, 0.72)' : '#81b64c',
            opacity: 0.9,
          },
        ];
      }
    }
    return [];
  }, [sandboxMode, sandboxBestArrow, activeAnalyzedMove]);

  // Classification badge pinned directly on the board square
  const boardBadge =
    !sandboxMode && activeAnalyzedMove
      ? { square: activeAnalyzedMove.to, type: activeAnalyzedMove.classification }
      : null;

  const startTurn = useMemo(() => {
    try {
      return new Chess(startFen).turn();
    } catch {
      return 'w';
    }
  }, [startFen]);

  const startMoveNum = useMemo(() => {
    const parts = startFen.split(' ');
    return parseInt(parts[5] || '1', 10) || 1;
  }, [startFen]);

  // Evaluate a sandbox position live
  const evalSandbox = useCallback(async (targetFen) => {
    if (sandboxAbortRef.current) sandboxAbortRef.current.abort();
    const ctrl = new AbortController();
    sandboxAbortRef.current = ctrl;
    const res = await chessEngine.analyzePosition(targetFen, {
      depth: 10,
      moveTimeMs: 360,
      multiPv: 1,
      skillLevel: 20,
      signal: ctrl.signal,
    });
    if (ctrl.signal.aborted || !res) return;
    if (res.score) setSandboxEval(res.score);
    if (res.bestMove) {
      setSandboxBestArrow({
        from: res.bestMove.slice(0, 2),
        to: res.bestMove.slice(2, 4),
        color: '#81b64c',
        opacity: 0.85,
      });
    } else {
      setSandboxBestArrow(null);
    }
  }, []);

  const handleSandboxMove = ({ from, to, promotion }) => {
    const baseFen = sandboxMode && sandboxFen ? sandboxFen : mainlineChess.fen();
    const c = new Chess(baseFen);
    try {
      const m = c.move({ from, to, promotion });
      if (!m) {
        playSound('illegal', soundEnabled);
        return;
      }
      if (!sandboxMode) setSandboxMode(true);
      const nextFen = c.fen();
      setSandboxFen(nextFen);
      setSandboxLastMove({ from: m.from, to: m.to });
      soundForMove(m, c, soundEnabled);
      evalSandbox(nextFen);
    } catch {
      playSound('illegal', soundEnabled);
    }
  };

  const toggleSandbox = () => {
    if (sandboxMode) {
      if (sandboxAbortRef.current) sandboxAbortRef.current.abort();
      setSandboxMode(false);
      setSandboxFen(null);
      setSandboxLastMove(null);
      setSandboxBestArrow(null);
      setSandboxEval(null);
    } else {
      const curFen = mainlineChess.fen();
      setSandboxMode(true);
      setSandboxFen(curFen);
      setSandboxLastMove(lastMove);
      setSandboxEval(evalScore);
      evalSandbox(curFen);
    }
    playSound('click', soundEnabled);
  };

  const jumpTo = (idx) => {
    if (sandboxMode) {
      setSandboxMode(false);
      setSandboxFen(null);
      setSandboxLastMove(null);
      setSandboxBestArrow(null);
    }
    const clamped = Math.max(-1, Math.min(rawMoves.length - 1, idx));
    setActiveIndex(clamped);
    playSound('move', soundEnabled);
  };

  // Keyboard arrow navigation on desktop
  useEffect(() => {
    const onKey = (e) => {
      if (showImport || rawMoves.length === 0) return;
      if (e.target?.tagName === 'TEXTAREA' || e.target?.tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpTo(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        jumpTo(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showImport, rawMoves.length, activeIndex, sandboxMode]);

  const moveListItems = useMemo(() => {
    if (review?.moves) {
      return review.moves.map((m) => ({ san: m.san, classification: m.classification }));
    }
    return rawMoves.map((m) => ({ san: m.san || m }));
  }, [review, rawMoves]);

  const topColor = flipped ? 'w' : 'b';
  const bottomColor = flipped ? 'b' : 'w';

  const renderStrip = (side) => (
    <PlayerStrip
      name={side === 'w' ? gameMeta.whiteName : gameMeta.blackName}
      subtitle={side === 'w' ? 'Trắng' : 'Đen'}
      avatarType={side === 'w' ? 'queen' : 'king'}
      avatarBg={side === 'w' ? '#5a6f3f' : '#3a3834'}
      pieceColor={side}
      capturedPieces={side === 'w' ? material.capturedByWhite : material.capturedByBlack}
      advantage={side === 'w' ? material.whiteAdvantage : material.blackAdvantage}
      accuracy={review ? review.accuracy[side] : null}
    />
  );

  const activeBestSan = useMemo(() => {
    if (sandboxMode && sandboxBestArrow && sandboxFen) {
      return uciToSan(sandboxFen, `${sandboxBestArrow.from}${sandboxBestArrow.to}`);
    }
    return activeAnalyzedMove?.bestSan || null;
  }, [sandboxMode, sandboxBestArrow, sandboxFen, activeAnalyzedMove]);

  return (
    <div className="flex-1 min-h-0 h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row items-center lg:items-stretch justify-start lg:justify-center gap-3 lg:gap-5 px-2.5 sm:px-4 lg:px-6 pt-2 lg:py-3 pb-20 lg:pb-3">
      {/* ===== CENTER BOARD AREA ===== */}
      <div className="w-full max-w-[min(96vw,640px)] lg:max-w-none lg:flex-1 lg:min-w-0 flex flex-col items-center justify-center">
        <div
          className="w-full flex flex-col items-stretch"
          style={{ maxWidth: 'min(100%, calc(100dvh - 138px), 700px)' }}
        >
          {renderStrip(topColor)}

          <div className="lg:hidden mb-1.5">
            <EvalBar score={evalScore} flipped={flipped} orientation="horizontal" />
          </div>

          <div className="flex items-stretch gap-2.5 w-full">
            <div className="hidden lg:flex shrink-0">
              <EvalBar score={evalScore} flipped={flipped} orientation="vertical" />
            </div>

            <div className="flex-1 min-w-0 relative">
              <ChessBoard
                chess={displayChess}
                fen={displayFen}
                flipped={flipped}
                interactive={!isScanning}
                allowedColor={null}
                lastMove={lastMove}
                arrows={arrows}
                badge={boardBadge}
                onMove={handleSandboxMove}
                onIllegalMove={() => playSound('illegal', soundEnabled)}
              />
            </div>
          </div>

          {renderStrip(bottomColor)}
        </div>
      </div>

      {/* ===== RIGHT REVIEW PANEL ===== */}
      <aside className="w-full max-w-[min(96vw,640px)] lg:w-[390px] lg:max-w-none shrink-0 bg-[#262421] rounded-[8px] border border-[#363430] flex flex-col overflow-hidden lg:h-full shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#34322e] bg-[#211f1c]">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={17} className="text-[#a3d160] shrink-0" />
            <span className="font-display font-extrabold text-[15px] text-white truncate">
              {gameMeta.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="text-[12px] font-bold px-2.5 py-1 rounded-[5px] bg-[#3c3a37] text-[#dcdbd9] hover:bg-[#4a4844] hover:text-white flex items-center gap-1 cursor-pointer shrink-0"
          >
            <ClipboardPaste size={14} />
            <span>{showImport && rawMoves.length > 0 ? 'Đóng' : 'Nạp PGN'}</span>
          </button>
        </div>

        {/* IMPORT PGN / FEN VIEW */}
        {showImport ? (
          <div className="flex-1 overflow-y-auto chess-scroll p-4 flex flex-col gap-3">
            <p className="text-[13px] text-[#c3c2c1] leading-relaxed">
              Dán mã <strong className="text-white">PGN</strong> của ván cờ hoặc chuỗi{' '}
              <strong className="text-white">FEN</strong> để Stockfish 19 quét toàn bộ và giải thích từng nước đi bằng tiếng Việt.
            </p>

            <textarea
              value={pgnInput}
              onChange={(e) => {
                setPgnInput(e.target.value);
                setInputError('');
              }}
              placeholder={`Ví dụ PGN:\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O`}
              rows={6}
              className="w-full rounded-[6px] bg-[#1e1d1a] border border-[#3d3b37] focus:border-[#81b64c] focus:outline-none p-3 text-[12.5px] font-mono text-[#f5f5f5] placeholder-[#6c6b68] resize-none"
            />

            {inputError && (
              <div className="rounded-[6px] bg-[#ca3431]/15 border border-[#ca3431]/40 px-3 py-2 text-[12px] text-[#ff938f]">
                {inputError}
              </div>
            )}

            <button
              type="button"
              onClick={() => handleLoadInput()}
              className="btn-chess-primary py-3 text-[14.5px]"
            >
              Bắt đầu phân tích
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#383632]" />
              <span className="flex-shrink mx-3 text-[11px] font-bold text-[#7e7d7a]">
                HOẶC THỬ NHANH
              </span>
              <div className="flex-grow border-t border-[#383632]" />
            </div>

            <button
              type="button"
              onClick={() => handleLoadInput(SAMPLE_PGN)}
              className="btn-chess-secondary py-2.5 px-3 text-[13px] flex items-center justify-center gap-2"
            >
              <Sparkles size={15} className="text-[#f7c631]" />
              <span>Tải ván mẫu (Bẫy chiếu hết 8 nước)</span>
            </button>

            <div className="bg-[#302e2b] rounded-[7px] p-3 border border-[#3c3a37] mt-1">
              <div className="text-[11.5px] font-bold text-[#a3d160] mb-1.5">
                Hệ thống nhãn phân loại chuẩn Chess.com
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {BADGE_ORDER.map((key) => (
                  <div key={key} className="flex items-center gap-1.5 text-[11.5px] text-[#d4d3d1]">
                    <ClassificationBadge type={key} size={17} />
                    <span>{CLASSIFICATION_META[key].label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* REVIEW CONTENT VIEW */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Scanning Progress Bar */}
            {isScanning && (
              <div className="px-4 py-3 bg-[#2e2c28] border-b border-[#3a3834]">
                <div className="flex items-center justify-between text-[12.5px] font-bold text-white mb-1.5">
                  <span className="flex items-center gap-2">
                    <Loader2 size={15} className="animate-spin text-[#81b64c]" />
                    Stockfish đang quét ván cờ...
                  </span>
                  <span className="text-[#a3d160] tabular-nums">{scanProgress.percent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1e1d1a] overflow-hidden">
                  <div
                    className="h-full bg-[#81b64c] transition-all duration-200 rounded-full"
                    style={{ width: `${scanProgress.percent}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#989795] mt-1">
                  Đang kiểm tra thế cờ {scanProgress.done}/{scanProgress.total}
                </div>
              </div>
            )}

            {/* Sandbox Banner */}
            {sandboxMode && (
              <div className="px-3.5 py-2.5 bg-[#1baca6]/15 border-b border-[#1baca6]/40 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] font-extrabold text-[#5ce1db] flex items-center gap-1.5">
                    <FlaskConical size={14} />
                    Chế độ Đi thử (Biến thể tự do)
                  </div>
                  <div className="text-[11px] text-[#d4d3d1] mt-0.5">
                    Đánh giá: <strong>{formatEvalScore(sandboxEval, { signedMate: true })}</strong>
                    {activeBestSan ? ` · Gợi ý: ${activeBestSan}` : ''}
                  </div>
                </div>
                {rawMoves.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleSandbox}
                    className="px-2.5 py-1.5 rounded-[5px] bg-[#262421] border border-[#1baca6]/50 text-[#5ce1db] text-[11.5px] font-bold flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[#302e2b]"
                  >
                    <ArrowLeft size={13} />
                    Ván gốc
                  </button>
                )}
              </div>
            )}

            {/* Scrollable Body: Accuracy + Move Coach Card + Graph + MoveList */}
            <div className="flex-1 overflow-y-auto chess-scroll flex flex-col gap-2.5 p-3 min-h-0">
              {/* Coaching Explanation Card for Current Move */}
              {!sandboxMode && activeAnalyzedMove && (
                <div
                  className="rounded-[8px] p-3 border flex items-start gap-2.5 bg-[#302e2b]"
                  style={{
                    borderColor: `${CLASSIFICATION_META[activeAnalyzedMove.classification]?.color || '#444'}66`,
                    borderLeftWidth: '4px',
                    borderLeftColor: CLASSIFICATION_META[activeAnalyzedMove.classification]?.color || '#81b64c',
                  }}
                >
                  <ClassificationBadge type={activeAnalyzedMove.classification} size={26} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-display font-extrabold text-[13.5px] text-white">
                        {activeAnalyzedMove.moveNumber}
                        {activeAnalyzedMove.color === 'w' ? '.' : '...'} {activeAnalyzedMove.san}{' '}
                        <span
                          className="text-[12px] font-bold"
                          style={{
                            color: CLASSIFICATION_META[activeAnalyzedMove.classification]?.color,
                          }}
                        >
                          là {CLASSIFICATION_META[activeAnalyzedMove.classification]?.label.toLowerCase()}
                        </span>
                      </span>
                      <span className="text-[11.5px] font-extrabold font-display px-1.5 py-0.5 rounded bg-[#211f1c] text-[#f5f5f5]">
                        {formatEvalScore(activeAnalyzedMove.evalWhite, { signedMate: true })}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#dcdbd9] mt-1 leading-snug">
                      {activeAnalyzedMove.explanation}
                    </p>
                    {activeAnalyzedMove.bestSan && activeAnalyzedMove.classification !== 'book' && (
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#a3d160] bg-[#81b64c]/15 px-2 py-0.5 rounded">
                        Mũi tên xanh: Nước tốt nhất ({activeAnalyzedMove.bestSan})
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Accuracy Summary Cards */}
              {review && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { side: 'w', label: 'Trắng', bg: '#eeeed2', fg: '#262421' },
                    { side: 'b', label: 'Đen', bg: '#1b1a18', fg: '#f5f5f5' },
                  ].map((s) => (
                    <div
                      key={s.side}
                      className="rounded-[7px] px-3 py-2 border border-[#3a3834] bg-[#211f1c] flex items-center justify-between"
                    >
                      <span className="text-[12px] font-bold text-[#c3c2c1]">{s.label}</span>
                      <span
                        className="font-display font-black text-[15px] px-2 py-0.5 rounded-[5px]"
                        style={{ backgroundColor: s.bg, color: s.fg }}
                      >
                        {review.accuracy[s.side].toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Classification Counts Mini-Table */}
              {review && (
                <div className="bg-[#211f1c] rounded-[7px] border border-[#35332f] px-3 py-2">
                  <div className="grid grid-cols-[1fr_42px_42px] text-[11px] font-bold text-[#8c8b88] mb-1">
                    <span>Phân loại</span>
                    <span className="text-center">Trắng</span>
                    <span className="text-center">Đen</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {BADGE_ORDER.map((k) => {
                      const wc = review.counts.w[k] || 0;
                      const bc = review.counts.b[k] || 0;
                      if (wc === 0 && bc === 0 && !['best', 'inaccuracy', 'mistake', 'blunder'].includes(k)) {
                        return null;
                      }
                      return (
                        <div
                          key={k}
                          className="grid grid-cols-[1fr_42px_42px] items-center text-[12px] py-0.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <ClassificationBadge type={k} size={16} />
                            <span className="text-[#dcdbd9] truncate">
                              {CLASSIFICATION_META[k].label}
                            </span>
                          </div>
                          <span
                            className="text-center font-bold tabular-nums"
                            style={{ color: wc > 0 ? CLASSIFICATION_META[k].color : '#686764' }}
                          >
                            {wc}
                          </span>
                          <span
                            className="text-center font-bold tabular-nums"
                            style={{ color: bc > 0 ? CLASSIFICATION_META[k].color : '#686764' }}
                          >
                            {bc}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Interactive Evaluation Graph */}
              {review && (
                <EvalGraph
                  points={review.graphPoints}
                  activeIndex={activeIndex}
                  onSelectIndex={jumpTo}
                />
              )}

              {/* Annotated 2-Column Move List */}
              {rawMoves.length > 0 && (
                <div className="border border-[#35332f] rounded-[6px] overflow-hidden flex flex-col bg-[#262421] min-h-[120px]">
                  <MoveList
                    moves={moveListItems}
                    currentIndex={activeIndex}
                    startTurn={startTurn}
                    startMoveNumber={startMoveNum}
                    onSelectMove={jumpTo}
                    maxHeightClass="max-h-[210px] lg:max-h-[240px]"
                  />
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="p-3 border-t border-[#34322e] bg-[#211f1c] flex flex-col gap-2">
              {rawMoves.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    disabled={activeIndex <= -1}
                    onClick={() => jumpTo(-1)}
                    className="btn-chess-secondary py-2 flex items-center justify-center"
                    aria-label="Về đầu ván"
                  >
                    <ChevronFirst size={18} />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex <= -1}
                    onClick={() => jumpTo(activeIndex - 1)}
                    className="btn-chess-secondary py-2 flex items-center justify-center"
                    aria-label="Nước trước"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= rawMoves.length - 1}
                    onClick={() => jumpTo(activeIndex + 1)}
                    className="btn-chess-secondary py-2 flex items-center justify-center"
                    aria-label="Nước tiếp"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= rawMoves.length - 1}
                    onClick={() => jumpTo(rawMoves.length - 1)}
                    className="btn-chess-secondary py-2 flex items-center justify-center"
                    aria-label="Đến cuối ván"
                  >
                    <ChevronLast size={18} />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleSandbox}
                  className={`${
                    sandboxMode ? 'btn-chess-primary' : 'btn-chess-secondary'
                  } py-2 px-3 text-[12.5px] flex items-center justify-center gap-1.5`}
                >
                  {sandboxMode ? <Undo2 size={15} /> : <FlaskConical size={15} />}
                  <span>{sandboxMode ? 'Quay lại ván gốc' : 'Đi thử'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="btn-chess-secondary py-2 px-3 text-[12.5px] flex items-center justify-center gap-1.5"
                >
                  <Repeat2 size={15} />
                  <span>Lật bàn cờ</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
