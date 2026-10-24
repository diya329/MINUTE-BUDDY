import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Complaint } from '../types';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Search,
  Plus,
  ShieldCheck,
  Receipt,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const VendingRefundWorkflow: React.FC = () => {
  const { complaints, setSelectedComplaint, setIsCreateModalOpen, setPrefillComplaintData } = useApp();
  const [searchUtr, setSearchUtr] = useState('');

  const refundComplaints = complaints.filter((c) => c.vendingRefund !== undefined);

  const filtered = refundComplaints.filter((c) => {
    if (!searchUtr.trim()) return true;
    const term = searchUtr.toLowerCase();
    const utr = (c.vendingRefund?.transactionUtrOrRef || '').toLowerCase();
    const machine = (c.vendingRefund?.machineId || '').toLowerCase();
    const id = c.id.toLowerCase();
    return utr.includes(term) || machine.includes(term) || id.includes(term);
  });

  const handleLaunchQuickVendingReport = () => {
    setPrefillComplaintData({
      category: 'failed_payments_missing_items',
      subcategory: 'upi_debited_no_dispense',
      building: 'Student Center & Main Cafeteria',
      location: 'Ground Floor Vending Bay',
      qrCodeTag: 'QR-VEND-02',
      isVending: true,
      machineId: 'VM-CAFE-02',
      title: 'UPI debited but vending machine did not dispense item',
      description: 'Scanned QR code and paid via UPI. Money debited from bank account but vending machine spiral failed to dispense item.',
    });
    setIsCreateModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Header */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold mb-3 backdrop-blur-xs">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Campus Vending & Canteen Refund Assistance</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Fair UPI Payment Dispute & Missing Item Resolution
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-amber-100 leading-relaxed">
            Report jammed coils, failed dispenses, and debited UPI transactions. Canteen operators audit physical sensors and issue legitimate refund reference tokens.
          </p>

          <button
            type="button"
            onClick={handleLaunchQuickVendingReport}
            className="mt-4 px-4 py-2 rounded-xl bg-white text-orange-700 font-extrabold text-xs shadow-md hover:bg-amber-50 transition active:scale-95 flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>File New Vending / Payment Refund</span>
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchUtr}
            onChange={(e) => setSearchUtr(e.target.value)}
            placeholder="Search by 12-digit UPI UTR, Machine ID, or Ticket..."
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
            {refundComplaints.length} Total Claims Recorded
          </span>
        </div>
      </div>

      {/* Refunds List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-10 text-center rounded-3xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-500">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              No matching refund claims found
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              File a dispute if your UPI payment was debited without receiving your campus item.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const v = item.vendingRefund!;
            const isVerified = v.refundStatus === 'verified_by_operator' || v.refundStatus === 'refunded';

            return (
              <div
                key={item.id}
                onClick={() => setSelectedComplaint(item)}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-orange-300 dark:hover:border-orange-800 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 shrink-0 mt-0.5">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded">
                        {item.id}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase font-mono ${
                          v.refundStatus === 'refunded'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : v.refundStatus === 'verified_by_operator'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {v.refundStatus.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {v.itemSelected} • ₹{v.itemPrice}
                    </h4>

                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span>Machine: <strong className="text-slate-700 dark:text-slate-300">{v.machineId}</strong></span>
                      <span>•</span>
                      <span>Ref: <strong className="font-mono text-slate-700 dark:text-slate-300">{v.transactionUtrOrRef}</strong></span>
                      <span>•</span>
                      <span>Reported by: {item.studentName}</span>
                    </div>

                    {v.refundResolutionNotes && (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">Operator Audit: </span>
                        {v.refundResolutionNotes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700">
                  {v.refundReferenceNo && (
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Requisition Token
                      </span>
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {v.refundReferenceNo}
                      </span>
                    </div>
                  )}

                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1 hover:underline">
                    <span>Manage / Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
