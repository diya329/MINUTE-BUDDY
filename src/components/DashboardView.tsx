import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { ComplaintCard } from './ComplaintCard';
import { Complaint } from '../types';
import {
  FileText,
  Zap,
  Search,
  QrCode,
  Mic,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Building2,
  Filter,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';

interface DashboardViewProps {
  onOpenFairQueue: (complaint: Complaint) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenFairQueue }) => {
  const {
    user,
    currentInstitution,
    complaints,
    language,
    setIsNormalModalOpen,
    setIsQuickModalOpen,
    setIsTrackModalOpen,
    setIsQrModalOpen,
    setIsVoiceModalOpen,
    setSelectedComplaint,
    runEscalationCheck,
    refreshComplaints,
    loading,
  } = useApp();

  const tr = useTranslation(language);
  const [quickTrackQuery, setQuickTrackQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'normal' | 'quick' | 'overdue'>('all');
  const [isEscalating, setIsEscalating] = useState(false);

  // Statistics
  const totalTickets = complaints.length;
  const quickTickets = complaints.filter((c) => c.complaintType === 'quick' || c.entryType === 'quick').length;
  const normalTickets = complaints.filter((c) => (c.complaintType !== 'quick' && c.entryType !== 'quick')).length;
  const overdueTickets = complaints.filter((c) => c.slaBreached && c.status !== 'closed' && c.status !== 'resolved').length;
  const resolvedTickets = complaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length;

  const filteredComplaints = complaints.filter((c) => {
    const isQuick = c.complaintType === 'quick' || c.entryType === 'quick';
    if (activeFilter === 'quick') return isQuick;
    if (activeFilter === 'normal') return !isQuick;
    if (activeFilter === 'overdue') return c.slaBreached && c.status !== 'closed';
    return true;
  });

  const handleManualEscalationCheck = async () => {
    setIsEscalating(true);
    await runEscalationCheck();
    setIsEscalating(false);
  };

  const handleQuickTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTrackQuery.trim()) {
      setIsTrackModalOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Smart Campus Resolution Hub
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500 font-medium">
              {currentInstitution?.officialName || 'College Campus'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            Minute BUDDY
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Every Campus. Every Complaint. A Clear Path to Resolution.
          </p>
        </div>

        {/* Quick Track Input Bar */}
        <form onSubmit={handleQuickTrackSubmit} className="flex items-center gap-2 max-w-sm w-full">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickTrackQuery}
              onChange={(e) => setQuickTrackQuery(e.target.value)}
              placeholder="Track Complaint ID..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition shrink-0"
          >
            Track
          </button>
        </form>
      </div>

      {/* TWO PROMINENT HERO COMPLAINT ENTRY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* CARD A: NORMAL COMPLAINT */}
        <div className="relative p-6 rounded-3xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                Detailed Workflow
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1.5 flex items-center gap-2">
              <span>Normal Complaint</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Comprehensive filing for academic matters, administration, fee receipts, hostel allotments, library resources, Wi-Fi, and transport with document/photo evidence and contact channel preferences.
            </p>

            {/* Feature Checklist */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 mb-6">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Multi-file attachments</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Department routing</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Contact preferences</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Voice & Speech input</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsNormalModalOpen(true)}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-xs shadow-md shadow-blue-500/15 transition flex items-center justify-center gap-2"
          >
            <span>Submit Normal Complaint</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </button>
        </div>

        {/* CARD B: QUICK COMPLAINT */}
        <div className="relative p-6 rounded-3xl bg-white border-2 border-blue-600/30 shadow-xs hover:shadow-md transition group flex flex-col justify-between">
          {/* Subtle Accent Indicator */}
          <div className="absolute top-0 right-8 -translate-y-1/2">
            <span className="px-3 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
              <Zap className="w-3 h-3 fill-white" />
              <span>Priority 1-Tap Queue</span>
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20">
                <Zap className="w-6 h-6 fill-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  title="Scan Campus QR Code"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  title="Voice Recording"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1.5 flex items-center gap-2">
              <span>Quick Complaint</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Rapid 1-tap submission for urgent campus maintenance: hostel pipeline leaks, electrical sparks, broken washroom fixtures, and physical safety hazards. Auto-timestamps and alerts staff.
            </p>

            {/* Feature Checklist */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 mb-6">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>QR location scanner</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Camera photo capture</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>AI urgency classifier</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Campus safety warnings</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsQuickModalOpen(true)}
            className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Launch Quick Complaint (1-Tap / QR)</span>
          </button>
        </div>
      </div>

      {/* AUTO-ESCALATION ENGINE STATUS & HEALTH BAR */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <span>Automatic SLA Escalation Engine</span>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                Active
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              SLA thresholds: Critical (6h) • Urgent (18h) • Routine (36h). Auto-escalates to Level 1 Supervisor then Level 2 Dean.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {overdueTickets > 0 && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-[11px] border border-rose-200">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{overdueTickets} Overdue / Breached</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleManualEscalationCheck}
            disabled={isEscalating}
            className="py-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isEscalating ? 'animate-spin text-blue-600' : ''}`} />
            <span>{isEscalating ? 'Checking SLAs...' : 'Run Escalation Check'}</span>
          </button>
        </div>
      </div>

      {/* FILTER & ACTIVE TICKETS SECTION */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Campus Complaints Feed
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
              {filteredComplaints.length}
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-slate-200 text-xs shadow-xs">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                activeFilter === 'all'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({totalTickets})
            </button>
            <button
              onClick={() => setActiveFilter('normal')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                activeFilter === 'normal'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Normal ({normalTickets})
            </button>
            <button
              onClick={() => setActiveFilter('quick')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                activeFilter === 'quick'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quick ({quickTickets})
            </button>
            {overdueTickets > 0 && (
              <button
                onClick={() => setActiveFilter('overdue')}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  activeFilter === 'overdue'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold'
                    : 'text-rose-600 hover:text-rose-700'
                }`}
              >
                Breached ({overdueTickets})
              </button>
            )}
          </div>
        </div>

        {/* Complaints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredComplaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onClick={() => setSelectedComplaint(complaint)}
              onOpenFairQueue={onOpenFairQueue}
            />
          ))}
        </div>

        {filteredComplaints.length === 0 && (
          <div className="p-8 text-center rounded-3xl bg-white border border-slate-200 space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              No Complaints in this view
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All reported issues under this filter have been addressed or none have been logged yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
