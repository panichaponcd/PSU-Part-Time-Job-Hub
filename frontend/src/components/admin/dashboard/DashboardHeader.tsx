import { FileDown, Sparkles, Loader2 } from 'lucide-react';

export interface DashboardHeaderProps {
  onExportPDF: () => void;
  onGenerateAiSummary: () => void;
  aiLoading?: boolean;
  disabled?: boolean;
}

export function DashboardHeader({
  onExportPDF,
  onGenerateAiSummary,
  aiLoading = false,
  disabled = false,
}: DashboardHeaderProps) {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-7 shadow-xl border border-white/60 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Analytics & Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Overview of student placements, faculty metrics, and allocated budget
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onGenerateAiSummary}
          disabled={disabled || aiLoading}
          className="inline-flex items-center justify-center gap-2 w-[160px] bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/70 text-psu-navy dark:text-sky-200 border border-sky-200 dark:border-sky-800 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-sm hover:shadow transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {aiLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-psu-blue dark:text-sky-300" />
          ) : (
            <Sparkles className="w-4 h-4 text-psu-blue dark:text-sky-300" />
          )}
          <span>{aiLoading ? 'Summarizing...' : 'AI Summary'}</span>
        </button>
        <button
          type="button"
          onClick={onExportPDF}
          disabled={disabled}
          className="inline-flex items-center gap-2 bg-psu-navy hover:bg-[#003c71] dark:bg-psu-blue dark:hover:bg-[#00527f] text-white px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-50"
        >
          <FileDown className="w-4 h-4 text-white" />
          <span>Export PDF Summary</span>
        </button>
      </div>
    </div>
  );
}

export default DashboardHeader;
