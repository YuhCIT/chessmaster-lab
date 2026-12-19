import React from 'react';
import { Swords, SearchCheck, GraduationCap, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { BrandLogo } from './Icons';

const NAV_ITEMS = [
  { id: 'play', label: 'Chơi', icon: Swords },
  { id: 'analysis', label: 'Phân tích', icon: SearchCheck },
  { id: 'openings', label: 'Khai cuộc', icon: GraduationCap },
  { id: 'guide', label: 'Cẩm nang', icon: BookOpen },
];

export default function Navigation({
  activeTab,
  onSelectTab,
  soundEnabled,
  onToggleSound,
  engineStatus,
}) {
  const statusDotColor =
    engineStatus === 'stockfish'
      ? '#81b64c'
      : engineStatus === 'loading'
        ? '#f7c631'
        : engineStatus === 'fallback'
          ? '#e58f2a'
          : '#989795';

  const statusText =
    engineStatus === 'stockfish'
      ? 'SF 19'
      : engineStatus === 'loading'
        ? 'Đang tải'
        : engineStatus === 'fallback'
          ? 'Local JS'
          : 'Sẵn sàng';

  return (
    <>
      {/* Desktop Slim Left Sidebar (~148px) */}
      <aside className="hidden lg:flex flex-col w-[148px] shrink-0 bg-[#262421] border-r border-[#1f1e1b] h-full select-none z-20">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('play')}
          className="flex flex-col items-center gap-1 pt-5 pb-4 px-2 hover:opacity-90 transition-opacity cursor-pointer"
        >
          <BrandLogo size={38} />
          <span className="font-display font-extrabold text-[12.5px] tracking-tight text-white leading-tight text-center">
            ChessMaster
            <span className="text-[#81b64c]"> Lab</span>
          </span>
        </button>

        {/* Nav Items */}
        <nav className="flex flex-col gap-1 px-2 mt-1 flex-1" aria-label="Điều hướng chính">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[7px] text-[13.5px] font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#363430] text-white border-l-[3px] border-[#81b64c] pl-[9px]'
                    : 'text-[#c3c2c1] hover:bg-[#302e2b] hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon
                  size={18}
                  className={isActive ? 'text-[#81b64c] shrink-0' : 'text-[#989795] shrink-0'}
                  strokeWidth={2.2}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility: Sound & Engine indicator */}
        <div className="px-2.5 pb-4 pt-2 border-t border-[#32302c] flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-2 px-2.5 py-2 rounded-[6px] text-[12px] font-semibold text-[#c3c2c1] hover:bg-[#302e2b] hover:text-white transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 size={16} className="text-[#81b64c]" />
            ) : (
              <VolumeX size={16} className="text-[#989795]" />
            )}
            <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>

          <div
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] bg-[#1e1d1a] text-[11px] font-semibold text-[#989795]"
            title="Trạng thái Engine Stockfish"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: statusDotColor }}
            />
            <span className="truncate">Engine: {statusText}</span>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#262421]/95 backdrop-blur-md border-t border-[#3a3834] grid grid-cols-4 z-40 pb-safe"
        aria-label="Điều hướng di động"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                isActive ? 'text-[#81b64c]' : 'text-[#989795] hover:text-white'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="leading-none">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
