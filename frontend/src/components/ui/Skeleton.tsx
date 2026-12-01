import GlassCard from './GlassCard';

export interface SkeletonProps {
  className?: string;
}

/** Base shimmer placeholder block used across all layout skeletons. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-300/75 dark:bg-slate-700/80 ${className}`}
    />
  );
}

/** Compact paragraph + bullet shimmer (used in AiSummaryCard). */
export function TextLinesSkeleton() {
  return (
    <div className="space-y-3 py-1" aria-busy="true" aria-label="Loading content">
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
      <div className="pt-2 space-y-2">
        <Skeleton className="h-3.5 w-3/4 bg-slate-100 dark:bg-slate-800/70" />
        <Skeleton className="h-3.5 w-2/3 bg-slate-100 dark:bg-slate-800/70" />
        <Skeleton className="h-3.5 w-4/5 bg-slate-100 dark:bg-slate-800/70" />
      </div>
    </div>
  );
}

/** Responsive auto-fill job card grid skeleton (used in Jobs.tsx). */
export function JobCardGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-5 sm:gap-6"
      aria-busy="true"
      aria-label="Loading jobs"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-sm flex flex-col h-[340px]"
        >
          <Skeleton className="h-44 w-full rounded-none" />
          <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Admin Analytics Dashboard skeleton: 4 stat cards + 2 chart panels. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard metrics">
      {/* 4 Stat Cards (height-matched to StatCardsGroup) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 shadow-xl border border-white/60 dark:border-slate-800 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <Skeleton className="w-12 h-12 rounded-2xl" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div>
              <Skeleton className="h-[30px] w-24" />
              <Skeleton className="h-5 w-32 mt-1.5" />
              <Skeleton className="h-5 w-28 mt-1 opacity-75" />
            </div>
          </div>
        ))}
      </div>

      {/* 2 Chart Cards (height-matched to FacultyChart & JobDistributionChart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-7 shadow-xl border border-white/60 dark:border-slate-800 flex flex-col justify-between"
          >
            <div className="mb-4 space-y-1.5">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-64 opacity-75" />
            </div>
            <Skeleton className="h-[256px] w-full rounded-2xl mb-4" />
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Skeleton className="h-3 w-36" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Responsive desktop table + mobile card list skeleton (AdminJobs & AdminApplicants). */
export function TableListSkeleton({
  rows = 5,
  columns = 6,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div aria-busy="true" aria-label="Loading records">
      {/* Desktop Table Skeleton (lg+) */}
      <div className="hidden lg:block bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 grid gap-4 items-center" style={{ gridTemplateColumns: `2fr repeat(${Math.max(columns - 1, 1)}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton key={idx} className="h-5 w-20" />
          ))}
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              className="px-6 py-4 grid gap-4 items-center"
              style={{ gridTemplateColumns: `2fr repeat(${Math.max(columns - 1, 1)}, 1fr)` }}
            >
              <div className="space-y-2">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/2 opacity-70" />
              </div>
              {Array.from({ length: Math.max(columns - 1, 1) }).map((__, c) => (
                <Skeleton
                  key={c}
                  className={c === columns - 2 ? 'h-7 w-24 rounded-xl ml-auto' : 'h-4 w-20 rounded-full'}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile & Portrait Tablet Card List Skeleton (<lg) */}
      <div className="lg:hidden space-y-4">
        {Array.from({ length: Math.min(rows, 4) }).map((_, r) => (
          <div
            key={r}
            className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 shadow-lg border border-white/60 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2 opacity-70" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
            <div className="grid grid-cols-3 gap-2 pt-1">
              <Skeleton className="h-9 rounded-xl" />
              <Skeleton className="h-9 rounded-xl" />
              <Skeleton className="h-9 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Admin Form / Rubric Card Skeleton (AdminJobForm & AdminEvaluate). */
export function FormCardSkeleton({ withBreadcrumb = false }: { withBreadcrumb?: boolean }) {
  return (
    <div className="w-full space-y-5" aria-busy="true" aria-label="Loading form">
      {withBreadcrumb && (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-2xl px-5 py-3.5 shadow-lg border border-white/60 dark:border-slate-800 flex items-center justify-between gap-4">
          <Skeleton className="h-4 w-56" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-28 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
          </div>
        </div>
      )}

      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-white/60 dark:border-slate-800 space-y-6">
        <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-3.5 w-80 opacity-70" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-11 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Inner 2-column Job Detail skeleton (renders inside JobDetail's persistent AppBackground). */
export function JobDetailSkeleton() {
  return (
    <main
      className="relative z-10 pt-4 sm:pt-6 pb-12 sm:pb-16 px-6 max-w-[1600px] mx-auto w-full"
      aria-busy="true"
      aria-label="Loading job details"
    >
      <GlassCard variant="container">
          {/* Header: Back button, badges, title */}
          <div className="mb-8 space-y-3">
            <Skeleton className="h-9 w-32 rounded-xl" />
            <div className="flex items-center gap-2 pt-1">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-32 rounded-full" />
            </div>
            <Skeleton className="h-8 w-2/3 max-w-xl" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Detail Column (exact lg:col-span-7) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Quick Specs Card (5 items = 3 rows) */}
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`flex items-start gap-3 ${i === 5 ? 'sm:col-span-2' : ''}`}>
                    <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Work Schedule Card */}
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5 sm:p-6 space-y-4">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <Skeleton className="h-5 w-36" />
                </div>
                <Skeleton className="h-14 w-full rounded-xl" />
              </div>

              {/* Job Description Card */}
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5 sm:p-6 space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>

            {/* Right Poster & Apply Sidebar (exact lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5 sm:p-6 space-y-5">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <div className="flex items-center justify-between pt-1">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-6 w-20 rounded-lg" />
                </div>
                <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3.5 w-32 opacity-75" />
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-2.5 w-full rounded-full" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </GlassCard>
      </main>
  );
}

/** Inner Student Profile skeleton (renders inside Profile's persistent AppBackground). */
export function ProfileSkeleton() {
  return (
    <main
      className="relative z-10 pt-4 sm:pt-6 pb-12 sm:pb-16 px-6 max-w-[1440px] mx-auto w-full space-y-6 sm:space-y-8"
      aria-busy="true"
      aria-label="Loading student profile"
    >
      {/* Identity Header Card */}
      <GlassCard variant="container" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shrink-0" />
            <div className="space-y-2.5">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-56 opacity-70" />
            </div>
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="h-14 rounded-2xl" />
        </div>
      </GlassCard>

      {/* Applications History Card */}
      <GlassCard variant="container" className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      </GlassCard>
    </main>
  );
}

export default Skeleton;
