import React from 'react';
import { Complaint } from '../types';
import { CAMPUS_CATEGORIES } from '../data/categories';
import { useApp } from '../context/AppContext';
import {
  MapPin,
  Clock,
  RotateCcw,
  Sliders,
  ShieldAlert,
  CreditCard,
  Layers,
  ChevronRight,
  CheckCircle2,
  Building2,
} from 'lucide-react';

interface ComplaintCardProps {
  complaint: Complaint;
  onClick: () => void;
  onOpenFairQueue: (complaint: Complaint) => void;
}

export const ComplaintCard: React.FC<ComplaintCardProps> = ({
  complaint,
  onClick,
  onOpenFairQueue,
}) => {
  const { user, institutions } = useApp();

  const inst = institutions.find((i) => i.id === complaint.institutionId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300 dark:border-blue-700';
      case 'under_inspection':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-300 dark:border-purple-700';
      case 'resolved':
        return 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-700';
      case 'reopened':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300 dark:border-rose-700';
      case 'closed':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getPriorityStyle = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-rose-500 text-white';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'medium':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-slate-500 text-white';
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const isAwaitingMyVerification =
    user.role === 'student' &&
    complaint.createdByStudentId === user.id &&
    complaint.status === 'resolved' &&
    !complaint.studentVerification?.isConfirmed;

  return (
    <div
      onClick={onClick}
      className={`group relative p-4 sm:p-5 rounded-2xl bg-white border transition-all duration-200 hover:shadow-md cursor-pointer ${
        isAwaitingMyVerification
          ? 'border-amber-400 ring-2 ring-amber-400/30'
          : complaint.status === 'reopened'
          ? 'border-rose-300'
          : 'border-slate-200 hover:border-blue-400'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Institution Badge */}
          {inst && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
              <Building2 className="w-2.5 h-2.5" />
              <span>{inst.shortName}</span>
            </span>
          )}

          <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md">
            {complaint.id}
          </span>

          {/* Synthetic Demo Label */}
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase tracking-wide">
            Demo Record
          </span>

          {/* FairQueue Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFairQueue(complaint);
            }}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold shadow-xs transition hover:brightness-110 active:scale-95 ${getPriorityStyle(
              complaint.priority
            )}`}
            title="Click to view FairQueue score breakdown"
          >
            <Sliders className="w-3 h-3" />
            <span className="capitalize">{complaint.priority}</span>
            <span className="opacity-90 font-mono text-[10px]">
              ({complaint.fairQueue.score})
            </span>
          </button>

          {/* Sensitive Flag */}
          {complaint.isSensitive && (
            <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
              <ShieldAlert className="w-3 h-3" />
              Confidential
            </span>
          )}

          {/* Reopened Indicator */}
          {complaint.reopenCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
              <RotateCcw className="w-3 h-3" />
              Reopened {complaint.reopenCount}x
            </span>
          )}

          {/* Duplicate Master / Child Pill */}
          {complaint.isMasterIncident && (
            <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <Layers className="w-3 h-3" />
              Master Incident ({complaint.linkedDuplicateIds?.length || 0} linked)
            </span>
          )}

          {complaint.masterIncidentId && (
            <span className="flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              <Layers className="w-3 h-3" />
              Linked to #{complaint.masterIncidentId}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Status Badge */}
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border capitalize ${getStatusBadge(
              complaint.status
            )}`}
          >
            {complaint.status === 'resolved'
              ? 'Resolved (Unconfirmed)'
              : complaint.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-1">
        {complaint.title}
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
        {complaint.description}
      </p>

      {/* Highlights: Vending Refund status or Student Verification Prompt */}
      {isAwaitingMyVerification && (
        <div className="mt-3 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Staff marked fixed. Confirm if resolved!</span>
          </div>
          <span className="text-[11px] font-extrabold underline">Verify Now →</span>
        </div>
      )}

      {complaint.vendingRefund && (
        <div className="mt-2.5 flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-200/60 dark:border-amber-800/40">
          <CreditCard className="w-3.5 h-3.5" />
          <span className="font-semibold">
            {complaint.vendingRefund.paymentMode} Refund: ₹{complaint.vendingRefund.itemPrice}
          </span>
          <span className="text-slate-400">•</span>
          <span className="capitalize font-mono">
            Status: {complaint.vendingRefund.refundStatus.replace('_', ' ')}
          </span>
        </div>
      )}

      {/* Bottom Footer Info */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[200px] sm:max-w-xs font-medium">
              {complaint.building} {complaint.floorOrRoom ? `• ${complaint.floorOrRoom}` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTimeAgo(complaint.createdAt)}
          </span>
          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
};
