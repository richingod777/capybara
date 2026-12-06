import React, { useEffect, useState } from 'react';
import { Grid, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { AnimalId, FoodId, GameMode, NatureSymbolId } from '../types';
import { AnimalIcon, FoodIcon, NatureIcon } from '../components/AnimalIcons';
import { GameHeader } from '../components/GameHeader';
import { playHappyChime, playPop, playSoftNudge, playSparkle, speakZh } from '../utils/sound';

interface MemoryGameProps {
  mode: GameMode;
  onHome: () => void;
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type CardSymbol =
  | { kind: 'animal'; id: AnimalId }
  | { kind: 'food'; id: FoodId }
  | { kind: 'nature'; id: NatureSymbolId };

interface MemoryCard {
  uid: string;
  pairKey: string;
  symbol: CardSymbol;
  flipped: boolean;
  matched: boolean;
  isLuckyCenter?: boolean;
}

// 26 unique symbols (supports up to 7x7 = 24 pairs + 1 lucky center card)
const ALL_SYMBOLS: Array<{ pairKey: string; symbol: CardSymbol }> = [
  { pairKey: 'capybara', symbol: { kind: 'animal', id: 'capybara' } },
  { pairKey: 'watermelon', symbol: { kind: 'food', id: 'watermelon' } },
  { pairKey: 'duck', symbol: { kind: 'animal', id: 'duck' } },
  { pairKey: 'orange', symbol: { kind: 'food', id: 'orange' } },
  { pairKey: 'rabbit', symbol: { kind: 'animal', id: 'rabbit' } },
  { pairKey: 'carrot', symbol: { kind: 'food', id: 'carrot' } },
  { pairKey: 'turtle', symbol: { kind: 'animal', id: 'turtle' } },
  { pairKey: 'monkey', symbol: { kind: 'animal', id: 'monkey' } },
  { pairKey: 'bird', symbol: { kind: 'animal', id: 'bird' } },
  { pairKey: 'frog', symbol: { kind: 'animal', id: 'frog' } },
  { pairKey: 'cat', symbol: { kind: 'animal', id: 'cat' } },
  { pairKey: 'strawberry', symbol: { kind: 'food', id: 'strawberry' } },
  { pairKey: 'apple', symbol: { kind: 'food', id: 'apple' } },
  { pairKey: 'banana', symbol: { kind: 'food', id: 'banana' } },
  { pairKey: 'corn', symbol: { kind: 'food', id: 'corn' } },
  { pairKey: 'lettuce', symbol: { kind: 'food', id: 'lettuce' } },
  { pairKey: 'pumpkin', symbol: { kind: 'food', id: 'pumpkin' } },
  { pairKey: 'blueberry', symbol: { kind: 'food', id: 'blueberry' } },
  { pairKey: 'tomato', symbol: { kind: 'food', id: 'tomato' } },
  { pairKey: 'grass', symbol: { kind: 'food', id: 'grass' } },
  { pairKey: 'sun', symbol: { kind: 'nature', id: 'sun' } },
  { pairKey: 'moon', symbol: { kind: 'nature', id: 'moon' } },
  { pairKey: 'star', symbol: { kind: 'nature', id: 'star' } },
  { pairKey: 'sakura', symbol: { kind: 'nature', id: 'sakura' } },
  { pairKey: 'shell', symbol: { kind: 'nature', id: 'shell' } },
  { pairKey: 'mushroom', symbol: { kind: 'nature', id: 'mushroom' } },
];

function createDeck(rows: number, cols: number): MemoryCard[] {
  const total = rows * cols;
  const hasOddCenter = total % 2 === 1;
  const pairCount = Math.floor(total / 2);

  const chosen = [...ALL_SYMBOLS].sort(() => Math.random() - 0.5).slice(0, pairCount);
  const deck: MemoryCard[] = [];
  chosen.forEach((item) => {
    deck.push({
      uid: `${item.pairKey}-a-${Math.random()}`,
      pairKey: item.pairKey,
      symbol: item.symbol,
      flipped: false,
      matched: false,
    });
    deck.push({
      uid: `${item.pairKey}-b-${Math.random()}`,
      pairKey: item.pairKey,
      symbol: item.symbol,
      flipped: false,
      matched: false,
    });
  });

  const shuffled = deck.sort(() => Math.random() - 0.5);
  if (hasOddCenter) {
    const centerIdx = Math.floor(total / 2);
    shuffled.splice(centerIdx, 0, {
      uid: `lucky-center-${Math.random()}`,
      pairKey: 'lucky-capybara',
      symbol: { kind: 'animal', id: 'capybara' },
      flipped: true,
      matched: true,
      isLuckyCenter: true,
    });
  }
  return shuffled;
}

const PRESETS: Array<{ rows: number; cols: number; label: string }> = [
  { rows: 2, cols: 2, label: '2×2' },
  { rows: 2, cols: 4, label: '2×4' },
  { rows: 4, cols: 4, label: '4×4' },
  { rows: 6, cols: 6, label: '6×6' },
  { rows: 7, cols: 7, label: '7×7' },
];

export const MemoryGame: React.FC<MemoryGameProps> = ({
  mode,
  onHome,
  bestScore,
  onScoreUpdate,
}) => {
  const [rows, setRows] = useState<number>(mode === 'easy' ? 2 : 4);
  const [cols, setCols] = useState<number>(mode === 'easy' ? 2 : 4);
  const [showSizePicker, setShowSizePicker] = useState(false);

  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck(rows, cols));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    const nextR = mode === 'easy' ? 2 : 4;
    const nextC = mode === 'easy' ? 2 : 4;
    setRows(nextR);
    setCols(nextC);
  }, [mode]);

  useEffect(() => {
    setCards(createDeck(rows, cols));
    setSelectedIds([]);
    setLocked(false);
    setWon(false);
  }, [rows, cols]);

  const resetGame = () => {
    playPop(520);
    setCards(createDeck(rows, cols));
    setSelectedIds([]);
    setLocked(false);
    setWon(false);
  };

  const applyGridSize = (nextR: number, nextC: number) => {
    playPop(560);
    setRows(Math.max(2, Math.min(7, nextR)));
    setCols(Math.max(2, Math.min(7, nextC)));
  };

  const handleCardTap = (uid: string) => {
    if (locked || won) return;
    const tapped = cards.find((c) => c.uid === uid);
    if (!tapped) return;
    if (tapped.isLuckyCenter) {
      playSparkle();
      return;
    }
    if (tapped.flipped || tapped.matched) return;

    playPop(540);
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelected = [...selectedIds, uid];
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setLocked(true);
      const [firstId, secondId] = nextSelected;
      const first = updated.find((c) => c.uid === firstId)!;
      const second = updated.find((c) => c.uid === secondId)!;

      if (first.pairKey === second.pairKey) {
        setTimeout(() => {
          playSparkle();
          setCards((prev) => {
            const nextCards = prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
            );
            const allDone = nextCards.every((c) => c.matched);
            if (allDone) {
              setWon(true);
              playHappyChime();
              speakZh('哇！全部配對成功囉！');
              if (mode === 'challenge') {
                const earned = Math.max(1, Math.floor((rows * cols) / 6));
                setScore((s) => {
                  const ns = s + earned;
                  onScoreUpdate(ns);
                  return ns;
                });
              }
            }
            return nextCards;
          });
          setSelectedIds([]);
          setLocked(false);
        }, 280);
      } else {
        setTimeout(() => {
          playSoftNudge();
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
            )
          );
          setSelectedIds([]);
          setLocked(false);
        }, 820);
      }
    }
  };

  const maxDim = Math.max(rows, cols);
  const iconSizeClass =
    cols >= 7
      ? 'w-7 h-7 sm:w-10 sm:h-10 lg:w-12 lg:h-12'
      : cols >= 6
        ? 'w-8 h-8 sm:w-11 sm:h-11 lg:w-13 lg:h-13'
        : cols >= 4
          ? 'w-11 h-11 sm:w-15 sm:h-15 lg:w-18 lg:h-18'
          : 'w-18 h-18 sm:w-22 sm:h-22 lg:w-26 lg:h-26';

  const cardRadiusClass =
    cols >= 6 ? 'rounded-[12px] sm:rounded-[18px] lg:rounded-[20px]' : 'rounded-[20px] sm:rounded-[26px]';
  const gridGapClass = cols >= 6 ? 'gap-1.5 sm:gap-2.5 lg:gap-3' : 'gap-2.5 sm:gap-4 lg:gap-5';
  const boardMaxWidth =
    cols <= 2
      ? 'max-w-[min(86vw,330px)] sm:max-w-[380px] lg:max-w-[420px]'
      : cols <= 4
        ? 'max-w-[min(92vw,420px)] sm:max-w-[500px] lg:max-w-[560px]'
        : 'max-w-[min(94vw,64dvh)] sm:max-w-[min(86vw,66dvh)] lg:max-w-[min(640px,70dvh)]';

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#E5F7E8] via-[#F2FBE9] to-[#FFF6DE] flex flex-col justify-between overflow-x-hidden">
      <GameHeader
        onHome={onHome}
        mode={mode}
        score={score}
        bestScore={bestScore}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              playPop(520);
              setShowSizePicker((s) => !s);
            }}
            aria-label="設定卡片數量"
            className="h-11 sm:h-12 px-3 sm:px-4 rounded-2xl bg-[#FFFDF7] border-3 border-[#8AD1A3] text-[#457B56] font-black tabular-nums flex items-center gap-1.5 shadow-sm active:scale-95"
          >
            <Grid className="w-5 h-5" />
            <span>
              {rows}×{cols}
            </span>
          </button>
        }
      />

      <main className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 pb-5 gap-3 sm:gap-4 max-w-5xl mx-auto w-full">
        {/* Customizable Grid Size Picker (up to 7x7) */}
        {showSizePicker && (
          <div className="w-full max-w-lg bg-[#FFFDF7] border-4 border-[#8AD1A3] rounded-[28px] p-3.5 sm:p-4 shadow-md flex flex-col gap-3 animate-pop-in">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyGridSize(p.rows, p.cols)}
                  className={`px-3.5 py-1.5 rounded-xl font-black text-sm tabular-nums border-2 transition-all ${
                    rows === p.rows && cols === p.cols
                      ? 'bg-[#6BCB77] border-[#4CA858] text-white scale-105'
                      : 'bg-[#E9F9EC] border-[#A8E0B4] text-[#457B56]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-5 text-sm font-bold text-[#5C4033]">
              <div className="flex items-center gap-2">
                <span>直排</span>
                <button
                  type="button"
                  onClick={() => applyGridSize(rows - 1, cols)}
                  className="w-9 h-9 rounded-xl bg-[#FFE5D4] flex items-center justify-center active:scale-90"
                  aria-label="減少直排"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-5 text-center font-black tabular-nums text-base">{rows}</span>
                <button
                  type="button"
                  onClick={() => applyGridSize(rows + 1, cols)}
                  className="w-9 h-9 rounded-xl bg-[#DCF5E4] flex items-center justify-center active:scale-90"
                  aria-label="增加直排"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span>橫排</span>
                <button
                  type="button"
                  onClick={() => applyGridSize(rows, cols - 1)}
                  className="w-9 h-9 rounded-xl bg-[#FFE5D4] flex items-center justify-center active:scale-90"
                  aria-label="減少橫排"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-5 text-center font-black tabular-nums text-base">{cols}</span>
                <button
                  type="button"
                  onClick={() => applyGridSize(rows, cols + 1)}
                  className="w-9 h-9 rounded-xl bg-[#DCF5E4] flex items-center justify-center active:scale-90"
                  aria-label="增加橫排"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Grid Board up to 7x7 */}
        <div
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
          className={`grid ${gridGapClass} w-full ${boardMaxWidth}`}
        >
          {cards.map((card) => {
            const isUp = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(card.uid)}
                aria-label={card.isLuckyCenter ? '幸運卡皮巴拉' : '記憶卡片'}
                className={`perspective-1000 aspect-square w-full focus-visible:outline-none ${
                  card.matched ? 'scale-[0.98]' : 'active:scale-95'
                } transition-transform duration-150`}
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-300 ${
                    isUp ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back */}
                  <div
                    className={`absolute inset-0 backface-hidden ${cardRadiusClass} bg-gradient-to-b from-[#A8E0B4] to-[#87CE99] border-3 sm:border-4 border-[#FFFDF7] ${
                      maxDim >= 6 ? 'shadow-[0_3px_0_#6BB880]' : 'shadow-[0_6px_0_#6BB880]'
                    } flex items-center justify-center`}
                  >
                    <svg viewBox="0 0 64 64" className={cols >= 6 ? 'w-6 h-6 opacity-90' : 'w-11 h-11 opacity-90'}>
                      <circle cx="32" cy="32" r="20" fill="#FFFDF7" opacity="0.4" />
                      <polygon
                        points="32,16 36,26 47,27 39,34 41,45 32,39 23,45 25,34 17,27 28,26"
                        fill="#FFFDF7"
                      />
                    </svg>
                  </div>

                  {/* Card Front */}
                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 ${cardRadiusClass} border-3 sm:border-4 flex items-center justify-center ${
                      maxDim >= 6 ? 'shadow-[0_3px_0_#E6C99E]' : 'shadow-[0_6px_0_#E6C99E]'
                    } ${
                      card.isLuckyCenter
                        ? 'bg-gradient-to-b from-[#FFE680] to-[#FFD166] border-[#FFFDF7]'
                        : card.matched
                          ? 'bg-[#FFF6D6] border-[#FFD166]'
                          : 'bg-[#FFFDF7] border-[#F5CBA7]'
                    }`}
                  >
                    {card.isLuckyCenter && (
                      <Sparkles className="w-3.5 h-3.5 text-white absolute top-1 right-1" />
                    )}
                    {card.symbol.kind === 'animal' ? (
                      <AnimalIcon id={card.symbol.id} className={iconSizeClass} />
                    ) : card.symbol.kind === 'food' ? (
                      <FoodIcon id={card.symbol.id} className={iconSizeClass} />
                    ) : (
                      <NatureIcon id={card.symbol.id} className={iconSizeClass} />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {won && (
          <button
            type="button"
            onClick={resetGame}
            aria-label="再玩一次"
            className="animate-pop-in w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#FF8A5B] border-4 border-white text-white shadow-[0_8px_0_#D9673B] active:translate-y-1 flex items-center justify-center hover:scale-105 transition-transform"
          >
            <RotateCcw className="w-10 h-10" strokeWidth={2.8} />
          </button>
        )}
      </main>
    </div>
  );
};
