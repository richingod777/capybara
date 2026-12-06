// Web Audio API synthesizer + Warm Natural Human Voice (Gemini TTS)
import { Mp3Encoder } from '@breezystack/lamejs';

let audioCtx: AudioContext | null = null;
let isMuted = false;

// Active voice playback management
let currentAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
const clientTtsCache = new Map<string, string>();

function getCtx(): AudioContext | null {
  if (isMuted) return null;
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(muted: boolean): void {
  isMuted = muted;
  if (muted) {
    stopSpeaking();
  }
}

export function getSoundMuted(): boolean {
  return isMuted;
}

export function playPop(pitch = 520): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.09);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playCapybaraVoice(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.13].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = idx === 0 ? 310 : 370;
    osc.frequency.setValueAtTime(base, now + offset);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + offset + 0.07);
    osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + offset + 0.14);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.22, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.17);
  });
}

export function playMunch(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.12, 0.24].forEach((offset, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const freq = 220 + i * 35;
    osc.frequency.setValueAtTime(freq, now + offset);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + offset + 0.08);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.2, now + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.1);
  });
}

export function playHappyChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + idx * 0.08;
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  });
}

export function playSparkle(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [784, 987.77, 1174.66];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  });
}

export function playSoftNudge(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.21);
}

// 8 full C-major octave notes: Do Re Mi Fa Sol La Si Do
const ANIMAL_FREQUENCIES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

// Full 13 chromatic piano keys from C5 (0) to C6 (12)
const PIANO_FREQUENCIES = [
  523.25, // 0: C5
  554.37, // 1: C#5
  587.33, // 2: D5
  622.25, // 3: D#5
  659.25, // 4: E5
  698.46, // 5: F5
  739.99, // 6: F#5
  783.99, // 7: G5
  830.61, // 8: G#5
  880.0,  // 9: A5
  932.33, // 10: A#5
  987.77, // 11: B5
  1046.5, // 12: C6
];

export function playPianoKey(semitone: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = PIANO_FREQUENCIES[Math.max(0, Math.min(PIANO_FREQUENCIES.length - 1, semitone))];

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc3 = ctx.createOscillator();
  const master = ctx.createGain();
  const g2 = ctx.createGain();
  const g3 = ctx.createGain();

  // Warm upright/electric piano harmonic blend
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);
  g2.gain.setValueAtTime(0.09, now);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, now);
  g3.gain.setValueAtTime(0.035, now);
  g3.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  master.gain.setValueAtTime(0.001, now);
  master.gain.linearRampToValueAtTime(0.28, now + 0.01);
  master.gain.exponentialRampToValueAtTime(0.08, now + 0.22);
  master.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

  osc1.connect(master);
  osc2.connect(g2);
  g2.connect(master);
  osc3.connect(g3);
  g3.connect(master);
  master.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  osc1.stop(now + 0.88);
  osc2.stop(now + 0.88);
  osc3.stop(now + 0.88);
}

export function playAnimalNote(index: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = ANIMAL_FREQUENCIES[index % ANIMAL_FREQUENCIES.length];

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.06, now);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

  osc1.connect(gain);
  osc2.connect(g2);
  g2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.5);
  osc2.stop(now + 0.5);
}

function audioBufferToMp3Blob(buffer: AudioBuffer): Blob {
  const sampleRate = buffer.sampleRate;
  const floatSamples = buffer.getChannelData(0);
  const pcm = new Int16Array(floatSamples.length);

  for (let i = 0; i < floatSamples.length; i++) {
    const s = Math.max(-1, Math.min(1, floatSamples[i]));
    pcm[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }

  const encoder = new Mp3Encoder(1, sampleRate, 128);
  const blockSize = 1152 * 20;
  const mp3Chunks: BlobPart[] = [];

  const toArrayBufferBytes = (buf: Int8Array | Uint8Array): Uint8Array<ArrayBuffer> => {
    const ab = new ArrayBuffer(buf.byteLength);
    const out = new Uint8Array(ab);
    out.set(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
    return out;
  };

  for (let i = 0; i < pcm.length; i += blockSize) {
    const chunk = pcm.subarray(i, i + blockSize);
    const mp3buf = encoder.encodeBuffer(chunk);
    if (mp3buf.length > 0) {
      mp3Chunks.push(toArrayBufferBytes(mp3buf));
    }
  }

  const endBuf = encoder.flush();
  if (endBuf.length > 0) {
    mp3Chunks.push(toArrayBufferBytes(endBuf));
  }

  return new Blob(mp3Chunks, { type: 'audio/mpeg' });
}

export async function renderMelodyToMp3(
  sequence: Array<number | null>,
  stepMs: number,
  repeatCount = 1
): Promise<Blob> {
  const sampleRate = 44100;
  const stepSec = Math.max(0.18, stepMs / 1000);
  const totalSteps = Math.max(1, sequence.length * Math.max(1, repeatCount));
  const totalSec = totalSteps * stepSec + 0.6;

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  if (!OfflineCtx) {
    throw new Error('OfflineAudioContext not supported');
  }

  const offline = new OfflineCtx(1, Math.ceil(totalSec * sampleRate), sampleRate);
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.ratio.value = 4;
  compressor.connect(offline.destination);

  for (let r = 0; r < Math.max(1, repeatCount); r++) {
    sequence.forEach((animalIdx, idx) => {
      if (animalIdx === null) return;
      const t = (r * sequence.length + idx) * stepSec;
      const freq = ANIMAL_FREQUENCIES[animalIdx % ANIMAL_FREQUENCIES.length];

      const osc1 = offline.createOscillator();
      const osc2 = offline.createOscillator();
      const gain = offline.createGain();
      const g2 = offline.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, t);

      g2.gain.setValueAtTime(0.06, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(compressor);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 0.5);
      osc2.stop(t + 0.5);
    });
  }

  const rendered = await offline.startRendering();
  return audioBufferToMp3Blob(rendered);
}

export function playBubble(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const start = 360 + Math.random() * 140;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(start * 1.9, now + 0.13);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

export function playSplash(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.06, 0.12].forEach((offset, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 280 - i * 45;
    osc.frequency.setValueAtTime(base, now + offset);
    osc.frequency.exponentialRampToValueAtTime(base * 1.6, now + offset + 0.12);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.15, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.17);
  });
}

export function playCameraShutter(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.07].forEach((offset, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(i === 0 ? 850 : 1200, now + offset);
    osc.frequency.exponentialRampToValueAtTime(300, now + offset + 0.04);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.06);
  });
}

export function playHoldTick(step: number): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420 + step * 80, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

// Gentle cozy yawn sound for Eye-Care Guardian
export function playYawn(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(430, now + 0.35);
  osc.frequency.exponentialRampToValueAtTime(220, now + 1.25);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 1.32);
}

// Cheerful Capybara "Ha Ha Ha!" laugh when matching 3 fruits
export function playCapybaraLaugh(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const syllables = [
    { offset: 0, start: 340, peak: 520 },
    { offset: 0.13, start: 380, peak: 590 },
    { offset: 0.26, start: 420, peak: 660 },
    { offset: 0.4, start: 480, peak: 760 },
  ];

  syllables.forEach(({ offset, start, peak }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(start, now + offset);
    osc.frequency.exponentialRampToValueAtTime(peak, now + offset + 0.06);
    osc.frequency.exponentialRampToValueAtTime(start * 0.9, now + offset + 0.11);

    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.24, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.13);
  });
}

// Procedural soothing Onsen flowing water ambience
let onsenNodes: {
  source: AudioBufferSourceNode;
  lfo: OscillatorNode;
  masterGain: GainNode;
  dropletTimer: ReturnType<typeof setInterval>;
} | null = null;

export function startOnsenAmbience(): void {
  const ctx = getCtx();
  if (!ctx || onsenNodes) return;

  // Create 3-second seamless brown/pink filtered water noise buffer
  const sampleRate = ctx.sampleRate;
  const bufferSize = sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    // Soft brown-like smoothing for warm gentle stream sound
    lastOut = (lastOut + 0.035 * white) / 1.035;
    data[i] = lastOut * 2.8;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  // Warm stream bandpass + lowpass so it sounds like silky flowing hot spring water
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 1150;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 440;
  bandpass.Q.value = 0.7;

  // Slow LFO gently modulates water current
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.22;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 130;
  lfo.connect(lfoGain);
  lfoGain.connect(bandpass.frequency);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.8);

  source.connect(lowpass);
  lowpass.connect(bandpass);
  bandpass.connect(masterGain);
  masterGain.connect(ctx.destination);

  source.start();
  lfo.start();

  // Occasional soft soothing water droplet / hot spring bubble blip
  const dropletTimer = setInterval(() => {
    if (isMuted || !audioCtx || audioCtx.state !== 'running') return;
    if (Math.random() > 0.65) return;
    const now = audioCtx.currentTime;
    const drop = audioCtx.createOscillator();
    const dropGain = audioCtx.createGain();
    drop.type = 'sine';
    const base = 460 + Math.random() * 340;
    drop.frequency.setValueAtTime(base, now);
    drop.frequency.exponentialRampToValueAtTime(base * 1.65, now + 0.08);
    dropGain.gain.setValueAtTime(0.001, now);
    dropGain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    drop.connect(dropGain);
    dropGain.connect(audioCtx.destination);
    drop.start(now);
    drop.stop(now + 0.12);
  }, 1400);

  onsenNodes = { source, lfo, masterGain, dropletTimer };
}

export function stopOnsenAmbience(): void {
  if (!onsenNodes) return;
  const { source, lfo, masterGain, dropletTimer } = onsenNodes;
  clearInterval(dropletTimer);
  onsenNodes = null;
  try {
    if (audioCtx) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
    }
    setTimeout(() => {
      try {
        source.stop();
        lfo.stop();
        source.disconnect();
        lfo.disconnect();
        masterGain.disconnect();
      } catch {
        // Ignore already stopped
      }
    }, 220);
  } catch {
    // Ignore
  }
}

export function stopSpeaking(): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

let ttsQuotaCooldownUntil = 0;

async function getPersistentCachedAudio(cacheKey: string): Promise<string | null> {
  const mem = clientTtsCache.get(cacheKey);
  if (mem) return mem;
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open('capybara-tts-v1');
    const match = await cache.match(new Request(`/__tts_cache__/${encodeURIComponent(cacheKey)}`));
    if (match) {
      const blob = await match.blob();
      const url = URL.createObjectURL(blob);
      clientTtsCache.set(cacheKey, url);
      return url;
    }
  } catch {
    // Ignore CacheStorage restrictions
  }
  return null;
}

async function setPersistentCachedAudio(cacheKey: string, blob: Blob): Promise<string> {
  const url = URL.createObjectURL(blob);
  clientTtsCache.set(cacheKey, url);
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open('capybara-tts-v1');
      await cache.put(
        new Request(`/__tts_cache__/${encodeURIComponent(cacheKey)}`),
        new Response(blob, { headers: { 'Content-Type': 'audio/wav' } })
      );
    } catch {
      // Ignore CacheStorage write errors
    }
  }
  return url;
}

function fallbackBrowserSpeak(
  text: string,
  lang: 'zh' | 'en' = 'zh',
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'en' ? 'en-US' : 'zh-TW';
    utter.rate = lang === 'en' ? 0.85 : 0.88;
    utter.pitch = lang === 'en' ? 1.04 : 1.06;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      lang === 'en'
        ? voices.find((v) => v.lang.toLowerCase().includes('en-us') && /google|samantha|ava|jenny|natural/i.test(v.name)) ||
          voices.find((v) => v.lang.toLowerCase().includes('en-us')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('en'))
        : voices.find((v) => v.lang.toLowerCase().includes('zh-tw') && /google|hsiao|meijia|natural/i.test(v.name)) ||
          voices.find((v) => v.lang.toLowerCase().includes('zh-tw')) ||
          voices.find((v) => v.lang.toLowerCase().includes('zh-hk')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (preferredVoice) utter.voice = preferredVoice;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd?.();
  }
}

export interface SpeakOptions {
  tone?: 'playful' | 'bedtime';
  lang?: 'zh' | 'en';
  onStart?: () => void;
  onEnd?: () => void;
}

export async function speakZh(text: string, optionsOrRate?: number | SpeakOptions): Promise<void> {
  if (isMuted || !text.trim()) return;
  if (typeof window === 'undefined') return;

  const opts: SpeakOptions =
    typeof optionsOrRate === 'object' && optionsOrRate !== null
      ? optionsOrRate
      : { tone: 'playful' };

  const tone = opts.tone ?? 'playful';
  const lang = opts.lang ?? 'zh';
  const cacheKey = `${lang}:${tone}:${text}`;

  stopSpeaking();

  const controller = new AbortController();
  activeAbort = controller;

  try {
    let audioUrl = await getPersistentCachedAudio(cacheKey);
    if (!audioUrl) {
      if (Date.now() < ttsQuotaCooldownUntil) {
        opts.onStart?.();
        fallbackBrowserSpeak(text, lang, opts.onEnd);
        return;
      }

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, tone, lang }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        ttsQuotaCooldownUntil = Date.now() + 10 * 60 * 1000;
        opts.onStart?.();
        fallbackBrowserSpeak(text, lang, opts.onEnd);
        return;
      }

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (controller.signal.aborted) return;

      audioUrl = await setPersistentCachedAudio(cacheKey, blob);
    }

    if (controller.signal.aborted) return;

    const audio = new Audio(audioUrl);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      opts.onEnd?.();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      opts.onEnd?.();
    };

    opts.onStart?.();
    await audio.play();
  } catch {
    if (controller.signal.aborted) return;
    opts.onStart?.();
    fallbackBrowserSpeak(text, lang, opts.onEnd);
  }
}
