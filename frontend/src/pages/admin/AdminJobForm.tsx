import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import apiRequest from '../../utils/api';
import { FormCardSkeleton, Toast, ToastVariant } from '../../components/ui';
import {
  JobFormBreadcrumb,
  JobFormHeader,
  JobBasicInfoSection,
  JobClassificationSection,
  JobDescriptionSection,
  JobMediaSection,
  JobScheduleSection,
  JobFormActions,
  ScheduleItem,
} from '../../components/admin/job-form';
import { JobDeleteModal, LineAnnounceModal } from '../../components/admin/jobs';

interface JobFormData {
  title: string;
  organization_name: string;
  description: string;
  location_type: string;
  job_type: string;
  compensation_amount: string | number;
  required_amount: string | number;
  status: string;
  academic_term: number;
  academic_year: number;
  poster_image_url: string;
  line_group_url: string;
  schedules: ScheduleItem[];
  applicants_count?: number;
}

const emptyForm: JobFormData = {
  title: '',
  organization_name: '',
  description: '',
  location_type: '',
  job_type: 'EXTERNAL',
  compensation_amount: '',
  required_amount: '',
  status: 'OPEN',
  academic_term: 2,
  academic_year: 2569,
  poster_image_url: '',
  line_group_url: '',
  schedules: [],
};

export function AdminJobForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { refreshAccessToken } = useAuth();
  const isEditing = Boolean(id);

  const [form, setForm] = useState<JobFormData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [announceToLine, setAnnounceToLine] = useState(true);
  const [showLineModal, setShowLineModal] = useState(false);
  const [announcingLine, setAnnouncingLine] = useState(false);
  const [toast, setToast] = useState<{ message: string | null; variant: ToastVariant }>({
    message: null,
    variant: 'success',
  });

  // Fetch job details in Edit mode
  useEffect(() => {
    if (isEditing && id) {
      setLoading(true);
      apiRequest(`/jobs/${id}/`)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load job: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          setForm({
            ...data,
            compensation_amount: data.compensation_amount ?? '',
            required_amount: data.required_amount ?? '',
            academic_term: data.academic_term ?? 2,
            academic_year: data.academic_year ?? 2569,
            schedules: (data.schedules || []).map((s: any) => ({
              id: s.id,
              date: s.date || '',
              start_time: s.start_time ? s.start_time.slice(0, 5) : '09:00',
              end_time: s.end_time ? s.end_time.slice(0, 5) : '12:00',
            })),
          });
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [id, isEditing]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    let formattedValue: any = value;

    if (type === 'number' || name.includes('academic')) {
      formattedValue = value === '' ? '' : parseInt(value, 10);
    }

    setForm((prev) => ({ ...prev, [name]: formattedValue }));
    if (success) setSuccess(false);
    if (error) setError(null);
  };

  const handleSelectChange = (field: keyof JobFormData, val: string | number) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (success) setSuccess(false);
    if (error) setError(null);
  };

  // Schedule management
  const addSchedule = () => {
    setForm((prev) => ({
      ...prev,
      schedules: [
        ...prev.schedules,
        { date: '', start_time: '09:00', end_time: '12:00' },
      ],
    }));
  };

  const removeSchedule = (index: number) => {
    setForm((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((_, i) => i !== index),
    }));
  };

  const handleScheduleChange = (index: number, field: keyof ScheduleItem, value: string) => {
    setForm((prev) => {
      const newSchedules = [...prev.schedules];
      newSchedules[index] = { ...newSchedules[index], [field]: value };
      return { ...prev, schedules: newSchedules };
    });
  };

  // Submit handler
  const handleSubmit = async (overrideStatus?: string) => {
    // Validation
    if (!form.title.trim()) {
      setError('Please provide a job title.');
      return;
    }
    if (!form.organization_name.trim()) {
      setError('Please provide an organization or department name.');
      return;
    }
    if (!form.location_type.trim()) {
      setError('Please provide a work location or room.');
      return;
    }
    if (!form.compensation_amount || Number(form.compensation_amount) <= 0) {
      setError('Please enter a valid pay rate (THB).');
      return;
    }
    if (!form.required_amount || Number(form.required_amount) <= 0) {
      setError('Please enter at least 1 vacancy.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(false);

    const finalStatus = overrideStatus || form.status;
    const payload = {
      ...form,
      status: finalStatus,
      compensation_amount: Number(form.compensation_amount),
      required_amount: Number(form.required_amount),
      ...(!isEditing ? { announce_to_line: announceToLine && finalStatus === 'OPEN' } : {}),
    };

    try {
      const url = isEditing ? `/jobs/${id}/` : `/jobs/`;
      let response = await apiRequest(url, {
        method: isEditing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          response = await apiRequest(url, {
            method: isEditing ? 'PUT' : 'POST',
            body: JSON.stringify(payload),
          });
        }
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData
            ? typeof errData === 'object'
              ? Object.entries(errData)
                  .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
                  .join(' | ')
              : String(errData)
            : `Server returned HTTP ${response.status}`
        );
      }

      const savedJob = await response.json().catch(() => null);
      setForm((prev) => ({ ...prev, status: finalStatus }));
      setSuccess(true);
      setToast({
        message: isEditing
          ? finalStatus === 'CLOSED'
            ? 'Saved as draft!'
            : 'Job listing updated!'
          : 'Job listing created! You can continue editing or announce on LINE.',
        variant: 'success',
      });

      if (!isEditing && savedJob?.id) {
        navigate(`/admin/jobs/${savedJob.id}/edit`, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the job listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAnnounceLine = async () => {
    if (!id) return;
    setAnnouncingLine(true);
    try {
      const response = await apiRequest(`/line/announce/${id}/`, { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setToast({
          message: data.detail || 'Job announcement sent to LINE!',
          variant: 'success',
        });
      } else {
        setToast({
          message: data.detail || 'Could not send LINE announcement.',
          variant: 'error',
        });
      }
    } catch {
      setToast({
        message: 'Network error while sending LINE announcement.',
        variant: 'error',
      });
    } finally {
      setAnnouncingLine(false);
      setShowLineModal(false);
    }
  };

  // Soft delete handler
  const handleDeleteConfirm = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      let response = await apiRequest(`/jobs/${id}/`, {
        method: 'DELETE',
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          response = await apiRequest(`/jobs/${id}/`, {
            method: 'DELETE',
          });
        }
      }

      if (!response.ok) {
        throw new Error('Failed to delete job');
      }

      setShowDeleteModal(false);
      navigate('/admin/jobs');
    } catch (err: any) {
      setError(err.message || 'Failed to delete job.');
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <FormCardSkeleton withBreadcrumb />;
  }

  return (
    <>
      <Toast
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, message: null }))}
      />
      <div className="w-full space-y-5">
      {/* Top Navigation & Quick Actions Breadcrumb */}
      <JobFormBreadcrumb
        isEditing={isEditing}
        jobTitle={form.title}
        jobId={id}
        applicantsCount={form.applicants_count || 0}
        requiredAmount={Number(form.required_amount) || 0}
        canAnnounceLine={form.status === 'OPEN'}
        onAnnounceLine={() => setShowLineModal(true)}
        onDelete={() => setShowDeleteModal(true)}
      />

      {/* Main Glass Form Container */}
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-white/60 dark:border-slate-800 space-y-6"
      >
        {/* Header Strip with Title & Dynamic Status Badge */}
        <JobFormHeader
          isEditing={isEditing}
          status={form.status}
          jobId={id}
          academicYear={form.academic_year}
        />

        {/* Feedback Alerts */}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-bold shadow-2xs">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Job listing saved successfully! Redirecting to Job Management...</span>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-bold shadow-2xs">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Section 1: Basic Identifiers */}
        <JobBasicInfoSection
          title={form.title}
          organizationName={form.organization_name}
          locationType={form.location_type}
          onChange={handleChange}
        />

        {/* Section 2: Compensation, Capacity & Academic Classification */}
        <JobClassificationSection
          jobType={form.job_type}
          onJobTypeChange={(val) => handleSelectChange('job_type', val)}
          compensationAmount={form.compensation_amount}
          requiredAmount={form.required_amount}
          status={form.status}
          onStatusChange={(val) => handleSelectChange('status', val)}
          academicTerm={form.academic_term}
          onTermChange={(val) => handleSelectChange('academic_term', Number(val))}
          academicYear={form.academic_year}
          onChange={handleChange}
        />

        {/* Section 3: Job Description & Candidate Requirements */}
        <JobDescriptionSection
          description={form.description}
          onChange={handleChange}
        />

        {/* Section 4: URLs & Social Coordinators */}
        <JobMediaSection
          posterImageUrl={form.poster_image_url}
          lineGroupUrl={form.line_group_url}
          onChange={handleChange}
        />

        {/* Section 5: Work Schedule Shifts Dynamic Manager */}
        <JobScheduleSection
          schedules={form.schedules}
          onAddSchedule={addSchedule}
          onRemoveSchedule={removeSchedule}
          onScheduleChange={handleScheduleChange}
        />

        {/* Section 5.5: LINE Group Auto-Announcement Toggle (Create Mode) */}
        {!isEditing && (
          <label className="flex items-start gap-3.5 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 cursor-pointer transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-950/50">
            <input
              type="checkbox"
              checked={announceToLine}
              onChange={(e) => setAnnounceToLine(e.target.checked)}
              className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                <Send className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Announce automatically to LINE Group</span>
              </div>
              <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                Pushes a rich PSU Job Card with a direct &ldquo;View &amp; Apply&rdquo; button to the configured campus LINE Group when published as OPEN.
              </p>
            </div>
          </label>
        )}

        {/* Section 6: Action Footer Bar */}
        <JobFormActions
          isEditing={isEditing}
          saving={saving}
          onCancel={() => navigate('/admin/jobs')}
          onSaveDraft={() => handleSubmit('CLOSED')}
          onSubmit={() => handleSubmit()}
        />
      </form>

      {/* Delete & LINE Announcement Confirmation Modals */}
      {isEditing && (
        <>
          <JobDeleteModal
            jobId={showDeleteModal && id ? Number(id) : null}
            jobTitle={form.title}
            isDeleting={deleting}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteConfirm}
          />
          <LineAnnounceModal
            jobId={showLineModal && id ? Number(id) : null}
            jobTitle={form.title}
            isSending={announcingLine}
            onClose={() => setShowLineModal(false)}
            onConfirm={handleConfirmAnnounceLine}
          />
        </>
      )}
      </div>
    </>
  );
}

export default AdminJobForm;
