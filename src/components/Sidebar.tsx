import React from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import {
  FileText,
  Radar,
  Receipt,
  BarChart3,
  Mic,
  QrCode,
  Sparkles,
  Building2,
  Award,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    language,
    user,
    complaints,
    radarIncidents,
    currentInstitution,
    setIsVoiceModalOpen,
    setIsQrModalOpen,
    setIsSaathiChatOpen,
    setIsDirectoryModalOpen,
    setIsOnboardingModalOpen,
  } = useApp();

  const tr = useTranslation(language);

  const unresolvedComplaintsCount = complaints.filter(
    (c) => c.status !== 'closed' && c.status !== 'resolved'
  ).length;

  const awaitingVerificationCount = complaints.filter(
    (c) => c.status === 'resolved' && !c.studentVerification?.isConfirmed
  ).length;

  const activeRadarCount = radarIncidents.filter((r) => r.status === 'active').length;

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[calc(100vh-4rem)] p-4 shrink-0">
      {/* Active College Tenant Card */}
      <div className="p-3 mb-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
          <span>Active Institution</span>
          <button
            onClick={() => setIsDirectoryModalOpen(true)}
            className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
          >
            <span>Change</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-[10px] shrink-0 bg-blue-600"
          >
            {currentInstitution?.logoBadge || 'MB'}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 truncate">
              {currentInstitution?.shortName}
            </h4>
            <p className="text-[10px] text-slate-500 truncate">
              {currentInstitution?.city}, {currentInstitution?.state}
            </p>
          </div>
        </div>

        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
          <span className="truncate max-w-[140px] text-blue-700 font-semibold">
            Demo / Sandbox
          </span>
          <a
            href={currentInstitution?.officialWebsite}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:underline flex items-center gap-0.5"
          >
            <span>Web</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* Current User Card */}
      <div className="p-3 mb-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-9 h-9 rounded-full object-cover border border-slate-200"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-slate-900 truncate">
              {user.name}
            </h4>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <p className="text-[10px] font-semibold text-slate-500 capitalize truncate">
                {user.role.replace('_', ' ')} {user.rollNumber ? `(${user.rollNumber})` : ''}
              </p>
            </div>
          </div>
        </div>

        {user.departmentName && (
          <p className="mt-1.5 pt-1.5 border-t border-slate-200/60 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-400 truncate">
            Dept: {user.departmentName}
          </p>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="space-y-1.5 flex-1">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'dashboard'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4" />
            <span>Dashboard</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'complaints'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4" />
            <span>Campus Tickets</span>
          </div>
          {awaitingVerificationCount > 0 ? (
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                activeTab === 'complaints'
                  ? 'bg-white text-blue-600'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
              }`}
            >
              {awaitingVerificationCount} to verify
            </span>
          ) : unresolvedComplaintsCount > 0 ? (
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                activeTab === 'complaints'
                  ? 'bg-white text-blue-600'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {unresolvedComplaintsCount}
            </span>
          ) : null}
        </button>

        <button
          onClick={() => setActiveTab('radar')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'radar'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Radar className="w-4 h-4" />
            <span>Problem Radar</span>
          </div>
          {activeRadarCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                activeTab === 'radar'
                  ? 'bg-white text-blue-600'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse'
              }`}
            >
              {activeRadarCount} hot zones
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('refunds')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'refunds'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Receipt className="w-4 h-4" />
            <span>Vending Refunds</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'analytics'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4" />
            <span>Impact Dashboard</span>
          </div>
        </button>

        {user.role === 'platform_admin' && (
          <button
            onClick={() => setActiveTab('platform_admin')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
              activeTab === 'platform_admin'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4" />
              <span>Super Admin Governance</span>
            </div>
          </button>
        )}

        {/* Directory & Onboard Links */}
        <div className="pt-4 pb-2 border-t border-slate-100 dark:border-slate-800">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            Multi-College Network
          </p>

          <button
            onClick={() => setIsDirectoryModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Colleges Directory</span>
          </button>

          <button
            onClick={() => setIsOnboardingModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-orange-700 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition"
          >
            <Building2 className="w-4 h-4 text-orange-600" />
            <span>Onboard New College</span>
          </button>
        </div>
      </nav>

      {/* Escalation Policy Card */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Campus Escalation SLA</span>
        </div>
        <p className="leading-relaxed">
          Tier 1: <strong className="text-slate-700 dark:text-slate-200">{currentInstitution?.escalationPolicy.tier1Hours || 24}h</strong> • Tier 2: <strong className="text-slate-700 dark:text-slate-200">{currentInstitution?.escalationPolicy.tier2Hours || 48}h</strong>
          <br />
          Escalate to: {currentInstitution?.escalationPolicy.tier3EscalationRole}
        </p>
      </div>
    </aside>
  );
};
