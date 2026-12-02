import { useState, ChangeEvent } from 'react';
import { FileText, Eye, Pencil } from 'lucide-react';
import { MarkdownRenderer } from '../../ui';

export interface JobDescriptionSectionProps {
  description: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}

export function JobDescriptionSection({ description, onChange }: JobDescriptionSectionProps) {
  const [mode, setMode] = useState<'write' | 'preview'>('write');

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="jobDesc"
          className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider select-none flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5 text-slate-400" />
          <span>
            Description &amp; Candidate Requirements <span className="text-rose-500">*</span>
          </span>
        </label>

        {/* Write / Preview Toggle */}
        <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'write'
                ? 'bg-white dark:bg-slate-900 text-psu-blue dark:text-sky-400 shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Pencil className="w-3 h-3" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'preview'
                ? 'bg-white dark:bg-slate-900 text-psu-blue dark:text-sky-400 shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {mode === 'write' ? (
        <textarea
          id="jobDesc"
          name="description"
          rows={6}
          value={description}
          onChange={onChange}
          required
          placeholder="Supports Markdown: # Heading, ## Requirements, - Bullet points, **bold**, and [links](https://...)..."
          className="w-full p-4 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs sm:text-sm border border-slate-200 dark:border-slate-700 focus:border-psu-blue focus:ring-2 focus:ring-psu-blue/20 outline-none leading-relaxed transition-colors resize-y placeholder:text-slate-400"
        />
      ) : (
        <div className="w-full min-h-[164px] p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
          <MarkdownRenderer content={description} />
        </div>
      )}
    </div>
  );
}

export default JobDescriptionSection;
