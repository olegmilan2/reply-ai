import type { HistoryEntry, ReplyStyleId } from '../types';

const HISTORY_KEY = 'reply_ai_history_v1';
const MAX_HISTORY_ITEMS = 25;

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidHistoryEntry);
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore quota errors silently
  }
}

function isValidHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.incomingMessage === 'string' &&
    typeof v.styleId === 'string' &&
    Array.isArray(v.replies) &&
    typeof v.createdAt === 'string'
  );
}

export function createHistoryEntry({
  incomingMessage,
  context,
  styleId,
  replies,
}: {
  incomingMessage: string;
  context: string;
  styleId: ReplyStyleId;
  replies: string[];
}): HistoryEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    incomingMessage: incomingMessage.trim(),
    context: context.trim(),
    styleId,
    replies,
    createdAt: new Date().toISOString(),
  };
}

export function formatHistoryTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
