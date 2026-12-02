import { useNavigate } from 'react-router-dom';
import { Calendar, ShieldCheck } from 'lucide-react';
import { AdminBreadcrumbBar, type BreadcrumbItem } from '../AdminBreadcrumbBar';

interface EvaluateBreadcrumbProps {
  job: any;
  application: any;
}

export function EvaluateBreadcrumb({ job, application }: EvaluateBreadcrumbProps) {
  const navigate = useNavigate();

  const handleBackToApplicants = () => {
    if (job?.id) {
      navigate(`/admin/jobs/${job.id}/applicants`);
    } else {
      navigate(-1);
    }
  };

  const crumbs: BreadcrumbItem[] = [
    { label: 'Job Management', to: '/admin/jobs' },
    job?.id
      ? {
          label: job.title || 'Job',
          to: `/admin/jobs/${job.id}/edit`,
          title: `Edit ${job.title}`,
        }
      : { label: job?.title || 'Job' },
    { label: 'Applicants', onClick: handleBackToApplicants },
    { label: application?.student_name || 'Applicant' },
  ];

  return (
    <AdminBreadcrumbBar
      crumbs={crumbs}
      mobileBackLabel="Back to Applicants"
      onMobileBack={handleBackToApplicants}
      rightSlot={
        <>
          {job?.academic_term && job?.academic_year && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-psu-blue dark:text-psu-cyan" />
              <span>
                Semester {job.academic_term} / {job.academic_year}
              </span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-psu-blue/10 dark:bg-psu-cyan/15 text-psu-blue dark:text-psu-cyan text-xs font-bold border border-psu-blue/20 dark:border-psu-cyan/30 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Official Evaluation Portal</span>
          </span>
        </>
      }
    />
  );
}

export default EvaluateBreadcrumb;
