import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { CAMPUS_CATEGORIES, CategoryInfo } from '../data/categories';
import { api } from '../services/api';
import {
  X,
  Zap,
  Droplets,
  GraduationCap,
  MonitorPlay,
  Home,
  Sparkles,
  UtensilsCrossed,
  Wrench,
  Wifi,
  Package,
  CreditCard,
  Receipt,
  BookOpen,
  Bus,
  ShieldAlert,
  HelpCircle,
  MapPin,
  Check,
  AlertTriangle,
  QrCode,
  Mic,
  Layers,
  Building2,
} from 'lucide-react';
import { DuplicateCandidate } from '../types';

export const CreateComplaintModal: React.FC = () => {
  const {
    isCreateModalOpen,
    setIsCreateModalOpen,
    prefillComplaintData,
    setPrefillComplaintData,
    language,
    showToast,
    refreshComplaints,
    setIsVoiceModalOpen,
    setIsQrModalOpen,
    user,
    currentInstitution,
    currentInstitutionId,
  } = useApp();

  const tr = useTranslation(language);

  // Available buildings for current institution
  const availableBuildings =
    currentInstitution?.campuses[0]?.buildings || [
      'Main Academic Block',
      'Central Library',
      'Lecture Hall Complex',
      'Hostel Block',
      'Cafeteria & Dining Bay',
    ];

  // Form states
  const [selectedCategory, setSelectedCategory] = useState<string>('electricity');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState(availableBuildings[0]);
  const [floorOrRoom, setFloorOrRoom] = useState('');
  const [qrCodeTag, setQrCodeTag] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);

  // Vending / Refund specific fields
  const [isVendingRefund, setIsVendingRefund] = useState(false);
  const [vendingMachineId, setVendingMachineId] = useState('VM-CAMPUS-01');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Card' | 'Campus Card' | 'Cash'>('UPI');
  const [transactionRef, setTransactionRef] = useState('');
  const [itemSelected, setItemSelected] = useState('');
  const [itemPrice, setItemPrice] = useState<number>(30);
  const [vendingFailureType, setVendingFailureType] = useState<
    'Item Stuck in Coil' | 'Payment Debited Item Not Dispensed' | 'Double Debited' | 'Machine Powered Off'
  >('Payment Debited Item Not Dispensed');

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (availableBuildings.length > 0) {
      setBuilding(availableBuildings[0]);
    }
  }, [currentInstitutionId]);

  // Apply prefill data if set
  useEffect(() => {
    if (prefillComplaintData) {
      if (prefillComplaintData.category) setSelectedCategory(prefillComplaintData.category);
      if (prefillComplaintData.subcategory) setSelectedSubcategory(prefillComplaintData.subcategory);
      if (prefillComplaintData.title) setTitle(prefillComplaintData.title);
      if (prefillComplaintData.description) setDescription(prefillComplaintData.description);
      if (prefillComplaintData.cleanedDescription) setDescription(prefillComplaintData.cleanedDescription);
      if (prefillComplaintData.building) setBuilding(prefillComplaintData.building);
      if (prefillComplaintData.location) setFloorOrRoom(prefillComplaintData.location);
      if (prefillComplaintData.qrCodeTag) setQrCodeTag(prefillComplaintData.qrCodeTag);
      if (prefillComplaintData.isSensitive !== undefined) setIsSensitive(prefillComplaintData.isSensitive);
      if (prefillComplaintData.isVending) {
        setIsVendingRefund(true);
        if (prefillComplaintData.machineId) setVendingMachineId(prefillComplaintData.machineId);
      }
    }
  }, [prefillComplaintData]);

  const activeCategoryInfo = CAMPUS_CATEGORIES.find((c) => c.id === selectedCategory);

  useEffect(() => {
    if (activeCategoryInfo) {
      if (activeCategoryInfo.isSensitive) {
        setIsSensitive(true);
      } else {
        setIsSensitive(false);
      }
      if (activeCategoryInfo.isRefundRelated) {
        setIsVendingRefund(true);
      }
      if (activeCategoryInfo.subcategories.length > 0 && !selectedSubcategory) {
        setSelectedSubcategory(activeCategoryInfo.subcategories[0].id);
      }
    }
  }, [selectedCategory]);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-4 h-4" />;
      case 'Droplets': return <Droplets className="w-4 h-4" />;
      case 'GraduationCap': return <GraduationCap className="w-4 h-4" />;
      case 'MonitorPlay': return <MonitorPlay className="w-4 h-4" />;
      case 'Home': return <Home className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'UtensilsCrossed': return <UtensilsCrossed className="w-4 h-4" />;
      case 'Wrench': return <Wrench className="w-4 h-4" />;
      case 'Wifi': return <Wifi className="w-4 h-4" />;
      case 'Package': return <Package className="w-4 h-4" />;
      case 'CreditCard': return <CreditCard className="w-4 h-4" />;
      case 'Receipt': return <Receipt className="w-4 h-4" />;
      case 'BookOpen': return <BookOpen className="w-4 h-4" />;
      case 'Bus': return <Bus className="w-4 h-4" />;
      case 'ShieldAlert': return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      default: return <HelpCircle className="w-4 h-4" />;
    }
  };

  if (!isCreateModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please provide a title and detailed description', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        title,
        description,
        category: selectedCategory,
        subcategory: selectedSubcategory,
        building,
        location: floorOrRoom || building,
        floorOrRoom,
        department: activeCategoryInfo?.defaultDepartment,
        qrCodeTag: qrCodeTag || undefined,
        isSensitive,
        institutionId: currentInstitutionId,
      };

      if (isVendingRefund) {
        payload.vendingRefund = {
          machineId: vendingMachineId,
          machineLocation: `${building} ${floorOrRoom || ''}`.trim(),
          paymentMode,
          transactionUtrOrRef: transactionRef || `UTR-${Date.now().toString().slice(-8)}`,
          itemSelected: itemSelected || 'Vending Item / Snack',
          itemPrice: Number(itemPrice) || 35,
          failureType: vendingFailureType,
          refundStatus: 'pending',
        };
      }

      const res = await api.createComplaint(payload);

      showToast(`Complaint #${res.complaint.id} registered for ${currentInstitution?.shortName}!`, 'success');

      await refreshComplaints();
      setPrefillComplaintData(null);
      setIsCreateModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit complaint', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {tr.actions.newComplaint}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                {currentInstitution?.shortName || 'College Workspace'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Submitting for <strong className="text-slate-700 dark:text-slate-200">{user.name}</strong> ({user.role === 'faculty' ? 'Faculty Member' : user.rollNumber || user.role})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsCreateModalOpen(false);
                setIsVoiceModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 text-xs font-bold border border-orange-200 dark:border-orange-800"
              title="Dictate via voice"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Voice</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsCreateModalOpen(false);
                setIsQrModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-700"
              title="Scan QR"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan QR</span>
            </button>

            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Demo synthetic record banner */}
        <div className="mt-3 p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            <strong>Synthetic Sandbox Notice:</strong> Complaints created in this demo session are visibly tagged as synthetic test records and are scoped to <strong>{currentInstitution?.officialName}</strong>.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Step 1: Category Grid */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              1. Select Issue Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1 border border-slate-100 dark:border-slate-800 rounded-2xl">
              {CAMPUS_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      if (cat.subcategories.length > 0) {
                        setSelectedSubcategory(cat.subcategories[0].id);
                      }
                    }}
                    className={`flex flex-col items-start p-2 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/80 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200 font-bold shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="p-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                        {getCategoryIcon(cat.icon)}
                      </div>
                      {isSelected && <Check className="w-3 h-3 text-orange-600" />}
                    </div>
                    <span className="text-[11px] leading-tight line-clamp-1">
                      {language === 'en' ? cat.nameEn : cat.nameHi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subcategory & Department */}
          {activeCategoryInfo && activeCategoryInfo.subcategories.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subcategory
                </label>
                <select
                  value={selectedSubcategory}
                  onChange={(e) => setSelectedSubcategory(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                >
                  {activeCategoryInfo.subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {language === 'en' ? sub.nameEn : sub.nameHi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Assigned Department ({currentInstitution?.shortName})
                </label>
                <div className="text-xs p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>{activeCategoryInfo.defaultDepartment}</span>
                </div>
              </div>
            </div>
          )}

          {/* Location details (Scoped to current institution's verified buildings) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Campus Building / Zone
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
              >
                {availableBuildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Specific Room / Lab / Wing
              </label>
              <input
                type="text"
                value={floorOrRoom}
                onChange={(e) => setFloorOrRoom(e.target.value)}
                placeholder="e.g. Room 102, Lab 3, 2nd Floor Corridor"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Complaint Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Overhead projector lamp flickering during lectures"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Detailed Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem clearly, when it began, and the academic or residential impact..."
              rows={3}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          {/* Vending Machine / Refund Details Accordion */}
          {isVendingRefund && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2.5">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-amber-600" />
                Vending Machine UPI / Missing Item Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                    Machine ID
                  </label>
                  <input
                    type="text"
                    value={vendingMachineId}
                    onChange={(e) => setVendingMachineId(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                    Item & Price (₹)
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={itemSelected}
                      onChange={(e) => setItemSelected(e.target.value)}
                      placeholder="Juice / Snack"
                      className="flex-1 text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                    <input
                      type="number"
                      value={itemPrice}
                      onChange={(e) => setItemPrice(Number(e.target.value))}
                      className="w-16 text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-0.5">
                    UPI UTR / Reference
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="12-digit UTR"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sensitive Harassment / Anti-Ragging Disclaimer */}
          {isSensitive && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Strictly Confidential Campus Safety & Anti-Ragging Report</p>
                <p className="text-[11px] mt-0.5 leading-relaxed">
                  Confidential report routed directly to the Dean / Proctorial Board of {currentInstitution?.shortName}. It is strictly isolated from public dashboards and external colleges.
                </p>
              </div>
            </div>
          )}

          {/* Submit Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {tr.actions.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 active:scale-95 disabled:opacity-50 transition"
            >
              {isSubmitting ? 'Submitting to Campus Queue...' : `Submit to ${currentInstitution?.shortName || 'College'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
