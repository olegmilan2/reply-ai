export type ReplyStyleId =
  | 'hard'
  | 'sarcastic'
  | 'polite'
  | 'humorous'
  | 'cold'
  | 'charismatic'
  | 'profane';

export interface ReplyStyleOption {
  id: ReplyStyleId;
  emoji: string;
  label: string;
  promptHint: string;
  accentClass: string;
}

export const REPLY_STYLES: ReplyStyleOption[] = [
  {
    id: 'hard',
    emoji: '🔥',
    label: 'Жёстко',
    promptHint:
      'Уверенно, прямолинейно, с твёрдыми личными границами, без извинений и мягкости, но без тупой грубости или мата без повода.',
    accentClass: 'from-rose-500/20 to-orange-500/20 border-rose-500/40 text-rose-200',
  },
  {
    id: 'sarcastic',
    emoji: '😏',
    label: 'Саркастично',
    promptHint:
      'С острой иронией, тонкой подколкой, лёгким превосходством и остроумной подачей.',
    accentClass: 'from-purple-500/20 to-fuchsia-500/20 border-purple-500/40 text-purple-200',
  },
  {
    id: 'polite',
    emoji: '🎩',
    label: 'Культурно',
    promptHint:
      'Интеллигентно, уважительно, тактично и дипломатично, как в переписке воспитанного человека.',
    accentClass: 'from-sky-500/20 to-indigo-500/20 border-sky-500/40 text-sky-200',
  },
  {
    id: 'humorous',
    emoji: '😂',
    label: 'С юмором',
    promptHint:
      'Живо, смешно, с лёгким абсурдом или удачной шуткой, чтобы разрядить обстановку или рассмешить.',
    accentClass: 'from-amber-500/20 to-yellow-500/20 border-amber-500/40 text-amber-200',
  },
  {
    id: 'cold',
    emoji: '🧊',
    label: 'Холодно и коротко',
    promptHint:
      'Максимально лаконично, отстранённо, сухо, без лишних эмоций и смайликов — 1 короткая фраза.',
    accentClass: 'from-cyan-500/20 to-slate-500/20 border-cyan-400/40 text-cyan-200',
  },
  {
    id: 'charismatic',
    emoji: '✨',
    label: 'Харизматично',
    promptHint:
      'Обаятельно, уверенно, с лёгкой интригой и притягательной энергией лидера.',
    accentClass: 'from-emerald-500/20 to-teal-500/20 border-emerald-400/40 text-emerald-200',
  },
  {
    id: 'profane',
    emoji: '🤬',
    label: 'С матами (18+)',
    promptHint:
      'Эмоционально, дерзко, с живым разговорным русским/украинским матом и крепкими выражениями (18+), как в реальной взрослой переписке без цензуры и звёздочек, но без угроз расправы и разжигания ненависти.',
    accentClass: 'from-red-600/25 to-rose-600/25 border-red-500/50 text-red-200',
  },
];

export interface HistoryEntry {
  id: string;
  incomingMessage: string;
  context: string;
  styleId: ReplyStyleId;
  replies: string[];
  createdAt: string;
}
