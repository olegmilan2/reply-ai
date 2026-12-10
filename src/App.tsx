import { useEffect, useRef, useState } from 'react';
import {
  ClipboardPaste,
  History,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  X,
  AlertCircle,
} from 'lucide-react';
import { REPLY_STYLES, type HistoryEntry, type ReplyStyleId } from './types';
import { generateReplies } from './lib/gemini';
import { createHistoryEntry, loadHistory, saveHistory } from './lib/history';
import { ReplyCard } from './components/ReplyCard';
import { HistorySheet } from './components/HistorySheet';

const QUICK_CONTEXTS = ['Начальник', 'Друг', 'Девушка', 'Коллега', 'Клиент'];

export function App() {
  const [incomingMessage, setIncomingMessage] = useState('');
  const [context, setContext] = useState('');
  const [styleId, setStyleId] = useState<ReplyStyleId>('sarcastic');
  const [replies, setReplies] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handlePasteFromClipboard = async () => {
    setPasteNotice(null);
    try {
      if (!navigator.clipboard?.readText) {
        setPasteNotice('Браузер не даёт доступ к буферу — вставьте текст вручную');
        return;
      }
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        setPasteNotice('Буфер обмена пуст');
        return;
      }
      setIncomingMessage(clipText);
      setError(null);
    } catch {
      setPasteNotice('Разрешите доступ к буферу или вставьте текст вручную');
    }
  };

  const handleClear = () => {
    setIncomingMessage('');
    setError(null);
    setPasteNotice(null);
  };

  const runGeneration = async (previousReplies: string[] = []) => {
    const trimmed = incomingMessage.trim();
    if (!trimmed) {
      setError('Сначала вставьте сообщение собеседника');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    setPasteNotice(null);

    try {
      const nextReplies = await generateReplies({
        incomingMessage: trimmed,
        context,
        styleId,
        previousReplies,
        signal: controller.signal,
      });

      setReplies(nextReplies);
      const entry = createHistoryEntry({
        incomingMessage: trimmed,
        context,
        styleId,
        replies: nextReplies,
      });
      setHistory((prev) => [entry, ...prev].slice(0, 25));

      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось сгенерировать ответы. Попробуйте ещё раз.'
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setIncomingMessage(entry.incomingMessage);
    setContext(entry.context);
    setStyleId(entry.styleId);
    setReplies(entry.replies);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0C12] text-zinc-100 relative overflow-x-hidden">
      {/* Telegram / iOS ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_at_top,_rgba(42,171,238,0.16),_transparent_70%)]"
      />

      {/* Sticky iOS Translucent Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0A0C12]/80 backdrop-blur-xl safe-top">
        <div className="max-w-2xl mx-auto px-4 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#0284C7] flex items-center justify-center shadow-lg shadow-sky-950/60">
              <Send className="w-4 h-4 text-white -translate-x-0.5 translate-y-0.5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">
                Reply AI
              </h1>
              <p className="text-[11px] text-zinc-400 leading-none mt-0.5">
                10 точных ответов за секунду
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] active:scale-95 text-xs font-semibold text-zinc-200 border border-white/[0.08] transition cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-sky-400" />
            <span>История</span>
            {history.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] tabular-nums">
                {history.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-4 pt-4 pb-20 space-y-5 safe-bottom">
        {/* Input Card */}
        <section className="rounded-3xl bg-[#131620] border border-white/[0.08] p-4 shadow-xl shadow-black/40 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="incoming-message"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
            >
              Сообщение собеседника
            </label>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 active:scale-95 text-xs font-semibold text-sky-300 border border-sky-400/25 transition cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Вставить</span>
              </button>

              {incomingMessage && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] active:scale-95 text-xs font-medium text-zinc-300 border border-white/[0.08] transition cursor-pointer"
                  aria-label="Очистить поле"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Очистить</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            id="incoming-message"
            rows={4}
            value={incomingMessage}
            onChange={(e) => {
              setIncomingMessage(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Вставь сообщение собеседника..."
            className="w-full rounded-2xl bg-[#0B0D14] border border-white/[0.08] px-3.5 py-3 text-[15px] leading-relaxed text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400/60 focus:ring-4 focus:ring-sky-500/10 resize-none transition"
          />

          {pasteNotice && (
            <p className="text-xs text-amber-300/90 px-1">{pasteNotice}</p>
          )}

          {/* Optional Context */}
          <div className="space-y-2 pt-0.5">
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Контекст (кто пишет: начальник, друг, девушка)"
              aria-label="Контекст"
              className="w-full h-11 rounded-2xl bg-[#0B0D14] border border-white/[0.08] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400/50 transition"
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_CONTEXTS.map((chip) => {
                const active = context.trim().toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setContext(active ? '' : chip)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Style Selector */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Стиль ответа
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {REPLY_STYLES.map((style) => {
              const selected = style.id === styleId;
              const isFullWidth = style.id === 'profane';
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setStyleId(style.id)}
                  className={`flex items-center gap-2 px-3.5 py-3 rounded-2xl text-sm font-semibold border transition-all active:scale-[0.97] cursor-pointer text-left ${
                    isFullWidth ? 'col-span-2 sm:col-span-3 justify-center' : ''
                  } ${
                    selected
                      ? `bg-gradient-to-br ${style.accentClass} shadow-lg`
                      : 'bg-[#131620] hover:bg-[#181C28] border-white/[0.07] text-zinc-300'
                  }`}
                >
                  <span className="text-base leading-none">{style.emoji}</span>
                  <span className="truncate">{style.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Generate Button */}
        <button
          type="button"
          onClick={() => runGeneration([])}
          disabled={isLoading}
          className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#2AABEE] to-[#0A84FF] hover:brightness-110 active:scale-[0.985] text-white text-[15px] font-bold shadow-xl shadow-sky-950/60 flex items-center justify-center gap-2 transition disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Придумываю 10 ответов…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Сгенерировать 10 ответов</span>
            </>
          )}
        </button>

        {/* Error Banner */}
        {error && (
          <div className="rounded-2xl bg-rose-950/60 border border-rose-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="leading-snug">{error}</p>
          </div>
        )}

        {/* 10 Reply Cards */}
        {replies.length > 0 && (
          <section ref={resultsRef} className="space-y-3 pt-1">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Варианты ответа ({replies.length})
              </h2>
              <button
                type="button"
                onClick={() => runGeneration(replies)}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Ещё 10 вариантов</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {replies.map((reply, idx) => (
                <ReplyCard key={`${idx}-${reply.slice(0, 16)}`} index={idx} text={reply} />
              ))}
            </div>

            <button
              type="button"
              onClick={() => runGeneration(replies)}
              disabled={isLoading}
              className="w-full h-12 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] active:scale-[0.985] border border-white/[0.09] text-sm font-semibold text-zinc-100 flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 text-sky-400 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Ещё 10 вариантов</span>
            </button>
          </section>
        )}
      </main>

      <HistorySheet
        isOpen={isHistoryOpen}
        entries={history}
        onClose={() => setIsHistoryOpen(false)}
        onSelectEntry={handleSelectHistory}
        onDeleteEntry={(id) =>
          setHistory((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setHistory([])}
      />
    </div>
  );
}

export default App;
