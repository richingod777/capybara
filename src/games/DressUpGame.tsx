import React, { useRef, useState } from 'react';
import { Camera, Download, RotateCcw, X } from 'lucide-react';
import {
  BodywearId,
  CapybaraOutfit,
  EyewearId,
  GameMode,
  HeadwearId,
  NeckwearId,
} from '../types';
import { CapybaraAvatar, CapyMood } from '../components/CapybaraAvatar';
import { GameHeader } from '../components/GameHeader';
import { playCameraShutter, playHappyChime, playPop, playSparkle, speakZh } from '../utils/sound';

interface DressUpGameProps {
  mode: GameMode;
  onHome: () => void;
  outfit: CapybaraOutfit;
  onChangeOutfit: (next: CapybaraOutfit) => void;
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type CategoryId = 'headwear' | 'eyewear' | 'neck' | 'body';

interface AccessoryItem {
  category: CategoryId;
  value: HeadwearId | EyewearId | NeckwearId | BodywearId;
  label: string;
  enLabel: string;
  renderIcon: () => React.ReactNode;
}

const ACCESSORIES: AccessoryItem[] = [
  {
    category: 'headwear',
    value: 'straw',
    label: '草帽',
    enLabel: 'Straw Hat',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <ellipse cx="40" cy="48" rx="32" ry="9" fill="#F4D37E" stroke="#D9A84E" strokeWidth="3" />
        <path d="M22 46 C24 25, 56 25, 58 46 Z" fill="#F7DC94" stroke="#D9A84E" strokeWidth="3" />
        <path d="M23 43 Q40 48 57 43" fill="none" stroke="#FF7B7B" strokeWidth="5" />
      </svg>
    ),
  },
  {
    category: 'headwear',
    value: 'crown',
    label: '皇冠',
    enLabel: 'Crown',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <polygon points="14,56 10,28 28,40 40,20 52,40 70,28 66,56" fill="#FFD166" stroke="#E6A124" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="28" cy="46" r="3.5" fill="#FF6B8B" />
        <circle cx="40" cy="40" r="4" fill="#63C5DA" />
        <circle cx="52" cy="46" r="3.5" fill="#FF6B8B" />
      </svg>
    ),
  },
  {
    category: 'headwear',
    value: 'beret',
    label: '貝雷帽',
    enLabel: 'Beret',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <ellipse cx="40" cy="44" rx="28" ry="13" fill="#FF7B8A" stroke="#D95365" strokeWidth="3" transform="rotate(-10 40 44)" />
        <path d="M38 30 Q42 20 48 24" fill="none" stroke="#D95365" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    category: 'headwear',
    value: 'flower',
    label: '小花頭飾',
    enLabel: 'Flower Clip',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse key={deg} cx="40" cy="24" rx="9" ry="13" fill="#FFA6C9" stroke="#F279A8" strokeWidth="2" transform={`rotate(${deg} 40 40)`} />
        ))}
        <circle cx="40" cy="40" r="8" fill="#FFD166" />
      </svg>
    ),
  },
  {
    category: 'headwear',
    value: 'party',
    label: '派對帽',
    enLabel: 'Party Hat',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <polygon points="20,62 40,18 60,62" fill="#89CFF0" stroke="#5AA7D4" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="34" cy="46" r="3.5" fill="#FFD166" />
        <circle cx="46" cy="42" r="3.5" fill="#FF8FAB" />
        <circle cx="40" cy="17" r="7" fill="#FFD166" />
      </svg>
    ),
  },
  {
    category: 'headwear',
    value: 'ribbon',
    label: '兔耳頭箍',
    enLabel: 'Bunny Ears',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M16 56 Q40 44 64 56" fill="none" stroke="#FF8FAB" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="28" cy="34" rx="7" ry="18" fill="#FFF7F8" stroke="#FF8FAB" strokeWidth="3" transform="rotate(-10 28 34)" />
        <ellipse cx="28" cy="34" rx="3.5" ry="10" fill="#FFB8C9" transform="rotate(-10 28 34)" />
        <ellipse cx="52" cy="34" rx="7" ry="18" fill="#FFF7F8" stroke="#FF8FAB" strokeWidth="3" transform="rotate(10 52 34)" />
        <ellipse cx="52" cy="34" rx="3.5" ry="10" fill="#FFB8C9" transform="rotate(10 52 34)" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'sunglasses',
    label: '酷墨鏡',
    enLabel: 'Sunglasses',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <rect x="10" y="28" width="26" height="20" rx="8" fill="#2D2427" stroke="#FFD166" strokeWidth="3" />
        <rect x="44" y="28" width="26" height="20" rx="8" fill="#2D2427" stroke="#FFD166" strokeWidth="3" />
        <path d="M36 35 Q40 31 44 35" fill="none" stroke="#FFD166" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'roundGlasses',
    label: '圓框眼鏡',
    enLabel: 'Round Glasses',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <circle cx="24" cy="40" r="14" fill="#E3F6FF" fillOpacity="0.5" stroke="#7A4E32" strokeWidth="4" />
        <circle cx="56" cy="40" r="14" fill="#E3F6FF" fillOpacity="0.5" stroke="#7A4E32" strokeWidth="4" />
        <path d="M38 40 Q40 36 42 40" fill="none" stroke="#7A4E32" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'heartGlasses',
    label: '愛心眼鏡',
    enLabel: 'Heart Glasses',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M24 52 C11 44, 8 33, 15 30 C19 28, 22 31, 24 34 C26 31, 29 28, 33 30 C40 33, 37 44, 24 52 Z" fill="#FF7EA5" stroke="#FFF" strokeWidth="2" />
        <path d="M56 52 C43 44, 40 33, 47 30 C51 28, 54 31, 56 34 C58 31, 61 28, 65 30 C72 33, 69 44, 56 52 Z" fill="#FF7EA5" stroke="#FFF" strokeWidth="2" />
        <path d="M36 36 H44" stroke="#FF7EA5" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'starMask',
    label: '星星眼鏡',
    enLabel: 'Star Glasses',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <polygon points="24,25 28,34 38,35 30,42 32,52 24,47 16,52 18,42 10,35 20,34" fill="#FFD166" stroke="#E6A124" strokeWidth="2.5" />
        <polygon points="56,25 60,34 70,35 62,42 64,52 56,47 48,52 50,42 42,35 52,34" fill="#FFD166" stroke="#E6A124" strokeWidth="2.5" />
        <path d="M34 38 H46" stroke="#E6A124" strokeWidth="3" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'catEye',
    label: '貓耳眼鏡',
    enLabel: 'Cat Glasses',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <polygon points="12,34 18,22 26,30" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="68,34 62,22 54,30" fill="#FF8FAB" stroke="#E05D84" strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx="24" cy="42" rx="13" ry="10" fill="#FFF0F5" stroke="#E05D84" strokeWidth="3.5" />
        <ellipse cx="56" cy="42" rx="13" ry="10" fill="#FFF0F5" stroke="#E05D84" strokeWidth="3.5" />
        <path d="M37 40 Q40 36 43 40" fill="none" stroke="#E05D84" strokeWidth="3" />
      </svg>
    ),
  },
  {
    category: 'eyewear',
    value: 'goggles',
    label: '溫泉蛙鏡',
    enLabel: 'Goggles',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <rect x="10" y="27" width="26" height="22" rx="9" fill="#9EE8F5" stroke="#4BA3C7" strokeWidth="3.5" />
        <rect x="44" y="27" width="26" height="22" rx="9" fill="#9EE8F5" stroke="#4BA3C7" strokeWidth="3.5" />
        <path d="M36 38 H44" stroke="#4BA3C7" strokeWidth="4.5" />
        <line x1="16" y1="33" x2="22" y2="39" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="50" y1="33" x2="56" y2="39" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'bow',
    label: '蝴蝶結',
    enLabel: 'Bow Tie',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <g transform="translate(40,40)">
          <polygon points="-28,-14 0,0 -28,14" fill="#FF7EA5" />
          <polygon points="28,-14 0,0 28,14" fill="#FF7EA5" />
          <circle cx="0" cy="0" r="8" fill="#FF5C8D" />
        </g>
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'scarf',
    label: '暖暖圍巾',
    enLabel: 'Scarf',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M16 28 Q40 38 64 28 Q66 42 40 46 Q14 42 16 28 Z" fill="#FF6B6B" stroke="#D94B4B" strokeWidth="2.5" />
        <path d="M46 38 L58 64 L42 67 L36 42 Z" fill="#FF6B6B" stroke="#D94B4B" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'flowerLei',
    label: '夏威夷花圈',
    enLabel: 'Flower Lei',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <circle cx="40" cy="40" r="22" fill="none" stroke="#8CE08A" strokeWidth="5" />
        {[0, 90, 180, 270].map((deg, idx) => (
          <circle
            key={deg}
            cx={40 + Math.cos((deg * Math.PI) / 180) * 22}
            cy={40 + Math.sin((deg * Math.PI) / 180) * 22}
            r="8"
            fill={idx % 2 === 0 ? '#FF8FAB' : '#FFD166'}
          />
        ))}
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'bell',
    label: '鈴鐺項圈',
    enLabel: 'Bell Collar',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M16 32 Q40 44 64 32" fill="none" stroke="#FF6B8B" strokeWidth="8" strokeLinecap="round" />
        <circle cx="40" cy="48" r="12" fill="#FFD166" stroke="#D99B26" strokeWidth="3" />
        <circle cx="40" cy="51" r="3" fill="#7A4829" />
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'bib',
    label: '星星圍兜',
    enLabel: 'Star Bib',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M18 22 Q40 30 62 22 C66 48, 54 64, 40 64 C26 64, 14 48, 18 22 Z" fill="#FFF4C2" stroke="#E8B84B" strokeWidth="3" />
        <polygon points="40,34 43,41 50,42 45,46 46,53 40,49 34,53 35,46 30,42 37,41" fill="#FF9E6D" />
      </svg>
    ),
  },
  {
    category: 'neck',
    value: 'tie',
    label: '藍色小領帶',
    enLabel: 'Blue Tie',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <polygon points="32,16 48,16 44,28 36,28" fill="#4692C2" stroke="#317099" strokeWidth="2.5" />
        <polygon points="36,28 44,28 52,58 40,68 28,58" fill="#6EC1F0" stroke="#317099" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="40" cy="40" r="3" fill="#FFF" />
        <circle cx="40" cy="52" r="3" fill="#FFF" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'floatie',
    label: '小鴨泳圈',
    enLabel: 'Duck Floatie',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <ellipse cx="40" cy="46" rx="28" ry="16" fill="none" stroke="#FFD95A" strokeWidth="12" />
        <ellipse cx="40" cy="46" rx="28" ry="16" fill="none" stroke="#F4B43A" strokeWidth="2.5" />
        <circle cx="20" cy="30" r="9" fill="#FFE26A" stroke="#F4B43A" strokeWidth="2.5" />
        <ellipse cx="10" cy="32" rx="5" ry="3" fill="#FF9233" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'cape',
    label: '超人披風',
    enLabel: 'Hero Cape',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M24 22 L12 62 Q40 70 68 62 L56 22 Q40 28 24 22 Z" fill="#FF7B7B" stroke="#E85D5D" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="40" cy="24" r="5" fill="#FFD166" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'overalls',
    label: '可愛吊帶褲',
    enLabel: 'Overalls',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <rect x="22" y="18" width="8" height="16" rx="3" fill="#6AAEE8" stroke="#4685BD" strokeWidth="2" />
        <rect x="50" y="18" width="8" height="16" rx="3" fill="#6AAEE8" stroke="#4685BD" strokeWidth="2" />
        <path d="M20 32 H60 L64 62 H16 Z" fill="#6AAEE8" stroke="#4685BD" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="30" y="40" width="20" height="14" rx="4" fill="#89C4F4" stroke="#4685BD" strokeWidth="2" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'wings',
    label: '天使翅膀',
    enLabel: 'Angel Wings',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M36 42 C18 22, 8 34, 18 48 C12 56, 22 66, 36 56 Z" fill="#FFFDF7" stroke="#89CFF0" strokeWidth="3" strokeLinejoin="round" />
        <path d="M44 42 C62 22, 72 34, 62 48 C68 56, 58 66, 44 56 Z" fill="#FFFDF7" stroke="#89CFF0" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'pajamas',
    label: '星星睡衣',
    enLabel: 'Pajamas',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M22 20 H58 L64 62 H16 Z" fill="#D9CEFF" stroke="#A38FE8" strokeWidth="3" strokeLinejoin="round" />
        <line x1="40" y1="20" x2="40" y2="62" stroke="#B6A4F2" strokeWidth="2.5" />
        <circle cx="40" cy="34" r="3" fill="#FFE082" />
        <circle cx="40" cy="48" r="3" fill="#FFE082" />
        <polygon points="28,36 30,41 35,42 31,45 32,50 28,47 24,50 25,45 21,42 26,41" fill="#FFE082" />
      </svg>
    ),
  },
  {
    category: 'body',
    value: 'tutu',
    label: '粉紅蓬蓬裙',
    enLabel: 'Pink Tutu',
    renderIcon: () => (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14">
        <path d="M22 28 H58 L68 56 Q54 62 40 56 Q26 62 12 56 Z" fill="#FFB3C6" stroke="#EC7C9B" strokeWidth="3" strokeLinejoin="round" />
        <line x1="22" y1="28" x2="58" y2="28" stroke="#FFE082" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
  },
];

const CATEGORY_TABS: Array<{ id: CategoryId; emoji: string; label: string }> = [
  { id: 'headwear', emoji: '🎩', label: '帽子' },
  { id: 'eyewear', emoji: '🕶️', label: '眼鏡' },
  { id: 'neck', emoji: '🎀', label: '領飾' },
  { id: 'body', emoji: '🦸', label: '穿搭' },
];

function generateChallengeTarget(): CapybaraOutfit {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const head = pick<HeadwearId | null>(['straw', 'crown', 'beret', 'flower', 'party', 'ribbon', null]);
  const eye = pick<EyewearId | null>(['sunglasses', 'roundGlasses', 'heartGlasses', 'starMask', 'catEye', 'goggles', null]);
  const neck = pick<NeckwearId | null>(['bow', 'scarf', 'flowerLei', 'bell', 'bib', 'tie', null]);
  const body = pick<BodywearId | null>(['floatie', 'cape', 'overalls', 'wings', 'pajamas', 'tutu', null]);
  const result: CapybaraOutfit = { headwear: head, eyewear: eye, neck, body };
  const count = Object.values(result).filter(Boolean).length;
  if (count < 2) {
    result.headwear = result.headwear ?? 'crown';
    result.body = result.body ?? 'cape';
  }
  return result;
}

function outfitsMatch(a: CapybaraOutfit, b: CapybaraOutfit): boolean {
  return (
    a.headwear === b.headwear &&
    a.eyewear === b.eyewear &&
    a.neck === b.neck &&
    a.body === b.body
  );
}

export const DressUpGame: React.FC<DressUpGameProps> = ({
  mode,
  onHome,
  outfit,
  onChangeOutfit,
  bestScore,
  onScoreUpdate,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('headwear');
  const [mood, setMood] = useState<CapyMood>('idle');
  const [flash, setFlash] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<CapybaraOutfit>(() => generateChallengeTarget());

  const svgRef = useRef<SVGSVGElement | null>(null);

  const isAccessoryActive = (item: AccessoryItem): boolean => {
    return outfit[item.category] === item.value;
  };

  const toggleAccessory = (item: AccessoryItem) => {
    playSparkle();
    setMood('happy');
    setTimeout(() => setMood('idle'), 900);

    const currentVal = outfit[item.category];
    const next: CapybaraOutfit = {
      ...outfit,
      [item.category]: currentVal === item.value ? null : item.value,
    };
    onChangeOutfit(next);

    if (mode === 'challenge' && outfitsMatch(next, target)) {
      const nextScore = score + 1;
      setScore(nextScore);
      onScoreUpdate(nextScore);
      setTimeout(() => {
        playHappyChime();
        void speakZh('太棒了，穿搭完成！');
        setTarget(generateChallengeTarget());
      }, 350);
    }
  };

  const handleResetOutfit = () => {
    playPop(440);
    onChangeOutfit({
      headwear: null,
      eyewear: null,
      neck: null,
      body: null,
    });
  };

  const handleTakePhoto = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    playCameraShutter();
    setFlash(true);
    setMood('happy');
    setTimeout(() => setFlash(false), 220);
    setTimeout(() => setMood('idle'), 1200);

    const cloned = svgEl.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    cloned.setAttribute('width', '520');
    cloned.setAttribute('height', '520');

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(cloned);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 760;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const grad = ctx.createLinearGradient(0, 40, 0, 620);
        grad.addColorStop(0, '#FFEBD6');
        grad.addColorStop(1, '#DFF5E3');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(40, 40, 640, 580, 36);
        ctx.fill();

        ctx.drawImage(img, 100, 70, 520, 520);

        ctx.fillStyle = '#5C4033';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('卡皮巴拉樂園島', 360, 695);

        const pngDataUrl = canvas.toDataURL('image/png');
        setPhotoUrl(pngDataUrl);

        const link = document.createElement('a');
        link.href = pngDataUrl;
        link.download = `capybara-style-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const targetItems = ACCESSORIES.filter((item) => target[item.category] === item.value);
  const categoryItems = ACCESSORIES.filter((item) => item.category === activeCategory);

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#FFF4D9] via-[#FFE9D6] to-[#FFE2EC] flex flex-col justify-between overflow-x-hidden">
      <GameHeader
        onHome={onHome}
        mode={mode}
        score={score}
        bestScore={bestScore}
      />

      {flash && <div className="fixed inset-0 bg-white z-50 pointer-events-none opacity-85" />}

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pb-4 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-3 sm:gap-5 lg:gap-10">
        {/* Left Zone: Mirror & Photo Controls */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3 w-full">
          {mode === 'challenge' && (
            <div className="bg-white/95 border-4 border-[#F7CC68] rounded-[28px] px-4 py-2 shadow-sm flex items-center gap-2 animate-pop-in">
              {targetItems.map((item) => {
                const matched = isAccessoryActive(item);
                return (
                  <button
                    key={`${item.category}-${item.value}`}
                    type="button"
                    onClick={() => setActiveCategory(item.category)}
                    title={`${item.label} ${item.enLabel}`}
                    aria-label={`${item.label} ${item.enLabel}`}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all ${
                      matched
                        ? 'bg-[#DCF5E4] border-[#6BCB77] scale-105'
                        : 'bg-[#FFF8EC] border-[#FFE0A3]'
                    }`}
                  >
                    <div className="scale-75">{item.renderIcon()}</div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="relative flex items-center justify-center">
            <div className="w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] lg:w-[340px] lg:h-[340px] rounded-full bg-gradient-to-b from-[#FFFDF7] to-[#E6F8EE] border-[9px] sm:border-[10px] border-[#F5CBA7] shadow-[0_10px_0_#E0AA7E,0_18px_32px_rgba(92,64,51,0.12)] flex items-center justify-center overflow-visible">
              <CapybaraAvatar
                svgRef={svgRef}
                mood={mood}
                outfit={outfit}
                autoIdle
                className="w-52 h-52 sm:w-64 sm:h-64 lg:w-76 lg:h-76"
              />
            </div>

            <button
              type="button"
              onClick={handleTakePhoto}
              aria-label="拍照"
              className="absolute -bottom-2 -right-2 sm:right-0 w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#FF8A5B] border-4 border-white text-white shadow-[0_6px_0_#D9673B] active:translate-y-1 active:shadow-[0_2px_0_#D9673B] transition-all flex items-center justify-center hover:scale-105"
            >
              <Camera className="w-8 h-8 sm:w-9 sm:h-9" strokeWidth={2.5} />
            </button>

            <button
              type="button"
              onClick={handleResetOutfit}
              aria-label="脫掉全部配件"
              className="absolute -bottom-1 -left-2 sm:left-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FFFDF7] border-4 border-[#F5CBA7] text-[#8D6E63] shadow-[0_5px_0_#E6B08A] active:translate-y-1 transition-all flex items-center justify-center hover:scale-105"
            >
              <RotateCcw className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Right Zone: Wardrobe Shelf */}
        <div className="lg:col-span-7 w-full max-w-xl lg:max-w-none bg-[#FFFDF7]/95 border-4 border-[#F5CBA7] rounded-[34px] p-3 sm:p-5 shadow-[0_8px_0_#E6B08A] flex flex-col gap-3 sm:gap-4">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {CATEGORY_TABS.map((tab) => {
              const isTab = activeCategory === tab.id;
              const hasEquipped = outfit[tab.id] !== null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playPop(540);
                    setActiveCategory(tab.id);
                  }}
                  className={`relative h-12 sm:h-14 rounded-2xl border-2 flex items-center justify-center gap-1 font-bold text-xs sm:text-base transition-all ${
                    isTab
                      ? 'bg-[#FF8A5B] border-[#E06A3E] text-white shadow-sm scale-[1.02]'
                      : 'bg-[#FFF5E6] border-[#F6D5B0] text-[#5C4033]'
                  }`}
                >
                  <span className="text-base sm:text-xl">{tab.emoji}</span>
                  <span>{tab.label}</span>
                  {hasEquipped && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#6BCB77] border-2 border-white" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {categoryItems.map((acc) => {
              const active = isAccessoryActive(acc);
              return (
                <button
                  key={`${acc.category}-${acc.value}`}
                  type="button"
                  onClick={() => toggleAccessory(acc)}
                  aria-label={`${acc.label} ${acc.enLabel}`}
                  className={`min-h-[96px] sm:min-h-[118px] lg:min-h-[132px] rounded-[22px] border-3 px-1.5 py-2 flex flex-col items-center justify-center gap-0.5 sm:gap-1 transition-all active:scale-95 ${
                    active
                      ? 'bg-[#FFE5D4] border-[#FF8A5B] shadow-inner scale-[0.98]'
                      : 'bg-[#FFF9ED] border-[#F6D5B0] shadow-[0_4px_0_#ECC49A] hover:scale-[1.03]'
                  }`}
                >
                  <div className="shrink-0">{acc.renderIcon()}</div>
                  <div className="flex flex-col items-center leading-tight w-full">
                    <span className="text-xs sm:text-sm font-black text-[#5C4033] whitespace-nowrap">
                      {acc.label}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#8D6E63] whitespace-nowrap truncate max-w-full">
                      {acc.enLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {photoUrl && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF7] rounded-[32px] p-4 pb-6 max-w-sm w-full shadow-2xl border-4 border-[#FFE0B2] flex flex-col items-center gap-4 animate-pop-in">
            <img
              src={photoUrl}
              alt="卡皮巴拉合照"
              className="w-full rounded-2xl border-2 border-[#F5E0B5]"
            />
            <div className="flex items-center gap-4 w-full justify-center">
              <a
                href={photoUrl}
                download={`capybara-photo-${Date.now()}.png`}
                className="flex-1 h-14 rounded-2xl bg-[#6BCB77] text-white font-bold flex items-center justify-center gap-2 shadow-[0_4px_0_#4EA859] active:translate-y-0.5"
              >
                <Download className="w-6 h-6" />
                <span>儲存照片</span>
              </a>
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                aria-label="關閉照片預覽"
                className="w-14 h-14 rounded-2xl bg-[#FFE5D4] text-[#5C4033] flex items-center justify-center shadow-[0_4px_0_#E6B08A] active:translate-y-0.5"
              >
                <X className="w-7 h-7" strokeWidth={2.8} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
