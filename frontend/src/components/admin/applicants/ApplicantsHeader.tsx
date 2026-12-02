import { Download, Users } from 'lucide-react';
import { AdminBreadcrumbBar, type BreadcrumbItem } from '../AdminBreadcrumbBar';

interface ApplicantsHeaderProps {
  job: any;
  totalApplicants: number;
  onExportCsv: () => void;
}

export function ApplicantsHeader({ job, totalApplicants, onExportCsv }: ApplicantsHeaderProps) {
  const crumbs: BreadcrumbItem[] = [
    { label: 'Job Management', to: '/admin/jobs' },
    ...(job?.id
      ? [
          {
            label: job.title || 'Edit Job',
            to: `/admin/jobs/${job.id}/edit`,
            title: `Edit ${job.title}`,
          },
        ]
      : []),
    { label: 'Applicants' },
  ];

  const mobileBackLabel = job?.id ? 'Back to Edit Job' : 'Back to Job Management';
  const mobileBackTo = job?.id ? `/admin/jobs/${job.id}/edit` : '/admin/jobs';

  return (
    <AdminBreadcrumbBar
      crumbs={crumbs}
      mobileBackLabel={mobileBackLabel}
      mobileBackTo={mobileBackTo}
      rightSlot={
        <>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-psu-blue/10 dark:bg-psu-cyan/15 text-psu-blue dark:text-psu-cyan border border-psu-blue/20 dark:border-psu-cyan/30 text-xs font-bold shadow-2xs">
            <Users className="w-3.5 h-3.5" />
            <span>Total: {totalApplicants}</span>
          </span>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalApplicants === 0}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all shadow-2xs ${
              totalApplicants === 0
                ? 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:scale-95 cursor-pointer'
            }`}
            title="Export applicant list as CSV"
          >
            <Download className="w-3.5 h-3.5 text-psu-blue dark:text-psu-cyan" />
            <span>Export CSV</span>
          </button>
        </>
      }
    />
  );
}

export default ApplicantsHeader;
