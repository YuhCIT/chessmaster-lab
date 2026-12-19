import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Lightbulb,
  Undo2,
  Repeat2,
  Flag,
  PlusCircle,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  SearchCheck,
  Shuffle,
  Volume2,
  VolumeX,
  Trophy,
  BookOpen,
} from 'lucide-react';
import { BOTS, getBotById } from '../data/bots';
import { chessEngine } from '../engine/stockfishEngine';
import { getMaterialInfo, parseUci } from '../utils/chessHelpers';
import { playSound, soundForMove, unlockAudio } from '../utils/sound';
import { recordBotResult, loadBotResults } from '../utils/storage';
import ChessBoard from './ChessBoard';
import EvalBar from './EvalBar';
import PlayerStrip from './PlayerStrip';
import MoveList from './MoveList';
import { AvatarBadge } from './Icons';

export default function PlayView({
  soundEnabled,
  onToggleSound,
  showEvalBar,
  onToggleEvalBar,
  onAnalyzeGame,
  onOpenCheatSheet,
}) {
  const [selectedBotId, setSelectedBotId] = useState('an-400');
  const [colorChoice, setColorChoice] = useState('w'); // 'w' | 'b' | 'random'
  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing' | 'ended'
  const [playerColor, setPlayerColor] = useState('w');
  const [flipped, setFlipped] = useState(false);

  // Core game state
  const [fen, setFen] = useState(() => new Chess().fen());
  const [historyMoves, setHistoryMoves] = useState([]); // verbose chess.js move objects
  const [viewIndex, setViewIndex] = useState(-1); // -1 = live position when history empty; otherwise index in historyMoves
  const [evalScore, setEvalScore] = useState({ type: 'cp', value: 20 });
  const [hintArrow, setHintArrow] = useState(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [gameResult, setGameResult] = useState(null); // { outcome: 'win'|'loss'|'draw', title, reason }
  const [botMessage, setBotMessage] = useState('');
  const [botResults, setBotResults] = useState(() => loadBotResults());

  const chessRef = useRef(new Chess());
  const botAbortRef = useRef(null);
  const evalAbortRef = useRef(null);
  const gameIdRef = useRef(0);

  const bot = useMemo(() => getBotById(selectedBotId), [selectedBotId]);

  const isViewingLatest = historyMoves.length === 0 ? true : viewIndex === historyMoves.length - 1;

  // Displayed chess instance (either live board or peeking at a previous ply)
  const displayChess = useMemo(() => {
    if (isViewingLatest) {
      return new Chess(fen);
    }
    const c = new Chess();
    for (let i = 0; i <= viewIndex; i++) {
      c.move(historyMoves[i].san);
    }
    return c;
  }, [fen, historyMoves, viewIndex, isViewingLatest]);

  const displayFen = displayChess.fen();

  const lastMove = useMemo(() => {
    if (historyMoves.length === 0 || viewIndex < 0) return null;
    const m = historyMoves[viewIndex];
    return m ? { from: m.from, to: m.to } : null;
  }, [historyMoves, viewIndex]);

  const material = useMemo(() => getMaterialInfo(displayChess), [displayChess]);

  const cancelPending = useCallback(() => {
    if (botAbortRef.current) {
      botAbortRef.current.abort();
      botAbortRef.current = null;
    }
    if (evalAbortRef.current) {
      evalAbortRef.current.abort();
      evalAbortRef.current = null;
    }
    chessEngine.stop();
    setIsBotThinking(false);
    setIsHintLoading(false);
  }, []);

  useEffect(() => {
    return () => cancelPending();
  }, [cancelPending]);

  const finalizeGame = useCallback(
    (chessInstance, forcedResult = null) => {
      cancelPending();
      let result = forcedResult;
      if (!result) {
        if (chessInstance.isCheckmate()) {
          const winner = chessInstance.turn() === 'w' ? 'b' : 'w';
          const won = winner === playerColor;
          result = {
            outcome: won ? 'win' : 'loss',
            title: won ? 'Bạn đã chiến thắng!' : `${bot.name} chiến thắng`,
            reason: won ? 'Chiếu hết tuyệt đẹp!' : 'Bạn đã bị chiếu hết.',
          };
        } else if (chessInstance.isStalemate()) {
          result = {
            outcome: 'draw',
            title: 'Hòa cờ (Stalemate)',
            reason: 'Bên đến lượt không còn nước đi hợp lệ nhưng không bị chiếu.',
          };
        } else if (chessInstance.isThreefoldRepetition()) {
          result = {
            outcome: 'draw',
            title: 'Hòa cờ (Lặp thế cờ)',
            reason: 'Cùng một thế cờ đã lặp lại 3 lần.',
          };
        } else if (chessInstance.isInsufficientMaterial()) {
          result = {
            outcome: 'draw',
            title: 'Hòa cờ (Thiếu lực lượng)',
            reason: 'Cả hai bên không đủ quân để chiếu hết.',
          };
        } else if (chessInstance.isDraw()) {
          result = {
            outcome: 'draw',
            title: 'Hòa cờ',
            reason: 'Ván đấu kết thúc với tỉ số hòa theo luật 50 nước.',
          };
        }
      }

      if (result) {
        setGameResult(result);
        setPhase('ended');
        setBotResults(recordBotResult(bot.id, result.outcome));
        setBotMessage(
          result.outcome === 'win'
            ? 'Chúc mừng bạn! Đánh hay lắm!'
            : result.outcome === 'loss'
              ? 'Ván đấu rất thú vị! Hãy bấm Phân tích để xem lại nhé.'
              : 'Một ván hòa sòng phẳng!'
        );
        playSound('gameEnd', soundEnabled);
        return true;
      }
      return false;
    },
    [cancelPending, playerColor, bot, soundEnabled]
  );

  const triggerLiveEval = useCallback(
    async (targetFen, currentGameId) => {
      if (!showEvalBar) return;
      if (evalAbortRef.current) evalAbortRef.current.abort();
      const ctrl = new AbortController();
      evalAbortRef.current = ctrl;

      try {
        const res = await chessEngine.analyzePosition(targetFen, {
          depth: 8,
          moveTimeMs: 260,
          multiPv: 1,
          skillLevel: 20,
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted || gameIdRef.current !== currentGameId) return;
        if (res?.score) {
          setEvalScore(res.score);
        }
      } catch {
        // ignore aborted eval
      }
    },
    [showEvalBar]
  );

  const triggerBotTurn = useCallback(
    async (currentGameId) => {
      const c = chessRef.current;
      if (c.isGameOver()) {
        finalizeGame(c);
        return;
      }
      if (c.turn() === playerColor) return;

      if (botAbortRef.current) botAbortRef.current.abort();
      const ctrl = new AbortController();
      botAbortRef.current = ctrl;
      setIsBotThinking(true);

      // Brief natural pause so the player's move registers clearly on mobile
      const thinkStart = Date.now();
      const uci = await chessEngine.chooseBotMove(c.fen(), bot, ctrl.signal);
      if (ctrl.signal.aborted || gameIdRef.current !== currentGameId) return;

      const elapsed = Date.now() - thinkStart;
      if (elapsed < 340) {
        await new Promise((r) => setTimeout(r, 340 - elapsed));
      }
      if (ctrl.signal.aborted || gameIdRef.current !== currentGameId) return;

      setIsBotThinking(false);
      if (!uci) return;

      const moveDesc = parseUci(uci);
      try {
        const applied = c.move(moveDesc);
        if (!applied) return;
        const newHist = c.history({ verbose: true });
        const newFen = c.fen();
        setFen(newFen);
        setHistoryMoves(newHist);
        setViewIndex(newHist.length - 1);
        setHintArrow(null);

        if (!finalizeGame(c)) {
          soundForMove(applied, c, soundEnabled);
          triggerLiveEval(newFen, currentGameId);
        }
      } catch {
        // Guard against impossible desync
      }
    },
    [bot, playerColor, finalizeGame, soundEnabled, triggerLiveEval]
  );

  const triggerBotTurnForNewGame = useCallback(
    async (gid, chosenBot, pColor) => {
      const c = chessRef.current;
      if (c.turn() === pColor || gameIdRef.current !== gid) return;
      const ctrl = new AbortController();
      botAbortRef.current = ctrl;
      setIsBotThinking(true);
      const uci = await chessEngine.chooseBotMove(c.fen(), chosenBot, ctrl.signal);
      if (ctrl.signal.aborted || gameIdRef.current !== gid) return;
      setIsBotThinking(false);
      if (!uci) return;
      const applied = c.move(parseUci(uci));
      if (!applied) return;
      const newHist = c.history({ verbose: true });
      const newFen = c.fen();
      setFen(newFen);
      setHistoryMoves(newHist);
      setViewIndex(newHist.length - 1);
      soundForMove(applied, c, soundEnabled);
      triggerLiveEval(newFen, gid);
    },
    [soundEnabled, triggerLiveEval]
  );

  const startNewGame = useCallback(
    (overrideBotId = null) => {
      unlockAudio();
      cancelPending();
      gameIdRef.current += 1;
      const gid = gameIdRef.current;

      const chosenBot = overrideBotId ? getBotById(overrideBotId) : bot;
      if (overrideBotId) setSelectedBotId(overrideBotId);

      const resolvedColor =
        colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;

      const fresh = new Chess();
      chessRef.current = fresh;
      setPlayerColor(resolvedColor);
      setFlipped(resolvedColor === 'b');
      setFen(fresh.fen());
      setHistoryMoves([]);
      setViewIndex(-1);
      setHintArrow(null);
      setGameResult(null);
      setEvalScore({ type: 'cp', value: 20 });
      setBotMessage(chosenBot.greeting);
      setPhase('playing');
      playSound('click', soundEnabled);

      // Warm up Stockfish & start bot if player chose Black
      chessEngine.ensureReady();
      if (resolvedColor === 'b') {
        setTimeout(() => {
          if (gameIdRef.current === gid) {
            triggerBotTurnForNewGame(gid, chosenBot, resolvedColor);
          }
        }, 280);
      }
    },
    [bot, colorChoice, cancelPending, soundEnabled, triggerBotTurnForNewGame]
  );

  // Trigger live eval if user turns Eval Bar ON mid-game
  useEffect(() => {
    if (phase === 'playing' && showEvalBar && isViewingLatest) {
      triggerLiveEval(fen, gameIdRef.current);
    }
  }, [showEvalBar]);

  const handlePlayerMove = useCallback(
    ({ from, to, promotion }) => {
      if (phase !== 'playing') return;
      if (!isViewingLatest) {
        // Snap back to live position cleanly
        setViewIndex(historyMoves.length - 1);
        return;
      }
      const c = chessRef.current;
      if (c.turn() !== playerColor || isBotThinking) return;

      try {
        const applied = c.move({ from, to, promotion });
        if (!applied) {
          playSound('illegal', soundEnabled);
          return;
        }
        const newHist = c.history({ verbose: true });
        const newFen = c.fen();
        setFen(newFen);
        setHistoryMoves(newHist);
        setViewIndex(newHist.length - 1);
        setHintArrow(null);

        if (!finalizeGame(c)) {
          soundForMove(applied, c, soundEnabled);
          const gid = gameIdRef.current;
          triggerLiveEval(newFen, gid);
          triggerBotTurn(gid);
        }
      } catch {
        playSound('illegal', soundEnabled);
      }
    },
    [phase, isViewingLatest, historyMoves.length, playerColor, isBotThinking, soundEnabled, finalizeGame, triggerLiveEval, triggerBotTurn]
  );

  const handleUndo = () => {
    if (phase !== 'playing' || historyMoves.length === 0) return;
    cancelPending();
    gameIdRef.current += 1;
    const c = chessRef.current;

    // Undo bot's reply + player's move so it's player's turn again
    if (c.turn() === playerColor && c.history().length >= 2) {
      c.undo();
      c.undo();
    } else if (c.turn() !== playerColor && c.history().length >= 1) {
      c.undo();
    } else if (c.history().length === 1 && playerColor === 'b') {
      // Nothing to undo before bot's first move
      return;
    }

    const newHist = c.history({ verbose: true });
    const newFen = c.fen();
    setFen(newFen);
    setHistoryMoves(newHist);
    setViewIndex(newHist.length - 1);
    setHintArrow(null);
    playSound('click', soundEnabled);
    triggerLiveEval(newFen, gameIdRef.current);
  };

  const handleHint = async () => {
    if (phase !== 'playing' || isHintLoading) return;
    const c = chessRef.current;
    if (c.turn() !== playerColor || !isViewingLatest) return;

    setIsHintLoading(true);
    const gid = gameIdRef.current;
    const res = await chessEngine.analyzePosition(c.fen(), {
      depth: 10,
      moveTimeMs: 420,
      multiPv: 1,
      skillLevel: 20,
    });
    setIsHintLoading(false);
    if (gameIdRef.current !== gid || !res?.bestMove) return;

    setHintArrow({
      from: res.bestMove.slice(0, 2),
      to: res.bestMove.slice(2, 4),
      color: '#f7c631',
      opacity: 0.9,
    });
    if (res.score) setEvalScore(res.score);
    playSound('click', soundEnabled);
  };

  const handleResign = () => {
    if (phase !== 'playing') return;
    finalizeGame(chessRef.current, {
      outcome: 'loss',
      title: 'Bạn đã đầu hàng',
      reason: `${bot.name} (${bot.elo}) giành chiến thắng ván này.`,
    });
  };

  const handleGoReview = () => {
    const pgn = chessRef.current.pgn();
    if (!pgn || historyMoves.length === 0) return;
    onAnalyzeGame?.({
      pgn,
      title: `Đấu với ${bot.name} (${bot.elo})`,
      whiteName: playerColor === 'w' ? 'Bạn' : `${bot.name} (${bot.elo})`,
      blackName: playerColor === 'b' ? 'Bạn' : `${bot.name} (${bot.elo})`,
      autoReview: true,
    });
  };

  // Top vs Bottom PlayerStrip depending on board flip
  const topColor = flipped ? 'w' : 'b';
  const bottomColor = flipped ? 'b' : 'w';

  const renderStripFor = (side) => {
    const isHuman = side === playerColor;
    const captured = side === 'w' ? material.capturedByWhite : material.capturedByBlack;
    const advantage = side === 'w' ? material.whiteAdvantage : material.blackAdvantage;
    if (isHuman) {
      return (
        <PlayerStrip
          name="Bạn"
          subtitle={side === 'w' ? 'Trắng' : 'Đen'}
          isPlayer
          pieceColor={side}
          capturedPieces={captured}
          advantage={advantage}
        />
      );
    }
    return (
      <PlayerStrip
        name={bot.name}
        elo={bot.elo}
        subtitle={bot.title}
        avatarType={bot.avatarType}
        avatarBg={bot.avatarBg}
        pieceColor={side}
        capturedPieces={captured}
        advantage={advantage}
        isThinking={isBotThinking && phase === 'playing'}
      />
    );
  };

  const arrows = hintArrow && isViewingLatest ? [hintArrow] : [];

  return (
    <div className="flex-1 min-h-0 h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row items-center lg:items-stretch justify-start lg:justify-center gap-3 lg:gap-5 px-2.5 sm:px-4 lg:px-6 pt-2 lg:py-3 pb-20 lg:pb-3">
      {/* ===== CENTER BOARD AREA ===== */}
      <div className="w-full max-w-[min(96vw,640px)] lg:max-w-none lg:flex-1 lg:min-w-0 flex flex-col items-center justify-center">
        <div
          className="w-full flex flex-col items-stretch"
          style={{ maxWidth: 'min(100%, calc(100dvh - 138px), 700px)' }}
        >
          {/* Top Player Strip */}
          {renderStripFor(topColor)}

          {/* Mobile Horizontal Eval Bar */}
          {showEvalBar && (
            <div className="lg:hidden mb-1.5">
              <EvalBar score={evalScore} flipped={flipped} orientation="horizontal" />
            </div>
          )}

          {/* Board + Desktop Vertical Eval Bar */}
          <div className="flex items-stretch gap-2.5 w-full">
            {showEvalBar && (
              <div className="hidden lg:flex shrink-0">
                <EvalBar score={evalScore} flipped={flipped} orientation="vertical" />
              </div>
            )}

            <div className="flex-1 min-w-0 relative">
              <ChessBoard
                chess={displayChess}
                fen={displayFen}
                flipped={flipped}
                interactive={phase === 'playing' && isViewingLatest && !isBotThinking}
                allowedColor={playerColor}
                lastMove={lastMove}
                arrows={arrows}
                onMove={handlePlayerMove}
                onIllegalMove={() => playSound('illegal', soundEnabled)}
              />

              {/* Compact Game Over Overlay Modal */}
              {phase === 'ended' && gameResult && (
                <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 z-40 rounded-[4px]">
                  <div className="w-full max-w-[300px] bg-[#262421] border border-[#45433e] rounded-[10px] p-5 text-center shadow-2xl animate-modal-in">
                    <div
                      className="w-12 h-12 mx-auto mb-2.5 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor:
                          gameResult.outcome === 'win'
                            ? 'rgba(129, 182, 76, 0.2)'
                            : gameResult.outcome === 'loss'
                              ? 'rgba(202, 52, 49, 0.2)'
                              : 'rgba(168, 136, 101, 0.2)',
                      }}
                    >
                      <Trophy
                        size={24}
                        style={{
                          color:
                            gameResult.outcome === 'win'
                              ? '#a3d160'
                              : gameResult.outcome === 'loss'
                                ? '#e05b57'
                                : '#d9c4a9',
                        }}
                      />
                    </div>
                    <h2 className="font-display font-extrabold text-[19px] text-white mb-1">
                      {gameResult.title}
                    </h2>
                    <p className="text-[12.5px] text-[#c3c2c1] mb-4">{gameResult.reason}</p>

                    <div className="flex flex-col gap-2">
                      {historyMoves.length > 0 && (
                        <button
                          type="button"
                          onClick={handleGoReview}
                          className="btn-chess-primary py-2.5 px-4 text-[13.5px] flex items-center justify-center gap-2"
                        >
                          <SearchCheck size={17} />
                          Phân tích ván cờ
                        </button>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => startNewGame()}
                          className="btn-chess-secondary py-2 px-3 text-[12.5px]"
                        >
                          Chơi lại
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            cancelPending();
                            setPhase('setup');
                            setGameResult(null);
                          }}
                          className="btn-chess-secondary py-2 px-3 text-[12.5px]"
                        >
                          Đổi Bot
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Player Strip */}
          {renderStripFor(bottomColor)}
        </div>
      </div>

      {/* ===== RIGHT CONTROL PANEL (~380px on Desktop) ===== */}
      <aside className="w-full max-w-[min(96vw,640px)] lg:w-[380px] lg:max-w-none shrink-0 bg-[#262421] rounded-[8px] border border-[#363430] flex flex-col overflow-hidden lg:h-full shadow-lg">
        {/* Panel Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#34322e] bg-[#211f1c]">
          <div className="flex items-center gap-2">
            <span className="font-display font-extrabold text-[15px] text-white">
              {phase === 'setup' ? 'Chơi với Bot' : `Đấu với ${bot.name}`}
            </span>
            {phase !== 'setup' && (
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#3c3a37] text-[#a3d160]">
                {bot.elo}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleEvalBar}
              className={`p-1.5 rounded-[5px] transition-colors cursor-pointer ${
                showEvalBar ? 'bg-[#81b64c]/20 text-[#a3d160]' : 'text-[#989795] hover:bg-[#3a3834] hover:text-white'
              }`}
              title={showEvalBar ? 'Ẩn thanh đánh giá' : 'Hiện thanh đánh giá'}
              aria-label="Bật tắt thanh đánh giá"
            >
              <BarChart2 size={16} />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="p-1.5 rounded-[5px] text-[#989795] hover:bg-[#3a3834] hover:text-white transition-colors cursor-pointer lg:hidden"
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              aria-label="Bật tắt âm thanh"
            >
              {soundEnabled ? <Volume2 size={16} className="text-[#a3d160]" /> : <VolumeX size={16} />}
            </button>
            {onOpenCheatSheet && (
              <button
                type="button"
                onClick={onOpenCheatSheet}
                className="p-1.5 rounded-[5px] text-[#989795] hover:bg-[#3a3834] hover:text-white transition-colors cursor-pointer"
                title="Cẩm nang nhanh"
                aria-label="Mở cẩm nang nhanh"
              >
                <BookOpen size={16} />
              </button>
            )}
          </div>
        </div>

        {/* SETUP PHASE */}
        {phase === 'setup' ? (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto chess-scroll p-3.5 flex flex-col gap-3.5">
              {/* Selected Bot Highlight */}
              <div className="bg-[#302e2b] rounded-[8px] p-3 border border-[#3e3c38] flex items-start gap-3">
                <AvatarBadge type={bot.avatarType} bg={bot.avatarBg} color="b" size={50} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-extrabold text-[15px] text-white">
                      {bot.name}
                    </h3>
                    <span
                      className="text-[11px] font-extrabold px-2 py-0.5 rounded text-[#1b1a18]"
                      style={{ backgroundColor: bot.badgeColor }}
                    >
                      {bot.elo} Elo
                    </span>
                  </div>
                  <p className="text-[12px] text-[#c3c2c1] mt-1 leading-snug">
                    {bot.description}
                  </p>
                  {botResults[bot.id] && (
                    <div className="mt-1.5 text-[11px] font-semibold text-[#989795]">
                      Thành tích: <span className="text-[#a3d160]">{botResults[bot.id].win || 0}T</span> –{' '}
                      <span className="text-[#e05b57]">{botResults[bot.id].loss || 0}B</span> –{' '}
                      <span className="text-[#d9c4a9]">{botResults[bot.id].draw || 0}H</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bot Grid */}
              <div>
                <div className="text-[12px] font-bold text-[#989795] mb-2">
                  Chọn cấp độ Bot
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {BOTS.map((b) => {
                    const active = b.id === selectedBotId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBotId(b.id);
                          playSound('click', soundEnabled);
                        }}
                        className={`flex items-center gap-2 p-2 rounded-[7px] text-left transition-all cursor-pointer border ${
                          active
                            ? 'bg-[#3b3934] border-[#81b64c] ring-1 ring-[#81b64c]/60'
                            : 'bg-[#2e2c29] border-[#3a3834] hover:bg-[#363430]'
                        }`}
                      >
                        <AvatarBadge type={b.avatarType} bg={b.avatarBg} color="b" size={34} />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-[12.5px] text-white truncate">
                            {b.title}
                          </div>
                          <div className="text-[11px] font-semibold text-[#a3d160]">
                            {b.elo} Elo
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <div className="text-[12px] font-bold text-[#989795] mb-2">
                  Tôi muốn cầm quân
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'w', label: 'Trắng', swatch: '#eeeed2' },
                    { id: 'random', label: 'Ngẫu nhiên', swatch: null },
                    { id: 'b', label: 'Đen', swatch: '#1b1a18' },
                  ].map((opt) => {
                    const active = colorChoice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setColorChoice(opt.id);
                          playSound('click', soundEnabled);
                        }}
                        className={`py-2.5 px-2 rounded-[7px] flex flex-col items-center gap-1.5 border text-[12px] font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#3b3934] border-[#81b64c] text-white'
                            : 'bg-[#2e2c29] border-[#3a3834] text-[#c3c2c1] hover:bg-[#363430]'
                        }`}
                      >
                        {opt.swatch ? (
                          <span
                            className="w-6 h-6 rounded-[4px] border border-white/25"
                            style={{ backgroundColor: opt.swatch }}
                          />
                        ) : (
                          <Shuffle size={20} className="text-[#a3d160] h-6" />
                        )}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Play CTA */}
            <div className="p-3.5 border-t border-[#34322e] bg-[#211f1c]">
              <button
                type="button"
                onClick={() => startNewGame()}
                className="btn-chess-primary w-full py-3.5 text-[16px] tracking-wide"
              >
                Bắt đầu chơi
              </button>
            </div>
          </div>
        ) : (
          /* PLAYING / ENDED PHASE */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Compact Bot Speech Bubble */}
            {botMessage && (
              <div className="px-3.5 py-2.5 bg-[#2e2c28] border-b border-[#383632] flex items-center gap-2.5">
                <AvatarBadge type={bot.avatarType} bg={bot.avatarBg} color="b" size={30} />
                <p className="text-[12.5px] text-[#e6e5e3] leading-snug italic flex-1">
                  “{botMessage}”
                </p>
              </div>
            )}

            {/* History Warning when peeking back */}
            {!isViewingLatest && phase === 'playing' && (
              <div className="px-3 py-1.5 bg-[#f7c631]/15 border-b border-[#f7c631]/30 flex items-center justify-between text-[11.5px] text-[#f7c631] font-semibold">
                <span>Đang xem lại nước cũ</span>
                <button
                  type="button"
                  onClick={() => setViewIndex(historyMoves.length - 1)}
                  className="underline font-bold cursor-pointer"
                >
                  Về nước hiện tại
                </button>
              </div>
            )}

            {/* 2-Column Move Table */}
            <MoveList
              moves={historyMoves}
              currentIndex={viewIndex}
              onSelectMove={(idx) => setViewIndex(idx)}
              maxHeightClass="flex-1 min-h-[140px] max-h-[260px] lg:max-h-none"
              emptyText={
                playerColor === 'w'
                  ? 'Lượt của bạn! Kéo hoặc chạm quân để đi nước đầu tiên.'
                  : `${bot.name} đang suy nghĩ nước khai cuộc...`
              }
            />

            {/* Sticky Bottom Controls */}
            <div className="p-3 border-t border-[#34322e] bg-[#211f1c] flex flex-col gap-2">
              {/* Navigation Arrows */}
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  disabled={historyMoves.length === 0 || viewIndex < 0}
                  onClick={() => setViewIndex((v) => Math.max(-1, v - 1))}
                  className="btn-chess-secondary py-2 flex items-center justify-center"
                  title="Xem nước trước"
                  aria-label="Nước trước"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  disabled={historyMoves.length === 0 || viewIndex >= historyMoves.length - 1}
                  onClick={() => setViewIndex((v) => Math.min(historyMoves.length - 1, v + 1))}
                  className="btn-chess-secondary py-2 flex items-center justify-center"
                  title="Xem nước tiếp"
                  aria-label="Nước tiếp"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  disabled={phase !== 'playing' || isBotThinking || !isViewingLatest || isHintLoading}
                  onClick={handleHint}
                  className="btn-chess-secondary py-2 flex items-center justify-center gap-1 text-[12px]"
                  title="Gợi ý nước đi tốt nhất"
                >
                  <Lightbulb size={15} className={isHintLoading ? 'animate-pulse text-[#f7c631]' : 'text-[#f7c631]'} />
                  <span>Gợi ý</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="btn-chess-secondary py-2 flex items-center justify-center gap-1 text-[12px]"
                  title="Lật bàn cờ"
                >
                  <Repeat2 size={15} />
                  <span>Lật</span>
                </button>
              </div>

              {/* Action Row */}
              {phase === 'playing' ? (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    disabled={historyMoves.length === 0}
                    onClick={handleUndo}
                    className="btn-chess-secondary py-2 px-2 flex items-center justify-center gap-1 text-[12px]"
                  >
                    <Undo2 size={15} />
                    <span>Lùi</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResign}
                    className="btn-chess-secondary py-2 px-2 flex items-center justify-center gap-1 text-[12px] hover:!text-[#ff8581]"
                  >
                    <Flag size={15} />
                    <span>Đầu hàng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelPending();
                      setPhase('setup');
                    }}
                    className="btn-chess-secondary py-2 px-2 flex items-center justify-center gap-1 text-[12px]"
                  >
                    <PlusCircle size={15} />
                    <span>Ván mới</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {historyMoves.length > 0 && (
                    <button
                      type="button"
                      onClick={handleGoReview}
                      className="btn-chess-primary py-2.5 px-3 text-[13.5px] flex items-center justify-center gap-1.5"
                    >
                      <SearchCheck size={17} />
                      <span>Phân tích ván cờ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPhase('setup')}
                    className="btn-chess-secondary py-2 px-3 text-[13px]"
                  >
                    Chơi ván mới / Đổi Bot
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
