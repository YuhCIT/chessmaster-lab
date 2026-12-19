import React, { useState, useEffect, useCallback } from 'react';
import { chessEngine } from './engine/stockfishEngine';
import { loadSettings, saveSettings } from './utils/storage';
import Navigation from './components/Navigation';
import PlayView from './components/PlayView';
import AnalysisView from './components/AnalysisView';
import OpeningView from './components/OpeningView';
import CheatSheetView from './components/CheatSheetView';

export default function App() {
  const [activeTab, setActiveTab] = useState('play'); // 'play' | 'analysis' | 'openings' | 'guide'
  const [settings, setSettings] = useState(() => loadSettings());
  const [engineStatus, setEngineStatus] = useState('idle');
  const [incomingAnalysis, setIncomingAnalysis] = useState(null);
  const [showCheatModal, setShowCheatModal] = useState(false);

  useEffect(() => {
    const unsub = chessEngine.subscribeStatus((st) => setEngineStatus(st));
    // Warm up Stockfish worker asynchronously in background (non-blocking)
    const timer = setTimeout(() => {
      chessEngine.ensureReady();
    }, 300);
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    setSettings((prev) => saveSettings({ soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleToggleEvalBar = useCallback(() => {
    setSettings((prev) => saveSettings({ showEvalBar: !prev.showEvalBar }));
  }, []);

  const handleAnalyzeGame = useCallback((gameData) => {
    setIncomingAnalysis({ ...gameData, _nonce: Date.now() });
    setActiveTab('analysis');
  }, []);

  return (
    <div className="h-[100dvh] w-full flex flex-col lg:flex-row bg-[#302e2b] text-[#f5f5f5] overflow-hidden pt-safe">
      {/* Slim Left Sidebar (Desktop) & Bottom Navigation (Mobile) */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
        engineStatus={engineStatus}
      />

      {/* Main Content Area — keep PlayView mounted when switching to preserve active bot game? */}
      <main className="flex-1 min-w-0 min-h-0 h-full overflow-hidden flex flex-col">
        <div className={activeTab === 'play' ? 'flex-1 min-h-0 h-full' : 'hidden'}>
          <PlayView
            soundEnabled={settings.soundEnabled}
            onToggleSound={handleToggleSound}
            showEvalBar={settings.showEvalBar}
            onToggleEvalBar={handleToggleEvalBar}
            onAnalyzeGame={handleAnalyzeGame}
            onOpenCheatSheet={() => setShowCheatModal(true)}
          />
        </div>

        {activeTab === 'analysis' && (
          <AnalysisView
            incomingGame={incomingAnalysis}
            onClearIncoming={() => setIncomingAnalysis(null)}
            soundEnabled={settings.soundEnabled}
          />
        )}

        {activeTab === 'openings' && (
          <OpeningView soundEnabled={settings.soundEnabled} />
        )}

        {activeTab === 'guide' && (
          <CheatSheetView
            onStartOpening={() => setActiveTab('openings')}
            onStartPlay={() => setActiveTab('play')}
          />
        )}
      </main>

      {/* Quick Cheat Sheet Modal (accessible directly while playing) */}
      {showCheatModal && (
        <div
          className="fixed inset-0 bg-black/65 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
          onClick={() => setShowCheatModal(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl animate-modal-in">
            <CheatSheetView isModal onClose={() => setShowCheatModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
