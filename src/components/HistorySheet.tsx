import { useEffect } from 'react';
import { X, Trash2, Clock, MessageSquare } from 'lucide-react';
import { REPLY_STYLES, type HistoryEntry } from '../types';
import { formatHistoryTime } from '../lib/history';

interface HistorySheetProps {
  isOpen: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onSelectEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export function HistorySheet({
  isOpen,
  entries,
  onClose,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
}: HistorySheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="История запросов"
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#131620] border border-white/[0.1] shadow-2xl max-h-[85vh] flex flex-col overflow-hidden animate-card-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-bold text-white">История запросов</h2>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/[0.08] text-zinc-300 tabular-nums">
              {entries.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-rose-400 hover:text-rose-300 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
              >
                Очистить всё
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white transition cursor-pointer"
              aria-label="Закрыть историю"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 safe-bottom">
          {entries.length === 0 ? (
            <div className="py-12 text-center">
              <MessageSquare className="w-8 h-8 text-zinc-600 mx-auto mb-2.5" />
              <p className="text-sm text-zinc-400">История пока пуста</p>
              <p className="text-xs text-zinc-500 mt-1">
                Сгенерированные ответы автоматически сохраняются сюда
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const style = REPLY_STYLES.find((s) => s.id === entry.styleId);
              return (
                <div
                  key={entry.id}
                  className="group rounded-2xl bg-[#1A1E2B] border border-white/[0.07] hover:border-sky-400/35 p-3.5 transition flex items-start gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectEntry(entry);
                      onClose();
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300">
                        <span>{style?.emoji}</span>
                        <span>{style?.label ?? entry.styleId}</span>
                      </span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {formatHistoryTime(entry.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-100 line-clamp-2 leading-snug">
                      {entry.incomingMessage}
                    </p>

                    {entry.context && (
                      <p className="text-xs text-zinc-400 mt-1 truncate">
                        Контекст: {entry.context}
                      </p>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0 cursor-pointer"
                    aria-label="Удалить запись"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
