import { useState, useEffect, useMemo } from 'react';
import apiRequest from '../../utils/api';
import { generateDashboardReport } from '../../utils/dashboardPdf';
import {
  DashboardHeader,
  DashboardFilters,
  StatCardsGroup,
  FacultyChart,
  JobDistributionChart,
  AiSummaryCard,
  AiSummaryData,
} from '../../components/admin/dashboard';

function AdminDashboard() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [yearFilter, setYearFilter] = useState('all');
  const [termFilter, setTermFilter] = useState('all');
  const [jobTypeFilter, setJobTypeFilter] = useState('all');

  const [aiCache, setAiCache] = useState<Record<string, AiSummaryData>>({});
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Collapse panel when filter criteria change (cached entries remain available if switched back)
  useEffect(() => {
    setAiPanelOpen(false);
    setAiError(null);
  }, [yearFilter, termFilter, jobTypeFilter]);

  const fetchData = async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        apiRequest('/jobs/'),
        apiRequest('/applications/'),
      ]);
      const jobsData = await jobsRes.json();
      const appsData = await appsRes.json();

      setJobs(Array.isArray(jobsData) ? jobsData : jobsData.results || []);
      setApplications(Array.isArray(appsData) ? appsData : appsData.results || []);
      setLoading(false);
    } catch (error) {
      console.error('Fetch Error:', error);
      setLoading(false);
    }
  };

  const enrichedApps = useMemo(() => {
    return applications.map((app) => ({
      ...app,
      jobDetails: jobs.find((j) => j.id === app.job),
    }));
  }, [applications, jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter(
      (j) =>
        (yearFilter === 'all' || String(j.academic_year) === yearFilter) &&
        (termFilter === 'all' || String(j.academic_term) === termFilter) &&
        (jobTypeFilter === 'all' || j.job_type === jobTypeFilter.toUpperCase())
    );
  }, [jobs, yearFilter, termFilter, jobTypeFilter]);

  const filteredApps = useMemo(() => {
    return enrichedApps.filter(
      (a) =>
        a.jobDetails &&
        (yearFilter === 'all' || String(a.jobDetails.academic_year) === yearFilter) &&
        (termFilter === 'all' || String(a.jobDetails.academic_term) === termFilter) &&
        (jobTypeFilter === 'all' || a.jobDetails.job_type === jobTypeFilter.toUpperCase())
    );
  }, [enrichedApps, yearFilter, termFilter, jobTypeFilter]);

  const totalPay = useMemo(() => {
    return filteredJobs.reduce(
      (sum, j) => sum + parseFloat(j.compensation_amount || 0),
      0
    );
  }, [filteredJobs]);

  const approvedCount = useMemo(() => {
    return filteredApps.filter((a) => a.status === 'APPROVED').length;
  }, [filteredApps]);

  // Faculty Concentration Data
  const facultyData = useMemo(() => {
    const faculties = [
      { name: 'CoC', fullName: 'College of Computing', key: 'Computing' },
      { name: 'FHT', fullName: 'Faculty of Hospitality & Tourism', key: 'Tourism' },
      { name: 'FIS', fullName: 'Faculty of International Studies', key: 'International' },
      { name: 'FTE', fullName: 'Faculty of Technology & Environment', key: 'Environment' },
    ];

    return faculties.map((f) => ({
      name: f.name,
      fullName: f.fullName,
      count: filteredApps.filter((a) =>
        (a.faculty || '').toLowerCase().includes(f.key.toLowerCase())
      ).length,
    }));
  }, [filteredApps]);

  // Internal vs External Job Distribution
  const pieData = useMemo(() => {
    const internalCount = filteredJobs.filter((j) => j.job_type === 'INTERNAL').length;
    const externalCount = filteredJobs.filter((j) => j.job_type === 'EXTERNAL').length;
    const total = internalCount + externalCount;

    return [
      {
        name: 'Internal Positions',
        value: internalCount,
        percentage: total > 0 ? Math.round((internalCount / total) * 100) : 0,
      },
      {
        name: 'External Companies',
        value: externalCount,
        percentage: total > 0 ? Math.round((externalCount / total) * 100) : 0,
      },
    ];
  }, [filteredJobs]);

  const uniqueYears = useMemo(() => {
    const years = Array.from(
      new Set(
        jobs
          .map((j) => j.academic_year)
          .filter((y) => y !== null && y !== undefined && String(y).trim() !== '')
          .map((y) => String(y))
      )
    );
    return years.sort((a, b) => Number(b) - Number(a));
  }, [jobs]);

  const isFiltered = yearFilter !== 'all' || termFilter !== 'all' || jobTypeFilter !== 'all';

  const resetFilters = () => {
    setYearFilter('all');
    setTermFilter('all');
    setJobTypeFilter('all');
  };

  const handleExportPDF = () => {
    generateDashboardReport({
      filteredJobsCount: filteredJobs.length,
      filteredAppsCount: filteredApps.length,
      approvedCount,
      totalPay,
      yearFilter,
      termFilter,
      jobTypeFilter,
      facultyData,
      pieData,
    });
  };

  const scopeLabel = useMemo(() => {
    const parts: string[] = [];
    if (yearFilter !== 'all') parts.push(`Year ${yearFilter}`);
    if (termFilter !== 'all') parts.push(`Term ${termFilter}`);
    if (jobTypeFilter !== 'all') {
      parts.push(jobTypeFilter.charAt(0).toUpperCase() + jobTypeFilter.slice(1).toLowerCase());
    }
    return parts.length > 0 ? parts.join(' • ') : 'All Years & Types';
  }, [yearFilter, termFilter, jobTypeFilter]);

  const summaryPayload = useMemo(
    () => ({
      year_filter: yearFilter,
      term_filter: termFilter,
      job_type_filter: jobTypeFilter,
      active_jobs_count: filteredJobs.length,
      total_applicants: filteredApps.length,
      approved_placements: approvedCount,
      total_budget: totalPay,
      faculty_breakdown: facultyData,
      job_distribution: pieData,
    }),
    [
      yearFilter,
      termFilter,
      jobTypeFilter,
      filteredJobs.length,
      filteredApps.length,
      approvedCount,
      totalPay,
      facultyData,
      pieData,
    ]
  );

  const summarySignature = useMemo(() => JSON.stringify(summaryPayload), [summaryPayload]);
  const currentAiSummary = aiCache[summarySignature] || null;

  const handleGenerateAiSummary = async () => {
    // Instant open from client cache if data & filters haven't changed (zero flash / zero API call)
    if (aiCache[summarySignature]) {
      setAiError(null);
      setAiPanelOpen(true);
      return;
    }

    setAiPanelOpen(true);
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiRequest('/ai/dashboard-summary/', {
        method: 'POST',
        body: JSON.stringify(summaryPayload),
      });
      if (!res.ok) {
        throw new Error('Could not generate executive summary right now.');
      }
      const data: AiSummaryData = await res.json();
      setAiCache((prev) => ({ ...prev, [summarySignature]: data }));
    } catch (err: any) {
      setAiError(err?.message || 'Failed to generate AI summary. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header, AI Summary & PDF Export Actions */}
      <DashboardHeader
        onExportPDF={handleExportPDF}
        onGenerateAiSummary={handleGenerateAiSummary}
        aiLoading={aiLoading}
        disabled={loading}
      />

      {/* 2. Glassmorphic Filter Controls */}
      <DashboardFilters
        yearFilter={yearFilter}
        setYearFilter={setYearFilter}
        termFilter={termFilter}
        setTermFilter={setTermFilter}
        jobTypeFilter={jobTypeFilter}
        setJobTypeFilter={setJobTypeFilter}
        uniqueYears={uniqueYears}
        onReset={resetFilters}
        isFiltered={isFiltered}
      />

      {/* 2.5 On-Demand AI Executive Summary Panel */}
      <AiSummaryCard
        isOpen={aiPanelOpen}
        summary={currentAiSummary}
        loading={aiLoading}
        error={aiError}
        scopeLabel={scopeLabel}
        onClose={() => setAiPanelOpen(false)}
      />

      {/* 3. Stat Cards Row */}
      {loading ? (
        <div className="bg-white/90 dark:bg-slate-900/90 rounded-3xl p-12 text-center text-slate-500 font-bold animate-pulse">
          Fetching live metrics...
        </div>
      ) : (
        <>
          <StatCardsGroup
            activeJobsCount={filteredJobs.length}
            applicantsCount={filteredApps.length}
            approvedCount={approvedCount}
            totalBudget={totalPay}
          />

          {/* 4. Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FacultyChart data={facultyData} />
            <JobDistributionChart data={pieData} totalJobs={filteredJobs.length} />
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
