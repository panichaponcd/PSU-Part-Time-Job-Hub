import { useState, useEffect } from 'react';
import {
  Users,
  Pencil,
  Trash2,
  Send,
  Loader2,
  MoreHorizontal,
  ExternalLink,
} from 'lucide-react';
import { Badge } from '../../ui/Badge';

export interface JobsTableProps {
  jobs: any[];
  onViewApplicants: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onAnnounceLine?: (id: number) => void;
  announcingId?: number | null;
}

export function JobsTable({
  jobs,
  onViewApplicants,
  onEdit,
  onDelete,
  onAnnounceLine,
  announcingId = null,
}: JobsTableProps) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  useEffect(() => {
    const handleOutsideClick = () => setOpenMenuId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <div
      className={`hidden lg:block relative ${
        openMenuId !== null ? 'z-40' : 'z-10'
      } bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 dark:border-slate-800`}
    >
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold tracking-wider uppercase select-none">
            <th className="w-[28%] py-4 px-6 font-bold text-left rounded-tl-3xl">Title</th>
            <th className="w-[18%] py-4 px-3 font-bold text-center">Organization</th>
            <th className="w-[12%] py-4 px-3 font-bold text-center">Term / Year</th>
            <th className="w-[10%] py-4 px-3 font-bold text-center">Type</th>
            <th className="w-[10%] py-4 px-3 font-bold text-center">Applicants</th>
            <th className="w-[12%] py-4 px-3 font-bold text-center">Status</th>
            <th className="w-[120px] py-4 pr-6 pl-3 font-bold text-right rounded-tr-3xl">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {jobs.map((job, idx) => {
            const isInternal = job.job_type === 'INTERNAL';
            const applicantsCount = job.applicants_count || 0;
            const requiredCount = job.required_amount || 0;
            const openUpward = jobs.length > 2 && idx >= jobs.length - 2;
            const isLastRow = idx === jobs.length - 1;
            const isMenuOpen = openMenuId === job.id;

            return (
              <tr
                key={job.id}
                onClick={() => onEdit(job.id)}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
              >
                {/* Title - Left aligned, wraps naturally */}
                <td className={`py-4 px-6 align-middle ${isLastRow ? 'rounded-bl-3xl' : ''}`}>
                  <span
                    className="font-bold text-slate-900 dark:text-white group-hover:text-psu-blue dark:group-hover:text-sky-300 transition-colors block break-words"
                    title={job.title}
                  >
                    {job.title}
                  </span>
                </td>

                {/* Organization - Center aligned, wraps naturally */}
                <td className="py-4 px-3 text-center align-middle">
                  <span
                    className="text-xs font-medium text-slate-600 dark:text-slate-300 block break-words"
                    title={job.organization_name || 'Campus Organizer'}
                  >
                    {job.organization_name || 'Campus Organizer'}
                  </span>
                </td>

                {/* Term / Year - Center aligned */}
                <td className="py-4 px-3 text-center align-middle whitespace-nowrap">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Term {job.academic_term}/{job.academic_year}
                  </span>
                </td>

                {/* Type - Center aligned */}
                <td className="py-4 px-3 text-center align-middle whitespace-nowrap">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                      isInternal
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                        : 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60'
                    }`}
                  >
                    {job.job_type}
                  </span>
                </td>

                {/* Applicants - Center aligned */}
                <td className="py-4 px-3 text-center align-middle whitespace-nowrap">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    {applicantsCount} / {requiredCount}
                  </span>
                </td>

                {/* Status - Center aligned */}
                <td className="py-4 px-3 text-center align-middle whitespace-nowrap">
                  <Badge status={job.status} />
                </td>

                {/* Actions - Send LINE (for OPEN) + Kebab Overflow Menu */}
                <td
                  className={`py-4 pr-6 pl-3 text-right align-middle whitespace-nowrap ${
                    isLastRow ? 'rounded-br-3xl' : ''
                  }`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center justify-end gap-1.5 relative">
                    {onAnnounceLine && job.status === 'OPEN' && (
                      <button
                        type="button"
                        onClick={() => onAnnounceLine(job.id)}
                        disabled={announcingId === job.id}
                        className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-2xs transition-all cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50"
                        title="Send LINE Announcement"
                        aria-label="Send LINE Announcement"
                      >
                        {announcingId === job.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(isMenuOpen ? null : job.id);
                        }}
                        className={`shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-xl border shadow-2xs transition-all cursor-pointer active:scale-95 ${
                          isMenuOpen
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500'
                            : 'bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300/90 dark:border-slate-600'
                        }`}
                        title="More actions"
                        aria-label="More actions"
                        aria-expanded={isMenuOpen}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {isMenuOpen && (
                        <div
                          className={`absolute right-0 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-1.5 z-50 text-left space-y-0.5 ${
                            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onViewApplicants(job.id);
                            }}
                            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <Users className="w-3.5 h-3.5 text-psu-blue dark:text-sky-400 shrink-0" />
                            <span>View Applicants</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEdit(job.id);
                            }}
                            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>Edit Job</span>
                          </button>

                          <a
                            href={`/jobs/${job.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpenMenuId(null)}
                            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>View Public Page</span>
                          </a>

                          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDelete(job.id);
                            }}
                            className="w-full px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Deactivate Job</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default JobsTable;
