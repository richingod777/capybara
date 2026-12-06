import React from 'react';
import { useCapybaraStyle } from '../context/CapybaraStyleContext';
import { playPop, speakZh } from '../utils/sound';

interface StyleSwitchButtonProps {
  compact?: boolean;
}

export const StyleSwitchButton: React.FC<StyleSwitchButtonProps> = ({ compact = false }) => {
  const { capyStyle, toggleCapyStyle } = useCapybaraStyle();
  const is3D = capyStyle === '3d';

  const handleToggle = () => {
    playPop(is3D ? 520 : 620);
    const nextLabel = is3D ? '2D 卡通卡皮巴拉' : '3D 毛絨卡皮巴拉';
    toggleCapyStyle();
    void speakZh(`切換成${nextLabel}`);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={is3D ? '切換為 2D 卡皮巴拉' : '切換為 3D 卡皮巴拉'}
      title={is3D ? '目前：3D 毛絨版（點此切換 2D）' : '目前：2D 卡通版（點此切換 3D）'}
      className={`relative rounded-2xl border-3 shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5 font-black select-none ${
        compact
          ? 'h-10 sm:h-12 px-2.5 sm:px-3 text-xs sm:text-sm'
          : 'h-12 sm:h-14 px-3 sm:px-3.5 text-sm sm:text-base'
      } ${
        is3D
          ? 'bg-gradient-to-b from-[#FFE6C7] to-[#F7C992] border-[#C97B3B] text-[#5C2E14]'
          : 'bg-gradient-to-b from-[#FFFDF7] to-[#FFEBD6] border-[#F5CBA7] text-[#422618]'
      }`}
    >
      {/* Mini visual preview badge of 2D vs 3D */}
      <span
        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xl flex items-center justify-center shrink-0 ${
          is3D
            ? 'bg-[#C97B3B] text-white shadow-inner'
            : 'bg-[#FFF5D6] border-2 border-[#422618]'
        }`}
        aria-hidden="true"
      >
        {is3D ? (
          <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5">
            <ellipse cx="12" cy="13" rx="8" ry="7" fill="#E29856" />
            <ellipse cx="16.5" cy="12" rx="3.2" ry="2.8" fill="#5E2710" />
            <line x1="9" y1="10.5" x2="12" y2="10.2" stroke="#1E100A" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M4 11 C2 12 2 16 4.5 17" fill="none" stroke="#62D843" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5">
            <ellipse cx="12" cy="14" rx="8" ry="6.5" fill="#D99D6B" stroke="#422618" strokeWidth="1.8" />
            <circle cx="12" cy="6.5" r="2.6" fill="#FFA62B" stroke="#422618" strokeWidth="1.2" />
            <rect x="11" y="11" width="5" height="2" rx="1" fill="#23140D" />
          </svg>
        )}
      </span>
      <span className="tracking-tight">{is3D ? '3D' : '2D'}</span>
    </button>
  );
};
