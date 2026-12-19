// Synthesized Chess.com-style sound effects using Web Audio API
// Zero external mp3 dependencies — instant playback and mobile-safe unlock.

let audioCtx = null;
let noiseBuffer = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer) return noiseBuffer;
  const bufferSize = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

// Unlock AudioContext on first user gesture (required by iOS Safari)
export function unlockAudio() {
  getAudioContext();
}

function playWoodKnock(ctx, time, { freq = 320, drop = 110, gainVal = 0.28, dur = 0.065, filterFreq = 1200 }) {
  // Body thud (wooden resonance)
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(drop, time + dur);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainVal, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + dur + 0.01);

  // Crisp tap transient (filtered noise burst)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, time);
  filter.Q.setValueAtTime(2.0, time);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(gainVal * 0.55, time);
  nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(time);
  noise.stop(time + 0.045);
}

export function playSound(type, enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  try {
    switch (type) {
      case 'move':
        playWoodKnock(ctx, now, { freq: 310, drop: 115, gainVal: 0.26, dur: 0.06, filterFreq: 1100 });
        break;

      case 'capture':
        playWoodKnock(ctx, now, { freq: 240, drop: 80, gainVal: 0.34, dur: 0.075, filterFreq: 1900 });
        playWoodKnock(ctx, now + 0.018, { freq: 480, drop: 160, gainVal: 0.16, dur: 0.045, filterFreq: 2600 });
        break;

      case 'castle':
        playWoodKnock(ctx, now, { freq: 290, drop: 105, gainVal: 0.24, dur: 0.055, filterFreq: 1000 });
        playWoodKnock(ctx, now + 0.095, { freq: 350, drop: 125, gainVal: 0.22, dur: 0.055, filterFreq: 1250 });
        break;

      case 'check': {
        playWoodKnock(ctx, now, { freq: 300, drop: 110, gainVal: 0.25, dur: 0.06, filterFreq: 1300 });
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now + 0.02);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
        g.gain.setValueAtTime(0.001, now + 0.02);
        g.gain.linearRampToValueAtTime(0.14, now + 0.035);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + 0.02);
        osc.stop(now + 0.26);
        break;
      }

      case 'promote': {
        playWoodKnock(ctx, now, { freq: 340, drop: 130, gainVal: 0.22, dur: 0.05, filterFreq: 1500 });
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          const t = now + i * 0.055;
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.13, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.21);
        });
        break;
      }

      case 'gameEnd': {
        const notes = [392, 523.25, 659.25];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          const t = now + i * 0.09;
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.14, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.45);
        });
        break;
      }

      case 'illegal':
      case 'wrong': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.linearRampToValueAtTime(125, now + 0.14);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.connect(filter);
        filter.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
        break;
      }

      case 'success': {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const t = now + i * 0.065;
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.12, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
        break;
      }

      case 'click': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.025);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.032);
        break;
      }

      default:
        playWoodKnock(ctx, now, {});
    }
  } catch {
    // Audio silently skipped if blocked by device policies
  }
}

// Helper to choose appropriate sound after a chess.js move object
export function soundForMove(move, chessInstance, enabled = true) {
  if (!move) return;
  if (chessInstance?.isCheckmate() || chessInstance?.isDraw()) {
    playSound('gameEnd', enabled);
    return;
  }
  if (chessInstance?.isCheck()) {
    playSound('check', enabled);
    return;
  }
  if (move.promotion) {
    playSound('promote', enabled);
    return;
  }
  if (move.flags?.includes('k') || move.flags?.includes('q')) {
    playSound('castle', enabled);
    return;
  }
  if (move.captured) {
    playSound('capture', enabled);
    return;
  }
  playSound('move', enabled);
}
