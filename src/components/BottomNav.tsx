import React from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { FileText, Radar, Receipt, BarChart3, Plus } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, language, setIsNormalModalOpen, setIsQuickModalOpen, complaints } = useApp();
  const tr = useTranslation(language);

  const awaitingVerification = complaints.filter(
    (c) => c.status === 'resolved' && !c.studentVerification?.isConfirmed
  ).length;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-1.5 safe-area-bottom shadow-lg">
      <div className="flex items-center justify-around">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center py-1 px-2 relative transition ${
            activeTab === 'dashboard'
              ? 'text-blue-600 dark:text-blue-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Home</span>
        </button>

        <button
          onClick={() => setActiveTab('complaints')}
          className={`flex flex-col items-center py-1 px-2 relative transition ${
            activeTab === 'complaints'
              ? 'text-blue-600 dark:text-blue-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{language === 'en' ? 'Tickets' : 'शिकायतें'}</span>
          {awaitingVerification > 0 && (
            <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          )}
        </button>

        {/* Center Floating Plus CTA - Quick Action */}
        <button
          onClick={() => setIsQuickModalOpen(true)}
          className="-mt-5 w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 active:scale-95 transition"
          aria-label="Quick Complaint"
          title="Quick 1-Tap Complaint"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => setActiveTab('radar')}
          className={`flex flex-col items-center py-1 px-2 transition ${
            activeTab === 'radar'
              ? 'text-blue-600 dark:text-blue-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Radar className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{language === 'en' ? 'Radar' : 'रडार'}</span>
        </button>

        <button
          onClick={() => setActiveTab('refunds')}
          className={`flex flex-col items-center py-1 px-2 transition ${
            activeTab === 'refunds'
              ? 'text-blue-600 dark:text-blue-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{language === 'en' ? 'Refunds' : 'रिफंड'}</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center py-1 px-2 transition ${
            activeTab === 'analytics'
              ? 'text-orange-600 dark:text-orange-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{language === 'en' ? 'Impact' : 'इम्पैक्ट'}</span>
        </button>
      </div>
    </div>
  );
};
