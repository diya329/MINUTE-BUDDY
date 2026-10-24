import React from 'react';
import { Complaint } from '../types';
import { Shield, Sparkles, Clock, AlertTriangle, Users, Award, X, Sliders } from 'lucide-react';

interface FairQueueModalProps {
  complaint: Complaint;
  onClose: () => void;
}

export const FairQueueModal: React.FC<FairQueueModalProps> = ({ complaint, onClose }) => {
  const { fairQueue, priority, isSensitive } = complaint;
  const { factors, score, explanation, isOverridden, overriddenBy, overrideReason } = fairQueue;

  const getPriorityColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800';
      case 'high':
        return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800';
      case 'medium':
        return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Explainable FairQueue™
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transparent, merit-based prioritization logic
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Priority Score Summary Card */}
        <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50/40 dark:from-slate-800/80 dark:to-orange-950/20 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Calculated Priority Score
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-black text-slate-900 dark:text-white">
                  {score}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ 100</span>
              </div>
            </div>
            <div
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold capitalize ${getPriorityColor(
                priority
              )}`}
            >
              {priority} Priority
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              💡 {explanation}
            </p>
          </div>
        </div>

        {/* Factors Breakdown */}
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            Algorithmic Scoring Factor Weights
          </h4>

          <div className="space-y-3">
            {/* Factor 1: Safety & Hazard */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Shield className="w-4 h-4 text-rose-500" />
                  <span>Physical Safety & Health Hazard</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {factors.safetyRisk} / 35 pts
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(factors.safetyRisk / 35) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Factor 2: Severity & Academic Impact */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Severity & Academic Disruption</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {factors.severityAndAcademicImpact} / 25 pts
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(factors.severityAndAcademicImpact / 25) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Factor 3: Affected Population */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span>Affected Campus Population</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {factors.affectedPopulation} / 15 pts
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(factors.affectedPopulation / 15) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Factor 4: Wait Time Decay */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <span>Waiting Time Decay (+2 pts per 12h)</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {factors.waitingTimeDecay} / 10 pts
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(factors.waitingTimeDecay / 10) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Factor 5: Reopened Ticket Penalty */}
            {factors.reopenPenalty > 0 && (
              <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
                    <Award className="w-4 h-4 text-rose-600" />
                    <span>Unresolved Reopen Penalty Escalation</span>
                  </div>
                  <span className="font-bold text-rose-700 dark:text-rose-300">
                    +{factors.reopenPenalty} / 15 pts
                  </span>
                </div>
                <div className="w-full bg-rose-200 dark:bg-rose-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(factors.reopenPenalty / 15) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Staff Override Notice */}
        {isOverridden && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
            <span className="font-bold">Staff Override Applied by {overriddenBy}:</span>{' '}
            {overrideReason || 'Priority adjusted manually based on on-site inspection.'}
          </div>
        )}

        {/* Ethics & Fairness Guarantee */}
        <div className="mt-4 p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300 mb-0.5">
            FairQueue Integrity Guarantee
          </p>
          Student identity, department prestige, or social status never affect complaint ranking. Priorities are strictly governed by objective risk, academic urgency, elapsed time, and verified recurrence.
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow"
        >
          Close Explanation
        </button>
      </div>
    </div>
  );
};
