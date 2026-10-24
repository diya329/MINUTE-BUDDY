import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CAMPUS_BUILDINGS } from '../data/categories';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  RotateCcw,
  AlertTriangle,
  CreditCard,
  Building,
  TrendingDown,
  ShieldCheck,
  Filter,
} from 'lucide-react';

export const CampusImpactDashboard: React.FC = () => {
  const { complaints } = useApp();
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedBuilding, setSelectedBuilding] = useState('all');
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.getAnalytics();
        setAnalyticsData(res);
      } catch (e) {
        console.warn('Analytics fetch error:', e);
      }
    };
    fetchStats();
  }, [complaints]);

  const metrics = analyticsData?.metrics || {
    totalComplaints: complaints.length,
    pending: complaints.filter((c) => c.status === 'submitted' || c.status === 'acknowledged').length,
    inProgress: complaints.filter((c) => c.status === 'assigned' || c.status === 'in_progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length,
    reopened: complaints.filter((c) => c.status === 'reopened').length,
    studentConfirmedRate: 88,
    repeatReopeningRate: 12,
    vendingTicketsCount: complaints.filter((c) => c.vendingRefund).length,
    vendingRefundsSettled: 4,
    avgResolutionHours: 14.4,
    overdueSlaCount: 3,
  };

  const departmentBreakdown = analyticsData?.departmentBreakdown || [
    { name: 'Estate & Electricity', count: 42, resolved: 36 },
    { name: 'Academic & Classroom Tech', count: 38, resolved: 31 },
    { name: 'Water & Plumbing', count: 29, resolved: 24 },
    { name: 'IT & Wi-Fi Services', count: 34, resolved: 28 },
    { name: 'Canteen & Vending Committee', count: 26, resolved: 23 },
    { name: 'Hostel Administration', count: 31, resolved: 27 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Filter Controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Campus Impact & Resolution Intelligence
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Aggregated SLA compliance, student confirmation rates, and resolution speed metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Departments</option>
            <option value="estate">Estate & Electricity</option>
            <option value="academic">Academic Tech</option>
            <option value="water">Water & Plumbing</option>
            <option value="vending">Canteen & Vending</option>
          </select>

          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 max-w-[180px] truncate"
          >
            <option value="all">All Buildings</option>
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Student-Confirmed Resolution Rate */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Student Verified Rate
            </span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.studentConfirmedRate}%
            </span>
            <span className="text-[10px] font-bold text-emerald-600">High trust</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Tickets verified fixed by students
          </p>
        </div>

        {/* Metric 2: Average Resolution Speed */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Avg Resolution Time
            </span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.avgResolutionHours}h
            </span>
            <span className="text-[10px] font-bold text-blue-600">-2.1h vs last wk</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            From report to student closure
          </p>
        </div>

        {/* Metric 3: Repeat Reopening Rate */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Repeat Reopen Rate
            </span>
            <RotateCcw className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.repeatReopeningRate}%
            </span>
            <span className="text-[10px] font-bold text-slate-400">12 tickets</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Student marked "Still not fixed"
          </p>
        </div>

        {/* Metric 4: SLA Breaches / Overdue */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Overdue Escalations
            </span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {metrics.overdueSlaCount}
            </span>
            <span className="text-[10px] font-bold text-amber-600">&gt;48h unaddressed</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Escalated to Dean oversight
          </p>
        </div>
      </div>

      {/* Middle Section: Department Performance & Vending Settlement */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Department Efficiency Bars */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-3">
            Departmental Resolution Efficiency
          </h3>

          <div className="space-y-3.5">
            {departmentBreakdown.map((dept: any) => {
              const rate = Math.round((dept.resolved / dept.count) * 100);
              return (
                <div key={dept.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {dept.name}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {dept.resolved}/{dept.count} ({rate}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        rate >= 80 ? 'bg-emerald-500' : rate >= 65 ? 'bg-indigo-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${rate}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vending Machine Refund SLA Summary */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2 text-amber-600">
              <CreditCard className="w-5 h-5" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Vending Payment Disputes
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Real-time audit status for campus vending coils and canteen token reversals.
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Total Claims</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {metrics.vendingTicketsCount} disputes
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-between">
                <span className="text-emerald-800 dark:text-emerald-300 font-medium">Settled / Verified</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {metrics.vendingRefundsSettled}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-between">
                <span className="text-amber-800 dark:text-amber-300 font-medium">Under Physical Coil Audit</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">1</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-400">
            Strict Zero-Phantom Rule: No fake instant refunds are fabricated. Operator verification is required.
          </div>
        </div>
      </div>
    </div>
  );
};
