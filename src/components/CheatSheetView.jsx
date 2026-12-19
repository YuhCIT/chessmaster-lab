import React from 'react';
import { GOLDEN_PRINCIPLES, PIECE_VALUES, QUICK_TIPS } from '../data/cheatSheet';
import Piece from './Piece';
import { BookOpen, Sparkles, X } from 'lucide-react';

export default function CheatSheetView({ onStartOpening, onStartPlay, isModal = false, onClose }) {
  return (
    <div
      className={`w-full ${
        isModal
          ? 'bg-[#262421] rounded-[10px] border border-[#3d3b37] max-w-3xl max-h-[88vh] overflow-y-auto chess-scroll p-5 shadow-2xl'
          : 'flex-1 h-full overflow-y-auto chess-scroll px-4 sm:px-6 lg:px-10 py-6 pb-24 lg:pb-10'
      }`}
    >
      <div className={isModal ? '' : 'max-w-5xl mx-auto'}>
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-9 h-9 rounded-[8px] bg-[#81b64c]/20 border border-[#81b64c]/40 flex items-center justify-center">
                <BookOpen size={20} className="text-[#81b64c]" />
              </div>
              <h1 className="font-display font-extrabold text-[22px] sm:text-[26px] text-white tracking-tight">
                Cẩm nang người mới
              </h1>
            </div>
            <p className="text-[13.5px] sm:text-[14px] text-[#c3c2c1] max-w-2xl">
              Ghi nhớ 3 nguyên tắc vàng khai cuộc và giá trị quân cờ để tự tin bước vào mọi ván đấu.
            </p>
          </div>
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-[6px] bg-[#3c3a37] hover:bg-[#4a4844] text-[#c3c2c1] hover:text-white cursor-pointer"
              aria-label="Đóng cẩm nang"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Section 1: 3 Golden Opening Principles */}
        <section className="mb-7">
          <h2 className="font-display font-bold text-[15px] text-white mb-3 flex items-center gap-2">
            <Sparkles size={16} className="text-[#f7c631]" />
            3 Nguyên tắc vàng khai cuộc
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {GOLDEN_PRINCIPLES.map((p) => (
              <div
                key={p.number}
                className="bg-[#262421] rounded-[8px] border border-[#3a3834] p-4 flex flex-col gap-2.5"
                style={{ borderTopWidth: '3px', borderTopColor: p.color }}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center font-display font-black text-[13px] text-[#262421] shrink-0"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-[14.5px] text-white leading-tight">
                      {p.title}
                    </h3>
                    <p className="text-[11.5px] text-[#989795] font-medium mt-0.5">
                      {p.subtitle}
                    </p>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[#d4d3d1]">
                  {p.description}
                </p>
                <div className="mt-auto pt-2 border-t border-[#34322e] flex flex-col gap-1">
                  <span className="text-[12px] font-bold" style={{ color: p.color }}>
                    Ví dụ: {p.example}
                  </span>
                  <span className="text-[11.5px] text-[#989795] leading-snug">
                    Mẹo: {p.tip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Piece Values */}
        <section className="mb-7">
          <h2 className="font-display font-bold text-[15px] text-white mb-3">
            Giá trị điểm của các quân cờ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PIECE_VALUES.map((item) => (
              <div
                key={item.piece}
                className="bg-[#262421] rounded-[8px] border border-[#3a3834] p-3.5 flex items-center gap-3.5"
              >
                <div className="w-14 h-14 rounded-[8px] bg-[#eeeed2] flex items-center justify-center shrink-0 shadow-inner border border-black/20">
                  <Piece color="w" type={item.piece} className="w-[82%] h-[82%]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-display font-bold text-[14px] text-white truncate">
                      {item.name}
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded-[5px] font-display font-black text-[12.5px] text-white shrink-0"
                      style={{ backgroundColor: item.color }}
                    >
                      {item.points === '∞' ? 'Vô giá' : `${item.points} điểm`}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#b8b7b4] leading-snug">
                    {item.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Quick Tips */}
        <section className="mb-7">
          <h2 className="font-display font-bold text-[15px] text-white mb-3">
            Mẹo thực chiến bỏ túi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_TIPS.map((tip, idx) => (
              <div
                key={idx}
                className="bg-[#262421] rounded-[8px] border border-[#3a3834] px-4 py-3"
              >
                <h3 className="font-display font-bold text-[13.5px] text-[#a3d160] mb-1">
                  {tip.term}
                </h3>
                <p className="text-[12.5px] text-[#d4d3d1] leading-relaxed">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick CTAs */}
        {!isModal && (onStartOpening || onStartPlay) && (
          <div className="flex flex-wrap gap-3">
            {onStartOpening && (
              <button
                type="button"
                onClick={onStartOpening}
                className="btn-chess-primary px-5 py-3 text-[14px]"
              >
                Học 12 khai cuộc cơ bản
              </button>
            )}
            {onStartPlay && (
              <button
                type="button"
                onClick={onStartPlay}
                className="btn-chess-secondary px-5 py-3 text-[14px]"
              >
                Thực hành đánh với Bot
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
