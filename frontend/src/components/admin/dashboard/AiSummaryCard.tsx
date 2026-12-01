import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, Check, X, ShieldCheck } from 'lucide-react';

export interface AiSummaryData {
  overview: string;
  highlights: string[];
  source: 'gemini' | 'fallback' | string;
  model: string;
  cached: boolean;
  generated_at: string;
}

export interface AiSummaryCardProps {
  isOpen: boolean;
  summary: AiSummaryData | null;
  loading: boolean;
  error: string | null;
  scopeLabel: string;
  onClose: () => void;
}

export function AiSummaryCard({
  isOpen,
  summary,
  loading,
  error,
  scopeLabel,
  onClose,
}: AiSummaryCardProps) {
  const [copied, setCopied] = useState(false);

  const isVisible = isOpen && Boolean(loading || summary || error);

  const handleCopy = async () => {
    if (!summary) return;
    const text = [
      `PSU Phuket Part-Time Job Hub — Executive Summary (${scopeLabel})`,
      '',
      summary.overview,
      '',
      ...summary.highlights.map((item) => `• ${item}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <motion.div
          key="ai-summary-panel"
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="overflow-hidden"
        >
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 shadow-xl border border-sky-200/80 dark:border-sky-800/60 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-800/60 text-psu-blue dark:text-sky-300 flex items-center justify-center shrink-0">
            <Sparkles className={`w-4 h-4 ${loading ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                AI Executive Summary
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700/70">
                {scopeLabel}
              </span>
              {summary && (
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    summary.source === 'gemini'
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/60'
                      : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-700/70'
                  }`}
                >
                  {summary.source === 'gemini' ? summary.model : 'Instant Summary'}
                  {summary.cached ? ' • Cached' : ''}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Generated strictly from anonymized aggregate counts — zero student PII shared</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {summary && !loading && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200/60 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Brief</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI summary"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body Content */}
      {loading && !summary ? (
        <div className="space-y-3 animate-pulse py-1">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-11/12" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
          <div className="pt-2 space-y-2">
            <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded w-3/4" />
            <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded w-2/3" />
            <div className="h-3.5 bg-slate-100 dark:bg-slate-800/70 rounded w-4/5" />
          </div>
        </div>
      ) : error ? (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 font-medium">
          {error}
        </div>
      ) : summary ? (
        <div className={`space-y-3.5 transition-opacity duration-200 ${loading ? 'opacity-60' : 'opacity-100'}`}>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
            {summary.overview}
          </p>
          {summary.highlights.length > 0 && (
            <ul className="space-y-2 pt-1">
              {summary.highlights.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-psu-blue dark:bg-sky-400 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AiSummaryCard;
