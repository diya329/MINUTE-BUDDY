import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Complaint, ComplaintStatus } from '../types';
import {
  Search,
  X,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Building2,
  Calendar,
  AlertOctagon,
  RefreshCw,
  FileText,
  UserCheck,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

const STATUS_STEPS: { status: ComplaintStatus; label: string; desc: string }[] = [
  { status: 'submitted', label: 'Submitted', desc: 'Received & logged into system' },
  { status: 'acknowledged', label: 'Acknowledged', desc: 'Reviewed by intake desk' },
  { status: 'assigned', label: 'Assigned', desc: 'Dispatched to technician/staff' },
  { status: 'in_progress', label: 'In Progress', desc: 'On-site repair / investigation' },
  { status: 'resolved', label: 'Resolved', desc: 'Technician logged resolution' },
  { status: 'closed', label: 'Closed', desc: 'Confirmed by student / verified' },
];

export const TrackTicketModal: React.FC = () => {
  const {
    isTrackModalOpen,
    setIsTrackModalOpen,
    user,
    setSelectedComplaint,
    showToast,
    refreshComplaints,
    complaints,
  } = useApp();

  const [ticketIdInput, setTicketIdInput] = useState('');
  const [verificationInput, setVerificationInput] = useState(user.rollNumber || user.phone || '');
  const [isSearching, setIsSearching] = useState(false);
  const [trackedTicket, setTrackedTicket] = useState<Complaint | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  if (!isTrackModalOpen) return null;

  const handleTrackSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = ticketIdInput.trim();
    if (!query) {
      setSearchError('Please enter a Complaint ID (e.g. MB-IITI-2026-1042)');
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      const res = await api.trackTicket(query, verificationInput.trim() || undefined);
      if (res.complaint) {
        setTrackedTicket(res.complaint);
      } else {
        setSearchError('No ticket found matching ID. Please verify the ID format.');
      }
    } catch (err: any) {
      // Fallback: check in loaded complaints
      const local = complaints.find(
        (c) => c.id.toLowerCase() === query.toLowerCase()
      );
      if (local) {
        setTrackedTicket(local);
      } else {
        setSearchError(err.message || 'Ticket not found or verification failed');
      }
    } finally {
      setIsSearching(false);
    }
  };

  const getStepState = (stepStatus: ComplaintStatus, currentStatus: ComplaintStatus) => {
    const statusOrder: ComplaintStatus[] = [
      'submitted',
      'acknowledged',
      'assigned',
      'in_progress',
      'resolved',
      'closed',
    ];

    const currentIdx = statusOrder.indexOf(
      currentStatus === 'reopened'
        ? 'in_progress'
        : currentStatus === 'escalated'
        ? 'in_progress'
        : currentStatus
    );
    const stepIdx = statusOrder.indexOf(stepStatus);

    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'current';
    return 'upcoming';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden text-slate-900 dark:text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-800">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Track Ticket Status
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minute BUDDY Real-Time Resolution Stepper & SLA Monitor
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsTrackModalOpen(false);
              setTrackedTicket(null);
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar Form */}
        <form onSubmit={handleTrackSearch} className="py-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2 relative">
              <input
                type="text"
                value={ticketIdInput}
                onChange={(e) => setTicketIdInput(e.target.value)}
                placeholder="Enter Complaint ID (e.g. MB-IITI-2026-1042)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <input
                type="text"
                value={verificationInput}
                onChange={(e) => setVerificationInput(e.target.value)}
                placeholder="Roll No. or Phone"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Quick Demo Pre-fills */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] text-slate-500">
              <span className="text-[10px] text-slate-400 font-semibold shrink-0">Demo IDs:</span>
              {complaints.slice(0, 3).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setTicketIdInput(c.id);
                    setVerificationInput(c.studentRollNo || '');
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono text-[10px] shrink-0"
                >
                  {c.id.split('-').slice(-2).join('-')}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center gap-1.5 shrink-0"
            >
              {isSearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Track Ticket</span>
            </button>
          </div>

          {searchError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{searchError}</span>
            </div>
          )}
        </form>

        {/* Tracked Ticket Result */}
        {trackedTicket && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {/* Ticket Header & Status Badges */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-black text-blue-600 dark:text-blue-400">
                      {trackedTicket.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      trackedTicket.status === 'resolved' || trackedTicket.status === 'closed'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : trackedTicket.status === 'escalated'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 animate-pulse'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                    }`}>
                      {trackedTicket.status.replace('_', ' ')}
                    </span>
                    {(trackedTicket.complaintType === 'quick' || trackedTicket.entryType === 'quick') && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        Quick Complaint
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {trackedTicket.title}
                  </h4>
                </div>

                {/* SLA Timer */}
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400">SLA Status</div>
                  <div className={`text-xs font-bold flex items-center gap-1 justify-end ${
                    trackedTicket.slaBreached
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {trackedTicket.slaBreached
                        ? 'SLA Breached (Auto-Escalated)'
                        : `Target: ${trackedTicket.slaDeadline ? new Date(trackedTicket.slaDeadline).toLocaleDateString() : 'Active'}`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Location</span>
                  <span>{trackedTicket.building} • {trackedTicket.location}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Category</span>
                  <span className="capitalize">{trackedTicket.category.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Reported By</span>
                  <span>{trackedTicket.studentName} ({trackedTicket.studentRollNo || 'Student'})</span>
                </div>
              </div>
            </div>

            {/* Visual 6-Step Stepper */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                Resolution Stepper
              </h5>

              <div className="space-y-4">
                {STATUS_STEPS.map((step, idx) => {
                  const state = getStepState(step.status, trackedTicket.status);
                  const isLast = idx === STATUS_STEPS.length - 1;

                  return (
                    <div key={step.status} className="flex gap-3 relative">
                      {/* Vertical line connecting steps */}
                      {!isLast && (
                        <div
                          className={`absolute left-3.5 top-7 bottom-0 w-0.5 -mb-4 ${
                            state === 'completed'
                              ? 'bg-blue-600'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      )}

                      {/* Step Indicator Circle */}
                      <div className="relative z-10 shrink-0">
                        {state === 'completed' ? (
                          <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        ) : state === 'current' ? (
                          <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 border-2 border-blue-600 flex items-center justify-center font-bold text-xs animate-pulse">
                            {idx + 1}
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs">
                            {idx + 1}
                          </div>
                        )}
                      </div>

                      {/* Step Info */}
                      <div className="min-w-0 pb-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${
                            state === 'current'
                              ? 'text-blue-600 dark:text-blue-400'
                              : state === 'completed'
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}>
                            {step.label}
                          </span>
                          {state === 'current' && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
                              Active Stage
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Escalation Audit History if any */}
            {trackedTicket.escalationHistory && trackedTicket.escalationHistory.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Escalation Engine Audit Trail</span>
                </div>
                <div className="space-y-1.5">
                  {trackedTicket.escalationHistory.map((esc: { timestamp: string; to: string; reason: string }, i: number) => (
                    <div key={i} className="text-[11px] text-amber-900 dark:text-amber-200">
                      • Escalated to <span className="font-bold">{esc.to}</span>: {esc.reason} ({new Date(esc.timestamp).toLocaleTimeString()})
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Details & Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(trackedTicket);
                  setIsTrackModalOpen(false);
                }}
                className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center gap-1.5"
              >
                <span>Open Full Interactive Complaint Modal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTrackedTicket(null)}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-semibold"
              >
                Track Another ID
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
