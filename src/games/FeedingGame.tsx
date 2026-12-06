import React, { useEffect, useRef, useState } from 'react';
import { CapybaraOutfit, FoodId, GameMode } from '../types';
import { CapybaraAvatar, CapyMood } from '../components/CapybaraAvatar';
import { FoodIcon } from '../components/AnimalIcons';
import { GameHeader } from '../components/GameHeader';
import {
  playCapybaraLaugh,
  playCapybaraVoice,
  playHappyChime,
  playMunch,
  playPop,
  playSoftNudge,
  playSparkle,
  speakZh,
} from '../utils/sound';

interface FeedingGameProps {
  mode: GameMode;
  onHome: () => void;
  bestScore: number;
  onScoreUpdate: (score: number) => void;
  outfit: CapybaraOutfit;
}

type PlayActionId = 'hug' | 'patHead' | 'rubBelly' | 'tickle';

type WantedTarget =
  | { type: 'food'; food: FoodId }
  | { type: 'play'; action: PlayActionId };

const FOODS: Array<{ id: FoodId; label: string; enLabel: string; bg: string; border: string }> = [
  { id: 'watermelon', label: '西瓜', enLabel: 'Watermelon', bg: 'bg-[#FFE4E6]', border: 'border-[#FFA3AE]' },
  { id: 'grass', label: '青草', enLabel: 'Grass', bg: 'bg-[#DCF5E4]', border: 'border-[#8AD1A3]' },
  { id: 'orange', label: '橘子', enLabel: 'Orange', bg: 'bg-[#FFECD6]', border: 'border-[#FFB56B]' },
  { id: 'carrot', label: '紅蘿蔔', enLabel: 'Carrot', bg: 'bg-[#FFE5D4]', border: 'border-[#FFA06B]' },
  { id: 'strawberry', label: '草莓', enLabel: 'Strawberry', bg: 'bg-[#FFE4EC]', border: 'border-[#FF9BB5]' },
  { id: 'apple', label: '蘋果', enLabel: 'Apple', bg: 'bg-[#FFE3E3]', border: 'border-[#FF9494]' },
  { id: 'banana', label: '香蕉', enLabel: 'Banana', bg: 'bg-[#FFF6CC]', border: 'border-[#F7D154]' },
  { id: 'corn', label: '玉米', enLabel: 'Corn', bg: 'bg-[#FFF3CC]', border: 'border-[#F4C44E]' },
  { id: 'lettuce', label: '高麗菜', enLabel: 'Cabbage', bg: 'bg-[#E2F7DE]', border: 'border-[#8CD988]' },
  { id: 'pumpkin', label: '南瓜', enLabel: 'Pumpkin', bg: 'bg-[#FFE8D1]', border: 'border-[#F49E53]' },
  { id: 'blueberry', label: '藍莓', enLabel: 'Blueberry', bg: 'bg-[#E6ECFF]', border: 'border-[#9BB2F5]' },
  { id: 'tomato', label: '小番茄', enLabel: 'Tomato', bg: 'bg-[#FFE4E1]', border: 'border-[#FF8C82]' },
];

const PLAY_ACTIONS: Array<{
  id: PlayActionId;
  label: string;
  emoji: string;
  reaction: string;
  voice: string;
  bg: string;
  border: string;
  shadow: string;
}> = [
  {
    id: 'hug',
    label: '抱抱',
    emoji: '🤗',
    reaction: '抱抱好溫暖！好滿足～',
    voice: '抱抱好溫暖喔，卡皮巴拉覺得好滿足！',
    bg: 'bg-[#FFE6EE]',
    border: 'border-[#FFA8C2]',
    shadow: 'shadow-[0_4px_0_#F28AA9]',
  },
  {
    id: 'patHead',
    label: '摸摸頭',
    emoji: '✋',
    reaction: '摸摸頭好舒服～哈哈哈！',
    voice: '摸摸頭好舒服喔，哈哈哈！',
    bg: 'bg-[#FFF3CC]',
    border: 'border-[#F7CD65]',
    shadow: 'shadow-[0_4px_0_#E3B245]',
  },
  {
    id: 'rubBelly',
    label: '摸肚子',
    emoji: '🐾',
    reaction: '哈哈哈！肚子好舒服好滿足！',
    voice: '哈哈哈，摸摸肚子好開心好滿足喔！',
    bg: 'bg-[#DCF5E4]',
    border: 'border-[#8AD1A3]',
    shadow: 'shadow-[0_4px_0_#6BB886]',
  },
  {
    id: 'tickle',
    label: '搔癢癢',
    emoji: '✨',
    reaction: '哈哈哈哈！好癢喔太好玩了！',
    voice: '哈哈哈哈，好癢喔真好玩！',
    bg: 'bg-[#E5F2FF]',
    border: 'border-[#8CC5FA]',
    shadow: 'shadow-[0_4px_0_#66A7E3]',
  },
];

const MAX_FULLNESS = 5;

function pickRandomTarget(exclude?: WantedTarget): WantedTarget {
  const wantPlay = Math.random() < 0.32;
  if (wantPlay) {
    const excludedAction = exclude?.type === 'play' ? exclude.action : undefined;
    const pool = PLAY_ACTIONS.map((a) => a.id).filter((id) => id !== excludedAction);
    return {
      type: 'play',
      action: pool[Math.floor(Math.random() * pool.length)],
    };
  }
  const excludedFood = exclude?.type === 'food' ? exclude.food : undefined;
  const pool = FOODS.map((f) => f.id).filter((id) => id !== excludedFood);
  return {
    type: 'food',
    food: pool[Math.floor(Math.random() * pool.length)],
  };
}

export const FeedingGame: React.FC<FeedingGameProps> = ({
  mode,
  onHome,
  bestScore,
  onScoreUpdate,
  outfit,
}) => {
  const [mood, setMood] = useState<CapyMood>('idle');
  const [fullness, setFullness] = useState(0);
  const [isSatisfied, setIsSatisfied] = useState(false);
  const [score, setScore] = useState(0);
  const [wantedTarget, setWantedTarget] = useState<WantedTarget>(() => ({
    type: 'food',
    food: FOODS[Math.floor(Math.random() * FOODS.length)].id,
  }));
  const [hearts, setHearts] = useState<number[]>([]);
  const [shakeCap, setShakeCap] = useState(false);
  const [activePlay, setActivePlay] = useState<PlayActionId | null>(null);
  const [reactionText, setReactionText] = useState<string | null>(null);

  const [dragging, setDragging] = useState<{
    food: FoodId;
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);
  const [nearMouth, setNearMouth] = useState(false);

  const mouthZoneRef = useRef<HTMLDivElement | null>(null);
  const moodTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastVoiceAtRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
      if (playTimeoutRef.current) clearTimeout(playTimeoutRef.current);
      if (reactionTimeoutRef.current) clearTimeout(reactionTimeoutRef.current);
    };
  }, []);

  const showReaction = (text: string, durationMs = 1500) => {
    if (reactionTimeoutRef.current) clearTimeout(reactionTimeoutRef.current);
    setReactionText(text);
    reactionTimeoutRef.current = setTimeout(() => {
      setReactionText(null);
    }, durationMs);
  };

  const speakThrottled = (text: string, force = false) => {
    const now = Date.now();
    if (!force && now - lastVoiceAtRef.current < 1900) return;
    lastVoiceAtRef.current = now;
    void speakZh(text);
  };

  const isPointNearMouth = (clientX: number, clientY: number): boolean => {
    const el = mouthZoneRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.52;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    return dist <= Math.max(rect.width * 0.65, 115);
  };

  const spawnHearts = (count: number) => {
    const ids = Array.from({ length: count }, (_, i) => Date.now() + i + Math.random());
    setHearts((prev) => [...prev.slice(-8), ...ids]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((id) => !ids.includes(id)));
    }, 1350);
  };

  const triggerSatisfiedCelebration = (source: 'eat' | 'play') => {
    if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
    setFullness(MAX_FULLNESS);
    setIsSatisfied(true);
    setMood('laughing');
    playHappyChime();
    playCapybaraLaugh();
    spawnHearts(7);
    const bubble =
      source === 'eat' ? '吃飽飽又開心！超級滿足♡' : '被摸得好幸福！好滿足喔哈哈哈～';
    showReaction(bubble, 2400);
    speakThrottled(
      source === 'eat'
        ? '吃飽飽囉，好滿足好幸福！哈哈哈哈！'
        : '最喜歡和你抱抱摸摸了，真的好滿足喔！',
      true
    );

    moodTimeoutRef.current = setTimeout(() => {
      setMood('idle');
      setFullness(0);
      setIsSatisfied(false);
    }, 2500);
  };

  const advanceEasyFullness = (source: 'eat' | 'play', reaction: string, voice?: string) => {
    const nextFull = Math.min(MAX_FULLNESS, fullness + 1);
    if (nextFull >= MAX_FULLNESS && !isSatisfied) {
      triggerSatisfiedCelebration(source);
      return true;
    }
    if (!isSatisfied) {
      setFullness(nextFull);
    }
    showReaction(reaction, 1450);
    if (voice) speakThrottled(voice);
    return false;
  };

  const feedCapybara = (food: FoodId) => {
    if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
    if (playTimeoutRef.current) clearTimeout(playTimeoutRef.current);
    setActivePlay(null);

    if (mode === 'challenge') {
      if (wantedTarget.type !== 'food' || wantedTarget.food !== food) {
        playSoftNudge();
        setShakeCap(true);
        setTimeout(() => setShakeCap(false), 450);
        return;
      }

      playMunch();
      setMood('eating');
      const nextScore = score + 1;
      setScore(nextScore);
      onScoreUpdate(nextScore);

      setTimeout(() => {
        playHappyChime();
        setMood('laughing');
        spawnHearts(4);
        showReaction('好好吃！真滿足～', 1200);
        setWantedTarget((prev) => pickRandomTarget(prev));
      }, 450);
      moodTimeoutRef.current = setTimeout(() => setMood('idle'), 1350);
      return;
    }

    playMunch();
    setMood('eating');
    const foodMeta = FOODS.find((f) => f.id === food);
    const foodDisplay = foodMeta ? `${foodMeta.label} ${foodMeta.enLabel}` : '點心';

    setTimeout(() => {
      const celebrated = advanceEasyFullness('eat', `${foodDisplay} 好好吃！好滿足～`);
      if (!celebrated) {
        playSparkle();
        setMood('happy');
        spawnHearts(2);
      }
    }, 450);

    if (fullness + 1 < MAX_FULLNESS) {
      moodTimeoutRef.current = setTimeout(() => {
        setMood('idle');
        setIsSatisfied(false);
      }, 1300);
    }
  };

  const handlePlayAction = (actionId: PlayActionId) => {
    const meta = PLAY_ACTIONS.find((a) => a.id === actionId);
    if (!meta) return;

    if (moodTimeoutRef.current) clearTimeout(moodTimeoutRef.current);
    if (playTimeoutRef.current) clearTimeout(playTimeoutRef.current);

    setActivePlay(actionId);
    setMood(actionId === 'hug' ? 'happy' : 'laughing');
    spawnHearts(actionId === 'hug' ? 5 : 4);

    if (actionId === 'hug') {
      playCapybaraVoice();
      playHappyChime();
    } else if (actionId === 'patHead') {
      playSparkle();
      setTimeout(() => playCapybaraLaugh(), 110);
    } else {
      playCapybaraLaugh();
    }

    if (mode === 'challenge') {
      if (wantedTarget.type === 'play' && wantedTarget.action === actionId) {
        const nextScore = score + 1;
        setScore(nextScore);
        onScoreUpdate(nextScore);
        showReaction(meta.reaction, 1400);
        speakThrottled(meta.voice);
        setTimeout(() => {
          playHappyChime();
          setWantedTarget((prev) => pickRandomTarget(prev));
        }, 500);
      } else {
        // Gentle positive reaction even if Capybara was dreaming of something else
        showReaction(meta.reaction, 1200);
      }

      playTimeoutRef.current = setTimeout(() => setActivePlay(null), 1350);
      moodTimeoutRef.current = setTimeout(() => setMood('idle'), 1450);
      return;
    }

    const celebrated = advanceEasyFullness('play', meta.reaction, meta.voice);
    playTimeoutRef.current = setTimeout(() => setActivePlay(null), 1450);
    if (!celebrated) {
      moodTimeoutRef.current = setTimeout(() => {
        setMood('idle');
        if (isSatisfied) {
          setIsSatisfied(false);
          setFullness(0);
        }
      }, 1550);
    }
  };

  const handleCapyDirectTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;
    // Top half pats the head, lower half rubs the belly!
    if (relY < 0.48) {
      handlePlayAction('patHead');
    } else {
      handlePlayAction('rubBelly');
    }
  };

  const handlePointerDown = (food: FoodId, e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    playPop(500);
    setDragging({
      food,
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    });
    setNearMouth(isPointNearMouth(e.clientX, e.clientY));
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    setDragging((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
    setNearMouth(isPointNearMouth(e.clientX, e.clientY));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    const droppedFood = dragging.food;
    const hit = isPointNearMouth(e.clientX, e.clientY);
    setDragging(null);
    setNearMouth(false);
    if (hit) {
      feedCapybara(droppedFood);
    }
  };

  const wantedFoodMeta =
    wantedTarget.type === 'food' ? FOODS.find((f) => f.id === wantedTarget.food) : null;
  const wantedPlayMeta =
    wantedTarget.type === 'play' ? PLAY_ACTIONS.find((a) => a.id === wantedTarget.action) : null;

  const isLaughingMotion =
    mood === 'laughing' || activePlay === 'rubBelly' || activePlay === 'tickle';

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#FFF3DF] via-[#FFEBD2] to-[#E2F4DC] flex flex-col justify-between overflow-x-hidden">
      <GameHeader
        onHome={onHome}
        mode={mode}
        score={score}
        bestScore={bestScore}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pb-4 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-3 lg:gap-8">
        {/* Left Zone (Mobile Top / Laptop Left): Satisfaction/Thought Bubble + Interactive Capybara + Play Buttons */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2 sm:gap-3 w-full">
          {/* Top Status: Challenge Thought Bubble or Easy Satisfaction Hearts */}
          <div className="min-h-16 sm:min-h-20 flex flex-col items-center justify-center gap-1">
            {mode === 'challenge' ? (
              <div className="relative bg-white border-4 border-[#FFCC80] rounded-[28px] px-4 sm:px-5 py-2 shadow-md flex items-center gap-2.5 animate-pop-in">
                {wantedFoodMeta ? (
                  <>
                    <FoodIcon id={wantedFoodMeta.id} className="w-11 h-11 sm:w-14 sm:h-14" />
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm sm:text-base font-black text-[#5C4033] whitespace-nowrap">
                        想吃{wantedFoodMeta.label}
                      </span>
                      <span className="text-xs font-bold text-[#8D6E63] whitespace-nowrap">
                        {wantedFoodMeta.enLabel}
                      </span>
                    </div>
                  </>
                ) : wantedPlayMeta ? (
                  <>
                    <span className="text-3xl sm:text-4xl leading-none" aria-hidden="true">
                      {wantedPlayMeta.emoji}
                    </span>
                    <span className="text-sm sm:text-base font-black text-[#5C4033] whitespace-nowrap">
                      想要{wantedPlayMeta.label}
                    </span>
                  </>
                ) : null}
                <div className="w-4 h-4 bg-white border-b-4 border-r-4 border-[#FFCC80] rotate-45 absolute -bottom-2.5 left-1/2 -translate-x-1/2" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex items-center gap-2 sm:gap-2.5 bg-white/85 border-3 rounded-full px-4 sm:px-5 py-1.5 sm:py-2 shadow-sm transition-colors ${
                    isSatisfied ? 'border-[#FFB56B] bg-[#FFF8DC]' : 'border-[#FFD0D6]'
                  }`}
                >
                  {Array.from({ length: MAX_FULLNESS }).map((_, idx) => {
                    const filled = idx < fullness;
                    return (
                      <svg
                        key={idx}
                        viewBox="0 0 32 32"
                        className={`w-6 h-6 sm:w-8 sm:h-8 transition-transform duration-200 ${
                          filled ? 'scale-110' : 'scale-95 opacity-35'
                        }`}
                      >
                        <path
                          d="M16 28 C6 20, 3 13, 8 8 C11 5, 15 7, 16 10 C17 7, 21 5, 24 8 C29 13, 26 20, 16 28 Z"
                          fill={filled ? '#FF6B8B' : '#E0C7C7'}
                        />
                      </svg>
                    );
                  })}
                  <span className="text-xs sm:text-sm font-black text-[#8D5A3C] whitespace-nowrap pl-0.5">
                    {isSatisfied ? '好滿足！' : '滿足度'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Capybara Stage (Drop Food + Tap Head/Belly directly!) */}
          <div
            ref={mouthZoneRef}
            onClick={handleCapyDirectTap}
            title="點點頭摸摸頭、點點肚子會哈哈笑喔！"
            className={`relative flex items-center justify-center rounded-full p-2 sm:p-4 select-none transition-transform duration-150 ${
              nearMouth ? 'scale-105 bg-[#FFF8E7]/70 ring-8 ring-[#FFD166]/60' : ''
            } ${activePlay === 'hug' ? 'bg-[#FFEAF1]/75 ring-8 ring-[#FF9BB5]/50 animate-hug-squeeze' : ''} ${
              isSatisfied ? 'ring-8 ring-[#FFE082]/70 bg-[#FFF9E2]/65' : ''
            } ${shakeCap ? 'animate-wobble' : ''}`}
          >
            {/* Floating Reaction Speech Bubble */}
            {reactionText && (
              <div
                key={reactionText}
                className="pointer-events-none absolute -top-2 sm:-top-3 z-40 bg-white/95 border-3 border-[#FFB58A] rounded-2xl px-3.5 py-1 shadow-md animate-pop-in"
              >
                <span className="text-xs sm:text-sm font-black text-[#5C4033] whitespace-nowrap">
                  {reactionText}
                </span>
              </div>
            )}

            {/* Floating Hearts */}
            {hearts.map((id, idx) => (
              <div
                key={id}
                style={{ left: `${22 + ((idx * 15) % 56)}%`, top: '14%' }}
                className="pointer-events-none absolute z-30 animate-heart-rise"
              >
                <svg viewBox="0 0 32 32" className="w-8 h-8 sm:w-9 sm:h-9">
                  <path
                    d="M16 28 C6 20, 3 13, 8 8 C11 5, 15 7, 16 10 C17 7, 21 5, 24 8 C29 13, 26 20, 16 28 Z"
                    fill={idx % 2 === 0 ? '#FF6B8B' : '#FFB703'}
                  />
                </svg>
              </div>
            ))}

            {/* Animated Patting Hand Overlay (Head) */}
            {activePlay === 'patHead' && (
              <div className="pointer-events-none absolute top-1 sm:top-2 left-1/2 -translate-x-1/2 z-40 animate-hand-pat">
                <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow">
                  <path
                    d="M18 32 C16 24, 22 18, 28 22 L30 14 C31 10, 37 10, 38 15 L39 22 C43 19, 49 23, 47 29 L46 39 C45 47, 38 52, 29 52 C21 52, 16 45, 18 32 Z"
                    fill="#FFE2C4"
                    stroke="#5C4033"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="18" r="3" fill="#FFD166" />
                  <circle cx="52" cy="16" r="3.5" fill="#FF8FAB" />
                </svg>
              </div>
            )}

            {/* Animated Rubbing Hand Overlay (Belly) */}
            {activePlay === 'rubBelly' && (
              <div className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 z-40 animate-hand-rub">
                <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow">
                  <path
                    d="M18 32 C16 24, 22 18, 28 22 L30 14 C31 10, 37 10, 38 15 L39 22 C43 19, 49 23, 47 29 L46 39 C45 47, 38 52, 29 52 C21 52, 16 45, 18 32 Z"
                    fill="#FFE2C4"
                    stroke="#5C4033"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  <path d="M8 32 Q12 24 16 32" fill="none" stroke="#FF8FAB" strokeWidth="3" strokeLinecap="round" />
                  <path d="M48 32 Q52 24 56 32" fill="none" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
            )}

            {/* Cozy Hugging Arms Overlay */}
            {activePlay === 'hug' && (
              <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-between px-1 sm:px-2">
                <svg viewBox="0 0 60 120" className="w-10 h-24 sm:w-12 sm:h-28 drop-shadow-sm">
                  <path
                    d="M8 22 C28 32, 42 52, 34 74 C28 88, 12 92, 6 82"
                    fill="#FFD3B6"
                    stroke="#5C4033"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
                <svg viewBox="0 0 60 120" className="w-10 h-24 sm:w-12 sm:h-28 drop-shadow-sm">
                  <path
                    d="M52 22 C32 32, 18 52, 26 74 C32 88, 48 92, 54 82"
                    fill="#FFD3B6"
                    stroke="#5C4033"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}

            {/* Tickle Sparkles Overlay */}
            {activePlay === 'tickle' && (
              <div className="pointer-events-none absolute inset-0 z-30">
                <span className="absolute left-3 top-1/2 text-2xl animate-bounce">✨</span>
                <span className="absolute right-3 top-1/2 text-2xl animate-bounce">🎵</span>
              </div>
            )}

            <div className={isLaughingMotion ? 'animate-capy-laugh' : ''}>
              <CapybaraAvatar
                mood={nearMouth ? 'yawning' : mood}
                outfit={outfit}
                className="w-40 h-40 sm:w-52 sm:h-52 lg:w-64 lg:h-64 drop-shadow-md cursor-pointer"
              />
            </div>
          </div>

          {/* Playful Interaction Bar: 抱抱 / 摸摸頭 / 摸肚子 / 搔癢癢 */}
          <div className="w-full max-w-md grid grid-cols-4 gap-2 sm:gap-2.5 pt-1">
            {PLAY_ACTIONS.map((action) => {
              const isActive = activePlay === action.id;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handlePlayAction(action.id)}
                  aria-label={action.label}
                  className={`min-h-[54px] sm:min-h-[64px] rounded-2xl border-3 ${action.bg} ${action.border} ${action.shadow} px-1.5 py-2 flex flex-col items-center justify-center gap-0.5 active:translate-y-1 transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                    isActive ? 'scale-105 ring-4 ring-white/80' : 'hover:scale-[1.03]'
                  }`}
                >
                  <span className="text-xl sm:text-2xl leading-none" aria-hidden="true">
                    {action.emoji}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-[#5C4033] whitespace-nowrap">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs font-bold text-[#8D6E63] text-center">
            也可以直接點卡皮巴拉的頭或肚子喔！
          </p>
        </div>

        {/* Right Zone (Mobile Bottom / Laptop Right): 12-Food Picnic Board */}
        <div className="lg:col-span-7 w-full max-w-xl lg:max-w-none bg-[#FFFDF7]/92 border-4 border-[#F5CBA7] rounded-[34px] p-3 sm:p-5 shadow-[0_8px_0_#E6B08A]">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3.5 lg:gap-4">
            {FOODS.map((food) => {
              const isBeingDragged = dragging?.food === food.id;
              return (
                <div
                  key={food.id}
                  onPointerDown={(e) => handlePointerDown(food.id, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  role="button"
                  aria-label={`拖曳${food.label} ${food.enLabel} 給卡皮巴拉吃`}
                  className={`min-h-[88px] sm:min-h-[112px] lg:min-h-[126px] rounded-[20px] sm:rounded-[24px] border-3 ${food.bg} ${food.border} shadow-sm px-1.5 py-1.5 sm:py-2.5 flex flex-col items-center justify-center gap-0.5 sm:gap-1 cursor-grab active:cursor-grabbing touch-none select-none transition-transform duration-150 ${
                    isBeingDragged ? 'opacity-40 scale-95' : 'hover:scale-105'
                  }`}
                >
                  <FoodIcon id={food.id} className="w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 pointer-events-none shrink-0" />
                  <div className="flex flex-col items-center leading-tight pointer-events-none w-full">
                    <span className="text-xs sm:text-sm font-black text-[#5C4033] whitespace-nowrap">
                      {food.label}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#8D6E63] whitespace-nowrap truncate max-w-full">
                      {food.enLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {dragging && (
        <div
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.22)',
          }}
          className="fixed z-50 pointer-events-none drop-shadow-xl"
        >
          <FoodIcon id={dragging.food} className="w-24 h-24" />
        </div>
      )}
    </div>
  );
};
