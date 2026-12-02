import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
  onClick?: () => void;
  title?: string;
}

export interface AdminBreadcrumbBarProps {
  crumbs: BreadcrumbItem[];
  mobileBackLabel: string;
  mobileBackTo?: string;
  onMobileBack?: () => void;
  rightSlot?: ReactNode;
}

export function AdminBreadcrumbBar({
  crumbs,
  mobileBackLabel,
  mobileBackTo,
  onMobileBack,
  rightSlot,
}: AdminBreadcrumbBarProps) {
  const navigate = useNavigate();

  const handleMobileBack = () => {
    if (onMobileBack) {
      onMobileBack();
    } else if (mobileBackTo) {
      navigate(mobileBackTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/60 dark:border-slate-800 rounded-3xl shadow-sm px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
      {/* Desktop: Pure Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="hidden sm:flex items-center gap-1 text-sm min-w-0 flex-wrap"
      >
        {crumbs.map((crumb, index) => {
          const isFirst = index === 0;
          const isLast = index === crumbs.length - 1;
          const isClickable = !isLast && Boolean(crumb.to || crumb.onClick);
          const tooltip = crumb.title || crumb.label;

          const handleCrumbClick = () => {
            if (crumb.onClick) {
              crumb.onClick();
            } else if (crumb.to) {
              navigate(crumb.to);
            }
          };

          return (
            <div
              key={`${crumb.label}-${index}`}
              className="inline-flex items-center gap-1 min-w-0"
            >
              {index > 0 && (
                <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              )}

              {isClickable ? (
                <button
                  type="button"
                  onClick={handleCrumbClick}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-semibold text-slate-600 dark:text-slate-300 hover:text-psu-blue dark:hover:text-sky-400 hover:bg-slate-100/90 dark:hover:bg-slate-800/80 transition-colors cursor-pointer min-w-0"
                  title={tooltip}
                >
                  {isFirst && (
                    <Briefcase className="w-3.5 h-3.5 text-psu-blue dark:text-sky-400 shrink-0" />
                  )}
                  <span className="truncate max-w-[220px]">{crumb.label}</span>
                </button>
              ) : (
                <span
                  className="px-2 py-1 font-bold text-slate-800 dark:text-white truncate max-w-[260px]"
                  title={tooltip}
                >
                  {crumb.label}
                </span>
              )}
            </div>
          );
        })}
      </nav>

      {/* Mobile: 1-Step Back Arrow */}
      <button
        type="button"
        onClick={handleMobileBack}
        className="inline-flex sm:hidden items-center gap-1.5 px-2.5 py-1.5 -ml-1 rounded-xl text-sm font-bold text-psu-blue dark:text-sky-400 hover:bg-blue-50/80 dark:hover:bg-slate-800 transition-colors cursor-pointer min-w-0 max-w-full"
      >
        <ArrowLeft className="w-4 h-4 shrink-0" />
        <span className="truncate">{mobileBackLabel}</span>
      </button>

      {/* Right Contextual Actions */}
      {rightSlot && (
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          {rightSlot}
        </div>
      )}
    </div>
  );
}

export default AdminBreadcrumbBar;
