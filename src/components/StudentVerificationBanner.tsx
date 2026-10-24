import React, { useState } from 'react';
import { Complaint } from '../types';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CheckCircle2, RotateCcw, Star, AlertCircle, Sparkles } from 'lucide-react';

interface StudentVerificationBannerProps {
  complaint: Complaint;
  onVerified?: () => void;
}

export const StudentVerificationBanner: React.FC<StudentVerificationBannerProps> = ({
  complaint,
  onVerified,
}) => {
  const { user, showToast, refreshComplaints } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReopenDialog, setShowReopenDialog] = useState(false);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [feedback, setFeedback] = useState('');

  // Only show this banner if status is 'resolved' and verification is pending
  const isAwaitingVerification =
    complaint.status === 'resolved' && !complaint.studentVerification?.isConfirmed;

  if (!isAwaitingVerification) {
    if (complaint.studentVerification?.isConfirmed) {
      return (
        <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold">Student Verified Resolution</span>
              <div className="flex items-center text-amber-500">
                {[...Array(complaint.studentVerification.rating || 5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-current" />
                ))}
              </div>
            </div>
            <p className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-300">
              {complaint.studentVerification.feedback || 'Confirmed fixed by reporting student.'}
            </p>
          </div>
        </div>
      );
    }
    return null;
  }

  const handleConfirmFixed = async () => {
    setIsSubmitting(true);
    try {
      await api.confirmResolution(complaint.id, {
        isFixed: true,
        rating,
        feedback: feedback || 'Student confirmed issue is fixed satisfactorily.',
      });
      showToast('Thank you! Resolution confirmed and ticket closed.', 'success');
      setShowRatingDialog(false);
      await refreshComplaints();
      if (onVerified) onVerified();
    } catch (err: any) {
      showToast(err.message || 'Failed to verify resolution', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStillNotFixed = async () => {
    if (!reopenReason.trim()) {
      showToast('Please provide a brief reason why the issue persists', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.confirmResolution(complaint.id, {
        isFixed: false,
        reopenReason,
      });
      showToast('Ticket reopened with priority escalation for prompt staff attention.', 'info');
      setShowReopenDialog(false);
      await refreshComplaints();
      if (onVerified) onVerified();
    } catch (err: any) {
      showToast(err.message || 'Failed to reopen ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If viewing user is not the reporting student, display an informative banner
  const isAuthorStudent = user.role === 'student' && user.id === complaint.createdByStudentId;

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-orange-950/20 border-2 border-amber-300/80 dark:border-amber-700/80 shadow-sm animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5 shadow-sm">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              Student-Verified Resolution Action Required
            </h4>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 uppercase tracking-wide">
              Awaiting Student Confirmation
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Staff marked this issue as resolved. Under CampusSaathi governance, a ticket is only closed after the student confirms the fix actually works.
          </p>

          {isAuthorStudent ? (
            <div className="mt-3.5 flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowRatingDialog(true)}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm active:scale-95 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Yes, Issue is Fixed</span>
              </button>

              <button
                onClick={() => setShowReopenDialog(true)}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-sm active:scale-95 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Still Not Fixed (Reopen)</span>
              </button>
            </div>
          ) : (
            <div className="mt-2.5 p-2 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
              Awaiting verification response from {complaint.studentName} ({complaint.studentRollNo}). Unanswered resolution claims are not counted as successful closures.
            </div>
          )}
        </div>
      </div>

      {/* Rating & Feedback Dialog */}
      {showRatingDialog && (
        <div className="mt-4 pt-4 border-t border-amber-200 dark:border-amber-800/60">
          <h5 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
            Confirm Resolution & Rate Staff Service
          </h5>
          <div className="flex items-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`p-1 transition ${
                  star <= rating ? 'text-amber-500 scale-110' : 'text-slate-300 dark:text-slate-600'
                }`}
              >
                <Star className="w-6 h-6 fill-current" />
              </button>
            ))}
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2">
              {rating === 5 ? 'Excellent' : rating >= 3 ? 'Satisfactory' : 'Needs improvement'}
            </span>
          </div>

          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Optional comments (e.g. Electrician arrived on time, water pressure restored)..."
            className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            rows={2}
          />

          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              onClick={() => setShowRatingDialog(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmFixed}
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Confirming...' : 'Submit Confirmation'}
            </button>
          </div>
        </div>
      )}

      {/* Reopen Dialog */}
      {showReopenDialog && (
        <div className="mt-4 pt-4 border-t border-rose-200 dark:border-rose-900/60">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs mb-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>Why is the issue still not fixed?</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-2">
            Your feedback will be logged in the audit trail, reopen count will increase, and FairQueue will escalate this ticket priority.
          </p>

          <textarea
            value={reopenReason}
            onChange={(e) => setReopenReason(e.target.value)}
            placeholder="e.g. Projector overheated again 10 minutes into the next lecture; Water tap still dripping..."
            className="w-full text-xs p-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
            rows={2}
            required
          />

          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              onClick={() => setShowReopenDialog(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleStillNotFixed}
              disabled={isSubmitting || !reopenReason.trim()}
              className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Reopening...' : 'Confirm Reopen'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
