import React, { useEffect, useState } from 'react';
import { Sun } from 'lucide-react';
import { CapybaraOutfit, GameMode } from '../types';
import { CapybaraAvatar } from './CapybaraAvatar';
import { ParentHoldButton } from './ParentHoldButton';
import { playPop, playYawn, speakZh } from '../utils/sound';

interface EyeCareGuardianProps {
  mode: GameMode;
  outfit: CapybaraOutfit;
}

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const YAWN_DURATION_MS = 2300;

type GuardianPhase = 'hidden' | 'yawning' | 'sleeping';

export const EyeCareGuardian: React.FC<EyeCareGuardianProps> = ({ mode, outfit }) => {
  const [phase, setPhase] = useState<GuardianPhase>('hidden');
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    if (mode !== 'easy') {
      setPhase('hidden');
      return;
    }

    let sleepTimer: ReturnType<typeof setTimeout> | null = null;
    const breakTimer = setTimeout(() => {
      setPhase('yawning');
      playYawn();

      sleepTimer = setTimeout(() => {
        setPhase('sleeping');
        void speakZh('卡皮巴拉累了要睡覺囉，我們一起去看看窗外吧！', { tone: 'bedtime' });
      }, YAWN_DURATION_MS);
    }, FIFTEEN_MINUTES_MS);

    return () => {
      clearTimeout(breakTimer);
      if (sleepTimer) clearTimeout(sleepTimer);
    };
  }, [mode, cycleKey]);

  const handleWakeUp = () => {
    playPop(560);
    setPhase('hidden');
    setCycleKey((k) => k + 1);
  };

  if (phase === 'hidden') return null;

  const isSleeping = phase === 'sleeping';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="護眼小管家休息時間"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 transition-colors duration-1000 ${
        isSleeping
          ? 'bg-[#121633]/90 backdrop-blur-md'
          : 'bg-[#1A2044]/70 backdrop-blur-sm'
      }`}
    >
      {/* Twinkling background stars when sleeping */}
      {isSleeping && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '14%', top: '18%', size: 'w-3 h-3', delay: '0s' },
            { left: '82%', top: '16%', size: 'w-4 h-4', delay: '0.6s' },
            { left: '22%', top: '76%', size: 'w-3 h-3', delay: '1.1s' },
            { left: '78%', top: '72%', size: 'w-3.5 h-3.5', delay: '0.3s' },
          ].map((s, idx) => (
            <div
              key={idx}
              style={{ left: s.left, top: s.top, animationDelay: s.delay }}
              className={`absolute rounded-full bg-[#FFE69A] animate-twinkle ${s.size}`}
            />
          ))}
        </div>
      )}

      <div className="relative w-full max-w-md flex flex-col items-center gap-4 sm:gap-5 animate-pop-in">
        {/* Big Capybara Yawning -> Putting on Sleep Mask + Zzz */}
        <div className="relative flex flex-col items-center justify-center">
          {isSleeping && (
            <>
              <span
                className="pointer-events-none absolute -top-2 right-4 text-3xl sm:text-4xl font-black text-[#FFE69A] animate-float-slow"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Zzz
              </span>
              <span
                className="pointer-events-none absolute top-8 -right-4 text-xl sm:text-2xl font-black text-[#C9BAFF] animate-float-slow"
                style={{ animationDelay: '0.7s', fontFamily: 'var(--font-display)' }}
              >
                zZ
              </span>
            </>
          )}

          <div className={isSleeping ? '' : 'animate-pulse'}>
            <CapybaraAvatar
              mood={isSleeping ? 'sleepy' : 'yawning'}
              outfit={isSleeping ? { ...outfit, eyewear: null } : outfit}
              wearingSleepMask={isSleeping}
              className="w-52 h-52 sm:w-64 sm:h-64 drop-shadow-2xl"
            />
          </div>
        </div>

        {/* Gentle Rest Message Card */}
        <div className="w-full bg-[#FFFDF7]/95 border-4 border-[#C9BAFF] rounded-[32px] p-5 sm:p-6 shadow-2xl flex flex-col items-center text-center gap-3">
          {/* Peaceful green window illustration for 4-year-olds */}
          <svg viewBox="0 0 120 72" className="w-28 h-16 sm:w-32 sm:h-18" aria-hidden="true">
            <rect x="10" y="6" width="100" height="60" rx="14" fill="#BCEBFF" stroke="#8AD1A3" strokeWidth="5" />
            <circle cx="88" cy="22" r="9" fill="#FFD166" />
            <path d="M12 52 Q36 36 62 48 T108 46 V64 H12 Z" fill="#8AD1A3" />
            <line x1="60" y1="6" x2="60" y2="66" stroke="#FFFDF7" strokeWidth="4" />
            <line x1="10" y1="36" x2="110" y2="36" stroke="#FFFDF7" strokeWidth="4" />
          </svg>

          <p className="text-lg sm:text-xl font-black text-[#4A2E20] leading-relaxed">
            {isSleeping
              ? '卡皮巴拉累了要睡覺囉，我們一起去看看窗外吧！'
              : '啊～好睏喔⋯⋯卡皮巴拉打了個大哈欠！'}
          </p>

          {isSleeping && (
            <div className="pt-1 flex flex-col items-center gap-1.5">
              <ParentHoldButton
                onUnlock={handleWakeUp}
                ariaLabel="家長長按兩秒喚醒卡皮巴拉"
                hintText="看遠方休息後，長按 2 秒叫醒卡皮巴拉"
                className="px-5 h-14 bg-[#DCF5E4] border-3 border-[#8AD1A3] text-[#35633E] gap-2"
              >
                <Sun className="w-5 h-5" />
                <span className="text-sm font-black">長按 2 秒叫醒卡皮巴拉</span>
              </ParentHoldButton>
              <span className="text-xs font-bold text-[#8D6E63]">
                護眼小管家：長按 2 秒繼續玩
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
