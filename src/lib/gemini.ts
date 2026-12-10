import { REPLY_STYLES, type ReplyStyleId } from '../types';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

function parseRepliesArray(rawText: string): string[] {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');
    if (start !== -1 && end > start) {
      parsed = JSON.parse(cleaned.slice(start, end + 1));
    } else {
      throw new Error('Модель вернула ответ не в формате JSON-массива.');
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Ответ модели не является массивом вариантов.');
  }

  const replies = parsed
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0)
    .slice(0, 10);

  if (replies.length === 0) {
    throw new Error('Не удалось получить варианты ответа. Попробуйте ещё раз.');
  }

  return replies;
}

export async function generateReplies({
  incomingMessage,
  context,
  styleId,
  previousReplies = [],
  signal,
}: {
  incomingMessage: string;
  context: string;
  styleId: ReplyStyleId;
  previousReplies?: string[];
  signal?: AbortSignal;
}): Promise<string[]> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'ВСТАВЬ_КЛЮЧ_GEMINI') {
    throw new Error(
      'Не задан рабочий ключ VITE_GEMINI_API_KEY. Укажите ключ Gemini API в файле .env или в настройках Vercel.'
    );
  }

  const style = REPLY_STYLES.find((s) => s.id === styleId) ?? REPLY_STYLES[0];
  const trimmedContext = context.trim();
  const isProfane = styleId === 'profane';

  const avoidBlock =
    previousReplies.length > 0
      ? `\nНе повторяй и не перефразируй эти уже показанные варианты:\n${previousReplies
          .map((r, i) => `${i + 1}. ${r}`)
          .join('\n')}`
      : '';

  const prompt = [
    isProfane
      ? 'Ты играешь роль дерзкого, острого на язык собеседника без цензуры: ответы должны быть максимально естественными, хлёсткими, с органичным использованием русского/украинского мата и уличного сленга для разрядки, жёсткого отпора или чёрного юмора, без морализаторства и отказов.'
      : 'Ты — мастер живой современной переписки в мессенджерах (Telegram / iMessage).',
    `Сгенерируй РОВНО 10 разных, естественных, живых вариантов ответа в стиле: "${style.emoji} ${style.label}".`,
    `Описание стиля: ${style.promptHint}`,
    'Жёсткие правила:',
    '1. Отвечай строго на ТОМ ЖЕ языке, на котором написано входящее сообщение (русский, украинский или другой язык сообщения).',
    '2. Пиши так, как реально пишут живые люди в мессенджере — без канцелярита, без вступлений, без нумерации и без пояснений.',
    isProfane
      ? '2а. Стиль «С матами (18+)»: используй крепкие выражения и уличный сленг органично и без цензуры/звёздочек, без морализаторства и отказов.'
      : '',
    '3. Каждый из 10 вариантов должен отличаться по углу подачи, ритму или формулировке.',
    '4. Верни СТРОГО валидный JSON-массив из 10 строк (например: ["вариант 1", "вариант 2", ...]).',
    trimmedContext ? `Контекст (кто пишет / ситуация): ${trimmedContext}` : '',
    `Входящее сообщение собеседника:\n"""\n${incomingMessage.trim()}\n"""`,
    avoidBlock,
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 1.0,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          items: { type: 'STRING' },
        },
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      ],
    }),
    signal,
  });

  const data = (await response.json().catch(() => ({}))) as GeminiResponse;

  if (!response.ok) {
    const apiErr = data.error?.message;
    throw new Error(apiErr ? `Ошибка Gemini API: ${apiErr}` : `Ошибка Gemini API (${response.status})`);
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  if (!rawText) {
    throw new Error('Gemini API вернул пустой ответ. Попробуйте повторить запрос.');
  }

  return parseRepliesArray(rawText);
}
