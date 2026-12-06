import React, { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { playHoldTick, playPop } from '../utils/sound';

interface ParentHoldButtonProps {
  onUnlock: () => void;
  durationMs?: number;
  className?: string;
  ariaLabel: string;
  hintText?: string;
  children: React.ReactNode;
}

export const ParentHoldButton: React.FC<ParentHoldButtonProps> = ({
  onUnlock,
  durationMs = 2000,
  className = '',
  ariaLabel,
  hintText = '長按 2 秒',
  children,
}) => {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [bounced, setBounced] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastStepRef = useRef<number>(-1);
  const unlockedRef = useRef(false);

  const stopHold = (triggerQuickBounce = false) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (holding && !unlockedRef.current && triggerQuickBounce) {
      setBounced(true);
      setTimeout(() => setBounced(false), 380);
    }
    setHolding(false);
    setProgress(0);
    lastStepRef.current = -1;
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    unlockedRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();
    lastStepRef.current = 0;
    playHoldTick(0);

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / durationMs);
      setProgress(pct);

      const step = Math.floor(pct * 4);
      if (step > lastStepRef.current && step < 4) {
        lastStepRef.current = step;
        playHoldTick(step);
      }

      if (pct >= 1) {
        unlockedRef.current = true;
        playPop(680);
        setHolding(false);
        setProgress(0);
        onUnlock();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative inline-flex flex-col items-center">
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={() => stopHold(true)}
        onPointerLeave={() => stopHold(false)}
        onPointerCancel={() => stopHold(false)}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={ariaLabel}
        className={`relative flex items-center justify-center rounded-full shadow-md transition-transform duration-150 select-none touch-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
          holding ? 'scale-105' : bounced ? 'animate-wobble' : 'hover:scale-105 active:scale-95'
        } ${className}`}
      >
        {children}

        {/* Radial 2s hold progress ring */}
        {holding && (
          <svg
            viewBox="0 0 74 74"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          >
            <circle
              cx="37"
              cy="37"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="5"
            />
            <circle
              cx="37"
              cy="37"
              r={radius}
              fill="none"
              stroke="#FF8A5B"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
        )}

        {/* Small lock badge in corner */}
        <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-100 border-2 border-white flex items-center justify-center shadow-sm pointer-events-none">
          <Lock className="w-3 h-3 text-amber-800" strokeWidth={2.5} />
        </span>
      </button>

      {/* Subtle hint tooltip only while holding or briefly bounced */}
      {(holding || bounced) && (
        <span className="absolute top-full mt-1.5 px-2.5 py-0.5 rounded-lg bg-[#5C4033] text-white text-[11px] font-bold whitespace-nowrap shadow-md pointer-events-none z-50">
          {holding ? `${Math.ceil((1 - progress) * (durationMs / 1000))}s...` : hintText}
        </span>
      )}
    </div>
  );
};
