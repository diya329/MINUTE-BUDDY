import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  X,
  Search,
  ExternalLink,
  MapPin,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ShieldAlert,
  Calendar,
  Layers,
} from 'lucide-react';

export const InstitutionDirectoryModal: React.FC = () => {
  const {
    isDirectoryModalOpen,
    setIsDirectoryModalOpen,
    institutions,
    currentInstitutionId,
    switchInstitution,
    setIsOnboardingModalOpen,
  } = useApp();

  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  if (!isDirectoryModalOpen) return null;

  const filtered = institutions.filter((inst) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = inst.officialName.toLowerCase().includes(q) || inst.shortName.toLowerCase().includes(q);
      const matchCity = inst.city.toLowerCase().includes(q);
      if (!matchName && !matchCity) return false;
    }
    if (cityFilter !== 'all' && inst.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
    if (typeFilter !== 'all' && !inst.institutionType.toLowerCase().includes(typeFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-3xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  National Institution Directory
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your university campus or onboard a new higher education institution
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsDirectoryModalOpen(false);
                setIsOnboardingModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-bold shadow-xs hover:from-orange-700 hover:to-amber-700 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Onboard College</span>
            </button>

            <button
              onClick={() => setIsDirectoryModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search college, city..."
              className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Cities (Madhya Pradesh)</option>
              <option value="indore">Indore</option>
              <option value="bhopal">Bhopal</option>
            </select>
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Institution Types</option>
              <option value="iit">IIT / National Importance</option>
              <option value="nit">NIT / National Importance</option>
              <option value="technical">State Technical University</option>
              <option value="private">Private Engineering College</option>
              <option value="public">State Public University</option>
            </select>
          </div>
        </div>

        {/* Institutions Grid */}
        <div className="mt-4 space-y-3 max-h-96 overflow-y-auto p-1">
          {filtered.map((inst) => {
            const isSelected = inst.id === currentInstitutionId;
            return (
              <div
                key={inst.id}
                className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-950/40 ring-1 ring-orange-500/50'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-white text-xs shrink-0 shadow-sm bg-gradient-to-br ${inst.themeColor}`}
                  >
                    {inst.logoBadge}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {inst.institutionType}
                      </span>

                      {/* Visibly Labeled Synthetic Demo Notice */}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
                        Demo / Not Officially Integrated
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                      {inst.officialName} ({inst.shortName})
                    </h3>

                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {inst.city}, {inst.state}
                        </span>
                      </span>

                      <span>•</span>

                      <a
                        href={inst.officialWebsite}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                      >
                        <span>Official Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                      Public Source: {inst.sourceUrl} • Verified: {inst.lastVerifiedDate}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700">
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-600 text-white font-bold text-xs shadow-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active Campus</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        switchInstitution(inst.id);
                        setIsDirectoryModalOpen(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs transition active:scale-95 flex items-center gap-1.5"
                    >
                      <span>Switch Campus</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>CampusSaathi AI Multi-College Network • Initial MP Sandbox Cohort</span>
          <button
            onClick={() => {
              setIsDirectoryModalOpen(false);
              setIsOnboardingModalOpen(true);
            }}
            className="text-orange-600 dark:text-orange-400 font-bold hover:underline"
          >
            + Register your college here
          </button>
        </div>
      </div>
    </div>
  );
};
