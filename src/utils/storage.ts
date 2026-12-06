import { CapybaraOutfit, CapybaraStyle, GameMode, HighScores } from '../types';

const STORAGE_KEY = 'capybara_island_save_v1';

interface SavedState {
  mode: GameMode;
  capyStyle: CapybaraStyle;
  childName: string;
  highScores: HighScores;
  outfit: CapybaraOutfit;
}

const DEFAULT_OUTFIT: CapybaraOutfit = {
  headwear: null,
  eyewear: null,
  neck: null,
  body: null,
};

const DEFAULT_STATE: SavedState = {
  mode: 'easy',
  capyStyle: '2d',
  childName: '小寶貝',
  highScores: {
    feeding: 0,
    dressup: 0,
    memory: 0,
    music: 0,
    onsen: 0,
  },
  outfit: DEFAULT_OUTFIT,
};

let memoryFallback: SavedState = { ...DEFAULT_STATE };

function sanitizeOutfit(raw: unknown): CapybaraOutfit {
  if (!raw || typeof raw !== 'object') return DEFAULT_OUTFIT;
  const obj = raw as Record<string, unknown>;
  return {
    headwear: typeof obj.headwear === 'string' ? (obj.headwear as CapybaraOutfit['headwear']) : null,
    eyewear: typeof obj.eyewear === 'string' ? (obj.eyewear as CapybaraOutfit['eyewear']) : null,
    neck: typeof obj.neck === 'string' ? (obj.neck as CapybaraOutfit['neck']) : null,
    body: typeof obj.body === 'string' ? (obj.body as CapybaraOutfit['body']) : null,
  };
}

function readState(): SavedState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return memoryFallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryFallback;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      mode: parsed.mode === 'challenge' ? 'challenge' : 'easy',
      capyStyle: parsed.capyStyle === '3d' ? '3d' : '2d',
      childName:
        typeof parsed.childName === 'string' && parsed.childName.trim()
          ? parsed.childName
          : DEFAULT_STATE.childName,
      highScores: {
        ...DEFAULT_STATE.highScores,
        ...(parsed.highScores ?? {}),
      },
      outfit: sanitizeOutfit(parsed.outfit),
    };
  } catch {
    return memoryFallback;
  }
}

function writeState(next: SavedState): void {
  memoryFallback = next;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Gracefully fallback to in-memory state
  }
}

export function loadSavedState(): SavedState {
  return readState();
}

export function saveMode(mode: GameMode): void {
  const cur = readState();
  writeState({ ...cur, mode });
}

export function saveCapyStyle(capyStyle: CapybaraStyle): void {
  const cur = readState();
  writeState({ ...cur, capyStyle });
}

export function saveChildName(childName: string): void {
  const cur = readState();
  writeState({ ...cur, childName: childName.trim() || '小寶貝' });
}

export function saveOutfit(outfit: CapybaraOutfit): void {
  const cur = readState();
  writeState({ ...cur, outfit });
}

export function saveHighScore(game: keyof HighScores, score: number): HighScores {
  const cur = readState();
  const best = Math.max(cur.highScores[game] || 0, score);
  const nextScores = { ...cur.highScores, [game]: best };
  writeState({ ...cur, highScores: nextScores });
  return nextScores;
}
