import React, { useState } from 'react';
import { BookOpen, Volume2, VolumeX } from 'lucide-react';
import { CapybaraOutfit, GameId, GameMode } from '../types';
import { CapybaraAvatar, CapyMood } from './CapybaraAvatar';
import { GameGuideModal } from './GameGuideModal';
import { ParentHoldButton } from './ParentHoldButton';
import { StyleSwitchButton } from './StyleSwitchButton';
import {
  getSoundMuted,
  playCapybaraVoice,
  playPop,
  setSoundMuted,
  speakZh,
} from '../utils/sound';

interface HomeIslandProps {
  mode: GameMode;
  onToggleMode: () => void;
  onSelectGame: (game: GameId) => void;
  outfit: CapybaraOutfit;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

const PORTALS: Array<{
  id: Exclude<GameId, 'home'>;
  voiceLabel: string;
  title: string;
  bgClass: string;
  borderClass: string;
  shadowClass: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    id: 'feeding',
    voiceLabel: '餵食玩耍！可以吃點心，還能抱抱摸摸卡皮巴拉喔',
    title: '餵食玩耍',
    bgClass: 'bg-[#FFE5D4]',
    borderClass: 'border-[#FFB58A]',
    shadowClass: 'shadow-[0_7px_0_#F29C6B]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <path d="M14 54 C14 84, 82 84, 82 54 Z" fill="#5CB874" />
        <path d="M19 54 C19 78, 77 78, 77 54 Z" fill="#E9F7CA" />
        <path d="M24 54 C24 73, 72 73, 72 54 Z" fill="#FF7B7B" />
        <circle cx="40" cy="61" r="2.2" fill="#4A2E20" />
        <circle cx="50" cy="64" r="2.2" fill="#4A2E20" />
        <circle cx="60" cy="61" r="2.2" fill="#4A2E20" />
        <circle cx="68" cy="34" r="16" fill="#FFA64D" />
        <path d="M68 18 C71 12, 78 11, 82 14 C78 19, 72 20, 68 18 Z" fill="#68B96B" />
      </svg>
    ),
  },
  {
    id: 'dressup',
    voiceLabel: '換裝間！幫卡皮巴拉打扮漂亮',
    title: '換裝間',
    bgClass: 'bg-[#FFF2CC]',
    borderClass: 'border-[#F7CC68]',
    shadowClass: 'shadow-[0_7px_0_#E3B245]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <ellipse cx="50" cy="44" rx="34" ry="10" fill="#F4D37E" stroke="#D9A84E" strokeWidth="3" />
        <path d="M30 42 C32 20, 68 20, 70 42 Z" fill="#F7DC94" stroke="#D9A84E" strokeWidth="3" />
        <path d="M31 39 Q50 44 69 39" fill="none" stroke="#FF7B7B" strokeWidth="5" />
        <g transform="translate(50, 72)">
          <polygon points="-22,-10 0,0 -22,10" fill="#FF7EA5" />
          <polygon points="22,-10 0,0 22,10" fill="#FF7EA5" />
          <circle cx="0" cy="0" r="6" fill="#FF5C8D" />
        </g>
      </svg>
    ),
  },
  {
    id: 'memory',
    voiceLabel: '翻牌配對！找找一樣的朋友',
    title: '翻牌配對',
    bgClass: 'bg-[#DCF5E4]',
    borderClass: 'border-[#8AD1A3]',
    shadowClass: 'shadow-[0_7px_0_#6BB886]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <g transform="rotate(-10 38 52)">
          <rect x="18" y="24" width="38" height="52" rx="10" fill="#FFFDF7" stroke="#7CC696" strokeWidth="3.5" />
          <circle cx="37" cy="50" r="10" fill="#FFB347" />
        </g>
        <g transform="rotate(10 62 50)">
          <rect x="44" y="22" width="38" height="52" rx="10" fill="#FFFDF7" stroke="#FF9B85" strokeWidth="3.5" />
          <path d="M63 58 C54 50, 52 40, 58 37 C61 36, 63 39, 63 41 C63 39, 65 36, 68 37 C74 40, 72 50, 63 58 Z" fill="#FF7B8A" />
        </g>
      </svg>
    ),
  },
  {
    id: 'music',
    voiceLabel: '音樂拍拍！一起來唱歌',
    title: '音樂拍拍',
    bgClass: 'bg-[#E5F2FF]',
    borderClass: 'border-[#8CC5FA]',
    shadowClass: 'shadow-[0_7px_0_#66A7E3]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <circle cx="32" cy="68" r="11" fill="#FF85A1" />
        <circle cx="66" cy="60" r="11" fill="#63B4E0" />
        <path d="M41 68 V28 L75 20 V60" fill="none" stroke="#5C4033" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M41 38 L75 30" stroke="#5C4033" strokeWidth="6" strokeLinecap="round" />
        <polygon points="22,26 25,32 31,33 26.5,37 27.5,43 22,40 16.5,43 17.5,37 13,33 19,32" fill="#FFD166" />
      </svg>
    ),
  },
  {
    id: 'story',
    voiceLabel: '睡前故事！聽聽溫柔的小故事',
    title: '睡前故事',
    bgClass: 'bg-[#EDE6FF]',
    borderClass: 'border-[#BDA8F7]',
    shadowClass: 'shadow-[0_7px_0_#9B82E0]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <path d="M68 18 C56 20, 50 32, 54 44 C60 40, 68 38, 76 40 C74 30, 72 22, 68 18 Z" fill="#FFD166" />
        <circle cx="34" cy="26" r="4" fill="#FFD166" />
        <circle cx="24" cy="40" r="2.8" fill="#FFD166" />
        <path d="M18 46 Q34 40 50 48 Q66 40 82 46 V78 Q66 70 50 78 Q34 70 18 78 Z" fill="#FFFDF7" stroke="#9B82E0" strokeWidth="4" strokeLinejoin="round" />
        <line x1="50" y1="48" x2="50" y2="78" stroke="#9B82E0" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    id: 'onsen',
    voiceLabel: '溫泉疊疊樂！疊高高泡暖呼呼',
    title: '溫泉疊疊樂',
    bgClass: 'bg-[#FFE8DC]',
    borderClass: 'border-[#F7A88D]',
    shadowClass: 'shadow-[0_7px_0_#E38568]',
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        <path d="M28 24 Q24 16 29 10" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 18 Q46 10 51 5" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M72 24 Q68 16 73 10" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="34" cy="40" rx="4.5" ry="5" fill="#8C5635" transform="rotate(-20 34 40)" />
        <ellipse cx="66" cy="40" rx="4.5" ry="5" fill="#8C5635" transform="rotate(20 66 40)" />
        <path d="M35 38 C42 34, 58 34, 65 38 C71 42, 72 56, 68 62 H32 C28 56, 29 42, 35 38 Z" fill="#CE8E5B" />
        <ellipse cx="50" cy="54" rx="11" ry="8" fill="#A66A43" />
        <path d="M37 46 Q41 44 45 46" fill="none" stroke="#3B2316" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M55 46 Q59 44 63 46" fill="none" stroke="#3B2316" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="50" cy="30" r="8" fill="#FFA64D" />
        <path d="M50 22 C52 19, 57 18, 59 20 C56 23, 52 23, 50 22 Z" fill="#68B96B" />
        <path d="M16 58 H84 L78 82 C77 86 73 88 68 88 H32 C27 88 23 86 22 82 Z" fill="#D49A6A" stroke="#A66E44" strokeWidth="3" />
        <ellipse cx="50" cy="58" rx="34" ry="7" fill="#A5E3EA" />
      </svg>
    ),
  },
];

export const HomeIsland: React.FC<HomeIslandProps> = ({
  mode,
  onToggleMode,
  onSelectGame,
  outfit,
}) => {
  const [capyMood, setCapyMood] = useState<CapyMood>('idle');
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [muted, setMuted] = useState(getSoundMuted());
  const [showGuide, setShowGuide] = useState(false);

  const handleCapyTap = () => {
    playCapybaraVoice();
    setCapyMood('happy');
    const newHearts = [0, 1, 2].map((i) => ({
      id: Date.now() + i + Math.random(),
      x: 35 + i * 15 + (Math.random() * 10 - 5),
      y: 25 + Math.random() * 15,
    }));
    setHearts((prev) => [...prev.slice(-6), ...newHearts]);
    setTimeout(() => {
      setCapyMood('idle');
    }, 1100);
  };

  const handlePortalClick = (portal: (typeof PORTALS)[number]) => {
    playPop(560);
    void speakZh(portal.voiceLabel);
    onSelectGame(portal.id);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playPop(600);
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-b from-[#BCEBFF] via-[#DDF6FF] to-[#B7EBF4] flex flex-col justify-between">
      {/* Gentle drifting sky clouds */}
      <div className="pointer-events-none absolute top-14 left-[6%] opacity-80 animate-gentle-wave">
        <svg viewBox="0 0 120 60" className="w-24 sm:w-32 lg:w-40">
          <path d="M25 48 H95 C106 48 112 40 110 31 C108 23 100 19 92 21 C88 10 76 5 64 9 C54 4 40 9 36 20 C24 19 15 28 16 39 C17 45 21 48 25 48 Z" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="pointer-events-none absolute top-24 right-[8%] opacity-75 animate-float-slow">
        <svg viewBox="0 0 120 60" className="w-20 sm:w-28 lg:w-36">
          <path d="M25 48 H95 C106 48 112 40 110 31 C108 23 100 19 92 21 C88 10 76 5 64 9 C54 4 40 9 36 20 C24 19 15 28 16 39 C17 45 21 48 25 48 Z" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Top Controls Bar */}
      <header className="relative z-30 w-full max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-6 pt-3 pb-1 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? '開啟聲音' : '關閉聲音'}
            className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white/85 border-3 border-[#B3E5FC] shadow-sm flex items-center justify-center text-[#5C4033] active:scale-95 transition-transform"
          >
            {muted ? <VolumeX className="w-5 h-5 sm:w-7 sm:h-7" /> : <Volume2 className="w-5 h-5 sm:w-7 sm:h-7" />}
          </button>

          <StyleSwitchButton compact />
        </div>

        <div className="px-3 sm:px-6 py-1 sm:py-2 rounded-2xl sm:rounded-3xl bg-[#FFFDF5]/90 border-3 border-[#FFE082] shadow-sm">
          <span
            className="text-base sm:text-2xl lg:text-3xl font-black tracking-wide text-[#5C4033] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            卡皮巴拉樂園島
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              playPop(620);
              setShowGuide(true);
            }}
            aria-label="開啟遊戲教學手冊"
            title="遊戲教學手冊"
            className="min-w-[44px] h-11 sm:h-14 px-2.5 sm:px-3.5 rounded-2xl bg-white/90 hover:bg-[#FFF9E6] border-3 border-[#FFE082] shadow-sm flex items-center justify-center gap-1.5 text-[#5C4033] font-extrabold text-xs sm:text-sm whitespace-nowrap active:scale-95 transition-transform"
          >
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span className="hidden sm:inline">教學</span>
          </button>

          <ParentHoldButton
            onUnlock={() => {
              onToggleMode();
              void speakZh(mode === 'easy' ? '切換到挑戰模式' : '切換到輕鬆模式');
            }}
            ariaLabel="長按兩秒切換輕鬆模式或挑戰模式"
            hintText="家長鎖：長按 2 秒切換"
            className={`w-[52px] h-[52px] sm:w-[70px] sm:h-[70px] border-4 shrink-0 ${
              mode === 'easy'
                ? 'bg-[#E6F8EA] border-[#8AD1A3]'
                : 'bg-[#FFF0D1] border-[#FFB74D]'
            }`}
          >
            {mode === 'easy' ? (
              <svg viewBox="0 0 60 60" className="w-11 h-11 sm:w-12 sm:h-12" aria-label="輕鬆模式">
                <circle cx="30" cy="32" r="18" fill="#FFE0BD" />
                <path d="M26 14 C27 8, 35 8, 34 15" fill="none" stroke="#8D6E63" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="23" cy="30" r="2.8" fill="#4A2E20" />
                <circle cx="37" cy="30" r="2.8" fill="#4A2E20" />
                <circle cx="19" cy="35" r="3.5" fill="#FFA6B8" opacity="0.6" />
                <circle cx="41" cy="35" r="3.5" fill="#FFA6B8" opacity="0.6" />
                <circle cx="30" cy="39" r="5" fill="#81D4FA" />
                <circle cx="30" cy="40" r="2.5" fill="#FFF" />
              </svg>
            ) : (
              <svg viewBox="0 0 60 60" className="w-11 h-11 sm:w-12 sm:h-12" aria-label="挑戰模式">
                <polygon
                  points="10,43 7,20 20,29 30,13 40,29 53,20 50,43"
                  fill="#FFB703"
                  stroke="#D98200"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="34" r="3" fill="#FF6B8B" />
                <circle cx="30" cy="31" r="3.5" fill="#4ECDC4" />
                <circle cx="40" cy="34" r="3" fill="#FF6B8B" />
              </svg>
            )}
          </ParentHoldButton>
        </div>
      </header>

      {/* Main Adaptive Island Stage: Portrait Mobile Stack <-> Wide Tablet/Laptop Panoramic Island */}
      <main className="relative z-20 flex-1 w-full max-w-6xl mx-auto flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-4">
        <div className="relative w-full max-w-[660px] lg:max-w-[1040px] rounded-[46px] sm:rounded-[96px] lg:rounded-[140px] bg-gradient-to-b from-[#FCE6B4] via-[#F9DC9C] to-[#F3CD7D] p-3 sm:p-5 lg:p-6 shadow-[0_12px_0_#D9B36C,0_24px_40px_rgba(92,64,51,0.14)]">
          <div className="relative w-full rounded-[38px] sm:rounded-[84px] lg:rounded-[124px] bg-gradient-to-b from-[#DDF5DF] via-[#C8EECA] to-[#B2E3B6] border-4 border-[#A3DBA7] px-3 py-4 sm:px-8 sm:py-7 lg:px-12 lg:py-10 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-3 sm:gap-5 lg:gap-10">
            {/* Decorative island flowers */}
            <svg viewBox="0 0 24 24" className="w-6 h-6 absolute top-5 left-7 opacity-80 pointer-events-none">
              <circle cx="12" cy="6" r="4" fill="#FFFDF7" />
              <circle cx="18" cy="12" r="4" fill="#FFFDF7" />
              <circle cx="12" cy="18" r="4" fill="#FFFDF7" />
              <circle cx="6" cy="12" r="4" fill="#FFFDF7" />
              <circle cx="12" cy="12" r="3.5" fill="#FFD166" />
            </svg>
            <svg viewBox="0 0 24 24" className="w-6 h-6 absolute bottom-5 right-8 opacity-80 pointer-events-none">
              <circle cx="12" cy="6" r="4" fill="#FFE3EB" />
              <circle cx="18" cy="12" r="4" fill="#FFE3EB" />
              <circle cx="12" cy="18" r="4" fill="#FFE3EB" />
              <circle cx="6" cy="12" r="4" fill="#FFE3EB" />
              <circle cx="12" cy="12" r="3.5" fill="#FFD166" />
            </svg>

            {/* Capybara Hero (Top-Center on Mobile/Tablet, Scenic Left Hub on Laptop) */}
            <div className="relative flex flex-col items-center justify-center lg:flex-1">
              {hearts.map((h) => (
                <div
                  key={h.id}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                  className="pointer-events-none absolute z-30 animate-heart-rise"
                >
                  <svg viewBox="0 0 32 32" className="w-8 h-8">
                    <path
                      d="M16 28 C6 20, 3 13, 8 8 C11 5, 15 7, 16 10 C17 7, 21 5, 24 8 C29 13, 26 20, 16 28 Z"
                      fill="#FF6B8B"
                    />
                  </svg>
                </div>
              ))}

              <CapybaraAvatar
                mood={capyMood}
                outfit={outfit}
                autoIdle
                onClick={handleCapyTap}
                className="w-36 h-36 sm:w-48 sm:h-48 lg:w-64 lg:h-64 drop-shadow-md"
              />
            </div>

            {/* 6 Large Island Game Portals (each >= 108px x 108px) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5 w-full max-w-[540px] lg:max-w-[560px] place-items-center">
              {PORTALS.map((portal) => (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => handlePortalClick(portal)}
                  aria-label={portal.title}
                  className={`group relative w-[124px] h-[112px] sm:w-[148px] sm:h-[138px] lg:w-[162px] lg:h-[152px] rounded-[32px] border-4 ${portal.bgClass} ${portal.borderClass} ${portal.shadowClass} active:translate-y-1.5 transition-all duration-150 flex flex-col items-center justify-center gap-0.5 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`}
                >
                  <div className="group-hover:scale-105 transition-transform duration-150">
                    {portal.renderIcon()}
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#5C4033]/85 leading-none pb-1">
                    {portal.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Gentle Ocean Waves at Bottom */}
      <div className="pointer-events-none relative w-full h-6 sm:h-9 overflow-hidden shrink-0">
        <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-full">
          <path
            d="M0 30 Q150 0 300 30 T600 30 T900 30 T1200 30 V60 H0 Z"
            fill="#8EDBF0"
            opacity="0.7"
          />
        </svg>
      </div>

      {showGuide && <GameGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};
