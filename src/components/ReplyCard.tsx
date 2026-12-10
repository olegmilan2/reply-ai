import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface ReplyCardProps {
  index: number;
  text: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ReplyCard({ index, text }: ReplyCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      style={{ animationDelay: `${index * 28}ms` }}
      className="animate-card-in group rounded-2xl bg-[#151822] hover:bg-[#191D29] border border-white/[0.07] hover:border-sky-400/25 p-3.5 sm:p-4 shadow-lg shadow-black/30 transition-all"
    >
      <div className="flex items-start gap-3">
        <span className="w-6 h-6 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
          {index + 1}
        </span>

        <p className="flex-1 text-[15px] leading-relaxed text-zinc-100 select-text break-words">
          {text}
        </p>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
            copied
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-white/[0.06] hover:bg-sky-500/20 text-zinc-200 hover:text-sky-200 border border-white/[0.08] hover:border-sky-400/35'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Скопировано ✓</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Скопировать</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
