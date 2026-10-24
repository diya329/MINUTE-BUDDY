import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { ComplaintsView } from './components/ComplaintsView';
import { ProblemRadarView } from './components/ProblemRadarView';
import { VendingRefundWorkflow } from './components/VendingRefundWorkflow';
import { CampusImpactDashboard } from './components/CampusImpactDashboard';
import { PlatformAdminDashboard } from './components/PlatformAdminDashboard';
import { NormalComplaintModal } from './components/NormalComplaintModal';
import { QuickComplaintModal } from './components/QuickComplaintModal';
import { TrackTicketModal } from './components/TrackTicketModal';
import { VoiceInputModal } from './components/VoiceInputModal';
import { QRScannerModal } from './components/QRScannerModal';
import { ComplaintDetailModal } from './components/ComplaintDetailModal';
import { FairQueueModal } from './components/FairQueueModal';
import { AskMinuteBuddy } from './components/AskMinuteBuddy';
import { InstitutionDirectoryModal } from './components/InstitutionDirectoryModal';
import { InstitutionOnboardingModal } from './components/InstitutionOnboardingModal';
import { Complaint } from './types';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    activeTab,
    selectedComplaint,
    setSelectedComplaint,
    toasts,
    removeToast,
  } = useApp();

  const [fairQueueComplaint, setFairQueueComplaint] = useState<Complaint | null>(null);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      {/* Top Navbar with Multi-College Selector */}
      <Navbar />

      {/* Main Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Content View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12 max-w-full overflow-hidden">
          {activeTab === 'dashboard' && (
            <DashboardView onOpenFairQueue={(c) => setFairQueueComplaint(c)} />
          )}
          {activeTab === 'complaints' && (
            <ComplaintsView onOpenFairQueue={(c) => setFairQueueComplaint(c)} />
          )}
          {activeTab === 'radar' && <ProblemRadarView />}
          {activeTab === 'refunds' && <VendingRefundWorkflow />}
          {activeTab === 'analytics' && <CampusImpactDashboard />}
          {activeTab === 'platform_admin' && <PlatformAdminDashboard />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Floating Ask Minute BUDDY Copilot */}
      <AskMinuteBuddy />

      {/* Modals */}
      <NormalComplaintModal />
      <QuickComplaintModal />
      <TrackTicketModal />
      <VoiceInputModal />
      <QRScannerModal />
      <InstitutionDirectoryModal />
      <InstitutionOnboardingModal />

      {selectedComplaint && (
        <ComplaintDetailModal
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          onOpenFairQueue={(c) => setFairQueueComplaint(c)}
        />
      )}

      {fairQueueComplaint && (
        <FairQueueModal
          complaint={fairQueueComplaint}
          onClose={() => setFairQueueComplaint(null)}
        />
      )}

      {/* Toast Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-2xl shadow-xl flex items-center justify-between gap-3 text-xs font-semibold animate-slide-in border ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20'
                : toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500 shadow-rose-500/20'
                : 'bg-slate-900 text-white border-slate-700 dark:bg-white dark:text-slate-900 shadow-slate-900/20'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Info className="w-4 h-4 shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-lg hover:bg-white/20 transition shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
