import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  Play,
  Square,
  Repeat,
  Download,
  Undo2,
  Trash2,
  Music,
  Sparkles,
  BookOpen,
  Hand,
  Piano,
} from 'lucide-react';
import { AnimalId, GameMode } from '../types';
import { AnimalIcon } from '../components/AnimalIcons';
import { GameHeader } from '../components/GameHeader';
import {
  playAnimalNote,
  playHappyChime,
  playPianoKey,
  playPop,
  playSoftNudge,
  renderMelodyToMp3,
  speakZh,
} from '../utils/sound';

interface MusicGameProps {
  mode: GameMode;
  onHome: () => void;
  bestScore: number;
  onScoreUpdate: (score: number) => void;
}

type TempoId = 'slow' | 'medium' | 'fast';

const TEMPO_OPTIONS: Array<{ id: TempoId; label: string; emoji: string; stepMs: number }> = [
  { id: 'slow', label: '慢慢', emoji: '🐢', stepMs: 560 },
  { id: 'medium', label: '適中', emoji: '🐰', stepMs: 400 },
  { id: 'fast', label: '輕快', emoji: '🐦', stepMs: 280 },
];

const BAND: Array<{
  id: AnimalId;
  label: string;
  note: string;
  bg: string;
  border: string;
  activeBg: string;
}> = [
  { id: 'bird', label: '小鳥', note: 'Do', bg: 'bg-[#FFE5EC]', border: 'border-[#FF9EBB]', activeBg: 'bg-[#FFC2D4]' },
  { id: 'turtle', label: '烏龜', note: 'Re', bg: 'bg-[#FFEAD6]', border: 'border-[#FFBA7A]', activeBg: 'bg-[#FFD2A6]' },
  { id: 'rabbit', label: '兔子', note: 'Mi', bg: 'bg-[#FFF7CC]', border: 'border-[#FFE066]', activeBg: 'bg-[#FFEB94]' },
  { id: 'monkey', label: '小猴', note: 'Fa', bg: 'bg-[#DCF5E4]', border: 'border-[#8AD1A3]', activeBg: 'bg-[#B3E8C4]' },
  { id: 'duck', label: '鴨子', note: 'Sol', bg: 'bg-[#E3F5FF]', border: 'border-[#89CFF0]', activeBg: 'bg-[#BDE7FF]' },
  { id: 'frog', label: '青蛙', note: 'La', bg: 'bg-[#EAE6FF]', border: 'border-[#B4A7FA]', activeBg: 'bg-[#D0C6FF]' },
  { id: 'cat', label: '小貓', note: 'Si', bg: 'bg-[#FCE8FF]', border: 'border-[#E6A4F7]', activeBg: 'bg-[#F3C4FF]' },
  { id: 'capybara', label: '卡皮巴拉', note: 'Do+', bg: 'bg-[#FFE5D4]', border: 'border-[#E6A67E]', activeBg: 'bg-[#FFD0B5]' },
];

const WHITE_KEYS = [
  { padIdx: 0, semitone: 0, solfege: 'Do', letter: 'C', keyHint: 'A', dotColor: 'bg-[#FF9EBB]' },
  { padIdx: 1, semitone: 2, solfege: 'Re', letter: 'D', keyHint: 'S', dotColor: 'bg-[#FFBA7A]' },
  { padIdx: 2, semitone: 4, solfege: 'Mi', letter: 'E', keyHint: 'D', dotColor: 'bg-[#FFE066]' },
  { padIdx: 3, semitone: 5, solfege: 'Fa', letter: 'F', keyHint: 'F', dotColor: 'bg-[#8AD1A3]' },
  { padIdx: 4, semitone: 7, solfege: 'Sol', letter: 'G', keyHint: 'G', dotColor: 'bg-[#89CFF0]' },
  { padIdx: 5, semitone: 9, solfege: 'La', letter: 'A', keyHint: 'H', dotColor: 'bg-[#B4A7FA]' },
  { padIdx: 6, semitone: 11, solfege: 'Si', letter: 'B', keyHint: 'J', dotColor: 'bg-[#E6A4F7]' },
  { padIdx: 7, semitone: 12, solfege: 'Do+', letter: 'C+', keyHint: 'K', dotColor: 'bg-[#E6A67E]' },
];

const BLACK_KEYS = [
  { semitone: 1, label: 'C#', keyHint: 'W', leftPct: 12.5 },
  { semitone: 3, label: 'D#', keyHint: 'E', leftPct: 25.0 },
  { semitone: 6, label: 'F#', keyHint: 'T', leftPct: 50.0 },
  { semitone: 8, label: 'G#', keyHint: 'Y', leftPct: 62.5 },
  { semitone: 10, label: 'A#', keyHint: 'U', leftPct: 75.0 },
];

interface ClassicSong {
  id: string;
  title: string;
  emoji: string;
  tempoIdx: number;
  notes: Array<number | null>;
}

// 0=Do, 1=Re, 2=Mi, 3=Fa, 4=Sol, 5=La, 6=Si, 7=Do+, null=Rest
const CLASSIC_SONGS: ClassicSong[] = [
  {
    id: 'twinkle',
    title: '小星星',
    emoji: '🌟',
    tempoIdx: 1,
    notes: [
      0, 0, 4, 4, 5, 5, 4, null,
      3, 3, 2, 2, 1, 1, 0, null,
      4, 4, 3, 3, 2, 2, 1, null,
      4, 4, 3, 3, 2, 2, 1, null,
      0, 0, 4, 4, 5, 5, 4, null,
      3, 3, 2, 2, 1, 1, 0,
    ],
  },
  {
    id: 'tigers',
    title: '兩隻老虎',
    emoji: '🐯',
    tempoIdx: 1,
    notes: [
      0, 1, 2, 0, 0, 1, 2, 0,
      2, 3, 4, null, 2, 3, 4, null,
      4, 5, 4, 3, 2, 0,
      4, 5, 4, 3, 2, 0,
      0, 4, 0, null, 0, 4, 0,
    ],
  },
  {
    id: 'mary',
    title: '瑪莉有隻小綿羊',
    emoji: '🐑',
    tempoIdx: 1,
    notes: [
      2, 1, 0, 1, 2, 2, 2, null,
      1, 1, 1, null, 2, 4, 4, null,
      2, 1, 0, 1, 2, 2, 2, 2,
      1, 1, 2, 1, 0,
    ],
  },
  {
    id: 'bee',
    title: '小蜜蜂',
    emoji: '🐝',
    tempoIdx: 1,
    notes: [
      4, 2, 2, null, 3, 1, 1, null,
      0, 1, 2, 3, 4, 4, 4, null,
      4, 2, 2, null, 3, 1, 1, null,
      0, 2, 4, 4, 2, null,
      1, 1, 1, 1, 1, 2, 3, null,
      2, 2, 2, 2, 2, 3, 4, null,
      4, 2, 2, null, 3, 1, 1, null,
      0, 2, 4, 4, 0,
    ],
  },
  {
    id: 'london',
    title: '倫敦鐵橋',
    emoji: '🌉',
    tempoIdx: 2,
    notes: [
      4, 5, 4, 3, 2, 3, 4, null,
      1, 2, 3, null, 2, 3, 4, null,
      4, 5, 4, 3, 2, 3, 4, null,
      1, 4, 2, 0,
    ],
  },
  {
    id: 'rowboat',
    title: '划小船',
    emoji: '🚣',
    tempoIdx: 1,
    notes: [
      0, 0, 0, 1, 2, null,
      2, 1, 2, 3, 4, null,
      7, 7, 7, 4, 4, 4, 2, 2, 2, 0, 0, 0,
      4, 3, 2, 1, 0,
    ],
  },
  {
    id: 'joy',
    title: '快樂頌',
    emoji: '🎶',
    tempoIdx: 1,
    notes: [
      2, 2, 3, 4, 4, 3, 2, 1,
      0, 0, 1, 2, 2, 1, 1, null,
      2, 2, 3, 4, 4, 3, 2, 1,
      0, 0, 1, 2, 1, 0, 0,
    ],
  },
  {
    id: 'train',
    title: '火車快飛',
    emoji: '🚂',
    tempoIdx: 2,
    notes: [
      4, 4, 2, 0, 4, 4, 2, 0,
      1, 2, 3, 1, 4, 4, 4, null,
      4, 4, 2, 0, 4, 4, 2, 0,
      4, 3, 2, 1, 0,
    ],
  },
  {
    id: 'elephant',
    title: '大象',
    emoji: '🐘',
    tempoIdx: 1,
    notes: [
      2, 1, 0, null, 2, 1, 0, null,
      4, 4, 5, 4, 2, 1, 0, null,
      2, 2, 1, 2, 4, null,
      5, 4, 2, 1, 0,
    ],
  },
  {
    id: 'doll',
    title: '妹妹背著洋娃娃',
    emoji: '🎎',
    tempoIdx: 1,
    notes: [
      4, 2, 4, 5, 4, 2, 0, null,
      1, 2, 4, 2, 1, null,
      2, 4, 5, 4, 2, 0, null,
      1, 2, 1, 0,
    ],
  },
  {
    id: 'jasmine',
    title: '茉莉花',
    emoji: '🌸',
    tempoIdx: 0,
    notes: [
      2, 2, 4, 5, 7, 7, 5, 4, 4, 5, 4, null,
      2, 2, 4, 5, 7, 7, 5, 4, 4, 5, 4, null,
      4, 4, 4, 2, 4, 5, 5, 4,
      2, 1, 2, 4, 2, 1, 0,
    ],
  },
  {
    id: 'jingle',
    title: '聖誕鈴聲',
    emoji: '🔔',
    tempoIdx: 2,
    notes: [
      2, 2, 2, null, 2, 2, 2, null,
      2, 4, 0, 1, 2, null,
      3, 3, 3, 3, 3, 2, 2, 2,
      2, 1, 1, 2, 1, null, 4, null,
      2, 2, 2, null, 2, 2, 2, null,
      2, 4, 0, 1, 2, null,
      3, 3, 3, 3, 3, 2, 2, 2,
      4, 4, 3, 1, 0,
    ],
  },
  {
    id: 'airplane',
    title: '造飛機',
    emoji: '✈️',
    tempoIdx: 1,
    notes: [
      2, 4, 4, null, 2, 4, 5, 4, null,
      2, 4, 4, null, 2, 1, 0, null,
      0, 1, 2, 4, 4, 2, 4, null,
      5, 4, 2, 1, 0,
    ],
  },
  {
    id: 'cuckoo',
    title: '布穀',
    emoji: '🕊️',
    tempoIdx: 1,
    notes: [
      4, 2, null, 4, 2, null,
      4, 3, 2, 1, 0, null,
      1, 2, 3, 1, 2, 3, 4, 2,
      4, 3, 2, 1, 0,
    ],
  },
];

const MAX_COMPOSED_NOTES = 64;

function findNextPlayableStep(song: Array<number | null>, startIdx: number): number {
  let idx = startIdx;
  while (idx < song.length && song[idx] === null) {
    idx++;
  }
  return idx;
}

export const MusicGame: React.FC<MusicGameProps> = ({
  mode,
  onHome,
  bestScore,
  onScoreUpdate,
}) => {
  const [instrumentView, setInstrumentView] = useState<'animals' | 'piano'>('animals');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeBlackSemitone, setActiveBlackSemitone] = useState<number | null>(null);
  const [notes, setNotes] = useState<Array<{ id: number; idx: number }>>([]);
  const [blackNotes, setBlackNotes] = useState<Array<{ id: number; semitone: number }>>([]);

  // Challenge mode states
  const [melody, setMelody] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [score, setScore] = useState(0);
  const demoTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  // Easy mode: Classic Songs Practice + Custom Composer states
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [composedSong, setComposedSong] = useState<Array<number | null>>([]);
  const [isRecording, setIsRecording] = useState(true);
  const [isPracticing, setIsPracticing] = useState(false);
  const [practiceStep, setPracticeStep] = useState(0);
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [isPlayingCustom, setIsPlayingCustom] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [tempoIdx, setTempoIdx] = useState(1);
  const [playingBeatIndex, setPlayingBeatIndex] = useState<number | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const customPlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeChipRef = useRef<HTMLButtonElement | null>(null);
  const instrumentViewRef = useRef(instrumentView);
  const songRef = useRef(composedSong);
  const isLoopingRef = useRef(isLooping);
  const stepMsRef = useRef(TEMPO_OPTIONS[1].stepMs);
  const isPlayingCustomRef = useRef(isPlayingCustom);

  useEffect(() => {
    instrumentViewRef.current = instrumentView;
  }, [instrumentView]);

  useEffect(() => {
    songRef.current = composedSong;
  }, [composedSong]);

  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  useEffect(() => {
    stepMsRef.current = TEMPO_OPTIONS[tempoIdx].stepMs;
  }, [tempoIdx]);

  useEffect(() => {
    isPlayingCustomRef.current = isPlayingCustom;
  }, [isPlayingCustom]);

  useEffect(() => {
    activeChipRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }, [practiceStep, playingBeatIndex]);

  const clearDemoTimers = () => {
    demoTimersRef.current.forEach((t) => clearTimeout(t));
    demoTimersRef.current = [];
  };

  const stopCustomPlayback = () => {
    if (customPlayTimerRef.current) {
      clearTimeout(customPlayTimerRef.current);
      customPlayTimerRef.current = null;
    }
    isPlayingCustomRef.current = false;
    setIsPlayingCustom(false);
    setPlayingBeatIndex(null);
  };

  useEffect(() => {
    return () => {
      clearDemoTimers();
      stopCustomPlayback();
    };
  }, []);

  const triggerAnimalVisual = (idx: number) => {
    if (instrumentViewRef.current === 'piano') {
      playPianoKey(WHITE_KEYS[idx]?.semitone ?? 0);
    } else {
      playAnimalNote(idx);
    }
    setActiveIndex(idx);
    const noteId = Date.now() + Math.random();
    setNotes((prev) => [...prev.slice(-10), { id: noteId, idx }]);
    setTimeout(() => {
      setActiveIndex((cur) => (cur === idx ? null : cur));
    }, 260);
    setTimeout(() => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    }, 1100);
  };

  const handleBlackKeyTap = (semitone: number) => {
    playPianoKey(semitone);
    setActiveBlackSemitone(semitone);
    const noteId = Date.now() + Math.random();
    setBlackNotes((prev) => [...prev.slice(-8), { id: noteId, semitone }]);
    setTimeout(() => {
      setActiveBlackSemitone((cur) => (cur === semitone ? null : cur));
    }, 240);
    setTimeout(() => {
      setBlackNotes((prev) => prev.filter((n) => n.id !== noteId));
    }, 1000);
  };

  const playMelodySequence = (seq: number[]) => {
    clearDemoTimers();
    setIsPlayingDemo(true);
    setUserStep(0);

    seq.forEach((animalIdx, step) => {
      const t = setTimeout(() => {
        triggerAnimalVisual(animalIdx);
        if (step === seq.length - 1) {
          const doneTimer = setTimeout(() => {
            setIsPlayingDemo(false);
          }, 420);
          demoTimersRef.current.push(doneTimer);
        }
      }, 450 + step * 560);
      demoTimersRef.current.push(t);
    });
  };

  const startNewChallenge = () => {
    const firstTwo = [
      Math.floor(Math.random() * BAND.length),
      Math.floor(Math.random() * BAND.length),
    ];
    setScore(0);
    setMelody(firstTwo);
    playMelodySequence(firstTwo);
  };

  useEffect(() => {
    if (mode === 'challenge') {
      stopCustomPlayback();
      setIsPracticing(false);
      startNewChallenge();
    } else {
      clearDemoTimers();
      setIsPlayingDemo(false);
      setMelody([]);
      setUserStep(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const scheduleCustomBeat = (beatIdx: number) => {
    if (!isPlayingCustomRef.current) return;
    const currentSong = songRef.current;
    if (currentSong.length === 0) {
      stopCustomPlayback();
      return;
    }

    const safeIdx = beatIdx % currentSong.length;
    setPlayingBeatIndex(safeIdx);
    const noteVal = currentSong[safeIdx];
    if (noteVal !== null) {
      triggerAnimalVisual(noteVal);
    }

    const nextIdx = safeIdx + 1;
    const shouldContinue = nextIdx < currentSong.length || isLoopingRef.current;

    customPlayTimerRef.current = setTimeout(() => {
      if (!isPlayingCustomRef.current) return;
      if (shouldContinue) {
        scheduleCustomBeat(nextIdx >= currentSong.length ? 0 : nextIdx);
      } else {
        stopCustomPlayback();
      }
    }, stepMsRef.current);
  };

  const handleTogglePlayCustom = () => {
    if (isPlayingCustom) {
      stopCustomPlayback();
      return;
    }
    if (composedSong.length === 0) return;
    isPlayingCustomRef.current = true;
    setIsPlayingCustom(true);
    scheduleCustomBeat(0);
  };

  const handleSelectClassicSong = (song: ClassicSong) => {
    stopCustomPlayback();
    playPop(600);
    setSelectedSongId(song.id);
    setComposedSong([...song.notes]);
    setTempoIdx(song.tempoIdx);
    setIsRecording(false);
    setIsPracticing(true);
    setPracticeCompleted(false);
    setPracticeStep(findNextPlayableStep(song.notes, 0));
  };

  const handleSwitchToCustomCompose = () => {
    stopCustomPlayback();
    playPop(520);
    setSelectedSongId(null);
    setIsPracticing(false);
    setPracticeCompleted(false);
    setIsRecording(true);
  };

  const handleTogglePractice = () => {
    if (composedSong.length === 0) return;
    stopCustomPlayback();
    playPop(560);
    if (isPracticing) {
      setIsPracticing(false);
      setPracticeCompleted(false);
    } else {
      setIsRecording(false);
      setIsPracticing(true);
      setPracticeCompleted(false);
      setPracticeStep(findNextPlayableStep(composedSong, 0));
    }
  };

  const handleRestartPractice = () => {
    stopCustomPlayback();
    playPop(580);
    setIsRecording(false);
    setIsPracticing(true);
    setPracticeCompleted(false);
    setPracticeStep(findNextPlayableStep(composedSong, 0));
  };

  const handleAppendRest = () => {
    if (composedSong.length >= MAX_COMPOSED_NOTES) return;
    playPop(340);
    setComposedSong((prev) => [...prev, null]);
  };

  const handleRemoveBeat = (indexToRemove: number) => {
    playPop(420);
    setComposedSong((prev) => {
      const next = prev.filter((_, idx) => idx !== indexToRemove);
      if (next.length === 0) {
        stopCustomPlayback();
        setIsPracticing(false);
      } else if (isPracticing) {
        setPracticeStep(findNextPlayableStep(next, Math.min(practiceStep, next.length - 1)));
      }
      return next;
    });
  };

  const handleUndoBeat = () => {
    if (composedSong.length === 0) return;
    playPop(390);
    setComposedSong((prev) => {
      const next = prev.slice(0, -1);
      if (next.length === 0) {
        stopCustomPlayback();
        setIsPracticing(false);
      }
      return next;
    });
  };

  const handleClearSong = () => {
    stopCustomPlayback();
    playSoftNudge();
    setSelectedSongId(null);
    setIsPracticing(false);
    setPracticeCompleted(false);
    setComposedSong([]);
  };

  const handleCycleTempo = () => {
    playPop(560);
    setTempoIdx((prev) => (prev + 1) % TEMPO_OPTIONS.length);
  };

  const handleDownloadSong = async () => {
    if (composedSong.length === 0 || downloadStatus === 'saving') return;
    setDownloadStatus('saving');
    try {
      const mp3Blob = await renderMelodyToMp3(composedSong, TEMPO_OPTIONS[tempoIdx].stepMs, 1);
      const url = URL.createObjectURL(mp3Blob);
      const link = document.createElement('a');
      link.href = url;
      const songTitle = selectedSong ? selectedSong.title : '卡皮巴拉音樂創作';
      link.download = `${songTitle}-${Date.now()}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      playHappyChime();
      setDownloadStatus('saved');
      setTimeout(() => setDownloadStatus('idle'), 2200);
    } catch {
      setDownloadStatus('idle');
    }
  };

  const handlePadTap = (idx: number) => {
    if (mode === 'challenge' && isPlayingDemo) return;

    triggerAnimalVisual(idx);

    if (mode === 'easy') {
      // Practice Follow-Along Mode
      if (isPracticing && !isPlayingCustom && composedSong.length > 0 && !practiceCompleted) {
        const expectedNote = composedSong[practiceStep];
        if (idx === expectedNote) {
          const nextStep = findNextPlayableStep(composedSong, practiceStep + 1);
          if (nextStep >= composedSong.length) {
            setPracticeCompleted(true);
            setTimeout(() => {
              playHappyChime();
              speakZh('太棒了，你完成這首好聽的兒歌囉！');
            }, 260);
          } else {
            setPracticeStep(nextStep);
          }
        }
        return;
      }

      if (isRecording) {
        setComposedSong((prev) =>
          prev.length < MAX_COMPOSED_NOTES ? [...prev, idx] : prev
        );
      }
      return;
    }

    if (mode === 'challenge' && melody.length > 0) {
      if (idx === melody[userStep]) {
        const nextStep = userStep + 1;
        if (nextStep >= melody.length) {
          const nextScore = score + 1;
          setScore(nextScore);
          onScoreUpdate(nextScore);
          setIsPlayingDemo(true);
          const nextMelody = [...melody, Math.floor(Math.random() * BAND.length)];
          setMelody(nextMelody);
          const t = setTimeout(() => {
            playHappyChime();
            if (nextScore % 3 === 0) {
              speakZh('好聽極了，繼續加油！');
            }
            const t2 = setTimeout(() => playMelodySequence(nextMelody), 700);
            demoTimersRef.current.push(t2);
          }, 340);
          demoTimersRef.current.push(t);
        } else {
          setUserStep(nextStep);
        }
      } else {
        setIsPlayingDemo(true);
        const t = setTimeout(() => {
          playSoftNudge();
          const t2 = setTimeout(() => playMelodySequence(melody), 550);
          demoTimersRef.current.push(t2);
        }, 280);
        demoTimersRef.current.push(t);
      }
    }
  };

  const handlePadTapRef = useRef(handlePadTap);
  handlePadTapRef.current = handlePadTap;
  const handleBlackKeyTapRef = useRef(handleBlackKeyTap);
  handleBlackKeyTapRef.current = handleBlackKeyTap;

  useEffect(() => {
    if (instrumentView !== 'piano') return;
    const whiteMap: Record<string, number> = {
      a: 0,
      s: 1,
      d: 2,
      f: 3,
      g: 4,
      h: 5,
      j: 6,
      k: 7,
    };
    const blackMap: Record<string, number> = {
      w: 1,
      e: 3,
      t: 6,
      y: 8,
      u: 10,
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toLowerCase();
      if (key in whiteMap) {
        handlePadTapRef.current(whiteMap[key]);
      } else if (key in blackMap) {
        handleBlackKeyTapRef.current(blackMap[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [instrumentView]);

  const activeTempo = TEMPO_OPTIONS[tempoIdx];
  const selectedSong = CLASSIC_SONGS.find((s) => s.id === selectedSongId) ?? null;
  const targetPracticeNote =
    mode === 'easy' && isPracticing && !isPlayingCustom && !practiceCompleted && composedSong.length > 0
      ? composedSong[practiceStep]
      : null;

  const totalPlayableNotes = composedSong.filter((n) => n !== null).length;
  const completedPlayableNotes = practiceCompleted
    ? totalPlayableNotes
    : composedSong.slice(0, practiceStep).filter((n) => n !== null).length;

  return (
    <div className="relative min-h-[100dvh] w-full bg-gradient-to-b from-[#E5F2FF] via-[#FFF6E5] to-[#FFE7EB] flex flex-col justify-between overflow-x-hidden">
      <GameHeader
        onHome={onHome}
        mode={mode}
        score={score}
        bestScore={bestScore}
        rightSlot={
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {/* Switch between Cute Animal Pads and Large B&W Piano Keys */}
            <div className="flex items-center bg-white/90 border-3 border-[#E2D6C8] rounded-2xl p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  playPop(520);
                  setInstrumentView('animals');
                }}
                className={`px-2.5 sm:px-3 h-9 sm:h-10 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1 transition-all whitespace-nowrap ${
                  instrumentView === 'animals'
                    ? 'bg-[#FFE5EC] text-[#A83256] shadow-sm'
                    : 'text-[#8D6E63] hover:text-[#5C4033]'
                }`}
              >
                <span aria-hidden="true">🐾</span>
                <span>動物</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playPop(580);
                  setInstrumentView('piano');
                }}
                className={`px-2.5 sm:px-3 h-9 sm:h-10 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1 transition-all whitespace-nowrap ${
                  instrumentView === 'piano'
                    ? 'bg-[#5C4033] text-white shadow-sm'
                    : 'text-[#8D6E63] hover:text-[#5C4033]'
                }`}
              >
                <Piano className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>黑白鋼琴</span>
              </button>
            </div>

            {mode === 'challenge' ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => !isPlayingDemo && playMelodySequence(melody)}
                  aria-label="再聽一次旋律"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FFFDF7] border-3 border-[#8CC5FA] text-[#457B9D] flex items-center justify-center shadow-sm active:scale-95"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={startNewChallenge}
                  aria-label="重新開始旋律"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FFFDF7] border-3 border-[#F5CBA7] text-[#8D6E63] flex items-center justify-center shadow-sm active:scale-95"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playPop(500);
                  if (!isRecording) {
                    setIsPracticing(false);
                    setPracticeCompleted(false);
                  }
                  setIsRecording((r) => !r);
                }}
                className={`px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-2xl border-3 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition-all whitespace-nowrap ${
                  isRecording
                    ? 'bg-[#FFE5EC] border-[#FF8FAB] text-[#B83B5E]'
                    : 'bg-[#FFFDF7] border-[#B3DCFF] text-[#457B9D]'
                }`}
              >
                <Music className="w-4 h-4 shrink-0" />
                <span>{isRecording ? '● 編曲錄音中' : '自由彈奏中'}</span>
              </button>
            )}
          </div>
        }
      />

      <main className="flex-1 flex flex-col items-center justify-center px-3 sm:px-6 pb-4 sm:pb-6 gap-2.5 sm:gap-4 max-w-5xl mx-auto w-full">
        {/* Easy Mode: Classic Songs Library + Sequencer / Practice Studio */}
        {mode === 'easy' && (
          <section className="w-full bg-white/88 backdrop-blur-sm border-4 border-[#FFE0A3] rounded-[26px] sm:rounded-[30px] p-2.5 sm:p-4 shadow-sm flex flex-col gap-2 sm:gap-2.5">
            {/* Classic Children's Songs Horizontal Picker */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={handleSwitchToCustomCompose}
                className={`shrink-0 px-3 py-1.5 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center gap-1 transition-all active:scale-95 ${
                  selectedSongId === null
                    ? 'bg-[#FFE5EC] border-[#FF8FAB] text-[#A83256] shadow-sm'
                    : 'bg-[#FFFDF7] border-[#EAD9C8] text-[#7A5C48]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>自由編曲</span>
              </button>

              <span className="shrink-0 text-xs font-black text-[#A07D64] px-1 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                兒歌：
              </span>

              {CLASSIC_SONGS.map((song) => {
                const isSelected = selectedSongId === song.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleSelectClassicSong(song)}
                    className={`shrink-0 px-3 py-1.5 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center gap-1 transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-[#FFF0B3] border-[#F4B43A] text-[#6B4411] shadow-sm scale-[1.02]'
                        : 'bg-[#FFFDF7] border-[#F0E1CE] text-[#6D4C3D] hover:bg-[#FFF8E7]'
                    }`}
                  >
                    <span>{song.emoji}</span>
                    <span>{song.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Header Row: Song Title + Edit Tools */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm sm:text-base font-black text-[#5C4033] flex items-center gap-1.5">
                  {selectedSong ? `${selectedSong.emoji} ${selectedSong.title}` : '🎼 我的編曲樂譜'}
                </span>
                {isPracticing ? (
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#DCF5E4] text-[#2B6E44] border border-[#8AD1A3]">
                    {practiceCompleted
                      ? '🎉 演奏完成！'
                      : `🎹 跟彈進度 ${completedPlayableNotes}/${totalPlayableNotes}`}
                  </span>
                ) : (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FFF3CD] text-[#8D6E63]">
                    {composedSong.length}/{MAX_COMPOSED_NOTES}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {!isPracticing && (
                  <button
                    type="button"
                    onClick={handleAppendRest}
                    disabled={composedSong.length >= MAX_COMPOSED_NOTES}
                    className="px-2.5 py-1 rounded-xl bg-[#E8F4FF] border-2 border-[#A2D2FF] text-[#3B6E8C] font-black text-xs disabled:opacity-40 active:scale-95 transition-transform"
                  >
                    🫧 空一拍
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCycleTempo}
                  className="px-2.5 py-1 rounded-xl bg-[#FFF6D6] border-2 border-[#FFD166] text-[#7D5A20] font-black text-xs active:scale-95 transition-transform"
                >
                  {activeTempo.emoji} {activeTempo.label}
                </button>
                {!isPracticing && (
                  <>
                    <button
                      type="button"
                      onClick={handleUndoBeat}
                      disabled={composedSong.length === 0}
                      aria-label="退回一個音符"
                      className="p-1.5 sm:px-2.5 sm:py-1 rounded-xl bg-[#FFFDF7] border-2 border-[#E8D5C4] text-[#7A5C48] font-black text-xs disabled:opacity-40 active:scale-95 flex items-center gap-1"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">退回</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearSong}
                      disabled={composedSong.length === 0}
                      aria-label="清空樂譜"
                      className="p-1.5 sm:px-2.5 sm:py-1 rounded-xl bg-[#FFFDF7] border-2 border-[#FFC4C4] text-[#C85A5A] font-black text-xs disabled:opacity-40 active:scale-95 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">清空</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Visual Sheet Music Strip */}
            <div className="min-h-[54px] max-h-20 sm:max-h-24 overflow-y-auto rounded-2xl bg-[#FFF9EC] border-2 border-dashed border-[#F2D199] p-2 flex flex-wrap items-center gap-1.5">
              {composedSong.length === 0 ? (
                <p className="w-full text-center text-xs sm:text-sm font-bold text-[#9C7A63] py-1.5">
                  點上方經典兒歌來練習演奏，或直接點下方可愛小動物寫自己的歌！
                </p>
              ) : (
                composedSong.map((item, idx) => {
                  const isDemoBeat = playingBeatIndex === idx;
                  const isPracticeTarget =
                    isPracticing && !isPlayingCustom && !practiceCompleted && practiceStep === idx;
                  const isAlreadyPlayed =
                    isPracticing && (practiceCompleted || idx < practiceStep);
                  const animal = item !== null ? BAND[item] : null;

                  return (
                    <button
                      key={`${idx}-${item ?? 'rest'}`}
                      ref={isDemoBeat || isPracticeTarget ? activeChipRef : undefined}
                      type="button"
                      onClick={() => {
                        if (isPracticing) {
                          if (item !== null) {
                            triggerAnimalVisual(item);
                          }
                        } else {
                          handleRemoveBeat(idx);
                        }
                      }}
                      title={isPracticing ? '點擊試聽音符' : '點一下可移除此音符'}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-xl border-2 text-xs font-black transition-all active:scale-90 ${
                        animal
                          ? `${animal.bg} ${animal.border} text-[#5C4033]`
                          : 'bg-[#F0F7FF] border-[#B3DCFF] text-[#457B9D]'
                      } ${
                        isDemoBeat || isPracticeTarget
                          ? 'scale-110 ring-4 ring-[#FFD166] shadow-md z-10'
                          : isAlreadyPlayed
                            ? 'opacity-45'
                            : 'hover:opacity-85'
                      }`}
                    >
                      {animal ? (
                        <>
                          <AnimalIcon id={animal.id} className="w-4 h-4 sm:w-5 sm:h-5" />
                          <span>{animal.note}</span>
                        </>
                      ) : (
                        <span>🫧 休</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Playback + Practice + Loop + Download Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleTogglePractice}
                  disabled={composedSong.length === 0}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border-3 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm disabled:opacity-45 active:scale-95 transition-all ${
                    isPracticing
                      ? 'bg-[#FF9EBB] border-[#D95B82] text-white'
                      : 'bg-[#FFFDF7] border-[#FFBA7A] text-[#9E5A1E]'
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  <span>{isPracticing ? '跟彈練習中' : '跟彈練習'}</span>
                </button>

                {isPracticing && (
                  <button
                    type="button"
                    onClick={handleRestartPractice}
                    aria-label="從頭練習"
                    className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-[#FFF6D6] border-3 border-[#FFD166] text-[#7D5A20] font-black text-xs sm:text-sm flex items-center gap-1 shadow-sm active:scale-95"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重來</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTogglePlayCustom}
                  disabled={composedSong.length === 0}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl border-3 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm disabled:opacity-45 active:scale-95 transition-all ${
                    isPlayingCustom
                      ? 'bg-[#FF8FAB] border-[#E05D84] text-white'
                      : 'bg-[#7AD88E] border-[#4CA863] text-white'
                  }`}
                >
                  {isPlayingCustom ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>停止</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>示範播放</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playPop(540);
                    setIsLooping((l) => !l);
                  }}
                  aria-pressed={isLooping}
                  className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl border-3 font-black text-xs sm:text-sm flex items-center gap-1 shadow-sm active:scale-95 transition-all ${
                    isLooping
                      ? 'bg-[#FFE59E] border-[#F0B43A] text-[#6B4411]'
                      : 'bg-[#FFFDF7] border-[#E2D6C8] text-[#8C7768]'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>重複 {isLooping ? '開' : '關'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadSong}
                disabled={composedSong.length === 0 || downloadStatus === 'saving'}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl bg-[#6EC1F0] border-3 border-[#3D91C2] text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm disabled:opacity-45 active:scale-95 transition-all"
              >
                {downloadStatus === 'saved' ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>已下載！</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{downloadStatus === 'saving' ? '製作中...' : '下載 (.mp3)'}</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {mode === 'challenge' && melody.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 bg-white/85 border-3 border-[#B3DCFF] rounded-full px-4 py-2 shadow-sm">
            {melody.map((_, i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full transition-all ${
                  i < userStep
                    ? 'bg-[#6BCB77] scale-110'
                    : isPlayingDemo
                      ? 'bg-[#FFD166]'
                      : 'bg-[#E2E8F0]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Keyboard Area: Switchable between 8 Animal Pads and Large B&W Piano Keyboard */}
        {instrumentView === 'animals' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5 w-full">
            {BAND.map((animal, idx) => {
              const isLit = activeIndex === idx;
              const isPracticeTarget = targetPracticeNote === idx;
              const animalNotes = notes.filter((n) => n.idx === idx);

              return (
                <button
                  key={animal.id}
                  type="button"
                  onPointerDown={() => handlePadTap(idx)}
                  aria-label={`${animal.label} ${animal.note}`}
                  className={`relative h-24 sm:h-30 md:h-36 lg:h-40 rounded-[24px] sm:rounded-[30px] border-4 ${animal.border} ${
                    isLit
                      ? `${animal.activeBg} scale-105 ring-8 ring-white/80`
                      : isPracticeTarget
                        ? `${animal.activeBg} ring-8 ring-[#FFD166] shadow-[0_0_24px_rgba(255,209,102,0.85)] scale-[1.03]`
                        : `${animal.bg} hover:scale-[1.02]`
                  } shadow-[0_7px_0_rgba(92,64,51,0.12)] active:translate-y-1.5 transition-all duration-100 flex flex-col items-center justify-center touch-manipulation select-none`}
                >
                  {isPracticeTarget && (
                    <span className="pointer-events-none absolute -top-2.5 -right-2 px-2 py-0.5 rounded-full bg-[#FFD166] border-2 border-white text-xs sm:text-sm font-black text-[#5C4033] shadow animate-bounce">
                      👆 點這裡
                    </span>
                  )}

                  {animalNotes.map((n) => (
                    <span
                      key={n.id}
                      className="pointer-events-none absolute top-2 right-3 sm:right-4 text-2xl sm:text-3xl font-black text-[#FF7B8A] animate-heart-rise"
                    >
                      ♪
                    </span>
                  ))}

                  <div className={`transition-transform duration-150 ${isLit ? '-translate-y-2 scale-110' : ''}`}>
                    <AnimalIcon id={animal.id} className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-22 lg:h-22" />
                  </div>
                  <span className="text-xs sm:text-sm font-black text-[#5C4033]/75 tracking-wide">
                    {animal.note}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="w-full bg-[#5C4033] rounded-[26px] sm:rounded-[34px] p-2.5 sm:p-4 shadow-[0_10px_0_#3D281E,0_18px_32px_rgba(92,64,51,0.18)] select-none">
            {/* Classic Piano Felt Strip + Hint Header */}
            <div className="flex items-center justify-between px-2 pb-1.5 text-[#FBE5C8] text-[11px] sm:text-xs font-bold">
              <span>🎹 大型黑白琴鍵練習</span>
              <span className="hidden lg:inline opacity-85">
                鍵盤快捷鍵：白鍵 A S D F G H J K · 黑鍵 W E T Y U
              </span>
            </div>
            <div className="h-2 bg-[#D95B66] rounded-t-lg mx-0.5" />

            {/* 8 Large White Keys + 5 Elevated Black Keys */}
            <div className="relative w-full h-56 sm:h-68 md:h-76 lg:h-84 flex gap-[3px] sm:gap-1 bg-[#2E1E16] p-1 sm:p-1.5 rounded-b-[20px]">
              {WHITE_KEYS.map((wk) => {
                const isLit = activeIndex === wk.padIdx;
                const isPracticeTarget = targetPracticeNote === wk.padIdx;
                const keyNotes = notes.filter((n) => n.idx === wk.padIdx);
                const animal = BAND[wk.padIdx];

                return (
                  <button
                    key={wk.letter}
                    type="button"
                    onPointerDown={() => handlePadTap(wk.padIdx)}
                    aria-label={`鋼琴白鍵 ${wk.solfege} ${wk.letter}`}
                    className={`relative flex-1 h-full rounded-b-[12px] sm:rounded-b-[16px] border-x border-b-[6px] transition-all duration-100 flex flex-col items-center justify-end pb-2 sm:pb-3.5 gap-0.5 sm:gap-1 touch-manipulation select-none ${
                      isLit
                        ? 'bg-gradient-to-b from-[#FFF3C4] to-[#FFE082] border-[#E0B136] translate-y-1.5 shadow-inner'
                        : isPracticeTarget
                          ? 'bg-gradient-to-b from-[#FFF9DB] to-[#FFE89E] border-[#F4B43A] ring-4 ring-[#FFD166] z-10'
                          : 'bg-gradient-to-b from-[#FFFFFF] via-[#FDFBF7] to-[#EFE8DE] border-[#D6CCC2] hover:bg-[#FFFDF7]'
                    }`}
                  >
                    {isPracticeTarget && (
                      <span className="pointer-events-none absolute bottom-16 sm:bottom-22 px-1.5 sm:px-2 py-0.5 rounded-full bg-[#FFD166] border-2 border-white text-[10px] sm:text-xs font-black text-[#5C4033] shadow animate-bounce z-30 whitespace-nowrap">
                        👆 按這裡
                      </span>
                    )}

                    {keyNotes.map((n) => (
                      <span
                        key={n.id}
                        className="pointer-events-none absolute top-4 sm:top-6 text-xl sm:text-3xl font-black text-[#FF7B8A] animate-heart-rise z-30"
                      >
                        ♪
                      </span>
                    ))}

                    <AnimalIcon
                      id={animal.id}
                      className="w-6 h-6 sm:w-8 sm:h-8 md:w-9 md:h-9 opacity-90 pointer-events-none"
                    />
                    <span className="text-xs sm:text-base md:text-lg font-black text-[#4A2E20] leading-none">
                      {wk.solfege}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#8D6E63] leading-none">
                      {wk.letter}
                      <span className="hidden lg:inline"> · {wk.keyHint}</span>
                    </span>
                  </button>
                );
              })}

              {/* 5 Real Elevated Black Keys */}
              {BLACK_KEYS.map((bk) => {
                const isLit = activeBlackSemitone === bk.semitone;
                const bkNotes = blackNotes.filter((n) => n.semitone === bk.semitone);

                return (
                  <button
                    key={bk.label}
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handleBlackKeyTap(bk.semitone);
                    }}
                    style={{ left: `${bk.leftPct}%` }}
                    aria-label={`鋼琴黑鍵 ${bk.label}`}
                    className={`absolute top-1.5 -translate-x-1/2 z-20 w-[8.6%] sm:w-[7.2%] h-[56%] rounded-b-[10px] sm:rounded-b-[13px] border-x border-b-4 border-[#0D0A09] flex flex-col items-center justify-end pb-2 sm:pb-3 gap-0.5 transition-all duration-75 touch-manipulation select-none ${
                      isLit
                        ? 'bg-gradient-to-b from-[#6B544B] to-[#3B2E29] translate-y-1.5 shadow-[0_2px_0_#0D0A09]'
                        : 'bg-gradient-to-b from-[#453B37] via-[#28211F] to-[#171312] shadow-[0_6px_0_#0D0A09] hover:from-[#524642]'
                    }`}
                  >
                    {bkNotes.map((n) => (
                      <span
                        key={n.id}
                        className="pointer-events-none absolute top-2 text-lg sm:text-2xl font-black text-[#FFD166] animate-heart-rise"
                      >
                        ♪
                      </span>
                    ))}
                    <div className="w-[65%] h-1 rounded-full bg-white/15 mb-auto mt-1.5 pointer-events-none" />
                    <span className="text-[9px] sm:text-xs font-black text-[#E8DDD5] leading-none">
                      {bk.label}
                    </span>
                    <span className="hidden lg:inline text-[9px] font-bold text-[#B3A499] leading-none">
                      {bk.keyHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
