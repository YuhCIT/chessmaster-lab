import React from 'react';
import Piece from './Piece';

// Chess.com-inspired green pawn brand logo
export function BrandLogo({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      aria-label="ChessMaster Lab logo"
    >
      <defs>
        <linearGradient id="cmPawnGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a3d160" />
          <stop offset="55%" stopColor="#81b64c" />
          <stop offset="100%" stopColor="#5d8c37" />
        </linearGradient>
      </defs>
      <path
        d="M24 6a6.2 6.2 0 0 0-4.9 10 8.5 8.5 0 0 0-2.5 6c0 2.1.8 4 2.2 5.4-4 2.1-8.2 6.9-8.8 13.6h28c-.6-6.7-4.8-11.5-8.8-13.6a7.7 7.7 0 0 0 2.2-5.4 8.5 8.5 0 0 0-2.5-6A6.2 6.2 0 0 0 24 6z"
        fill="url(#cmPawnGrad)"
        stroke="#395c24"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="10" y="38.5" width="28" height="4.5" rx="2.2" fill="#45753c" />
      <ellipse cx="21.5" cy="11.2" rx="2.2" ry="1.4" fill="#d9f2a8" opacity="0.7" />
    </svg>
  );
}

// Exact Chess.com move classification styles & SVG badge icons
export const CLASSIFICATION_META = {
  brilliant: {
    key: 'brilliant',
    label: 'Thiên tài',
    en: 'Brilliant',
    color: '#1baca6',
    bg: '#1baca6',
    textColor: '#ffffff',
  },
  best: {
    key: 'best',
    label: 'Tốt nhất',
    en: 'Best',
    color: '#95bb4a',
    bg: '#95bb4a',
    textColor: '#ffffff',
  },
  good: {
    key: 'good',
    label: 'Tốt',
    en: 'Good',
    color: '#96bc4b',
    bg: '#86ab44',
    textColor: '#ffffff',
  },
  book: {
    key: 'book',
    label: 'Khai cuộc',
    en: 'Book',
    color: '#a88865',
    bg: '#a88865',
    textColor: '#ffffff',
  },
  inaccuracy: {
    key: 'inaccuracy',
    label: 'Không chính xác',
    en: 'Inaccuracy',
    color: '#f7c631',
    bg: '#f7c631',
    textColor: '#262421',
  },
  mistake: {
    key: 'mistake',
    label: 'Sai lầm',
    en: 'Mistake',
    color: '#e58f2a',
    bg: '#e58f2a',
    textColor: '#ffffff',
  },
  blunder: {
    key: 'blunder',
    label: 'Nghiêm trọng',
    en: 'Blunder',
    color: '#ca3431',
    bg: '#ca3431',
    textColor: '#ffffff',
  },
};

export function ClassificationBadge({ type, size = 20, className = '' }) {
  const meta = CLASSIFICATION_META[type];
  if (!meta) return null;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full shrink-0 shadow-md ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: meta.bg,
        color: meta.textColor,
      }}
      title={meta.label}
      aria-label={meta.label}
    >
      <svg viewBox="0 0 24 24" width={size * 0.72} height={size * 0.72}>
        {type === 'best' && (
          <path
            fill="currentColor"
            d="M12 2.5l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.4l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.5z"
          />
        )}
        {type === 'good' && (
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 12.5l4.6 4.6L19 7.8"
          />
        )}
        {type === 'book' && (
          <path
            fill="currentColor"
            d="M4 5.5c0-.8.7-1.5 1.5-1.5H11c1.2 0 1 .9 1 .9s-.2-.9 1-.9h5.5c.8 0 1.5.7 1.5 1.5V18c0 .8-.7 1.5-1.5 1.5H13.2c-.8 0-1.2.8-1.2.8s-.4-.8-1.2-.8H5.5C4.7 19.5 4 18.8 4 18V5.5zm7.2 1.8H6.5v9.8h4.2c.3 0 .5.1.5.1V7.3zm6.3 0h-4.7v9.9s.2-.1.5-.1h4.2V7.3z"
          />
        )}
        {type === 'brilliant' && (
          <text
            x="12"
            y="17.2"
            textAnchor="middle"
            fill="currentColor"
            fontSize="15.5"
            fontWeight="900"
            fontFamily="Montserrat, sans-serif"
          >
            !!
          </text>
        )}
        {type === 'inaccuracy' && (
          <text
            x="12"
            y="17.2"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14.5"
            fontWeight="900"
            fontFamily="Montserrat, sans-serif"
          >
            ?!
          </text>
        )}
        {type === 'mistake' && (
          <text
            x="12"
            y="17.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="16"
            fontWeight="900"
            fontFamily="Montserrat, sans-serif"
          >
            ?
          </text>
        )}
        {type === 'blunder' && (
          <text
            x="12"
            y="17"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13.8"
            fontWeight="900"
            fontFamily="Montserrat, sans-serif"
          >
            ??
          </text>
        )}
      </svg>
    </span>
  );
}

// Styled avatar badge for Bot & Player strips
export function AvatarBadge({ type = 'pawn', color = 'w', bg = '#4f7a38', size = 40, isPlayer = false }) {
  return (
    <div
      className="rounded-[6px] flex items-center justify-center shrink-0 border border-black/30 shadow-inner overflow-hidden"
      style={{
        width: size,
        height: size,
        backgroundColor: isPlayer ? '#3f5a30' : bg,
        backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(0,0,0,0.18) 100%)',
      }}
    >
      {isPlayer ? (
        <svg viewBox="0 0 36 36" width={size * 0.72} height={size * 0.72} aria-hidden="true">
          <circle cx="18" cy="13" r="6.5" fill="#eeeed2" />
          <path d="M6.5 31c0-6.2 5.2-10.5 11.5-10.5S29.5 24.8 29.5 31v1.5h-23V31z" fill="#eeeed2" />
        </svg>
      ) : (
        <Piece
          color={color}
          type={type === 'pawn' ? 'p' : type === 'knight' ? 'n' : type === 'bishop' ? 'b' : type === 'rook' ? 'r' : type === 'queen' ? 'q' : 'k'}
          className="w-[82%] h-[82%] drop-shadow"
        />
      )}
    </div>
  );
}
