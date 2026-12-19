// Stockfish 19 (lite single-threaded WASM) Web Worker manager
// - Zero COOP/COEP headers required (runs natively on iOS Safari 16+ & all modern browsers)
// - Serialized UCI request queue with clean cancellation
// - Always normalizes scores to WHITE's perspective
// - Automatic fallback to pure-JS PeSTO alpha-beta engine if WASM/Worker is blocked

import { Chess } from 'chess.js';
import { searchLocalBestMoves } from './localEvaluator';

function getWorkerUrl() {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}stockfish/stockfish-19-lite-single.js`;
}

function normalizeToWhitePov(rawScore, sideToMove) {
  if (!rawScore) return { type: 'cp', value: 0 };
  if (sideToMove === 'b') {
    return { type: rawScore.type, value: -rawScore.value };
  }
  return { ...rawScore };
}

function parseInfoLine(line) {
  const depthMatch = line.match(/\bdepth (\d+)/);
  const multipvMatch = line.match(/\bmultipv (\d+)/);
  const scoreCpMatch = line.match(/\bscore cp (-?\d+)/);
  const scoreMateMatch = line.match(/\bscore mate (-?\d+)/);
  const pvMatch = line.match(/\bpv (.+)$/);

  if (!scoreCpMatch && !scoreMateMatch) return null;

  const score = scoreMateMatch
    ? { type: 'mate', value: parseInt(scoreMateMatch[1], 10) }
    : { type: 'cp', value: parseInt(scoreCpMatch[1], 10) };

  const pv = pvMatch ? pvMatch[1].trim().split(/\s+/) : [];
  return {
    depth: depthMatch ? parseInt(depthMatch[1], 10) : 0,
    multipv: multipvMatch ? parseInt(multipvMatch[1], 10) : 1,
    score,
    pv,
    move: pv[0] || null,
  };
}

class ChessEngineManager {
  constructor() {
    this.worker = null;
    this.status = 'idle'; // 'idle' | 'loading' | 'stockfish' | 'fallback'
    this.initPromise = null;
    this.statusListeners = new Set();
    this.queue = Promise.resolve();
    this.activeSearch = null;
    this.currentSkillLevel = 20;
    this.currentMultiPv = 1;
  }

  getStatus() {
    return this.status;
  }

  setStatus(next) {
    if (this.status === next) return;
    this.status = next;
    this.statusListeners.forEach((cb) => {
      try {
        cb(next);
      } catch {
        // Ignore listener error
      }
    });
  }

  subscribeStatus(cb) {
    this.statusListeners.add(cb);
    cb(this.status);
    return () => this.statusListeners.delete(cb);
  }

  async ensureReady() {
    if (this.status === 'stockfish' && this.worker) return 'stockfish';
    if (this.status === 'fallback') return 'fallback';
    if (this.initPromise) return this.initPromise;

    this.setStatus('loading');

    this.initPromise = new Promise((resolve) => {
      if (typeof Worker === 'undefined') {
        this.setStatus('fallback');
        resolve('fallback');
        return;
      }

      let settled = false;
      const failToFallback = () => {
        if (settled) return;
        settled = true;
        if (this.worker) {
          try {
            this.worker.terminate();
          } catch {
            // ignore
          }
          this.worker = null;
        }
        this.setStatus('fallback');
        resolve('fallback');
      };

      const timeoutId = setTimeout(failToFallback, 8000);

      try {
        const worker = new Worker(getWorkerUrl());
        this.worker = worker;

        let gotUciOk = false;

        const handleInitMsg = (ev) => {
          const line = typeof ev.data === 'string' ? ev.data : String(ev.data || '');
          if (line.includes('uciok') && !gotUciOk) {
            gotUciOk = true;
            worker.postMessage('setoption name Hash value 16');
            worker.postMessage('isready');
          } else if (line.includes('readyok') && gotUciOk && !settled) {
            settled = true;
            clearTimeout(timeoutId);
            worker.removeEventListener('message', handleInitMsg);
            worker.addEventListener('message', (e) => this._onWorkerMessage(e));
            this.setStatus('stockfish');
            resolve('stockfish');
          }
        };

        worker.addEventListener('message', handleInitMsg);
        worker.addEventListener('error', failToFallback);
        worker.postMessage('uci');
      } catch {
        clearTimeout(timeoutId);
        failToFallback();
      }
    });

    return this.initPromise;
  }

  _onWorkerMessage(ev) {
    const line = typeof ev.data === 'string' ? ev.data : String(ev.data || '');
    const search = this.activeSearch;
    if (!search) return;

    if (line.startsWith('info ')) {
      const parsed = parseInfoLine(line);
      if (parsed && parsed.depth >= 1) {
        const whiteScore = normalizeToWhitePov(parsed.score, search.sideToMove);
        const entry = {
          depth: parsed.depth,
          multipv: parsed.multipv,
          score: whiteScore,
          pv: parsed.pv,
          move: parsed.move,
        };
        search.pvMap.set(parsed.multipv, entry);
        if (parsed.multipv === 1 && search.onInfo) {
          search.onInfo(entry);
        }
      }
      return;
    }

    if (line.startsWith('bestmove ')) {
      const parts = line.trim().split(/\s+/);
      const rawMove = parts[1];
      const bestMove = rawMove && rawMove !== '(none)' && rawMove !== '0000' ? rawMove : null;
      clearTimeout(search.timerId);
      const lines = Array.from(search.pvMap.values()).sort((a, b) => a.multipv - b.multipv);
      const primary = lines[0];
      const done = search.resolve;
      this.activeSearch = null;
      done({
        bestMove,
        score: primary ? primary.score : { type: 'cp', value: 0 },
        lines,
        depth: primary ? primary.depth : 0,
        engine: 'stockfish',
      });
    }
  }

  stop() {
    if (this.activeSearch && this.worker) {
      try {
        this.worker.postMessage('stop');
      } catch {
        // ignore
      }
    }
  }

  async analyzePosition(fen, options = {}) {
    const {
      depth = 10,
      moveTimeMs = 450,
      multiPv = 1,
      skillLevel = 20,
      onInfo = null,
      signal = null,
    } = options;

    if (signal?.aborted) {
      return null;
    }

    const run = async () => {
      if (signal?.aborted) return null;

      // Fast check for terminal positions (no moves needed)
      const board = new Chess(fen);
      if (board.isCheckmate()) {
        return {
          bestMove: null,
          score: { type: 'mate', value: board.turn() === 'w' ? -1 : 1 },
          terminal: 'checkmate',
          winner: board.turn() === 'w' ? 'b' : 'w',
          lines: [],
          engine: this.status === 'stockfish' ? 'stockfish' : 'local-fallback',
        };
      }
      if (board.isDraw() || board.isStalemate()) {
        return {
          bestMove: null,
          score: { type: 'cp', value: 0 },
          terminal: 'draw',
          lines: [],
          engine: this.status === 'stockfish' ? 'stockfish' : 'local-fallback',
        };
      }

      const mode = await this.ensureReady();
      if (signal?.aborted) return null;

      if (mode !== 'stockfish' || !this.worker) {
        const res = searchLocalBestMoves(fen, {
          depth: depth >= 9 ? 3 : depth >= 4 ? 2 : 1,
          maxTimeMs: Math.max(150, moveTimeMs),
          topN: Math.max(1, multiPv),
        });
        if (onInfo && res.score) {
          onInfo({ depth: depth >= 9 ? 3 : 2, multipv: 1, score: res.score, move: res.bestMove, pv: [res.bestMove].filter(Boolean) });
        }
        return res;
      }

      const sideToMove = board.turn();
      const clampedSkill = Math.max(0, Math.min(20, Math.round(skillLevel)));
      const clampedMultiPv = Math.max(1, Math.min(5, Math.round(multiPv)));

      return new Promise((resolve) => {
        const timerMs = Math.max(1500, moveTimeMs + 3500);
        const timerId = setTimeout(() => {
          if (this.activeSearch) {
            try {
              this.worker.postMessage('stop');
            } catch {
              // ignore
            }
          }
        }, timerMs);

        const pvMap = new Map();
        const searchObj = {
          sideToMove,
          pvMap,
          onInfo,
          timerId,
          resolve: (res) => {
            if (onAbort) signal?.removeEventListener('abort', onAbort);
            resolve(res);
          },
        };

        const onAbort = () => {
          if (this.activeSearch === searchObj) {
            try {
              this.worker.postMessage('stop');
            } catch {
              // ignore
            }
          }
        };

        if (signal) {
          signal.addEventListener('abort', onAbort, { once: true });
        }

        this.activeSearch = searchObj;

        try {
          if (this.currentSkillLevel !== clampedSkill) {
            this.worker.postMessage(`setoption name Skill Level value ${clampedSkill}`);
            this.currentSkillLevel = clampedSkill;
          }
          if (this.currentMultiPv !== clampedMultiPv) {
            this.worker.postMessage(`setoption name MultiPV value ${clampedMultiPv}`);
            this.currentMultiPv = clampedMultiPv;
          }
          this.worker.postMessage(`position fen ${fen}`);
          if (moveTimeMs && depth) {
            this.worker.postMessage(`go depth ${depth} movetime ${moveTimeMs}`);
          } else if (moveTimeMs) {
            this.worker.postMessage(`go movetime ${moveTimeMs}`);
          } else {
            this.worker.postMessage(`go depth ${depth}`);
          }
        } catch {
          clearTimeout(timerId);
          this.activeSearch = null;
          this.setStatus('fallback');
          resolve(searchLocalBestMoves(fen, { depth: 2, maxTimeMs: moveTimeMs, topN: clampedMultiPv }));
        }
      });
    };

    const next = this.queue.then(run, run);
    this.queue = next.catch(() => {});
    return next;
  }

  // Pick a move calibrated to the selected Bot's Elo rating
  async chooseBotMove(fen, bot, signal = null) {
    const chess = new Chess(fen);
    const legalMoves = chess.moves({ verbose: true });
    if (legalMoves.length === 0) return null;

    // For beginners (400 / 800), sometimes make a human-like random/simple mistake
    if (bot.randomMoveChance > 0 && Math.random() < bot.randomMoveChance) {
      // Favor safe-ish or developing moves slightly so 400 Elo feels like a real kid learning
      if (bot.elo <= 400 && Math.random() < 0.65) {
        const pick = legalMoves[Math.floor(Math.random() * legalMoves.length)];
        return `${pick.from}${pick.to}${pick.promotion || ''}`;
      }
      const nonHanging = legalMoves.filter((m) => m.captured || m.san.includes('+') || ['e4', 'd4', 'e5', 'd5', 'Nf3', 'Nc3', 'Nf6', 'Nc6'].includes(m.san));
      const pool = nonHanging.length > 0 && Math.random() < 0.45 ? nonHanging : legalMoves;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return `${pick.from}${pick.to}${pick.promotion || ''}`;
    }

    const res = await this.analyzePosition(fen, {
      depth: bot.depth,
      moveTimeMs: bot.moveTimeMs,
      multiPv: bot.multiPv || 1,
      skillLevel: bot.skillLevel,
      signal,
    });

    if (!res || signal?.aborted) return null;

    // Inject intentional imprecision for lower/mid bots using MultiPV candidates
    if (res.lines && res.lines.length > 1 && bot.blunderChance > 0 && Math.random() < bot.blunderChance) {
      const altIndex = Math.min(res.lines.length - 1, 1 + Math.floor(Math.random() * (res.lines.length - 1)));
      if (res.lines[altIndex]?.move) {
        return res.lines[altIndex].move;
      }
    }

    if (res.bestMove) return res.bestMove;

    const fallback = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return `${fallback.from}${fallback.to}${fallback.promotion || ''}`;
  }
}

export const chessEngine = new ChessEngineManager();
