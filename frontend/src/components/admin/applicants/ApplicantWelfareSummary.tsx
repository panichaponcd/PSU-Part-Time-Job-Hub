import { useMemo } from 'react';
import { Utensils, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Skeleton } from '../../ui';

export interface ApplicantWelfareSummaryProps {
  applications: any[];
  loading: boolean;
}

const EMPTY_ALLERGY_VALUES = new Set(['', '-', 'none', 'n/a', 'na', 'no', 'nil', 'ไม่มี']);

export function ApplicantWelfareSummary({
  applications,
  loading,
}: ApplicantWelfareSummaryProps) {
  const { religionCounts, allergyCounts, totalWithAllergies } = useMemo(() => {
    const rMap: Record<string, number> = {};
    const aMap: Record<string, number> = {};
    let allergyStudents = 0;

    for (const app of applications) {
      const rawRel = (app.religion || '').trim();
      const relKey = rawRel || 'Not Specified';
      rMap[relKey] = (rMap[relKey] || 0) + 1;

      const rawAllergy = (app.allergies || '').trim();
      if (rawAllergy && !EMPTY_ALLERGY_VALUES.has(rawAllergy.toLowerCase())) {
        allergyStudents += 1;
        // Split comma/semicolon-separated dietary notes cleanly
        const items = rawAllergy
          .split(/[,;]+/)
          .map((s: string) => s.trim())
          .filter((s: string) => s && !EMPTY_ALLERGY_VALUES.has(s.toLowerCase()));
        for (const item of items) {
          const normalized = item.charAt(0).toUpperCase() + item.slice(1);
          aMap[normalized] = (aMap[normalized] || 0) + 1;
        }
      }
    }

    // Sort religions: Islam (Halal) first, then by count desc, Not Specified last
    const sortedReligions = Object.entries(rMap).sort(([aKey, aVal], [bKey, bVal]) => {
      if (aKey.toLowerCase() === 'islam') return -1;
      if (bKey.toLowerCase() === 'islam') return 1;
      if (aKey === 'Not Specified') return 1;
      if (bKey === 'Not Specified') return -1;
      return bVal - aVal;
    });

    const sortedAllergies = Object.entries(aMap).sort(([, aVal], [, bVal]) => bVal - aVal);

    return {
      religionCounts: sortedReligions,
      allergyCounts: sortedAllergies,
      totalWithAllergies: allergyStudents,
    };
  }, [applications]);

  if (loading) {
    return (
      <div
        className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 shadow-lg border border-white/60 dark:border-slate-800 space-y-4"
        aria-busy="true"
        aria-label="Loading catering and welfare summary"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Skeleton className="h-5 w-60" />
          <Skeleton className="h-4 w-72 hidden sm:block opacity-75" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-[30px] w-32 rounded-full" />
              <Skeleton className="h-[30px] w-24 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-[30px] w-36 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (applications.length === 0) return null;

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 sm:p-6 shadow-lg border border-white/60 dark:border-slate-800 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-psu-blue dark:text-sky-400 shrink-0" />
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Catering &amp; Welfare Summary (Anonymous)
          </h2>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Aggregate counts only — individual notes are in Export CSV for check-in</span>
        </p>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Left: Religion / Halal Meal Counts */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Religion &amp; Meal Planning
          </p>
          <div className="flex flex-wrap gap-2">
            {religionCounts.map(([religion, count]) => {
              const isIslam = religion.toLowerCase() === 'islam';
              return (
                <span
                  key={religion}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    isIslam
                      ? 'bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 border-emerald-200/80 dark:border-emerald-800/60'
                      : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700/70'
                  }`}
                >
                  <span>{isIslam ? 'Islam (Halal)' : religion}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isIslam
                        ? 'bg-emerald-200/80 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100'
                        : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {count}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right: Food Allergies & Special Dietary Restrictions */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Dietary Restrictions &amp; Allergies ({totalWithAllergies})
          </p>
          {allergyCounts.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {allergyCounts.map(([note, count]) => (
                <span
                  key={note}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100/80 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/60"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{note}</span>
                  <span className="px-1.5 rounded-full text-[10px] font-extrabold bg-amber-200/80 dark:bg-amber-800 text-amber-900 dark:text-amber-100">
                    ×{count}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium pt-0.5">
              No food allergies or special dietary restrictions reported
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApplicantWelfareSummary;
