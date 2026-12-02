import { useNavigate } from 'react-router-dom';
import { Users, Trash2, Send } from 'lucide-react';
import { AdminBreadcrumbBar, type BreadcrumbItem } from '../AdminBreadcrumbBar';

export interface JobFormBreadcrumbProps {
  isEditing: boolean;
  jobTitle: string;
  jobId?: string | number;
  applicantsCount?: number;
  requiredAmount?: number;
  canAnnounceLine?: boolean;
  onAnnounceLine?: () => void;
  onDelete?: () => void;
}

export function JobFormBreadcrumb({
  isEditing,
  jobTitle,
  jobId,
  applicantsCount = 0,
  requiredAmount = 0,
  canAnnounceLine = false,
  onAnnounceLine,
  onDelete,
}: JobFormBreadcrumbProps) {
  const navigate = useNavigate();

  const crumbs: BreadcrumbItem[] = [
    { label: 'Job Management', to: '/admin/jobs' },
    { label: isEditing ? jobTitle || 'Edit Listing' : 'Post New Job' },
  ];

  const rightSlot = isEditing ? (
    <>
      {canAnnounceLine && onAnnounceLine && (
        <button
          type="button"
          onClick={onAnnounceLine}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
          title="Announce job on LINE Group"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Announce on LINE</span>
        </button>
      )}

      {jobId && (
        <button
          type="button"
          onClick={() => navigate(`/admin/jobs/${jobId}/applicants`)}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 text-psu-blue dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 text-xs font-semibold transition-all shadow-2xs cursor-pointer active:scale-95"
        >
          <Users className="w-3.5 h-3.5" />
          <span>
            Applicants ({applicantsCount}/{requiredAmount})
          </span>
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 transition-all shadow-2xs text-xs font-semibold cursor-pointer active:scale-95"
          title="Delete Listing"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Delete</span>
        </button>
      )}
    </>
  ) : undefined;

  return (
    <AdminBreadcrumbBar
      crumbs={crumbs}
      mobileBackLabel="Back to Job Management"
      mobileBackTo="/admin/jobs"
      rightSlot={rightSlot}
    />
  );
}

export default JobFormBreadcrumb;
