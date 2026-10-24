import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  ShieldAlert,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  ExternalLink,
  PlusCircle,
  TrendingUp,
  FileText,
  AlertTriangle,
  Award,
} from 'lucide-react';

export const PlatformAdminDashboard: React.FC = () => {
  const {
    institutions,
    onboardingRequests,
    complaints,
    showToast,
    refreshInstitutions,
    refreshOnboardingRequests,
    switchInstitution,
  } = useApp();

  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleApprove = async (requestId: string) => {
    setProcessingId(requestId);
    try {
      const res = await api.approveOnboardingRequest(requestId);
      showToast(`Approved ${res.institution.officialName}! Sandbox provisioned.`, 'success');
      await Promise.all([refreshInstitutions(), refreshOnboardingRequests()]);
    } catch (err: any) {
      showToast(err.message || 'Approval failed', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = onboardingRequests.filter((r) => r.status === 'pending_review');
  const approvedRequests = onboardingRequests.filter((r) => r.status === 'approved');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Super Admin Top Banner */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white relative overflow-hidden shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30 mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>National Central Platform Administration</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Multi-College Governance & Onboarding Control
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Central orchestration of institution verification, national network health, and tenant onboarding across Indian universities.
          </p>

          <div className="mt-4 p-3 rounded-2xl bg-white/10 backdrop-blur-xs text-xs text-indigo-200 border border-white/10 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Zero-Intrusion Governance:</strong> Platform administrators can audit tenant health and approve colleges, but private student grievance texts and sensitive anti-ragging files remain cryptographically isolated within each college's institutional jurisdiction.
            </span>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Colleges Onboarded
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {institutions.length}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
            5 MP Pilot Sandbox + Onboarded
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Pending College Applications
          </span>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {pendingRequests.length}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Awaiting accreditation check
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Network Complaints Handled
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {complaints.length}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Synthetic demo test stream
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Tenant Isolation Status
          </span>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-5 h-5" />
            <span>Enforced</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Multi-Tenant Backend active
          </span>
        </div>
      </div>

      {/* Pending Onboarding Requests Section */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-orange-600" />
              <span>College Onboarding Applications</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {pendingRequests.length} Pending
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Review and approve institutional registration requests from colleges across India.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {pendingRequests.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No pending onboarding applications. All registered colleges are verified.
            </div>
          ) : (
            pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {req.collegeName}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono">
                      AISHE: {req.aisheCode}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                      {req.institutionType}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                    <span>
                      Location: {req.city}, {req.state}
                    </span>
                    <span>•</span>
                    <a
                      href={req.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <span>Website: {req.officialWebsite}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Nodal Officer: <strong>{req.contactPersonName}</strong> ({req.contactPersonDesignation}) • Email: {req.contactEmail} • Est. Students: {req.estimatedStudents}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApprove(req.id)}
                    disabled={processingId === req.id}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition active:scale-95 disabled:opacity-50"
                  >
                    {processingId === req.id ? 'Provisioning...' : 'Verify & Provision Sandbox'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Onboarded Institutions List */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
          Active Network Tenants ({institutions.length} Institutions)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {institutions.map((inst) => (
            <div
              key={inst.id}
              className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    {inst.id}
                  </span>
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                    Demo Sandbox
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {inst.officialName}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {inst.city}, {inst.state} • {inst.institutionType}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <a
                  href={inst.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  type="button"
                  onClick={() => switchInstitution(inst.id)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[11px]"
                >
                  Enter Workspace →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
