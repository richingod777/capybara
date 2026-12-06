import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Edit3,
  Globe,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { GameMode } from '../types';
import { CapybaraAvatar, CapyMood } from '../components/CapybaraAvatar';
import { GameHeader } from '../components/GameHeader';
import { ParentHoldButton } from '../components/ParentHoldButton';
import { playHappyChime, playPop, speakZh, stopSpeaking } from '../utils/sound';

interface BedtimeStoryGameProps {
  mode: GameMode;
  onHome: () => void;
  childName: string;
  onSaveChildName: (name: string) => void;
}

type StoryScene = 'starry_sky' | 'onsen_moon' | 'meadow_fireflies' | 'ocean_boat';
type StoryLang = 'zh' | 'en';

interface StoryLine {
  speaker: string;
  text: string;
  mood: CapyMood;
}

interface GeneratedStory {
  title: string;
  directorNote: string;
  scene: StoryScene;
  lines: StoryLine[];
  story: string;
  language: StoryLang;
}

interface BilingualPreset {
  idZh: string;
  idEn: string;
  icon: string;
  labelZh: string;
  labelEn: string;
}

const LOCATION_PRESETS: BilingualPreset[] = [
  { idZh: '星空橘子溫泉', idEn: 'Starry Yuzu Hot Spring', icon: '🍊', labelZh: '星空溫泉', labelEn: 'Hot Spring' },
  { idZh: '軟綿綿雲朵城堡', idEn: 'Fluffy Cloud Castle', icon: '☁️', labelZh: '雲朵城堡', labelEn: 'Cloud Castle' },
  { idZh: '閃閃螢火蟲森林', idEn: 'Glowing Firefly Forest', icon: '🌲', labelZh: '螢火蟲森林', labelEn: 'Firefly Forest' },
  { idZh: '平靜的月亮湖小船', idEn: 'Moonlit Lake Boat', icon: '⛵', labelZh: '月亮小船', labelEn: 'Moon Boat' },
];

const CHARACTER_PRESETS: BilingualPreset[] = [
  { idZh: '害羞的垂耳小兔子', idEn: 'Shy Floppy-Eared Bunny', icon: '🐰', labelZh: '小兔子', labelEn: 'Bunny' },
  { idZh: '愛唱歌的藍小鳥', idEn: 'Singing Bluebird', icon: '🐦', labelZh: '藍小鳥', labelEn: 'Bluebird' },
  { idZh: '戴睡帽的小恐龍', idEn: 'Sleepy Dino in Pajamas', icon: '🦕', labelZh: '小恐龍', labelEn: 'Little Dino' },
  { idZh: '發光的晚安小精靈', idEn: 'Glowing Goodnight Fairy', icon: '🧚', labelZh: '小精靈', labelEn: 'Star Fairy' },
];

const PLOT_PRESETS: BilingualPreset[] = [
  {
    idZh: '一起尋找遺失的夢境小星星',
    idEn: 'finding a lost sleepy dream star together',
    icon: '⭐',
    labelZh: '找夢境星星',
    labelEn: 'Dream Star',
  },
  {
    idZh: '開一場暖呼呼的草地睡衣派對',
    idEn: 'having a cozy meadow pajama party',
    icon: '🎈',
    labelZh: '睡衣派對',
    labelEn: 'Pajama Party',
  },
  {
    idZh: '搭熱氣球摘甜滋滋的雲朵棉花糖',
    idEn: 'floating in a hot air balloon to pick cloud cotton candy',
    icon: '☁️',
    labelZh: '摘雲朵糖',
    labelEn: 'Cloud Candy',
  },
  {
    idZh: '聽樹葉沙沙聲慢慢數羊入睡',
    idEn: 'listening to gentle leaves and counting fluffy sheep to sleep',
    icon: '🐑',
    labelZh: '森林數羊',
    labelEn: 'Count Sheep',
  },
];

function translatePresetValue(
  current: string,
  presets: BilingualPreset[],
  targetLang: StoryLang
): string {
  const match = presets.find((p) => p.idZh === current || p.idEn === current);
  if (!match) return current;
  return targetLang === 'en' ? match.idEn : match.idZh;
}

export const BedtimeStoryGame: React.FC<BedtimeStoryGameProps> = ({
  mode,
  onHome,
  childName,
  onSaveChildName,
}) => {
  const [storyLang, setStoryLang] = useState<StoryLang>('zh');
  const [customLocation, setCustomLocation] = useState('星空橘子溫泉');
  const [customFriend, setCustomFriend] = useState('害羞的垂耳小兔子');
  const [customPlot, setCustomPlot] = useState('一起尋找遺失的夢境小星星');
  const [showDirectorPanel, setShowDirectorPanel] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [storyData, setStoryData] = useState<GeneratedStory | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);

  const [showNameEditor, setShowNameEditor] = useState(false);
  const [draftName, setDraftName] = useState(childName);

  useEffect(() => {
    setDraftName(childName);
  }, [childName]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Animate through theater lines gently while speaking
  useEffect(() => {
    if (!isSpeaking || !storyData || storyData.lines.length === 0) return;
    const timer = setInterval(() => {
      setActiveLineIdx((idx) => (idx + 1) % storyData.lines.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [isSpeaking, storyData]);

  const readStoryAloud = (text: string, lang: StoryLang) => {
    setIsSpeaking(true);
    setActiveLineIdx(0);
    void speakZh(text, {
      tone: 'bedtime',
      lang,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSwitchLang = (nextLang: StoryLang) => {
    if (nextLang === storyLang) return;
    playPop(nextLang === 'en' ? 580 : 520);
    stopSpeaking();
    setIsSpeaking(false);
    setStoryLang(nextLang);
    setCustomLocation((cur) => translatePresetValue(cur, LOCATION_PRESETS, nextLang));
    setCustomFriend((cur) => translatePresetValue(cur, CHARACTER_PRESETS, nextLang));
    setCustomPlot((cur) => translatePresetValue(cur, PLOT_PRESETS, nextLang));
  };

  const handleTellStory = async () => {
    if (loading) return;
    playPop(540);
    stopSpeaking();
    setErrorMsg(null);
    setLoading(true);

    const characters =
      storyLang === 'en'
        ? `${childName}, gentle Capybara${customFriend.trim() ? `, ${customFriend.trim()}` : ''}`
        : `${childName}、溫柔的卡皮巴拉${customFriend.trim() ? `、${customFriend.trim()}` : ''}`;

    try {
      const res = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: storyLang,
          childName,
          characters,
          location:
            customLocation.trim() ||
            (storyLang === 'en' ? 'Starry Yuzu Hot Spring' : '星空橘子溫泉'),
          plot:
            customPlot.trim() ||
            (storyLang === 'en' ? 'drifting off to sweet dreams together' : '一起安心入睡'),
        }),
      });
      const data = (await res.json()) as Partial<GeneratedStory> & { error?: string };
      if (!res.ok || !data.story) {
        throw new Error(
          data.error ||
            (storyLang === 'en'
              ? 'Could not create the story right now. Please try again.'
              : '無法產生故事，請稍後再試。')
        );
      }
      const nextStory: GeneratedStory = {
        title:
          data.title ||
          (storyLang === 'en'
            ? `${childName} & Capybara's Goodnight Theater`
            : `${childName}與卡皮巴拉的晚安劇場`),
        directorNote: data.directorNote || '',
        scene: (data.scene as StoryScene) || 'starry_sky',
        lines: Array.isArray(data.lines) ? data.lines : [],
        story: data.story,
        language: storyLang,
      };
      setStoryData(nextStory);
      setShowDirectorPanel(false);
      playHappyChime();
      const sep = storyLang === 'en' ? '. ' : '。';
      readStoryAloud(`${nextStory.title}${sep}${nextStory.story}`, storyLang);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : storyLang === 'en'
            ? 'Could not create the story right now. Please try again.'
            : '無法產生故事，請再試一次。'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSpeech = () => {
    if (!storyData) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      const sep = storyData.language === 'en' ? '. ' : '。';
      readStoryAloud(`${storyData.title}${sep}${storyData.story}`, storyData.language);
    }
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || (storyLang === 'en' ? 'Sweetie' : '小寶貝');
    onSaveChildName(cleaned);
    setShowNameEditor(false);
    playHappyChime();
    void speakZh(
      storyLang === 'en'
        ? `Great! Today's star is ${cleaned}.`
        : `好喔，今天的主角是${cleaned}`,
      { lang: storyLang }
    );
  };

  const currentScene: StoryScene = storyData?.scene || 'starry_sky';
  const currentLine = storyData?.lines?.[activeLineIdx];
  const stageMood: CapyMood = loading
    ? 'sleepy'
    : isSpeaking && currentLine
      ? currentLine.mood
      : 'sleepy';

  const isEn = storyLang === 'en';

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#2B315E] via-[#464982] to-[#746A9E] text-white flex flex-col justify-between overflow-x-hidden">
      {/* Twinkling stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '12%', top: '16%', size: 'w-3 h-3', delay: '0s' },
          { left: '28%', top: '10%', size: 'w-4 h-4', delay: '0.7s' },
          { left: '74%', top: '14%', size: 'w-4 h-4', delay: '1.1s' },
          { left: '86%', top: '26%', size: 'w-3 h-3', delay: '0.3s' },
          { left: '18%', top: '34%', size: 'w-2.5 h-2.5', delay: '1.5s' },
          { left: '62%', top: '22%', size: 'w-3 h-3', delay: '0.9s' },
        ].map((star, idx) => (
          <div
            key={idx}
            style={{ left: star.left, top: star.top, animationDelay: star.delay }}
            className={`absolute rounded-full bg-[#FFE69A] animate-twinkle ${star.size}`}
          />
        ))}
      </div>

      <GameHeader
        onHome={onHome}
        mode={mode}
        rightSlot={
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {/* Language Switch: 中文 / 美語 EN */}
            <div className="flex items-center bg-[#FFFDF7] border-3 border-[#D3C4FA] rounded-2xl p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => handleSwitchLang('zh')}
                className={`px-2.5 sm:px-3 h-9 sm:h-10 rounded-xl font-black text-xs sm:text-sm transition-all whitespace-nowrap ${
                  storyLang === 'zh'
                    ? 'bg-[#8E74DB] text-white shadow-sm'
                    : 'text-[#6D5A99] hover:text-[#4A357A]'
                }`}
              >
                中文
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLang('en')}
                className={`px-2.5 sm:px-3 h-9 sm:h-10 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1 transition-all whitespace-nowrap ${
                  storyLang === 'en'
                    ? 'bg-[#8E74DB] text-white shadow-sm'
                    : 'text-[#6D5A99] hover:text-[#4A357A]'
                }`}
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>美語 EN</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playPop(520);
                setShowDirectorPanel((v) => !v);
              }}
              aria-label="自訂故事設定"
              className={`h-11 sm:h-12 px-3 rounded-2xl border-3 flex items-center gap-1.5 font-bold text-xs sm:text-sm shadow-sm active:scale-95 whitespace-nowrap ${
                showDirectorPanel
                  ? 'bg-[#FFE082] border-[#FFFDF7] text-[#4A2E20]'
                  : 'bg-[#FFFDF7] border-[#D3C4FA] text-[#5C4033]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{isEn ? 'Script' : '編劇'}</span>
            </button>

            <ParentHoldButton
              onUnlock={() => setShowNameEditor(true)}
              ariaLabel="家長長按兩秒修改小朋友名字"
              hintText="家長鎖：長按 2 秒改名字"
              className="w-11 h-11 sm:w-12 sm:h-12 bg-[#FFFDF7] border-3 border-[#D3C4FA] text-[#5C4033]"
            >
              <Edit3 className="w-5 h-5" />
            </ParentHoldButton>
          </div>
        }
      />

      <main className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 items-start content-center px-3 sm:px-6 pb-6 gap-4 lg:gap-7 max-w-6xl mx-auto w-full">
        {/* Animated Stage Theater (Left column on laptop, top on mobile) */}
        <div className="lg:col-span-5 lg:row-start-1 relative w-full rounded-[32px] sm:rounded-[36px] bg-gradient-to-b from-[#3A3E73]/90 to-[#565694]/90 border-4 border-[#9F97D6]/50 p-4 sm:p-6 flex flex-col items-center shadow-xl overflow-hidden">
          <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14 absolute top-3 right-5 animate-float-slow">
            <path
              d="M52 14 C35 16, 24 30, 28 47 C32 60, 46 66, 59 60 C46 60, 38 50, 38 37 C38 26, 44 18, 52 14 Z"
              fill="#FFE082"
            />
          </svg>

          {currentScene === 'meadow_fireflies' && (
            <div className="pointer-events-none absolute inset-0">
              <span className="absolute left-8 bottom-12 w-3 h-3 rounded-full bg-[#D9FF8F] animate-twinkle" />
              <span className="absolute right-12 bottom-16 w-3.5 h-3.5 rounded-full bg-[#D9FF8F] animate-twinkle" />
            </div>
          )}
          {currentScene === 'onsen_moon' && (
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-14 bg-[#8CD9E3]/35 rounded-b-[32px]" />
          )}
          {currentScene === 'ocean_boat' && (
            <div className="pointer-events-none absolute bottom-0 inset-x-0 h-12 bg-[#7BBCE8]/35 rounded-b-[32px] animate-gentle-wave" />
          )}

          <div className="relative flex flex-col items-center">
            <div className="absolute -top-1 left-2 text-[#FFE082] font-black text-xl animate-float-slow">
              Zzz
            </div>
            <CapybaraAvatar
              mood={stageMood}
              showOrangeOnHead={currentScene === 'onsen_moon'}
              className="w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 drop-shadow-lg"
            />
          </div>

          <div className="mt-2 text-xs sm:text-sm font-bold text-[#F4ECFF] flex flex-wrap items-center justify-center gap-2 text-center">
            <span>{isEn ? `Star: ${childName}` : `主角：${childName}`}</span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? `Place: ${customLocation}` : `地點：${customLocation}`}</span>
          </div>
        </div>

        {/* Right Column on Laptop: Custom Director Panel + AI Theater Script */}
        <div className="lg:col-span-7 lg:row-start-1 lg:row-span-3 flex flex-col gap-4 w-full">
          {/* Custom Director Panel: Location, Characters, Plot */}
          {showDirectorPanel && (
            <div className="w-full bg-[#FFFDF7] text-[#5C4033] rounded-[28px] sm:rounded-[32px] p-4 sm:p-5 border-4 border-[#D3C4FA] shadow-xl flex flex-col gap-3.5 animate-pop-in">
              {/* 1. Characters */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-black text-[#5C4033]">
                  {isEn
                    ? `1. Characters (${childName} + Capybara + Friend)`
                    : `1. 故事人物（主角：${childName} + 卡皮巴拉 + 夥伴）`}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CHARACTER_PRESETS.map((c) => {
                    const presetId = isEn ? c.idEn : c.idZh;
                    const presetLabel = isEn ? c.labelEn : c.labelZh;
                    return (
                      <button
                        key={c.idZh}
                        type="button"
                        onClick={() => {
                          playPop(540);
                          setCustomFriend(presetId);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${
                          customFriend === presetId
                            ? 'bg-[#FFE5D4] border-[#FF8A5B] text-[#5C4033]'
                            : 'bg-[#FFF8EF] border-[#F0DCC4] text-[#7D665B]'
                        }`}
                      >
                        {c.icon} {presetLabel}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customFriend}
                  onChange={(e) => setCustomFriend(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Or type a friend (e.g., Flying Little Puppy)'
                      : '或自行輸入夥伴角色（例如：會飛的小柴犬）'
                  }
                  className="w-full h-11 px-3.5 rounded-xl border-2 border-[#E6DDFC] bg-white text-sm font-bold text-[#5C4033] focus:outline-none focus:border-[#9B82E0]"
                />
              </div>

              {/* 2. Location */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-black text-[#5C4033]">
                  {isEn ? '2. Story Setting' : '2. 故事地點'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {LOCATION_PRESETS.map((loc) => {
                    const presetId = isEn ? loc.idEn : loc.idZh;
                    const presetLabel = isEn ? loc.labelEn : loc.labelZh;
                    return (
                      <button
                        key={loc.idZh}
                        type="button"
                        onClick={() => {
                          playPop(540);
                          setCustomLocation(presetId);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${
                          customLocation === presetId
                            ? 'bg-[#DCF5E4] border-[#6BCB77] text-[#35633E]'
                            : 'bg-[#FFF8EF] border-[#F0DCC4] text-[#7D665B]'
                        }`}
                      >
                        {loc.icon} {presetLabel}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Or type a place (e.g., Strawberry Cake Rooftop)'
                      : '或自行輸入地點（例如：草莓蛋糕屋頂）'
                  }
                  className="w-full h-11 px-3.5 rounded-xl border-2 border-[#E6DDFC] bg-white text-sm font-bold text-[#5C4033] focus:outline-none focus:border-[#9B82E0]"
                />
              </div>

              {/* 3. Plot */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-black text-[#5C4033]">
                  {isEn ? '3. Story Plot' : '3. 故事劇情'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PLOT_PRESETS.map((p) => {
                    const presetId = isEn ? p.idEn : p.idZh;
                    const presetLabel = isEn ? p.labelEn : p.labelZh;
                    return (
                      <button
                        key={p.idZh}
                        type="button"
                        onClick={() => {
                          playPop(540);
                          setCustomPlot(presetId);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${
                          customPlot === presetId
                            ? 'bg-[#FFF2CC] border-[#F4B43A] text-[#5C4033]'
                            : 'bg-[#FFF8EF] border-[#F0DCC4] text-[#7D665B]'
                        }`}
                      >
                        {p.icon} {presetLabel}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customPlot}
                  onChange={(e) => setCustomPlot(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Or type a plot (e.g., folding a rainbow blanket)'
                      : '或自行輸入劇情（例如：一起把彩虹摺成小棉被）'
                  }
                  className="w-full h-11 px-3.5 rounded-xl border-2 border-[#E6DDFC] bg-white text-sm font-bold text-[#5C4033] focus:outline-none focus:border-[#9B82E0]"
                />
              </div>
            </div>
          )}

          {/* AI Self-Directed Theater Script Card */}
          {storyData && (
            <div className="w-full bg-[#FFFDF7] text-[#5C4033] rounded-[28px] sm:rounded-[32px] p-4 sm:p-5 border-4 border-[#FFE082] shadow-lg animate-pop-in flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#5C4033]">{storyData.title}</h2>
                  {storyData.directorNote && (
                    <p className="text-xs sm:text-sm font-bold text-[#8D6E63]">{storyData.directorNote}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  aria-label={isSpeaking ? '暫停朗讀' : '播放朗讀'}
                  className="w-12 h-12 rounded-2xl bg-[#FFE5D4] text-[#D9673B] flex items-center justify-center shrink-0 active:scale-95"
                >
                  {isSpeaking ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </button>
              </div>

              {storyData.lines.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {storyData.lines.map((line, i) => {
                    const isActive = isSpeaking && i === activeLineIdx;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setActiveLineIdx(i);
                          readStoryAloud(line.text, storyData.language);
                        }}
                        className={`text-left rounded-2xl px-3.5 py-2.5 border-2 transition-all ${
                          isActive
                            ? 'bg-[#FFF5D6] border-[#FFD166] scale-[1.01]'
                            : 'bg-[#FFFDF9] border-[#F4E8D6]'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-black text-[#D9673B] mr-2">
                          {storyData.language === 'en' ? `[${line.speaker}]` : `【${line.speaker}】`}
                        </span>
                        <span className="text-sm sm:text-base font-medium leading-relaxed text-[#5C4033]">
                          {line.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-base leading-relaxed font-medium text-[#5C4033]/90">
                  {storyData.story}
                </p>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="w-full bg-[#FFE4E6] text-[#9F1239] rounded-2xl px-4 py-3 text-sm font-bold text-center">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Big Tell Story Button (Below stage on laptop, bottom on mobile) */}
        <div className="lg:col-span-5 lg:row-start-2 flex justify-center w-full">
          <button
            type="button"
            onClick={handleTellStory}
            disabled={loading}
            className="w-full max-w-sm h-16 sm:h-20 rounded-[28px] sm:rounded-[32px] bg-gradient-to-b from-[#FFD166] to-[#F7B838] border-4 border-[#FFF8E7] text-[#4A2E20] shadow-[0_8px_0_#C98E1D] active:translate-y-1.5 active:shadow-[0_2px_0_#C98E1D] transition-all flex items-center justify-center gap-3 text-lg sm:text-2xl font-black disabled:opacity-70"
          >
            {loading ? (
              <>
                <Sparkles className="w-7 h-7 animate-spin" />
                <span>{isEn ? 'Creating English Story...' : 'AI 編導故事中...'}</span>
              </>
            ) : storyData ? (
              <>
                <RotateCcw className="w-7 h-7" strokeWidth={2.8} />
                <span>{isEn ? 'New English Story' : '再演一個新故事'}</span>
              </>
            ) : (
              <>
                <BookOpen className="w-7 h-7" strokeWidth={2.8} />
                <span>{isEn ? 'Tell English Story' : 'AI 自導自演說故事'}</span>
              </>
            )}
          </button>
        </div>
      </main>

      {showNameEditor && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveName}
            className="w-full max-w-sm bg-[#FFFDF7] text-[#5C4033] rounded-[32px] p-6 border-4 border-[#D3C4FA] shadow-2xl flex flex-col gap-4 animate-pop-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black">家長設定：小朋友名字</h3>
              <button
                type="button"
                onClick={() => setShowNameEditor(false)}
                aria-label="關閉"
                className="w-10 h-10 rounded-full bg-[#F3EEFF] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#7D665B]">
              輸入寶貝的小名，卡皮巴拉會把名字放進專屬的睡前小劇場裡喔！
            </p>
            <input
              type="text"
              maxLength={16}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="例如：小晴、樂樂、Mia"
              autoFocus
              className="w-full h-14 px-4 rounded-2xl border-3 border-[#D3C4FA] bg-white text-lg font-bold text-[#5C4033] focus:outline-none focus:border-[#9B82E0]"
            />
            <button
              type="submit"
              className="w-full h-14 rounded-2xl bg-[#8E74DB] text-white text-lg font-black shadow-[0_5px_0_#6B52B8] active:translate-y-1"
            >
              儲存名字
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
