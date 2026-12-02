import { FC } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, RotateCcw, Search, X } from 'lucide-react';
import { Select, SelectOption } from '../ui';

export type JobTypeFilter = 'all' | 'internal' | 'external';
export type JobStatusFilter = 'all' | 'open' | 'closed';

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Status' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

interface JobFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  filter: JobTypeFilter;
  onFilterChange: (type: JobTypeFilter) => void;
  statusFilter: JobStatusFilter;
  onStatusFilterChange: (status: JobStatusFilter) => void;
  selectedDate: string;
  onSelectedDateChange: (date: string) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export const JobFilterToolbar: FC<JobFilterToolbarProps> = ({
  search,
  onSearchChange,
  onClearSearch,
  filter,
  onFilterChange,
  statusFilter,
  onStatusFilterChange,
  selectedDate,
  onSelectedDateChange,
  onResetFilters,
  filteredCount,
  totalCount,
}) => {
  const hasActiveFilters = Boolean(
    search.trim() || filter !== 'all' || statusFilter !== 'all' || selectedDate
  );

  return (
    <div className="mb-8">
      {/* Main Filter Row (Single row at >= 1060px, clean two-row on tablet/split-screen) */}
      <div className="flex flex-col min-[1060px]:flex-row items-stretch min-[1060px]:items-center gap-3">
        {/* Search Input Field */}
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by job title, location, or department..."
            aria-label="Search job title or keyword"
            className="w-full h-11 pl-11 pr-10 bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-psu-blue dark:focus:ring-psu-light focus:border-transparent text-sm shadow-2xs transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={onClearSearch}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
              aria-label="Clear search input"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Fixed-Width Secondary Filters: Status + Shift Date (left) & Type Pills (right on tablet >= 768px) */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between min-[1060px]:justify-end gap-2.5 shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Status Dropdown */}
            <div className="w-full sm:flex-1 md:flex-none md:w-36 shrink-0">
              <Select
                value={statusFilter}
                onChange={(val) => onStatusFilterChange(val as JobStatusFilter)}
                options={STATUS_OPTIONS}
                ariaLabel="Filter by job status"
                className="!rounded-2xl"
              />
            </div>

            {/* Available Shift Date Picker */}
            <div className="relative flex items-center w-full sm:flex-1 md:flex-none md:w-[178px] shrink-0">
              <Calendar className="w-4 h-4 absolute left-3.5 text-psu-blue dark:text-sky-400 pointer-events-none" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onSelectedDateChange(e.target.value)}
                aria-label="Filter by available shift date"
                title="Filter jobs that have a shift on this date"
                className={`w-full h-11 pl-10 ${
                  selectedDate ? 'pr-8' : 'pr-3'
                } rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-medium shadow-2xs focus:outline-none focus:ring-2 focus:ring-psu-blue/30 focus:border-psu-blue transition-colors cursor-pointer`}
              />
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => onSelectedDateChange('')}
                  className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  aria-label="Clear date filter"
                  title="Clear date filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Job Type Segmented Pills (Pure white in light mode, full-width below 768px) */}
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xs w-full md:w-auto shrink-0">
            {(['all', 'internal', 'external'] as const).map((type) => {
              const isActive = filter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onFilterChange(type)}
                  className={`flex-1 md:flex-none text-center px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-psu-navy dark:bg-psu-blue text-white shadow-sm'
                      : 'bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-700/60'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Smooth Animated Active-Filter Bar Below (Preserves Fitts's Law — Zero Horizontal Shift) */}
      <AnimatePresence initial={false}>
        {hasActiveFilters && (
          <motion.div
            key="active-filter-bar"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Showing{' '}
                <strong className="font-bold text-slate-900 dark:text-white">
                  {filteredCount}
                </strong>{' '}
                of{' '}
                <strong className="font-bold text-slate-900 dark:text-white">
                  {totalCount}
                </strong>{' '}
                jobs
              </span>

              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold shadow-2xs transition-colors cursor-pointer"
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5 text-psu-blue dark:text-sky-400" />
                <span>Reset Filters</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JobFilterToolbar;
