import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Briefcase, RefreshCw } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import JobCard from '../components/JobCard';
import { AppBackground, GlassCard, EmptyState, JobCardGridSkeleton } from '../components/ui';
import { JobFilterToolbar, type JobStatusFilter, type JobTypeFilter } from '../components/jobs';
import Placeholder from '../assets/placeholder-image.jpg';
import { api, resolveMediaUrl } from '../utils/api';

function Jobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [filter, setFilter] = useState<JobTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<JobStatusFilter>('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs/');
        const data = await response.json();

        const formattedJobs = data
          .map((job: any) => {
            let displayDate = `${job.academic_term}/${job.academic_year}`;

            if (job.schedules && job.schedules.length > 0) {
              const sorted = job.schedules
                .map((s: any) => new Date(s.date))
                .filter((d: Date) => !isNaN(d.getTime()))
                .sort((a: Date, b: Date) => a.getTime() - b.getTime());

              if (sorted.length > 0) {
                const start = sorted[0].toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                });
                const end = sorted[sorted.length - 1].toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });
                displayDate =
                  sorted.length === 1
                    ? `${start} ${sorted[0].getFullYear()}`
                    : `${start} - ${end}`;
              }
            }

            return {
              ...job,
              pay: job.compensation_amount,
              location: job.location_type,
              image: resolveMediaUrl(job.poster_image_url) || Placeholder,
              isOpen: job.status === 'OPEN',
              type: job.job_type ? job.job_type.toLowerCase() : 'internal',
              date: displayDate,
              applicants: job.applicants_count || 0,
              postedBy: job.organization_name,
            };
          })
          .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        setJobs(formattedJobs);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching jobs: ', error);
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const publicJobs = jobs.filter(
    (job) => job.status === 'OPEN' || job.status === 'CLOSED'
  );

  const filteredJobs = publicJobs.filter((job) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'open' && job.status === 'OPEN') ||
      (statusFilter === 'closed' && job.status === 'CLOSED');
    const matchesType = filter === 'all' || job.type === filter;
    const matchesDate =
      !selectedDate ||
      (Array.isArray(job.schedules) &&
        job.schedules.some((s: any) => s.date === selectedDate));
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      (job.location && job.location.toLowerCase().includes(search.toLowerCase())) ||
      (job.postedBy && job.postedBy.toLowerCase().includes(search.toLowerCase()));

    return matchesStatus && matchesType && matchesDate && matchesSearch;
  });

  const resetFilters = () => {
    setSearch('');
    setFilter('all');
    setStatusFilter('all');
    setSelectedDate('');
  };

  return (
    <div className="relative min-h-[calc(100vh-72px)] w-full overflow-hidden flex flex-col justify-start">
      <AppBackground />

      <PageTransition>
        <div className="relative z-10 py-8 sm:py-10 px-6 w-full">
          {/* Central Glassmorphic Workspace Container */}
          <GlassCard variant="container">
            {/* Section Header */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Search Jobs
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Browse verified part-time shifts and campus gigs for PSU Phuket students
              </p>
            </div>

            {/* Single Horizontal Search & Filter Toolbar */}
            <JobFilterToolbar
              search={search}
              onSearchChange={setSearch}
              onClearSearch={() => setSearch('')}
              filter={filter}
              onFilterChange={setFilter}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              selectedDate={selectedDate}
              onSelectedDateChange={setSelectedDate}
              onResetFilters={resetFilters}
              filteredCount={filteredJobs.length}
              totalCount={publicJobs.length}
            />

            {/* Content Area: Loading / Grid / Empty State */}
            {loading ? (
              <JobCardGridSkeleton count={12} />
            ) : filteredJobs.length > 0 ? (
              /* Job Directory Grid */
              <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-5 sm:gap-6">
                <AnimatePresence>
                  {filteredJobs.map((job) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="h-full"
                    >
                      <JobCard job={job} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              /* Empty Search Results State */
              <EmptyState
                icon={Briefcase}
                title="No jobs found"
                description="No campus shifts matched your search query or filter criteria."
                actionText={search || filter !== 'all' ? 'Reset Filters' : undefined}
                actionIcon={RefreshCw}
                onAction={search || filter !== 'all' ? resetFilters : undefined}
              />
            )}
          </GlassCard>
        </div>
      </PageTransition>
    </div>
  );
}

export default Jobs;
