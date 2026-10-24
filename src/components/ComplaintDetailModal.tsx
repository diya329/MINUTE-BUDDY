import React, { useState } from 'react';
import { Complaint, ComplaintStatus, PriorityLevel } from '../types';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { StudentVerificationBanner } from './StudentVerificationBanner';
import {
  X,
  MapPin,
  Clock,
  Send,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  CreditCard,
  User,
  Layers,
  FileCheck,
  History,
  MessageSquare,
  Shield,
  ExternalLink,
  Building2,
} from 'lucide-react';

interface ComplaintDetailModalProps {
  complaint: Complaint;
  onClose: () => void;
  onOpenFairQueue: (complaint: Complaint) => void;
}

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({
  complaint,
  onClose,
  onOpenFairQueue,
}) => {
  const { user, showToast, refreshComplaints, complaints, institutions } = useApp();

  const inst = institutions.find((i) => i.id === complaint.institutionId);

  // Internal tab state: 'overview' | 'messages' | 'audit' | 'staff_actions'
  const [activeTab, setActiveTab] = useState<'overview' | 'messages' | 'audit' | 'staff_actions'>('overview');

  // Message chat state
  const [messageInput, setMessageInput] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Staff action form states
  const [statusInput, setStatusInput] = useState<ComplaintStatus>(complaint.status);
  const [priorityInput, setPriorityInput] = useState<PriorityLevel>(complaint.priority);
  const [overrideReason, setOverrideReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [isUpdatingStaff, setIsUpdatingStaff] = useState(false);

  // Vending refund update states
  const [refundStatus, setRefundStatus] = useState<any>(
    complaint.vendingRefund?.refundStatus || 'pending'
  );
  const [refundRefNo, setRefundRefNo] = useState(
    complaint.vendingRefund?.refundReferenceNo || `REF-${inst?.logoBadge || 'CS'}-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [refundNotes, setRefundNotes] = useState(
    complaint.vendingRefund?.refundResolutionNotes || ''
  );

  // Duplicate linking candidate selection (Scoped to same institution)
  const [selectedMasterId, setSelectedMasterId] = useState('');
  const [isLinkingDuplicate, setIsLinkingDuplicate] = useState(false);

  const isStaffOrAdmin = user.role === 'staff' || user.role === 'admin' || user.role === 'faculty';

  // Candidate masters strictly within same institution
  const candidateMasters = complaints.filter(
    (c) =>
      c.id !== complaint.id &&
      c.institutionId === complaint.institutionId &&
      !c.isSensitive &&
      (c.building === complaint.building || c.category === complaint.category)
  );

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    setIsSendingMessage(true);
    try {
      await api.sendMessage(complaint.id, messageInput.trim(), false);
      setMessageInput('');
      showToast('Message sent to ticket thread', 'success');
      await refreshComplaints();
    } catch (err: any) {
      showToast(err.message || 'Failed to send message', 'error');
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleStaffUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingStaff(true);
    try {
      const payload: any = {
        status: statusInput,
        notes: resolutionNotes || undefined,
      };

      if (priorityInput !== complaint.priority) {
        payload.priority = priorityInput;
        payload.overrideReason = overrideReason || 'Manual staff queue reassessment';
      }

      if (complaint.vendingRefund) {
        payload.vendingRefundUpdate = {
          refundStatus,
          refundReferenceNo: refundRefNo,
          refundResolutionNotes: refundNotes,
        };
      }

      await api.updateComplaint(complaint.id, payload);
      showToast('Ticket updated successfully', 'success');
      await refreshComplaints();
    } catch (err: any) {
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setIsUpdatingStaff(false);
    }
  };

  const handleLinkToMaster = async () => {
    if (!selectedMasterId) {
      showToast('Select a master incident to link', 'error');
      return;
    }
    setIsLinkingDuplicate(true);
    try {
      await api.linkDuplicate(complaint.id, selectedMasterId);
      showToast(`Linked ticket #${complaint.id} to Master #${selectedMasterId}`, 'success');
      await refreshComplaints();
    } catch (err: any) {
      showToast(err.message || 'Failed to link duplicate', 'error');
    } finally {
      setIsLinkingDuplicate(false);
    }
  };

  const [isEscalating, setIsEscalating] = useState(false);
  const handleEscalateTicket = async () => {
    setIsEscalating(true);
    try {
      const res = await api.escalateComplaint(complaint.id, 'SLA threshold reached or manual escalation invoked');
      showToast(`Ticket escalated to ${res.complaint.escalatedTo || 'Supervisor'} (Level ${res.complaint.escalationLevel})!`, 'info');
      await refreshComplaints();
    } catch (err: any) {
      showToast(err.message || 'Escalation failed', 'error');
    } finally {
      setIsEscalating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-3xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden">
        {/* Top Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {inst && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  <span>{inst.officialName}</span>
                </span>
              )}

              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {complaint.id}
              </span>

              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase">
                Synthetic Demo Record
              </span>

              <button
                type="button"
                onClick={() => onOpenFairQueue(complaint)}
                className="flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-orange-500 text-white hover:bg-orange-600 transition"
                title="FairQueue Explainability"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="capitalize">{complaint.priority}</span>
                <span className="font-mono text-[10px]">({complaint.fairQueue.score}/100)</span>
              </button>

              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 capitalize">
                {complaint.status.replace('_', ' ')}
              </span>

              {complaint.isSensitive && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Confidential
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {complaint.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Student-Verified Resolution Callout */}
        <div className="mt-4">
          <StudentVerificationBanner complaint={complaint} onVerified={refreshComplaints} />
        </div>

        {/* Tab switcher inside modal */}
        <div className="mt-4 flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1 ${
              activeTab === 'messages'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discussion ({complaint.messages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1 ${
              activeTab === 'audit'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail ({complaint.auditHistory.length})</span>
          </button>
          {isStaffOrAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('staff_actions')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1 ${
                activeTab === 'staff_actions'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/40'
              }`}
            >
              <span>Staff / Faculty Actions</span>
            </button>
          )}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="mt-4 space-y-4 max-h-96 overflow-y-auto p-1">
            {/* Description */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Description & Grievance Report
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {complaint.description}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block font-medium">Institution & Building</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {inst?.shortName}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  {complaint.building} • {complaint.floorOrRoom || 'General area'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block font-medium">Department & Handler</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {complaint.department}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  Assigned: {complaint.assignedStaffName || 'Pending assignment'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block font-medium">Reported By</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {complaint.studentName}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                  Roll: {complaint.studentRollNo}
                </span>
              </div>
            </div>

            {/* Vending Refund Details */}
            {complaint.vendingRefund && (
              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-amber-600" />
                    Vending Machine UPI Refund Requisition
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 uppercase font-mono">
                    Status: {complaint.vendingRefund.refundStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Machine ID</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">
                      {complaint.vendingRefund.machineId}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Item / Cost</span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      {complaint.vendingRefund.itemSelected} (₹{complaint.vendingRefund.itemPrice})
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Transaction Reference</span>
                    <strong className="font-mono text-slate-800 dark:text-slate-200 text-[11px]">
                      {complaint.vendingRefund.transactionUtrOrRef}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Requisition Token</span>
                    <strong className="font-mono text-indigo-600 dark:text-indigo-400 text-xs">
                      {complaint.vendingRefund.refundReferenceNo || 'Under Audit'}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="mt-4 space-y-3">
            <div className="max-h-72 overflow-y-auto space-y-2.5 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700">
              {complaint.messages.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No messages yet. Send a message to communicate with the {inst?.shortName} maintenance handler.
                </div>
              ) : (
                complaint.messages.map((msg) => {
                  const isMe = msg.senderId === user.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {msg.senderName}
                        </span>
                        <span className="capitalize">({msg.senderRole})</span>
                        <span>•</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`p-3 rounded-2xl max-w-sm text-xs ${
                          isMe
                            ? 'bg-orange-500 text-white rounded-tr-xs'
                            : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-xs border border-slate-200 dark:border-slate-600'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message or update for this ticket..."
                className="flex-1 text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={isSendingMessage || !messageInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 transition active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: AUDIT HISTORY */}
        {activeTab === 'audit' && (
          <div className="mt-4 max-h-80 overflow-y-auto space-y-2 p-1">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Tamper-evident institutional audit trail for {inst?.officialName}.
            </p>
            <div className="border-l-2 border-slate-200 dark:border-slate-700 ml-3 space-y-3.5 py-1">
              {complaint.auditHistory.map((entry) => (
                <div key={entry.id} className="relative pl-5 text-xs">
                  <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-orange-500"></div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {entry.action}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    By <strong className="text-slate-700 dark:text-slate-300">{entry.actorName}</strong> ({entry.actorRole})
                  </p>
                  {entry.notes && (
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      {entry.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: STAFF / FACULTY ACTIONS */}
        {activeTab === 'staff_actions' && isStaffOrAdmin && (
          <div className="mt-4 space-y-4 max-h-96 overflow-y-auto p-1">
            <form onSubmit={handleStaffUpdate} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Update Workflow Status
                  </label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value as ComplaintStatus)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="under_inspection">Under Inspection</option>
                    <option value="resolved">Resolved (Requests Student Verification)</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Priority Override
                  </label>
                  <select
                    value={priorityInput}
                    onChange={(e) => setPriorityInput(e.target.value as PriorityLevel)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              {priorityInput !== complaint.priority && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Documented Reason for Override
                  </label>
                  <input
                    type="text"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="e.g. On-site inspection revealed severe electrical safety hazard..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Resolution Notes / Work Performed
                </label>
                <textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Detail parts replaced, tests done, or advice to student..."
                  rows={2}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              {/* Vending Refund Outcome Recording */}
              {complaint.vendingRefund && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2.5">
                  <h5 className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-amber-600" />
                    Record Vending Refund Outcome
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                        Refund Outcome Status
                      </label>
                      <select
                        value={refundStatus}
                        onChange={(e) => setRefundStatus(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                      >
                        <option value="pending">Pending Audit</option>
                        <option value="verified_by_operator">Verified by Operator (Requisition Initiated)</option>
                        <option value="refunded">Refund Completed & Settled</option>
                        <option value="rejected">Rejected (Item Dispense Verified)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                        Refund Requisition Ref Token
                      </label>
                      <input
                        type="text"
                        value={refundRefNo}
                        onChange={(e) => setRefundRefNo(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                      Operator Sensor Log Audit Note
                    </label>
                    <input
                      type="text"
                      value={refundNotes}
                      onChange={(e) => setRefundNotes(e.target.value)}
                      placeholder="e.g. Optical sensor verified no item dropped. Refund token approved."
                      className="w-full text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isUpdatingStaff}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition active:scale-95 disabled:opacity-50"
                >
                  {isUpdatingStaff ? 'Saving...' : 'Apply Status & Resolution Updates'}
                </button>

                <button
                  type="button"
                  onClick={handleEscalateTicket}
                  disabled={isEscalating}
                  className="py-2.5 px-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 font-bold text-xs transition active:scale-95 disabled:opacity-50 shrink-0"
                  title="Escalate ticket to higher supervisory tier"
                >
                  {isEscalating ? 'Escalating...' : 'Escalate Ticket'}
                </button>
              </div>
            </form>

            {/* Smart Duplicate Incident Linking Box */}
            {!complaint.isSensitive && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h5 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Smart Duplicate Incident Linking ({inst?.shortName})
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                  Link this complaint to a shared master incident in {inst?.shortName}. Each student's ticket, privacy, and notifications remain independent.
                </p>

                <div className="flex gap-2">
                  <select
                    value={selectedMasterId}
                    onChange={(e) => setSelectedMasterId(e.target.value)}
                    className="flex-1 text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="">Select Master Incident Ticket...</option>
                    {candidateMasters.map((c) => (
                      <option key={c.id} value={c.id}>
                        #{c.id} - {c.title.slice(0, 45)}... ({c.building})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleLinkToMaster}
                    disabled={isLinkingDuplicate || !selectedMasterId}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition active:scale-95 disabled:opacity-50 shrink-0"
                  >
                    {isLinkingDuplicate ? 'Linking...' : 'Link to Master'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Minute BUDDY • Smart Campus Resolution Platform</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
