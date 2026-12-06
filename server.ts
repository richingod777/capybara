import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
function createTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const aiClient = createAiClient();
const ttsAi = createTtsClient();

const ttsCache = new Map<string, Buffer>();

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/story', async (req, res) => {
    try {
      if (!aiClient) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in environment.' });
        return;
      }

      const language = req.body?.language === 'en' ? 'en' : 'zh';
      const rawName = typeof req.body?.childName === 'string' ? req.body.childName.trim() : '';
      const childName = rawName.slice(0, 20) || (language === 'en' ? 'Sweetie' : '小寶貝');
      const rawCharacters = typeof req.body?.characters === 'string' ? req.body.characters.trim().slice(0, 80) : '';
      const rawLocation = typeof req.body?.location === 'string' ? req.body.location.trim().slice(0, 80) : '';
      const rawPlot = typeof req.body?.plot === 'string' ? req.body.plot.trim().slice(0, 120) : '';

      const charactersDesc =
        rawCharacters ||
        (language === 'en' ? `${childName}, gentle Capybara` : `${childName}、溫柔的卡皮巴拉`);
      const locationDesc =
        rawLocation ||
        (language === 'en'
          ? 'Starry Yuzu Hot Spring on Capybara Island'
          : '卡皮巴拉樂園島的星光草地');
      const plotDesc =
        rawPlot ||
        (language === 'en'
          ? 'counting glowing stars and drifting off to sweet dreams'
          : '一起數星星、泡暖呼呼溫泉然後安心入睡');

      const promptContents =
        language === 'en'
          ? `Create a gentle, cozy American English bedtime theater story for a 4-year-old child named "${childName}"!
Characters: ${charactersDesc} (must feature "${childName}" and "Capybara")
Setting: ${locationDesc}
Plot: ${plotDesc}`
          : `請為 4 歲小朋友「${childName}」自導自演創作一則溫柔的繁體中文睡前小劇場故事！
指定人物：${charactersDesc}（一定要包含主角「${childName}」和「卡皮巴拉」）
指定地點：${locationDesc}
指定劇情：${plotDesc}`;

      const systemInstruction =
        language === 'en'
          ? 'You are a gentle, affectionate American English preschool bedtime storyteller and theater director for a 4-year-old child. Write a soothing, cozy, imaginative bedtime story in simple, warm American English (~115 to 150 words total) filled with comfort, love, and dreamy imagery—never anything scary, stressful, or loud. Break it into 4 short theater script lines (lines) with natural narrator/character dialogue, and provide a smooth full read-aloud narration (story) ending with a tender goodnight wish for sweet dreams. Return strictly valid JSON matching the schema.'
          : '你是一位專為 4 歲幼兒自導自演睡前小劇場的溫柔導演兼說書人。請用繁體中文（台灣用語）編寫一則約 150 到 180 字、充滿畫面感、安全感與愛意的睡前故事，絕不能有任何可怕、衝突或緊張情節。請同時拆分成 4 段有角色對白與旁白節奏的小劇場台詞（lines），並給出總結的順暢朗讀全文（story），結尾一定要溫柔道晚安、祝孩子做個甜美的夢。請依照指定 JSON 格式回傳。';

      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description:
                  language === 'en'
                    ? 'Warm cute story title (under 8 words)'
                    : '溫暖可愛的劇名（10字以內）',
              },
              directorNote: {
                type: Type.STRING,
                description:
                  language === 'en'
                    ? 'One short cozy opening stage description (under 15 words)'
                    : '一句簡短的開場舞台畫面描述（20字以內）',
              },
              scene: {
                type: Type.STRING,
                description: '最適合的場景代碼：starry_sky、onsen_moon、meadow_fireflies 或 ocean_boat',
              },
              lines: {
                type: Type.ARRAY,
                description:
                  language === 'en'
                    ? '4 gentle theater script lines with narrator and characters'
                    : '4 段小劇場演出台詞與旁白',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: {
                      type: Type.STRING,
                      description:
                        language === 'en'
                          ? 'Speaker name (e.g., Narrator, Capybara, or child/friend)'
                          : '說話角色（如：旁白、卡皮巴拉、或小朋友/夥伴）',
                    },
                    text: {
                      type: Type.STRING,
                      description:
                        language === 'en'
                          ? 'Gentle line in simple American English (18-35 words)'
                          : '這一段的溫柔台詞或旁白（25-45字）',
                    },
                    mood: {
                      type: Type.STRING,
                      description: '卡皮巴拉當下的表情：happy、singing、bathing、sleepy 或 idle',
                    },
                  },
                  required: ['speaker', 'text', 'mood'],
                },
              },
              story: {
                type: Type.STRING,
                description:
                  language === 'en'
                    ? 'Smooth full bedtime narration in simple American English (~115-150 words)'
                    : '完整連貫、適合一口氣溫柔朗讀的約 150-180 字故事全文',
              },
            },
            required: ['title', 'directorNote', 'scene', 'lines', 'story'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title?: string;
        directorNote?: string;
        scene?: string;
        lines?: Array<{ speaker?: string; text?: string; mood?: string }>;
        story?: string;
      };

      const allowedScenes = new Set(['starry_sky', 'onsen_moon', 'meadow_fireflies', 'ocean_boat']);
      const allowedMoods = new Set(['happy', 'singing', 'bathing', 'sleepy', 'idle']);
      const safeScene = parsed.scene && allowedScenes.has(parsed.scene) ? parsed.scene : 'starry_sky';

      const defaultSpeaker = language === 'en' ? 'Narrator' : '旁白';
      const safeLines = (Array.isArray(parsed.lines) ? parsed.lines : [])
        .filter((l) => l && typeof l.text === 'string' && l.text.trim())
        .map((l) => ({
          speaker: (l.speaker || defaultSpeaker).slice(0, 18),
          text: (l.text || '').trim(),
          mood: l.mood && allowedMoods.has(l.mood) ? l.mood : 'happy',
        }));

      res.json({
        title:
          parsed.title ||
          (language === 'en'
            ? `${childName} & Capybara's Goodnight Theater`
            : `${childName}與卡皮巴拉的晚安劇場`),
        directorNote:
          parsed.directorNote ||
          (language === 'en'
            ? `A gentle starry night begins at ${locationDesc}.`
            : `在${locationDesc}，溫柔的夜晚開始了。`),
        scene: safeScene,
        lines: safeLines,
        story: parsed.story || safeLines.map((l) => l.text).join(' '),
      });
    } catch (err) {
      console.error('Story generation failed:', err);
      const message = err instanceof Error ? err.message : 'Story generation failed';
      res.status(500).json({ error: message });
    }
  });

  let liteTtsCooldownUntil = 0;
  let flashTtsCooldownUntil = 0;

  const isQuotaError = (err: unknown): boolean => {
    const msg = err instanceof Error ? err.message : String(err);
    return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
  };

  app.post('/api/tts', async (req, res) => {
    try {
      if (!ttsAi) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in environment.' });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({ error: 'Text is required.' });
        return;
      }
      const text = rawText.slice(0, 950);
      const tone = req.body?.tone === 'bedtime' ? 'bedtime' : 'playful';
      const lang = req.body?.lang === 'en' ? 'en' : 'zh';
      const cacheKey = `${lang}:${tone}:${text}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(cached);
        return;
      }

      const now = Date.now();
      const candidateModels: string[] = [];
      if (now >= liteTtsCooldownUntil) candidateModels.push('gemini-3.8-flash-lite-tts');
      if (now >= flashTtsCooldownUntil) candidateModels.push('gemini-3.8-flash-tts');

      if (candidateModels.length === 0) {
        res.status(429).json({
          error: 'TTS_QUOTA_EXCEEDED',
          message: 'Gemini TTS free-tier daily quota exceeded. Please try again later or select a billing-enabled API key in Settings > Secrets.',
        });
        return;
      }

      const stylePrompt =
        lang === 'en'
          ? tone === 'bedtime'
            ? 'Warm, soft, affectionate American English mother or preschool storyteller reading a gentle bedtime story slowly to a 4-year-old child, soothing natural human breath and tender smile.'
            : 'Warm, cheerful, gentle American English preschool teacher speaking naturally and lovingly to a 4-year-old child, bright friendly human voice.'
          : tone === 'bedtime'
            ? 'Warm, soft, affectionate Taiwanese Mandarin mother or kindergarten storyteller reading a gentle bedtime story slowly to a 4-year-old child, soothing natural human breath and tender smile.'
            : 'Warm, cheerful, gentle Taiwanese Mandarin kindergarten teacher speaking naturally and lovingly to a 4-year-old child, bright friendly human voice.';

      let base64Audio: string | undefined;
      let lastErr: unknown = null;

      for (const model of candidateModels) {
        try {
          const response = await ttsAi.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style: stylePrompt,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Zephyr' },
                },
              },
            },
          });

          base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) break;
        } catch (err) {
          lastErr = err;
          if (isQuotaError(err)) {
            if (model === 'gemini-3.8-flash-lite-tts') {
              liteTtsCooldownUntil = Date.now() + 10 * 60 * 1000;
            } else {
              flashTtsCooldownUntil = Date.now() + 10 * 60 * 1000;
            }
            continue;
          }
          throw err;
        }
      }

      if (!base64Audio) {
        if (lastErr && isQuotaError(lastErr)) {
          res.status(429).json({
            error: 'TTS_QUOTA_EXCEEDED',
            message: 'Gemini TTS free-tier daily quota exceeded. Please select a billing-enabled API key in Settings > Secrets for higher limits.',
          });
          return;
        }
        res.status(502).json({ error: 'TTS returned no audio data.' });
        return;
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      if (ttsCache.size >= 60) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      if (isQuotaError(err)) {
        res.status(429).json({ error: 'TTS_QUOTA_EXCEEDED', message });
        return;
      }
      console.error('TTS generation failed:', err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Capybara Paradise Island running at http://localhost:${PORT}`);
  });
}

startServer();
