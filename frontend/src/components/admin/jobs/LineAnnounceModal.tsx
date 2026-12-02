import { Send, Loader2 } from 'lucide-react';
import { Modal } from '../../ui/Modal';

export interface LineAnnounceModalProps {
  jobId: number | null;
  jobTitle?: string;
  onClose: () => void;
  onConfirm: () => void;
  isSending?: boolean;
}

export function LineAnnounceModal({
  jobId,
  jobTitle,
  onClose,
  onConfirm,
  isSending = false,
}: LineAnnounceModalProps) {
  return (
    <Modal isOpen={jobId !== null} onClose={onClose} title="Announce Job on LINE" maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <Send className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
              Send this job posting to the PSU Phuket LINE Group?
            </p>
            {jobTitle && (
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1 font-semibold">
                &quot;{jobTitle}&quot;
              </p>
            )}
            <p className="text-xs text-emerald-700/90 dark:text-emerald-400 mt-1.5 leading-relaxed">
              This will push a Thai intro message and Flex Job Card to the campus group immediately (uses 1 message from your monthly LINE quota). Please verify all details are finalized first.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isSending}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{isSending ? 'Sending...' : 'Confirm & Send'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default LineAnnounceModal;
