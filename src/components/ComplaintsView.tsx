import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { ComplaintCard } from './ComplaintCard';
import { CAMPUS_CATEGORIES } from '../data/categories';
import { Complaint } from '../types';
import {
  Search,
  Filter,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Plus,
  RefreshCw,
  Layers,
} from 'lucide-react';

interface ComplaintsViewProps {
  onOpenFairQueue: (complaint: Complaint) => void;
}

export const ComplaintsView: React.FC<ComplaintsViewProps> = ({ onOpenFairQueue }) => {
  const {
    complaints,
    user,
    language,
    setSelectedComplaint,
    setIsCreateModalOpen,
    refreshComplaints,
    loading,
  } = useApp();

  const tr = useTranslation(language);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Filter complaints
  const filtered = complaints.filter((c) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = c.id.toLowerCase().includes(q);
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchBuilding = c.building.toLowerCase().includes(q);
      const matchLocation = c.location.toLowerCase().includes(q);
      const matchStudent = c.studentName.toLowerCase().includes(q) || c.studentRollNo.toLowerCase().includes(q);
      if (!matchId && !matchTitle && !matchDesc && !matchBuilding && !matchLocation && !matchStudent) {
        return false;
      }
    }

    // Category filter
    if (selectedCategory !== 'all' && c.category !== selectedCategory) {
      return false;
    }

    // Status filter
    if (statusFilter === 'awaiting_verification') {
      return c.status === 'resolved' && !c.studentVerification?.isConfirmed;
    } else if (statusFilter === 'reopened') {
      return c.status === 'reopened';
    } else if (statusFilter === 'active') {
      return c.status === 'submitted' || c.status === 'acknowledged' || c.status === 'assigned' || c.status === 'in_progress';
    } else if (statusFilter === 'closed') {
      return c.status === 'closed' || (c.status === 'resolved' && c.studentVerification?.isConfirmed);
    }

    // Priority filter
    if (priorityFilter !== 'all' && c.priority !== priorityFilter) {
      return false;
    }

    return true;
  });

  // Check for any urgent tickets requiring current user's confirmation
  const myPendingVerification = complaints.find(
    (c) =>
      user.role === 'student' &&
      c.createdByStudentId === user.id &&
      c.status === 'resolved' &&
      !c.studentVerification?.isConfirmed
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Role Context Bar */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="text-slate-600">
            {user.role === 'student' && (
              <>
                Logged in as Student: <strong className="text-slate-900 dark:text-white">{user.name}</strong> ({user.rollNumber}). Only your private tickets and financial transactions are displayed.
              </>
            )}
            {user.role === 'staff' && (
              <>
                Staff Resolver: <strong className="text-slate-900 dark:text-white">{user.name}</strong>. Authorized for department <strong className="text-indigo-600 dark:text-indigo-400">{user.department}</strong>.
              </>
            )}
            {user.role === 'admin' && (
              <>
                Campus Administrator Oversight: <strong className="text-slate-900 dark:text-white">{user.name}</strong> ({user.designation}). Complete view of all university facilities.
              </>
            )}
          </span>
        </div>

        <button
          onClick={refreshComplaints}
          disabled={loading}
          className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Real-Time</span>
        </button>
      </div>

      {/* Prominent Student-Verified Resolution Alert Banner (if student has unconfirmed ticket) */}
      {myPendingVerification && (
        <div
          onClick={() => setSelectedComplaint(myPendingVerification)}
          className="p-4 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20 cursor-pointer hover:brightness-105 transition flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/20 backdrop-blur-xs text-white">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded-full">
                  Action Required: Student Verification
                </span>
                <span className="font-mono text-xs font-bold">#{myPendingVerification.id}</span>
              </div>
              <h4 className="text-sm sm:text-base font-extrabold mt-0.5">
                Staff marked "{myPendingVerification.title}" as resolved!
              </h4>
              <p className="text-xs text-amber-100 mt-0.5">
                Did this actually fix your issue? Click here to confirm or flag "Still not fixed" to reopen.
              </p>
            </div>
          </div>

          <button className="px-4 py-2 rounded-xl bg-white text-orange-700 font-extrabold text-xs shrink-0 shadow">
            Verify Now →
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Search box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr.actions.search}
              className="w-full text-xs pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Categories</option>
            {CAMPUS_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {language === 'en' ? cat.nameEn : cat.nameHi}
              </option>
            ))}
          </select>

          {/* Priority Dropdown */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Tickets ({complaints.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('awaiting_verification')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap flex items-center gap-1 ${
              statusFilter === 'awaiting_verification'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
            }`}
          >
            <span>Awaiting Student Verification</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100">
              {complaints.filter((c) => c.status === 'resolved' && !c.studentVerification?.isConfirmed).length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              statusFilter === 'active'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Active & Under Inspection
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('reopened')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap flex items-center gap-1 ${
              statusFilter === 'reopened'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100'
            }`}
          >
            <span>Reopened Unresolved</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-100">
              {complaints.filter((c) => c.status === 'reopened').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('closed')}
            className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              statusFilter === 'closed'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            Verified Closed
          </button>
        </div>
      </div>

      {/* Complaints Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-500">
          <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No complaints found
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            No tickets match your active filter. If you have any classroom, hostel, or vending issues, report them anytime.
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Report New Issue</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              onClick={() => setSelectedComplaint(item)}
              onOpenFairQueue={onOpenFairQueue}
            />
          ))}
        </div>
      )}
    </div>
  );
};
