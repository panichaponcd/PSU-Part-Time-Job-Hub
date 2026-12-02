import { FC } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { MarkdownRenderer } from '../ui';

interface JobDescriptionProps {
  description?: string;
}

export const JobDescription: FC<JobDescriptionProps> = ({ description }) => {
  return (
    <div className="bg-slate-50/80 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/80 dark:border-slate-700/80 space-y-4">
      <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5 text-psu-navy dark:text-psu-blue" />
        <span>Job Description</span>
      </h2>
      <MarkdownRenderer content={description} />
    </div>
  );
};

export default JobDescription;
