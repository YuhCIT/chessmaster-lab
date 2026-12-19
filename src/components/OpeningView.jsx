import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  Play,
  Pause,
  Lightbulb,
  BookOpen,
  Target,
  Award,
  Sparkles,
  List,
} from 'lucide-react';
import { OPENINGS, getOpeningById } from '../data/openings';
import { getMaterialInfo, sanToUci } from '../utils/chessHelpers';
import { playSound, soundForMove, unlockAudio } from '../utils/sound';
import { loadOpeningProgress, markOpeningMastered } from '../utils/storage';
import ChessBoard from './ChessBoard';
import PlayerStrip from './PlayerStrip';

const DIFFICULTY_COLORS = {
  Dễ: '#81b64c',
  'Trung bình': '#f7c631',
  Khó: '#e58f2a',
};

export default function OpeningView({ soundEnabled }) {
  const [selectedId, setSelectedId] = useState(OPENINGS[0].id);
  const [mode, setMode] = useState('learn'); // 'learn' | 'drill'
  const [colorFilter, setColorFilter] = useState('all'); // 'all' | 'w' | 'b'
  const [showListPicker, setShowListPicker] = useState(false); // mobile/quick picker
  const [progress, setProgress] = useState(() => loadOpeningProgress());

  // Learn mode state
  const [learnPly, setLearnPly] = useState(0); // 0..opening.moves.length (number of moves played)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Drill mode state
  const [drillPly, setDrillPly] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState(null); // { type: 'ok'|'wrong'|'done', text }
  const [drillMistakes, setDrillMistakes] = useState(0);
  const [wrongSquare, setWrongSquare] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [showDrillHintArrow, setShowDrillHintArrow] = useState(false);
  const [drillBusy, setDrillBusy] = useState(false);

  const oppTimerRef = useRef(null);
  const autoTimerRef = useRef(null);

  const opening = useMemo(() => getOpeningById(selectedId), [selectedId]);
  const flipped = opening.color === 'b';

  const filteredOpenings = useMemo(
    () => OPENINGS.filter((o) => colorFilter === 'all' || o.color === colorFilter),
    [colorFilter]
  );

  const masteredCount = useMemo(
    () => OPENINGS.filter((o) => progress[o.id]?.mastered).length,
    [progress]
  );

  const clearTimers = useCallback(() => {
    if (oppTimerRef.current) {
      clearTimeout(oppTimerRef.current);
      oppTimerRef.current = null;
    }
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setIsAutoPlaying(false);
    setDrillBusy(false);
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Precompute all FENs & verbose moves for the selected opening
  const sequence = useMemo(() => {
    const c = new Chess();
    const list = [{ fen: c.fen(), lastMove: null }];
    for (const step of opening.moves) {
      const m = c.move(step.san);
      list.push({
        fen: c.fen(),
        lastMove: m ? { from: m.from, to: m.to } : null,
        move: m,
        san: step.san,
        note: step.note,
        hint: step.hint,
      });
    }
    return list;
  }, [opening]);

  // Initialize / reset Drill mode cleanly (auto-play White's 1st move if opening is for Black)
  const startDrill = useCallback(
    (targetOpening = opening) => {
      clearTimers();
      setDrillPly(0);
      setDrillMistakes(0);
      setWrongSquare(null);
      setShowDrillHintArrow(false);
      setDrillFeedback({
        type: 'info',
        text:
          targetOpening.color === 'w'
            ? 'Hãy đi nước khai cuộc đầu tiên của bên Trắng!'
            : 'Đối thủ đang đi nước đầu tiên...',
      });

      if (targetOpening.color === 'b') {
        setDrillBusy(true);
        oppTimerRef.current = setTimeout(() => {
          setDrillPly(1);
          setDrillBusy(false);
          const firstSan = targetOpening.moves[0].san;
          setDrillFeedback({
            type: 'info',
            text: `Đối thủ vừa đi ${firstSan}. Hãy nhớ nước đáp trả của ${targetOpening.nameVi}!`,
          });
          playSound('move', soundEnabled);
        }, 480);
      }
    },
    [opening, clearTimers, soundEnabled]
  );

  // Switch opening or mode safely
  const selectOpening = (id) => {
    const next = getOpeningById(id);
    clearTimers();
    setSelectedId(id);
    setLearnPly(0);
    setShowListPicker(false);
    playSound('click', soundEnabled);
    if (mode === 'drill') {
      startDrill(next);
    }
  };

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    clearTimers();
    setMode(nextMode);
    setWrongSquare(null);
    setShowDrillHintArrow(false);
    playSound('click', soundEnabled);
    if (nextMode === 'drill') {
      startDrill(opening);
    } else {
      setLearnPly(0);
    }
  };

  // Auto-play loop in Learn Mode
  useEffect(() => {
    if (!isAutoPlaying || mode !== 'learn') return;
    autoTimerRef.current = setInterval(() => {
      setLearnPly((prev) => {
        if (prev >= opening.moves.length) {
          setIsAutoPlaying(false);
          return prev;
        }
        const nextPly = prev + 1;
        const step = sequence[nextPly];
        if (step?.move) {
          soundForMove(step.move, new Chess(step.fen), soundEnabled);
        }
        return nextPly;
      });
    }, 1500);
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [isAutoPlaying, mode, opening.moves.length, sequence, soundEnabled]);

  const currentPly = mode === 'learn' ? learnPly : drillPly;
  const clampedPly = Math.min(currentPly, sequence.length - 1);
  const currentFrame = sequence[clampedPly];
  const displayChess = useMemo(() => new Chess(currentFrame.fen), [currentFrame.fen]);
  const material = useMemo(() => getMaterialInfo(displayChess), [displayChess]);

  // Next expected step (for Learn arrow & Drill validation)
  const expectedStep =
    clampedPly < opening.moves.length ? opening.moves[clampedPly] : null;
  const expectedUci = useMemo(() => {
    if (!expectedStep) return null;
    return sanToUci(currentFrame.fen, expectedStep.san);
  }, [expectedStep, currentFrame.fen]);

  // Guide arrow (always shown in Learn Mode; shown in Drill only if user clicks Hint)
  const arrows = useMemo(() => {
    if (!expectedUci) return [];
    if (mode === 'learn' || (mode === 'drill' && showDrillHintArrow)) {
      return [
        {
          from: expectedUci.slice(0, 2),
          to: expectedUci.slice(2, 4),
          color: mode === 'learn' ? '#81b64c' : '#f7c631',
          opacity: 0.9,
        },
      ];
    }
    return [];
  }, [mode, expectedUci, showDrillHintArrow]);

  // Handle user move on board (works in BOTH Learn and Drill modes!)
  const handleBoardMove = ({ from, to, promotion }) => {
    unlockAudio();
    if (!expectedStep) return;

    const c = new Chess(currentFrame.fen);
    let played = null;
    try {
      played = c.move({ from, to, promotion });
    } catch {
      playSound('illegal', soundEnabled);
      return;
    }
    if (!played) return;

    const isCorrect = played.san === expectedStep.san;

    if (mode === 'learn') {
      if (isCorrect) {
        soundForMove(played, c, soundEnabled);
        setLearnPly((p) => Math.min(opening.moves.length, p + 1));
      } else {
        setWrongSquare(to);
        setShakeKey((k) => k + 1);
        playSound('wrong', soundEnabled);
        setTimeout(() => setWrongSquare(null), 500);
      }
      return;
    }

    // DRILL MODE
    if (drillBusy) return;

    if (!isCorrect) {
      setDrillMistakes((m) => m + 1);
      setWrongSquare(to);
      setShakeKey((k) => k + 1);
      playSound('wrong', soundEnabled);
      setDrillFeedback({
        type: 'wrong',
        text: `Chưa đúng! ${
          expectedStep.hint ||
          'Nước đi này chưa đúng với lý thuyết khai cuộc đang luyện. Hãy thử lại nhé!'
        }`,
      });
      setTimeout(() => setWrongSquare(null), 550);
      return;
    }

    // Correct move in Drill!
    soundForMove(played, c, soundEnabled);
    setWrongSquare(null);
    setShowDrillHintArrow(false);
    const nextPly = drillPly + 1;
    setDrillPly(nextPly);

    // Check if finished opening
    if (nextPly >= opening.moves.length) {
      const updated = markOpeningMastered(opening.id, { mistakes: drillMistakes });
      setProgress(updated);
      setDrillFeedback({
        type: 'done',
        text:
          drillMistakes === 0
            ? `Xuất sắc tuyệt đối! Bạn đã thuộc làu "${opening.nameVi}" không mắc lỗi nào!`
            : `Chúc mừng! Bạn đã hoàn thành "${opening.nameVi}" (sai ${drillMistakes} lần) và được đánh dấu Đã thuộc!`,
      });
      playSound('success', soundEnabled);
      return;
    }

    setDrillFeedback({
      type: 'ok',
      text: `Chính xác (${played.san})! ${expectedStep.note || ''}`,
    });

    // Auto-play opponent's next move if it's not user's color
    const nextExpectedTurn = nextPly % 2 === 0 ? 'w' : 'b';
    if (nextExpectedTurn !== opening.color) {
      setDrillBusy(true);
      oppTimerRef.current = setTimeout(() => {
        const oppStep = sequence[nextPly + 1];
        setDrillPly(nextPly + 1);
        setDrillBusy(false);
        if (oppStep?.move) {
          soundForMove(oppStep.move, new Chess(oppStep.fen), soundEnabled);
        }
        if (nextPly + 1 >= opening.moves.length) {
          const updated = markOpeningMastered(opening.id, { mistakes: drillMistakes });
          setProgress(updated);
          setDrillFeedback({
            type: 'done',
            text: `Hoàn thành! Bạn đã nắm vững "${opening.nameVi}" và được lưu tiến độ Đã thuộc.`,
          });
          playSound('success', soundEnabled);
        } else {
          setDrillFeedback({
            type: 'info',
            text: `Đối thủ đáp ${oppStep.san}. Lượt của bạn!`,
          });
        }
      }, 480);
    }
  };

  // Current explanatory card for Learn Mode
  const activeLearnNote = useMemo(() => {
    if (learnPly === 0) {
      return {
        heading: 'Vị trí xuất phát',
        text: opening.summary,
        nextCue: `Đi nước đầu tiên theo mũi tên xanh: 1. ${opening.moves[0].san}`,
      };
    }
    const idx = learnPly - 1;
    const step = opening.moves[idx];
    const moveNum = Math.floor(idx / 2) + 1;
    const prefix = idx % 2 === 0 ? `${moveNum}.` : `${moveNum}...`;
    return {
      heading: `${prefix} ${step.san}`,
      text: step.note,
      nextCue:
        learnPly < opening.moves.length
          ? `Tiếp theo: ${Math.floor(learnPly / 2) + 1}${learnPly % 2 === 0 ? '.' : '...'} ${opening.moves[learnPly].san}`
          : 'Đã đi hết chuỗi nước chính! Hãy chuyển sang tab Luyện tập để kiểm tra trí nhớ.',
    };
  }, [opening, learnPly]);

  const isMastered = Boolean(progress[opening.id]?.mastered);
  const topColor = flipped ? 'w' : 'b';
  const bottomColor = flipped ? 'b' : 'w';

  return (
    <div className="flex-1 min-h-0 h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row items-center lg:items-stretch justify-start lg:justify-center gap-3 lg:gap-5 px-2.5 sm:px-4 lg:px-6 pt-2 lg:py-3 pb-20 lg:pb-3">
      {/* ===== LEFT/CENTER BOARD + OPENING SELECTOR STRIP ===== */}
      <div className="w-full max-w-[min(96vw,640px)] lg:max-w-none lg:flex-1 lg:min-w-0 flex flex-col items-center justify-center">
        <div
          className="w-full flex flex-col items-stretch"
          style={{ maxWidth: 'min(100%, calc(100dvh - 138px), 700px)' }}
        >
          {/* Top Player Strip */}
          <PlayerStrip
            name={topColor === opening.color ? `Bạn (${opening.nameVi})` : 'Đối thủ lý thuyết'}
            subtitle={topColor === 'w' ? 'Trắng' : 'Đen'}
            isPlayer={topColor === opening.color}
            avatarType="bishop"
            avatarBg="#55524d"
            pieceColor={topColor}
            capturedPieces={topColor === 'w' ? material.capturedByWhite : material.capturedByBlack}
            advantage={topColor === 'w' ? material.whiteAdvantage : material.blackAdvantage}
          />

          <ChessBoard
            chess={displayChess}
            fen={currentFrame.fen}
            flipped={flipped}
            interactive={
              mode === 'learn'
                ? clampedPly < opening.moves.length
                : !drillBusy && clampedPly < opening.moves.length
            }
            allowedColor={mode === 'drill' ? opening.color : null}
            lastMove={currentFrame.lastMove}
            arrows={arrows}
            wrongSquare={wrongSquare}
            shakeKey={shakeKey}
            onMove={handleBoardMove}
            onIllegalMove={() => playSound('illegal', soundEnabled)}
          />

          {/* Bottom Player Strip */}
          <PlayerStrip
            name={bottomColor === opening.color ? `Bạn (${opening.nameVi})` : 'Đối thủ lý thuyết'}
            subtitle={bottomColor === 'w' ? 'Trắng' : 'Đen'}
            isPlayer={bottomColor === opening.color}
            avatarType="bishop"
            avatarBg="#55524d"
            pieceColor={bottomColor}
            capturedPieces={bottomColor === 'w' ? material.capturedByWhite : material.capturedByBlack}
            advantage={bottomColor === 'w' ? material.whiteAdvantage : material.blackAdvantage}
            rightSlot={
              isMastered ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-[#81b64c]/20 border border-[#81b64c]/50 text-[#a3d160] text-[11px] font-bold">
                  <CheckCircle2 size={13} />
                  Đã thuộc
                </span>
              ) : null
            }
          />
        </div>
      </div>

      {/* ===== RIGHT OPENING ACADEMY PANEL ===== */}
      <aside className="w-full max-w-[min(96vw,640px)] lg:w-[410px] lg:max-w-none shrink-0 bg-[#262421] rounded-[8px] border border-[#363430] flex flex-col overflow-hidden lg:h-full shadow-lg">
        {/* Panel Header with Progress */}
        <div className="px-4 py-3 border-b border-[#34322e] bg-[#211f1c] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-[15px] text-white truncate">
                Học viện Khai cuộc
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#81b64c]/20 text-[#a3d160] shrink-0">
                {masteredCount}/12 đã thuộc
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#35332f] mt-1.5 overflow-hidden">
              <div
                className="h-full bg-[#81b64c] rounded-full transition-all duration-300"
                style={{ width: `${(masteredCount / OPENINGS.length) * 100}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowListPicker((v) => !v)}
            className="btn-chess-secondary px-2.5 py-1.5 text-[12px] flex items-center gap-1.5 shrink-0"
          >
            <List size={15} />
            <span>{showListPicker ? 'Đóng' : '12 bài'}</span>
          </button>
        </div>

        {/* OPENING PICKER DRAWER */}
        {showListPicker ? (
          <div className="flex-1 overflow-y-auto chess-scroll p-3 flex flex-col gap-2.5">
            {/* Color Filter */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'all', label: 'Tất cả (12)' },
                { id: 'w', label: 'Trắng (6)' },
                { id: 'b', label: 'Đen (6)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setColorFilter(f.id)}
                  className={`py-1.5 px-2 rounded-[6px] text-[12px] font-bold transition-colors cursor-pointer border ${
                    colorFilter === f.id
                      ? 'bg-[#3b3934] border-[#81b64c] text-white'
                      : 'bg-[#2c2a27] border-[#383632] text-[#b0afac] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2">
              {filteredOpenings.map((o) => {
                const active = o.id === selectedId;
                const done = Boolean(progress[o.id]?.mastered);
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => selectOpening(o.id)}
                    className={`w-full text-left p-2.5 rounded-[7px] border transition-all cursor-pointer flex items-start gap-2.5 ${
                      active
                        ? 'bg-[#383631] border-[#81b64c]'
                        : 'bg-[#2d2b28] border-[#3a3834] hover:bg-[#34322e]'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-[4px] border border-white/25 shrink-0 mt-0.5"
                      style={{ backgroundColor: o.color === 'w' ? '#eeeed2' : '#1b1a18' }}
                      title={o.color === 'w' ? 'Cầm Trắng' : 'Cầm Đen'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[13px] text-white truncate">
                          {o.nameVi}
                        </span>
                        {done && <CheckCircle2 size={15} className="text-[#81b64c] shrink-0" />}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                        <span className="text-[#989795] truncate">{o.nameEn}</span>
                        <span
                          className="font-bold shrink-0"
                          style={{ color: DIFFICULTY_COLORS[o.difficulty] || '#c3c2c1' }}
                        >
                          {o.difficulty}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* ACTIVE OPENING COACH */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Compact Selected Opening Banner + Mode Tabs */}
            <div className="p-3 border-b border-[#34322e] bg-[#2b2926]">
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="w-3.5 h-3.5 rounded-[3px] border border-white/30 shrink-0"
                      style={{ backgroundColor: opening.color === 'w' ? '#eeeed2' : '#1b1a18' }}
                    />
                    <h2 className="font-display font-extrabold text-[15.5px] text-white leading-tight">
                      {opening.nameVi}
                    </h2>
                    <span
                      className="text-[10.5px] font-bold px-1.5 py-0.5 rounded text-[#1b1a18]"
                      style={{ backgroundColor: DIFFICULTY_COLORS[opening.difficulty] }}
                    >
                      {opening.difficulty}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#989795] mt-0.5">
                    {opening.nameEn} · ECO {opening.eco} · {opening.tag}
                  </p>
                </div>
              </div>

              {/* 2 Tabs: Learn Mode vs Drill Mode */}
              <div className="grid grid-cols-2 gap-1.5 bg-[#1e1d1a] p-1 rounded-[7px]">
                <button
                  type="button"
                  onClick={() => switchMode('learn')}
                  className={`py-2 px-3 rounded-[5px] text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mode === 'learn'
                      ? 'bg-[#81b64c] text-white shadow'
                      : 'text-[#b0afac] hover:text-white'
                  }`}
                >
                  <BookOpen size={15} />
                  <span>Học (Learn)</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('drill')}
                  className={`py-2 px-3 rounded-[5px] text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mode === 'drill'
                      ? 'bg-[#e58f2a] text-white shadow'
                      : 'text-[#b0afac] hover:text-white'
                  }`}
                >
                  <Target size={15} />
                  <span>Luyện tập (Drill)</span>
                </button>
              </div>
            </div>

            {/* Scrollable Coaching Body */}
            <div className="flex-1 overflow-y-auto chess-scroll p-3 flex flex-col gap-3">
              {/* LEARN MODE */}
              {mode === 'learn' ? (
                <>
                  {/* Current Move Vietnamese Explanation Card */}
                  <div className="rounded-[8px] p-3.5 bg-[#302e2b] border border-[#81b64c]/45 border-l-4 border-l-[#81b64c]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display font-extrabold text-[15px] text-[#a3d160]">
                        {activeLearnNote.heading}
                      </span>
                      <span className="text-[11px] font-bold text-[#989795] tabular-nums">
                        {learnPly}/{opening.moves.length} nước
                      </span>
                    </div>
                    <p className="text-[13px] text-[#f0f0ed] leading-relaxed">
                      {activeLearnNote.text}
                    </p>
                    <div className="mt-2 pt-2 border-t border-[#42403b] text-[12px] font-semibold text-[#f7c631]">
                      {activeLearnNote.nextCue}
                    </div>
                  </div>

                  {/* Strategic Goals (3 concise bullets) */}
                  <div className="rounded-[8px] p-3 bg-[#211f1c] border border-[#35332f]">
                    <h3 className="font-display font-bold text-[12.5px] text-white mb-2 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#f7c631]" />
                      Mục tiêu chiến lược
                    </h3>
                    <ul className="flex flex-col gap-1.5">
                      {opening.goals.map((g, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[12.2px] text-[#d4d3d1] leading-snug">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#81b64c] mt-1.5 shrink-0" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Interactive Mainline Pills */}
                  <div className="rounded-[8px] p-3 bg-[#211f1c] border border-[#35332f]">
                    <div className="text-[11.5px] font-bold text-[#989795] mb-2">
                      Chuỗi nước chính (bấm để xem từng bước)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {opening.moves.map((m, idx) => {
                        const isActive = idx === learnPly - 1;
                        const moveNum = Math.floor(idx / 2) + 1;
                        const isWhite = idx % 2 === 0;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setIsAutoPlaying(false);
                              setLearnPly(idx + 1);
                              playSound('move', soundEnabled);
                            }}
                            className={`px-2 py-1 rounded-[5px] text-[12px] font-bold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#81b64c] text-white'
                                : idx < learnPly
                                  ? 'bg-[#3c3a37] text-white hover:bg-[#4a4844]'
                                  : 'bg-[#2c2a27] text-[#8f8e8b] hover:bg-[#383632] hover:text-white'
                            }`}
                          >
                            {isWhite ? `${moveNum}.` : ''}
                            {m.san}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* DRILL MODE */
                <>
                  {/* Feedback Banner */}
                  <div
                    className={`rounded-[8px] p-3.5 border ${
                      drillFeedback?.type === 'done'
                        ? 'bg-[#81b64c]/18 border-[#81b64c] text-white'
                        : drillFeedback?.type === 'wrong'
                          ? 'bg-[#ca3431]/18 border-[#ca3431] text-[#ffd4d2]'
                          : drillFeedback?.type === 'ok'
                            ? 'bg-[#81b64c]/12 border-[#81b64c]/50 text-[#e7f4d7]'
                            : 'bg-[#302e2b] border-[#3f3d38] text-[#dcdbd9]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {drillFeedback?.type === 'done' ? (
                        <Award size={22} className="text-[#a3d160] shrink-0 mt-0.5" />
                      ) : (
                        <Target
                          size={19}
                          className={`shrink-0 mt-0.5 ${
                            drillFeedback?.type === 'wrong'
                              ? 'text-[#e05b57]'
                              : drillFeedback?.type === 'ok'
                                ? 'text-[#a3d160]'
                                : 'text-[#f7c631]'
                          }`}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-[13.5px] mb-0.5">
                          {drillFeedback?.type === 'done'
                            ? 'Hoàn thành xuất sắc!'
                            : drillFeedback?.type === 'wrong'
                              ? 'Thử lại nhé!'
                              : drillFeedback?.type === 'ok'
                                ? 'Rất tốt!'
                                : 'Luyện tập trí nhớ'}
                        </div>
                        <p className="text-[12.5px] leading-relaxed">
                          {drillFeedback?.text}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Progress & Stats */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#211f1c] rounded-[7px] p-2.5 border border-[#35332f] text-center">
                      <div className="text-[11px] font-semibold text-[#989795]">Tiến độ bài</div>
                      <div className="font-display font-black text-[18px] text-white tabular-nums">
                        {drillPly}/{opening.moves.length}
                      </div>
                    </div>
                    <div className="bg-[#211f1c] rounded-[7px] p-2.5 border border-[#35332f] text-center">
                      <div className="text-[11px] font-semibold text-[#989795]">Số lần sai</div>
                      <div
                        className="font-display font-black text-[18px] tabular-nums"
                        style={{ color: drillMistakes === 0 ? '#a3d160' : '#f7c631' }}
                      >
                        {drillMistakes}
                      </div>
                    </div>
                  </div>

                  {/* Masked Moves List */}
                  <div className="rounded-[8px] p-3 bg-[#211f1c] border border-[#35332f]">
                    <div className="text-[11.5px] font-bold text-[#989795] mb-2">
                      Các nước đã nhớ đúng
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {opening.moves.slice(0, drillPly).map((m, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 rounded-[5px] bg-[#3b3934] text-[#f5f5f5] text-[12px] font-bold"
                        >
                          {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                          {m.san}
                        </span>
                      ))}
                      {drillPly < opening.moves.length && (
                        <span className="px-2.5 py-1 rounded-[5px] bg-[#2a2825] border border-dashed border-[#5c5a55] text-[#989795] text-[12px] font-bold">
                          ?
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="p-3 border-t border-[#34322e] bg-[#211f1c]">
              {mode === 'learn' ? (
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      disabled={learnPly <= 0}
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setLearnPly(0);
                      }}
                      className="btn-chess-secondary py-2 flex items-center justify-center"
                      title="Về đầu bài"
                      aria-label="Về đầu bài"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={learnPly <= 0}
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setLearnPly((p) => Math.max(0, p - 1));
                        playSound('move', soundEnabled);
                      }}
                      className="btn-chess-secondary py-2 flex items-center justify-center"
                      aria-label="Bước trước"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      disabled={learnPly >= opening.moves.length}
                      onClick={() => {
                        setIsAutoPlaying(false);
                        const next = Math.min(opening.moves.length, learnPly + 1);
                        setLearnPly(next);
                        if (sequence[next]?.move) {
                          soundForMove(sequence[next].move, new Chess(sequence[next].fen), soundEnabled);
                        }
                      }}
                      className="btn-chess-secondary py-2 flex items-center justify-center"
                      aria-label="Bước tiếp"
                    >
                      <ChevronRight size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (learnPly >= opening.moves.length) setLearnPly(0);
                        setIsAutoPlaying((v) => !v);
                      }}
                      className="btn-chess-secondary py-2 flex items-center justify-center"
                      title={isAutoPlaying ? 'Tạm dừng' : 'Tự chạy'}
                      aria-label="Tự động chạy"
                    >
                      {isAutoPlaying ? <Pause size={16} className="text-[#f7c631]" /> : <Play size={16} className="text-[#a3d160]" />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => switchMode('drill')}
                    className="btn-chess-primary w-full py-2.5 text-[13.5px] flex items-center justify-center gap-2"
                  >
                    <Target size={16} />
                    <span>Chuyển sang Luyện tập ngay</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={drillPly >= opening.moves.length}
                    onClick={() => setShowDrillHintArrow(true)}
                    className="btn-chess-secondary py-2.5 px-3 text-[12.5px] flex items-center justify-center gap-1.5"
                  >
                    <Lightbulb size={15} className="text-[#f7c631]" />
                    <span>Gợi ý mũi tên</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startDrill(opening)}
                    className="btn-chess-primary py-2.5 px-3 text-[12.5px] flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw size={15} />
                    <span>Luyện lại từ đầu</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
