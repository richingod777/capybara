import React from 'react';
import { GameMode } from '../types';
import { playPop, stopSpeaking } from '../utils/sound';
import { StyleSwitchButton } from './StyleSwitchButton';

interface GameHeaderProps {
  onHome: () => void;
  mode: GameMode;
  score?: number;
  bestScore?: number;
  rightSlot?: React.ReactNode;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  onHome,
  mode,
  score,
  bestScore,
  rightSlot,
}) => {
  const handleHome = () => {
    playPop(460);
    stopSpeaking();
    onHome();
  };

  return (
    <header className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 pt-2.5 sm:pt-4 pb-1.5 z-30 shrink-0">
      {/* Left Zone: Big Home House Button + 2D/3D Toggle */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={handleHome}
          aria-label="回到卡皮巴拉小島"
          className="w-[62px] h-[62px] sm:w-[76px] sm:h-[76px] lg:w-[82px] lg:h-[82px] rounded-2xl sm:rounded-3xl bg-[#FFFDF7] border-4 border-[#F5CBA7] shadow-[0_5px_0_#E6B08A] active:translate-y-1 active:shadow-[0_2px_0_#E6B08A] transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 shrink-0"
        >
          <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-12 sm:h-12" aria-hidden="true">
            <path d="M10 31 L32 12 L54 31" fill="none" stroke="#FF8A5B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 29 L32 14 L49 29 V50 C49 52.5 47 54 44.5 54 H19.5 C17 54 15 52.5 15 50 Z" fill="#FFE3B3" />
            <path d="M11 31 L32 12 L53 31 Z" fill="#FF8A5B" />
            <rect x="26" y="36" width="12" height="18" rx="6" fill="#C68E64" />
            <circle cx="34.5" cy="45" r="1.8" fill="#FFF3D6" />
            <circle cx="32" cy="24" r="4" fill="#FFF8E7" />
          </svg>
        </button>

        <StyleSwitchButton compact />
      </div>

      {/* Right Zone: Score / Contextual Controls / Mode */}
      <div className="flex items-center flex-wrap justify-end gap-1.5 sm:gap-3">
        {rightSlot}

        {mode === 'challenge' && typeof score === 'number' && (
          <div className="flex items-center gap-2 sm:gap-3 bg-[#FFFDF7]/95 border-3 border-[#F9D98C] rounded-2xl sm:rounded-3xl px-3 sm:px-4 py-1.5 sm:py-2 shadow-sm">
            <div className="flex items-center gap-1">
              <svg viewBox="0 0 32 32" className="w-5 h-5 sm:w-7 sm:h-7" aria-hidden="true">
                <polygon
                  points="16,3 20,11 29,12 22.5,18.5 24,27.5 16,23 8,27.5 9.5,18.5 3,12 12,11"
                  fill="#FFB703"
                  stroke="#E08E00"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-lg sm:text-2xl font-black tabular-nums text-[#5C4033]">{score}</span>
            </div>

            {typeof bestScore === 'number' && (
              <div className="flex items-center gap-1 pl-2 border-l-2 border-[#F5E0B5]">
                <svg viewBox="0 0 32 32" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
                  <path d="M9 6 H23 V14 C23 19 19 22 16 22 C13 22 9 19 9 14 Z" fill="#FFD166" stroke="#D99B26" strokeWidth="2" />
                  <path d="M9 8 H5 C4 12 6 15 9 15" fill="none" stroke="#D99B26" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M23 8 H27 C28 12 26 15 23 15" fill="none" stroke="#D99B26" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="14" y="22" width="4" height="4" fill="#D99B26" />
                  <rect x="10" y="26" width="12" height="3" rx="1.5" fill="#D99B26" />
                </svg>
                <span className="text-sm sm:text-lg font-bold tabular-nums text-[#8D6E63]">{bestScore}</span>
              </div>
            )}
          </div>
        )}

        <div
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border-3 shadow-sm ${
            mode === 'easy'
              ? 'bg-[#E6F8EA] border-[#9CE0AF]'
              : 'bg-[#FFF0D6] border-[#F8C26A]'
          }`}
          title={mode === 'easy' ? '輕鬆模式' : '挑戰模式'}
        >
          {mode === 'easy' ? (
            <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" aria-label="輕鬆模式">
              <circle cx="18" cy="19" r="11" fill="#FFE082" />
              <circle cx="14" cy="17" r="1.8" fill="#4A2E20" />
              <circle cx="22" cy="17" r="1.8" fill="#4A2E20" />
              <path d="M15.5 21 Q18 23.5 20.5 21" fill="none" stroke="#4A2E20" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 8 C16 4, 21 3, 21 8" fill="none" stroke="#74C69D" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8" aria-label="挑戰模式">
              <polygon
                points="6,26 4,11 12,17 18,8 24,17 32,11 30,26"
                fill="#FFB703"
                stroke="#D98200"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="18" cy="19" r="2.2" fill="#FF6B6B" />
            </svg>
          )}
        </div>
      </div>
    </header>
  );
};
