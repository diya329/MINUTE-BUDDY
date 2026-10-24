import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RadarIncident } from '../types';
import {
  Radar,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight,
  Filter,
} from 'lucide-react';

export const ProblemRadarView: React.FC = () => {
  const { radarIncidents, language } = useApp();
  const [timeFilter, setTimeFilter] = useState<'7' | '14' | '30' | 'all'>('7');
  const [selectedIncident, setSelectedIncident] = useState<RadarIncident | null>(null);

  const filteredIncidents = radarIncidents.filter((inc) => {
    if (timeFilter === '7') return inc.timeWindowDays <= 7;
    if (timeFilter === '14') return inc.timeWindowDays <= 14;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-500/30 mb-3">
            <Radar className="w-3.5 h-3.5 animate-spin" />
            <span>Campus Problem Radar • Predictive AI</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Recurring Incident Hotspots & Preventive Maintenance
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Continuously aggregates campus grievances by physical location and frequency to spot underlying infrastructure failures before exams or seasonal peaks.
          </p>

          <div className="mt-4 flex items-center gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              <span className="font-semibold text-white">
                {radarIncidents.filter((r) => r.status === 'active').length} Active Hot Zones
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Distinguishing Real Records vs AI Predictions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Time Horizon Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Detected Infrastructure Hotspots
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ranked by recurrence velocity and potential student disruption
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setTimeFilter('7')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
              timeFilter === '7'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setTimeFilter('14')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
              timeFilter === '14'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Last 14 Days
          </button>
          <button
            type="button"
            onClick={() => setTimeFilter('all')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
              timeFilter === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Full Semester
          </button>
        </div>
      </div>

      {/* Hotspots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredIncidents.map((incident) => {
          return (
            <div
              key={incident.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-xs hover:border-orange-300 dark:hover:border-orange-800/60 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Card Top Meta */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                      {incident.id}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 capitalize">
                      {incident.category.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+{incident.trendPercent}% surge</span>
                  </div>
                </div>

                {/* Location Heading */}
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {incident.location}
                </h4>

                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {incident.incidentCount} incidents reported
                  </span>
                  <span>•</span>
                  <span>within past {incident.timeWindowDays} days</span>
                </div>

                {/* Section A: Observed Historical Data (Clearly marked!) */}
                <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/60 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Observed Historical Facts (Actual Student Logs)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {incident.historicalObservedData}
                  </p>
                </div>

                {/* Section B: AI Preventive Recommendation (Clearly marked!) */}
                <div className="mt-2.5 p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-200 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>AI-Generated Preventive Recommendation</span>
                  </div>
                  <p className="text-[11px] text-indigo-800 dark:text-indigo-300 leading-relaxed">
                    {incident.preventiveInspectionRecommendation}
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">
                  Last reported: {new Date(incident.lastReportedAt).toLocaleDateString()}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedIncident(incident)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs transition"
                >
                  Inspection Details →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail inspection modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Radar className="w-5 h-5 text-orange-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Preventive Maintenance Work Order
                </h3>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block">Target Infrastructure Zone:</span>
                <strong className="text-slate-900 dark:text-white text-sm">
                  {selectedIncident.location}
                </strong>
              </div>

              <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800">
                <span className="font-bold text-orange-900 dark:text-orange-200 block mb-1">
                  Required Preventive Inspection Action:
                </span>
                <p className="text-[11px] text-orange-800 dark:text-orange-300 leading-relaxed">
                  {selectedIncident.preventiveInspectionRecommendation}
                </p>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Associated Complaint Tickets:</span>
                <div className="flex gap-2">
                  {selectedIncident.complaintIds.map((id) => (
                    <span
                      key={id}
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      #{id}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedIncident(null)}
              className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs"
            >
              Close Work Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
