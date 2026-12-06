import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Droplets,
  Music,
  Pause,
  Play,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { FoodId, GameMode } from '../types';
import { FoodIcon } from '../components/AnimalIcons';
import { CapybaraAvatar, CapyMood } from '../components/CapybaraAvatar';
import { GameHeader } from '../components/GameHeader';
import {
  playBubble,
  playCapybaraLaugh,
  playHappyChime,
  playPop,
  playSparkle,
  startOnsenAmbience,
  stopOnsenAmbience,
} from '../utils/sound';

interface OnsenStackGameProps {
  mode: GameMode;
  onHome: () => void;
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

const COLS = 3;
const MAX_ROWS = 5;
const DEFAULT_YT_ID = '40VIYD5CxI4';

type FruitType = Extract<FoodId, 'orange' | 'watermelon' | 'strawberry' | 'apple' | 'blueberry'>;

const FRUITS: Array<{ id: FruitType; label: string; bg: string; border: string }> = [
  { id: 'orange', label: '橘子', bg: 'bg-[#FFF0D6]', border: 'border-[#FFA64D]' },
  { id: 'watermelon', label: '西瓜', bg: 'bg-[#FFE4E8]', border: 'border-[#FF7B7B]' },
  { id: 'strawberry', label: '草莓', bg: 'bg-[#FFE6EE]', border: 'border-[#FF6B93]' },
  { id: 'apple', label: '蘋果', bg: 'bg-[#FFE2E2]', border: 'border-[#FF6363]' },
  { id: 'blueberry', label: '藍莓', bg: 'bg-[#E5ECFF]', border: 'border-[#6E8CF0]' },
];

interface CellFruit {
  uid: number;
  type: FruitType;
  justLanded?: boolean;
  clearing?: boolean;
}

interface BurstEffect {
  id: number;
  col: number;
  row: number;
  text?: string;
}

function randomFruit(mode: GameMode): FruitType {
  // Easy mode uses 4 super bright fruits for frequent cheerful matches; Challenge uses 5
  const pool = mode === 'easy' ? FRUITS.slice(0, 4) : FRUITS;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function findMatchedLines(grid: CellFruit[][]): {
  matchedKeys: Set<string>;
  lineCount: number;
} {
  const matchedKeys = new Set<string>();
  let lineCount = 0;

  const getType = (c: number, r: number): FruitType | null => {
    return grid[c]?.[r]?.type ?? null;
  };

  // 1. Horizontal lines (col 0, 1, 2 at same row)
  for (let r = 0; r < MAX_ROWS; r++) {
    const t0 = getType(0, r);
    const t1 = getType(1, r);
    const t2 = getType(2, r);
    if (t0 && t0 === t1 && t1 === t2) {
      lineCount += 1;
      matchedKeys.add(`0-${r}`);
      matchedKeys.add(`1-${r}`);
      matchedKeys.add(`2-${r}`);
    }
  }

  // 2. Vertical lines (3 consecutive rows in same column)
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= MAX_ROWS - 3; r++) {
      const t0 = getType(c, r);
      const t1 = getType(c, r + 1);
      const t2 = getType(c, r + 2);
      if (t0 && t0 === t1 && t1 === t2) {
        lineCount += 1;
        matchedKeys.add(`${c}-${r}`);
        matchedKeys.add(`${c}-${r + 1}`);
        matchedKeys.add(`${c}-${r + 2}`);
      }
    }
  }

  // 3. Diagonal lines across the 3 columns
  for (let r = 0; r <= MAX_ROWS - 3; r++) {
    // Bottom-left to top-right
    const a0 = getType(0, r);
    const a1 = getType(1, r + 1);
    const a2 = getType(2, r + 2);
    if (a0 && a0 === a1 && a1 === a2) {
      lineCount += 1;
      matchedKeys.add(`0-${r}`);
      matchedKeys.add(`1-${r + 1}`);
      matchedKeys.add(`2-${r + 2}`);
    }

    // Top-left to bottom-right
    const b0 = getType(0, r + 2);
    const b1 = getType(1, r + 1);
    const b2 = getType(2, r);
    if (b0 && b0 === b1 && b1 === b2) {
      lineCount += 1;
      matchedKeys.add(`0-${r + 2}`);
      matchedKeys.add(`1-${r + 1}`);
      matchedKeys.add(`2-${r}`);
    }
  }

  return { matchedKeys, lineCount };
}

export const OnsenStackGame: React.FC<OnsenStackGameProps> = ({
  mode,
  onHome,
  bestScore,
  onScoreUpdate,
}) => {
  const [columns, setColumns] = useState<CellFruit[][]>([[], [], []]);
  const [currentFruit, setCurrentFruit] = useState<FruitType>(() => randomFruit(mode));
  const [nextFruit, setNextFruit] = useState<FruitType>(() => randomFruit(mode));
  const [droppingCol, setDroppingCol] = useState<number | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  const [score, setScore] = useState(0);
  const [capyMood, setCapyMood] = useState<CapyMood>('bathing');
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [boardFull, setBoardFull] = useState(false);

  // Audio & Music controls
  const [waterOn, setWaterOn] = useState(true);
  const [waterStarted, setWaterStarted] = useState(false);
  const [showMusicPanel, setShowMusicPanel] = useState(false);
  const [musicSource, setMusicSource] = useState<'youtube' | 'custom'>('youtube');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string>('');

  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const scoreRef = useRef(0);
  const resolveTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    resolveTimersRef.current.forEach((t) => clearTimeout(t));
    resolveTimersRef.current = [];
  };

  // Start water ambience on unmount cleanup
  useEffect(() => {
    return () => {
      clearTimers();
      stopOnsenAmbience();
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
    };
  }, [customAudioUrl]);

  const ensureWaterStarted = useCallback(() => {
    if (waterOn && !waterStarted) {
      startOnsenAmbience();
      setWaterStarted(true);
    }
  }, [waterOn, waterStarted]);

  const toggleWaterAmbience = () => {
    playPop(500);
    if (waterOn) {
      setWaterOn(false);
      setWaterStarted(false);
      stopOnsenAmbience();
    } else {
      setWaterOn(true);
      startOnsenAmbience();
      setWaterStarted(true);
    }
  };

  // Toggle built-in YouTube or Custom Audio playback
  const toggleMusicPlayback = () => {
    ensureWaterStarted();
    playPop(540);

    if (musicSource === 'custom' && customAudioRef.current) {
      if (musicPlaying) {
        customAudioRef.current.pause();
        setMusicPlaying(false);
      } else {
        customAudioRef.current.play().catch(() => {});
        setMusicPlaying(true);
      }
      return;
    }

    // YouTube IFrame postMessage API
    const nextPlay = !musicPlaying;
    setMusicPlaying(nextPlay);
    if (ytIframeRef.current?.contentWindow) {
      ytIframeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextPlay ? 'playVideo' : 'pauseVideo',
          args: '',
        }),
        '*'
      );
    }
  };

  const handleUploadMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    // Pause YouTube if playing
    if (ytIframeRef.current?.contentWindow) {
      ytIframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
        '*'
      );
    }

    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    setMusicSource('custom');
    setMusicPlaying(true);

    setTimeout(() => {
      if (customAudioRef.current) {
        customAudioRef.current.volume = 0.55;
        customAudioRef.current.play().catch(() => {});
      }
    }, 60);
  };

  const switchToBuiltInYoutube = () => {
    if (customAudioRef.current) {
      customAudioRef.current.pause();
    }
    setMusicSource('youtube');
    setMusicPlaying(true);
    setTimeout(() => {
      if (ytIframeRef.current?.contentWindow) {
        ytIframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: '' }),
          '*'
        );
      }
    }, 120);
  };

  const resetGame = useCallback(() => {
    clearTimers();
    setColumns([[], [], []]);
    setCurrentFruit(randomFruit(mode));
    setNextFruit(randomFruit(mode));
    setDroppingCol(null);
    setIsResolving(false);
    setBoardFull(false);
    setBursts([]);
    scoreRef.current = 0;
    setScore(0);
    setCapyMood('bathing');
  }, [mode]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  const spawnBurst = (col: number, row: number, text?: string) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-10), { id, col, row, text }]);
    const t = setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1150);
    resolveTimersRef.current.push(t);
  };

  const resolveMatches = (workingGrid: CellFruit[][]) => {
    const { matchedKeys, lineCount } = findMatchedLines(workingGrid);

    if (lineCount === 0) {
      setIsResolving(false);
      // Check if all 3 columns are full in Challenge mode
      const allFull = workingGrid.every((col) => col.length >= MAX_ROWS);
      if (mode === 'challenge' && allFull) {
        setBoardFull(true);
      }
      return;
    }

    setIsResolving(true);

    // Highlight clearing fruits + spawn bursts
    const markedGrid = workingGrid.map((col, c) =>
      col.map((cell, r) =>
        matchedKeys.has(`${c}-${r}`) ? { ...cell, clearing: true } : cell
      )
    );
    setColumns(markedGrid);

    Array.from(matchedKeys).forEach((key, index) => {
      const [cStr, rStr] = key.split('-');
      spawnBurst(
        Number(cStr),
        Number(rStr),
        index === 0 ? `+${lineCount * 5} 哈哈哈!` : undefined
      );
    });

    // +5 points per matched line + Capybara laughs!
    const points = lineCount * 5;
    scoreRef.current += points;
    setScore(scoreRef.current);
    onScoreUpdate(scoreRef.current);

    setCapyMood('laughing');
    playCapybaraLaugh();
    playSparkle();
    if (lineCount >= 2) {
      playHappyChime();
    }

    const t1 = setTimeout(() => {
      // Remove matched fruits and let upper fruits drop down
      const collapsedGrid = markedGrid.map((col, c) =>
        col.filter((_, r) => !matchedKeys.has(`${c}-${r}`))
      );
      setColumns(collapsedGrid);

      const t2 = setTimeout(() => {
        // Check for chain reactions
        const nextCheck = findMatchedLines(collapsedGrid);
        if (nextCheck.lineCount > 0) {
          resolveMatches(collapsedGrid);
        } else {
          setIsResolving(false);
          const tMood = setTimeout(() => setCapyMood('bathing'), 650);
          resolveTimersRef.current.push(tMood);
        }
      }, 280);
      resolveTimersRef.current.push(t2);
    }, 420);

    resolveTimersRef.current.push(t1);
  };

  const handleDropInColumn = (colIdx: number) => {
    ensureWaterStarted();
    if (isResolving || droppingCol !== null || boardFull) return;

    const col = columns[colIdx];
    if (mode === 'challenge' && col.length >= MAX_ROWS) {
      playPop(300);
      return;
    }

    setDroppingCol(colIdx);
    playBubble();

    const t = setTimeout(() => {
      setDroppingCol(null);

      // In Easy Mode, if column is already at MAX_ROWS, gently pop the bottom-most item so kids never get stuck
      const baseCol =
        mode === 'easy' && col.length >= MAX_ROWS ? col.slice(1) : [...col];

      const newPiece: CellFruit = {
        uid: Date.now() + Math.random(),
        type: currentFruit,
        justLanded: true,
      };

      const nextGrid = columns.map((c, idx) =>
        idx === colIdx ? [...baseCol, newPiece] : c
      );
      setColumns(nextGrid);

      // Advance fruit queue
      setCurrentFruit(nextFruit);
      setNextFruit(randomFruit(mode));

      // Clear landing squash flag
      const tSquash = setTimeout(() => {
        setColumns((prev) =>
          prev.map((c) => c.map((cell) => ({ ...cell, justLanded: false })))
        );
      }, 220);
      resolveTimersRef.current.push(tSquash);

      // Check 3-in-a-row (horizontal, vertical, diagonal)
      resolveMatches(nextGrid);
    }, 150);

    resolveTimersRef.current.push(t);
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#FFEBD9] via-[#FFF4DF] to-[#D9F2F7] flex flex-col justify-between overflow-x-hidden">
      <GameHeader
        onHome={() => {
          stopOnsenAmbience();
          onHome();
        }}
        mode={mode}
        score={score}
        bestScore={bestScore}
        rightSlot={
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Show score pill in Easy Mode too so +5 match points are clearly visible */}
            {mode === 'easy' && (
              <div className="flex items-center gap-1.5 bg-[#FFFDF7] border-3 border-[#F9D98C] rounded-2xl px-2.5 sm:px-3 py-1 sm:py-1.5 shadow-sm">
                <svg viewBox="0 0 32 32" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
                  <polygon
                    points="16,3 20,11 29,12 22.5,18.5 24,27.5 16,23 8,27.5 9.5,18.5 3,12 12,11"
                    fill="#FFB703"
                    stroke="#E08E00"
                    strokeWidth="2"
                  />
                </svg>
                <span className="text-lg sm:text-xl font-black tabular-nums text-[#5C4033]">{score}</span>
              </div>
            )}

            {/* Flowing Water Ambience Toggle */}
            <button
              type="button"
              onClick={toggleWaterAmbience}
              aria-label={waterOn ? '關閉溫泉流水聲' : '開啟溫泉流水聲'}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border-3 flex items-center justify-center shadow-sm active:scale-95 transition-colors ${
                waterOn
                  ? 'bg-[#DDF7FA] border-[#7CD8E0] text-[#1D7A85]'
                  : 'bg-[#FFFDF7] border-[#E2E8F0] text-[#94A3B8]'
              }`}
              title="溫泉流水聲"
            >
              <Droplets className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Music Box Button (mobile / tablet toggle) */}
            <button
              type="button"
              onClick={() => {
                ensureWaterStarted();
                playPop(540);
                setShowMusicPanel((v) => !v);
              }}
              aria-label="溫泉背景音樂設定"
              className={`lg:hidden w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border-3 flex items-center justify-center shadow-sm active:scale-95 transition-colors ${
                musicPlaying
                  ? 'bg-[#FFE5D4] border-[#FF8A5B] text-[#D9673B]'
                  : 'bg-[#FFFDF7] border-[#F5CBA7] text-[#8D6E63]'
              }`}
              title="背景音樂"
            >
              <Music className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <button
              type="button"
              onClick={resetGame}
              aria-label="重新開始"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#FFFDF7] border-3 border-[#F5CBA7] text-[#8D6E63] flex items-center justify-center shadow-sm active:scale-95"
            >
              <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        }
      />

      {/* Hidden Custom Uploaded Audio Element */}
      {customAudioUrl && (
        <audio ref={customAudioRef} src={customAudioUrl} loop />
      )}

      {/* Adaptive Grid Container: 1 col on mobile/tablet, 2 cols on laptop */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-end lg:items-center gap-4 lg:gap-7 max-w-6xl mx-auto w-full px-3 sm:px-6 pb-4">
        {/* Right Column on Laptop (Music Box Panel + Legend); Collapsible Drawer on Mobile */}
        <aside
          className={`lg:col-span-5 lg:col-start-8 lg:row-start-1 w-full flex flex-col gap-4 ${
            showMusicPanel
              ? 'block'
              : 'sr-only lg:not-sr-only lg:static lg:w-auto lg:h-auto lg:overflow-visible'
          }`}
        >
          {/* Music Box Panel (YouTube Default 40VIYD5CxI4 + Custom File Upload + Water Ambience) */}
          <div className="w-full max-w-md mx-auto lg:max-w-none bg-[#FFFDF7] border-4 border-[#F5CBA7] rounded-[28px] p-3.5 sm:p-4 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm sm:text-base font-black text-[#5C4033]">
                溫泉音樂盒（含療癒流水聲）
              </span>
              <button
                type="button"
                onClick={() => setShowMusicPanel(false)}
                className="lg:hidden w-8 h-8 rounded-full bg-[#FFE5D4] text-[#5C4033] flex items-center justify-center"
                aria-label="收起音樂盒"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleMusicPlayback}
                className={`px-3.5 h-11 rounded-2xl font-bold text-sm flex items-center gap-1.5 border-2 transition-all ${
                  musicPlaying
                    ? 'bg-[#FF8A5B] border-[#E06A3E] text-white'
                    : 'bg-[#FFF5E6] border-[#F5CBA7] text-[#5C4033]'
                }`}
              >
                {musicPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>
                  {musicPlaying
                    ? '暫停音樂'
                    : musicSource === 'youtube'
                      ? '播放預設音樂'
                      : '播放自訂音樂'}
                </span>
              </button>

              <label className="px-3.5 h-11 rounded-2xl bg-[#DCF5E4] border-2 border-[#8AD1A3] text-[#35633E] font-bold text-sm flex items-center gap-1.5 cursor-pointer active:scale-95">
                <Upload className="w-4 h-4" />
                <span>上傳音樂檔</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleUploadMusic}
                  className="hidden"
                />
              </label>

              {musicSource === 'custom' && (
                <button
                  type="button"
                  onClick={switchToBuiltInYoutube}
                  className="px-3 h-11 rounded-2xl bg-[#E5F2FF] border-2 border-[#8CC5FA] text-[#36648B] font-bold text-xs"
                >
                  切回預設音樂
                </button>
              )}
            </div>

            {musicSource === 'custom' && customAudioName && (
              <div className="text-xs font-bold text-[#7D665B] truncate">
                目前音樂：{customAudioName}
              </div>
            )}

            {/* Embedded Default YouTube Track (https://youtu.be/40VIYD5CxI4) */}
            {musicSource === 'youtube' && (
              <div className="rounded-2xl overflow-hidden border-2 border-[#F5E0B5] bg-black/5">
                <iframe
                  ref={ytIframeRef}
                  width="100%"
                  height="120"
                  src={`https://www.youtube.com/embed/${DEFAULT_YT_ID}?enablejsapi=1&loop=1&playlist=${DEFAULT_YT_ID}`}
                  title="溫泉背景音樂"
                  allow="autoplay; encrypted-media"
                  className="w-full block"
                />
              </div>
            )}
          </div>

          {/* Match-3 Visual Guide Card (Visible on Laptop) */}
          <div className="hidden lg:flex flex-col gap-2.5 bg-[#FFFDF7]/90 border-4 border-[#9EE3EA] rounded-[28px] p-4 shadow-md text-[#5C4033]">
            <div className="flex items-center justify-between">
              <span className="font-black text-base">溫泉水果消消樂</span>
              <span className="px-3 py-1 rounded-full bg-[#FFE680] text-xs font-black text-[#4A2E20]">
                3 連線 +5 分
              </span>
            </div>
            <p className="text-xs font-bold text-[#7D665B] leading-relaxed">
              點選頭頂三排格子放水果，橫排、直排或斜線湊滿 3 個一樣就會自動消除，卡皮巴拉還會開懷大笑喔！
            </p>
          </div>
        </aside>

        {/* Left Column on Laptop: Main Game Stage with Stationary Capybara */}
        <main className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col items-center justify-end w-full">
          {/* Next Fruit Queue Bar */}
          <div className="w-full max-w-md lg:max-w-lg flex items-center justify-between px-2 sm:px-4 mb-2">
            <button
              type="button"
              onClick={toggleMusicPlayback}
              className="h-10 sm:h-11 px-3 rounded-2xl bg-white/85 border-2 border-[#F5CBA7] text-xs font-bold text-[#5C4033] flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              {musicPlaying ? <Pause className="w-4 h-4 text-[#FF8A5B]" /> : <Play className="w-4 h-4 text-[#FF8A5B]" />}
              <span>{musicPlaying ? '音樂播放中' : '播背景音樂'}</span>
            </button>

            <div className="flex items-center gap-2 bg-white/92 border-3 border-[#F9D98C] rounded-3xl px-3 sm:px-4 py-1 sm:py-1.5 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-[#8D6E63]">下一個</span>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#FFF6DE] border-2 border-[#FFD166] flex items-center justify-center animate-pop-in">
                  <FoodIcon id={currentFruit} className="w-8 h-8 sm:w-10 sm:h-10" />
                </div>
              </div>
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FFFDF7] border-2 border-[#F0E0C8] flex items-center justify-center opacity-75">
                <FoodIcon id={nextFruit} className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
            </div>
          </div>

          {/* 3-Column Stack Zone Directly Above Capybara's Head (Capybara NEVER sinks!) */}
          <div className="relative w-full max-w-[315px] sm:max-w-[360px] lg:max-w-[390px] flex flex-col items-center justify-end">
            {/* 3 Columns Grid (Max 3 columns x 5 rows) */}
            <div className="relative z-30 w-full grid grid-cols-3 gap-2 sm:gap-2.5 px-2 sm:px-3 pb-1">
              {[0, 1, 2].map((colIdx) => {
                const colItems = columns[colIdx];
                const isDroppingHere = droppingCol === colIdx;

                return (
                  <button
                    key={colIdx}
                    type="button"
                    onClick={() => handleDropInColumn(colIdx)}
                    disabled={boardFull}
                    aria-label={`放在第 ${colIdx + 1} 排`}
                    className="relative h-[225px] sm:h-[275px] lg:h-[310px] rounded-[22px] sm:rounded-[26px] bg-white/30 hover:bg-white/50 border-3 border-dashed border-[#F5CBA7]/85 flex flex-col-reverse items-center justify-start p-1.5 sm:p-2 gap-0.5 sm:gap-1 transition-colors cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                  >
                    {/* Dropping preview animation at top of column */}
                    {isDroppingHere && (
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 animate-bounce z-40">
                        <FoodIcon id={currentFruit} className="w-10 h-10 sm:w-12 sm:h-12 drop-shadow" />
                      </div>
                    )}

                    {/* Stacked Fruits from Bottom (row 0) Upward */}
                    {colItems.map((cell, rowIdx) => {
                      const cellBursts = bursts.filter(
                        (b) => b.col === colIdx && b.row === rowIdx
                      );
                      return (
                        <div
                          key={cell.uid}
                          className={`relative w-10 h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13 flex items-center justify-center transition-all duration-200 ${
                            cell.clearing
                              ? 'scale-125 opacity-0 rotate-12'
                              : cell.justLanded
                                ? 'scale-x-125 scale-y-75'
                                : 'scale-100'
                          }`}
                        >
                          <FoodIcon
                            id={cell.type}
                            className="w-10 h-10 sm:w-12 sm:h-12 lg:w-13 lg:h-13 drop-shadow-sm"
                          />
                          {cellBursts.map((b) => (
                            <div
                              key={b.id}
                              className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center animate-heart-rise"
                            >
                              <span className="text-xl sm:text-2xl">✨</span>
                              {b.text && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FFD166] text-[#4A2E20] text-xs font-black whitespace-nowrap shadow">
                                  {b.text}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </button>
                );
              })}
            </div>

            {/* Stationary Capybara in Wooden Onsen Tub (NEVER moves down or sinks!) */}
            <div className="relative flex flex-col items-center justify-end w-full -mt-6 pointer-events-none">
              <div className="pointer-events-none absolute bottom-24 sm:bottom-28 left-8 w-3 h-10 rounded-full bg-white/65 blur-[2px] animate-steam-rise" />
              <div
                style={{ animationDelay: '1.2s' }}
                className="pointer-events-none absolute bottom-28 sm:bottom-32 right-8 w-3 h-10 rounded-full bg-white/65 blur-[2px] animate-steam-rise"
              />

              <div className={`relative z-10 -mb-16 sm:-mb-20 transition-transform duration-150 ${capyMood === 'laughing' ? 'animate-bounce' : ''}`}>
                <CapybaraAvatar
                  mood={capyMood}
                  hideDefaultOrange
                  className="w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48"
                />
              </div>

              <div className="relative z-20 w-64 sm:w-76 lg:w-84 h-20 sm:h-24 rounded-b-[40px] sm:rounded-b-[46px] rounded-t-[18px] bg-gradient-to-b from-[#DDA373] to-[#BD7E4E] border-4 border-[#9E6438] shadow-[0_8px_0_#8B562E] overflow-hidden flex flex-col">
                <div className="w-full h-7 sm:h-8 bg-gradient-to-b from-[#A8EDF2] to-[#7CD8E0] border-b-4 border-[#F0D3B0] opacity-95" />
                <div className="flex-1 flex items-center justify-around px-6">
                  <div className="w-full h-1.5 rounded-full bg-[#9E6438]/35" />
                </div>
              </div>
            </div>

            {/* Replay Overlay if Challenge Board is Full */}
            {boardFull && (
              <div className="absolute inset-0 z-40 bg-white/35 backdrop-blur-[2px] rounded-[32px] flex items-center justify-center">
                <button
                  type="button"
                  onClick={resetGame}
                  aria-label="再玩一次"
                  className="animate-pop-in w-24 h-24 rounded-full bg-[#FF8A5B] border-4 border-white text-white shadow-[0_8px_0_#D9673B] active:translate-y-1 flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <RotateCcw className="w-11 h-11" strokeWidth={2.8} />
                </button>
              </div>
            )}
          </div>

          {/* Bottom Tray: Easy Mode lets kids also tap favorite fruit to swap; Challenge Mode shows big 3-Column Drop Buttons */}
          <div className="w-full max-w-md lg:max-w-lg bg-[#FFFDF7]/95 border-4 border-[#F5CBA7] rounded-[28px] sm:rounded-[30px] p-2 sm:p-2.5 shadow-[0_7px_0_#E6B08A] mt-2.5 sm:mt-3">
            {mode === 'easy' ? (
              <div className="grid grid-cols-4 gap-2">
                {FRUITS.slice(0, 4).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      ensureWaterStarted();
                      playPop(540);
                      setCurrentFruit(f.id);
                    }}
                    aria-label={`選取${f.label}`}
                    className={`h-14 sm:h-16 rounded-[18px] sm:rounded-[20px] border-3 ${f.bg} ${f.border} flex items-center justify-center transition-transform active:scale-95 ${
                      currentFruit === f.id ? 'ring-3 ring-[#FF8A5B] scale-105' : ''
                    }`}
                  >
                    <FoodIcon id={f.id} className="w-10 h-10 sm:w-12 sm:h-12" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {[0, 1, 2].map((colIdx) => (
                  <button
                    key={colIdx}
                    type="button"
                    onClick={() => handleDropInColumn(colIdx)}
                    disabled={boardFull || columns[colIdx].length >= MAX_ROWS}
                    className="h-12 sm:h-14 rounded-[18px] sm:rounded-[20px] bg-[#FFE5D4] border-3 border-[#FFB58A] text-[#5C4033] font-black text-sm sm:text-base shadow-[0_4px_0_#E6A57E] active:translate-y-0.5 disabled:opacity-45 flex items-center justify-center gap-1"
                  >
                    <span>⬇</span>
                    <span>第 {colIdx + 1} 排</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
