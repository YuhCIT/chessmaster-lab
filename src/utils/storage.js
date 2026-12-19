// Safe localStorage persistence for progress and preferences

const KEYS = {
  OPENING_PROGRESS: 'chessmaster_opening_progress_v1',
  SETTINGS: 'chessmaster_settings_v1',
  LAST_GAME_RESULTS: 'chessmaster_bot_results_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private browsing errors
  }
}

export function loadOpeningProgress() {
  return safeRead(KEYS.OPENING_PROGRESS, {});
}

export function markOpeningMastered(openingId, stats = {}) {
  const current = loadOpeningProgress();
  const prev = current[openingId] || {};
  const next = {
    ...current,
    [openingId]: {
      mastered: true,
      attempts: (prev.attempts || 0) + 1,
      bestMistakes:
        prev.bestMistakes === undefined
          ? stats.mistakes ?? 0
          : Math.min(prev.bestMistakes, stats.mistakes ?? 0),
      completedAt: new Date().toISOString(),
    },
  };
  safeWrite(KEYS.OPENING_PROGRESS, next);
  return next;
}

export function resetOpeningProgress() {
  safeWrite(KEYS.OPENING_PROGRESS, {});
  return {};
}

export function loadSettings() {
  return {
    soundEnabled: true,
    showEvalBar: true,
    showCoords: true,
    ...safeRead(KEYS.SETTINGS, {}),
  };
}

export function saveSettings(partial) {
  const next = { ...loadSettings(), ...partial };
  safeWrite(KEYS.SETTINGS, next);
  return next;
}

export function recordBotResult(botId, outcome) {
  // outcome: 'win' | 'loss' | 'draw'
  const all = safeRead(KEYS.LAST_GAME_RESULTS, {});
  const prev = all[botId] || { win: 0, loss: 0, draw: 0 };
  const next = {
    ...all,
    [botId]: {
      ...prev,
      [outcome]: (prev[outcome] || 0) + 1,
    },
  };
  safeWrite(KEYS.LAST_GAME_RESULTS, next);
  return next;
}

export function loadBotResults() {
  return safeRead(KEYS.LAST_GAME_RESULTS, {});
}
