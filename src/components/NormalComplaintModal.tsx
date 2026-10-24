import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { CAMPUS_CATEGORIES } from '../data/categories';
import { api } from '../services/api';
import { AttachmentItem } from '../types';
import {
  X,
  FileText,
  Upload,
  Mic,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Paperclip,
  Phone,
  Mail,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';

export const NormalComplaintModal: React.FC = () => {
  const {
    isNormalModalOpen,
    setIsNormalModalOpen,
    setIsVoiceModalOpen,
    user,
    currentInstitution,
    currentInstitutionId,
    showToast,
    refreshComplaints,
    setSelectedComplaint,
    prefillComplaintData,
    setPrefillComplaintData,
  } = useApp();

  const availableBuildings =
    currentInstitution?.campuses[0]?.buildings || [
      'Lecture Hall Complex',
      'Central Library',
      'Main Academic Block',
      'Hostel Block',
      'Campus Dining Facility',
    ];

  const [category, setCategory] = useState('electricity');
  const [subcategory, setSubcategory] = useState('power_failure');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState(availableBuildings[0]);
  const [floorOrRoom, setFloorOrRoom] = useState('');
  const [contactPreference, setContactPreference] = useState<'Email' | 'WhatsApp' | 'Phone'>('Email');
  const [isSensitive, setIsSensitive] = useState(false);
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);

  useEffect(() => {
    if (availableBuildings.length > 0) {
      setBuilding(availableBuildings[0]);
    }
  }, [currentInstitutionId]);

  useEffect(() => {
    if (prefillComplaintData) {
      if (prefillComplaintData.title) setTitle(prefillComplaintData.title);
      if (prefillComplaintData.description) setDescription(prefillComplaintData.description);
      if (prefillComplaintData.category) setCategory(prefillComplaintData.category);
      if (prefillComplaintData.subcategory) setSubcategory(prefillComplaintData.subcategory);
      if (prefillComplaintData.building) setBuilding(prefillComplaintData.building);
      if (prefillComplaintData.location) setFloorOrRoom(prefillComplaintData.location);
    }
  }, [prefillComplaintData]);

  if (!isNormalModalOpen) return null;

  const handleSimulateAttachment = () => {
    const samplePhotos = [
      {
        name: 'site_photo_damaged_fixture.jpg',
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
        type: 'photo' as const,
      },
      {
        name: 'meter_panel_reading.jpg',
        url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=400&q=80',
        type: 'photo' as const,
      },
    ];
    const picked = samplePhotos[attachments.length % samplePhotos.length];
    const newAtt: AttachmentItem = {
      id: `att_${Date.now()}`,
      name: picked.name,
      url: picked.url,
      type: picked.type,
      uploadedAt: new Date().toISOString(),
    };
    setAttachments((prev) => [...prev, newAtt]);
    showToast('Photo attachment added to complaint evidence.', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please enter both title and description', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.createComplaint({
        title,
        description,
        category,
        subcategory,
        building,
        location: `${building} ${floorOrRoom}`.trim(),
        floorOrRoom,
        complaintType: 'normal',
        urgencyClassification: isSensitive ? 'critical_safety' : 'routine',
        contactPreference,
        isSensitive,
        attachments,
        institutionId: currentInstitutionId,
      });

      setCreatedTicket(res.complaint);
      showToast(`Complaint registered successfully! ID: ${res.complaint.id}`, 'success');
      await refreshComplaints();
      setPrefillComplaintData(null);
    } catch (err: any) {
      showToast(err.message || 'Submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setCreatedTicket(null);
    setIsNormalModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl my-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-7 overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Normal Complaint Filing
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Detailed reporting for academic, administrative, maintenance & facility issues
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdTicket ? (
          /* Confirmation Screen */
          <div className="py-6 space-y-4 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Official Complaint Generated
              </span>
              <h3 className="text-xl font-mono font-black text-blue-600 dark:text-blue-400 mt-0.5">
                {createdTicket.id}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                Your complaint has been acknowledged by the Minute BUDDY SLA engine and queued for {currentInstitution?.shortName} facilities department.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-left space-y-1.5 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Target Campus:</span>
                <span className="font-semibold">{currentInstitution?.officialName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-semibold">{createdTicket.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SLA Resolution Target:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{createdTicket.estimatedResolutionHours} Hours</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(createdTicket);
                  handleClose();
                }}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
              >
                View Live Tracking Timeline →
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto p-1">
            {/* College & Department Context */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>
                  Filing at <strong className="text-slate-900 dark:text-white">{currentInstitution?.officialName}</strong>
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                User: <strong>{user.name}</strong> ({user.rollNumber || user.role})
              </span>
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Issue Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="academics">Academics & Classroom Infrastructure</option>
                  <option value="electricity">Electricity & Lighting</option>
                  <option value="sanitation">Sanitation, Washroom & Plumbing</option>
                  <option value="hostel">Hostel Maintenance & Residential</option>
                  <option value="internet">Wi-Fi & Campus Internet</option>
                  <option value="administration">Administrative & Examination</option>
                  <option value="transport">Transport & Campus Shuttle</option>
                  <option value="safety_harassment">Campus Safety / Confidential</option>
                  <option value="other">Other Campus Issues</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Specific Subcategory
                </label>
                <input
                  type="text"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="e.g. Broken bench, Projector bulb, MCB trip"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Location Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Building / Block ({currentInstitution?.shortName})
                </label>
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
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
                  Room, Floor, or Specific Wing
                </label>
                <input
                  type="text"
                  value={floorOrRoom}
                  onChange={(e) => setFloorOrRoom(e.target.value)}
                  placeholder="e.g. LH-102 Podium, Rm 218, East Corridor"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  required
                />
              </div>
            </div>

            {/* Title & Description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Complaint Title
                </label>
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <Mic className="w-3 h-3" />
                  <span>Voice Dictate</span>
                </button>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of the issue (e.g. Split AC leaking water over computer benches)"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Detailed Description & Supporting Notes
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the background, severity, when it started, and any previous attempts to resolve..."
                rows={3}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Attachments Section */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Photo & Evidence Attachments
                </label>
                <button
                  type="button"
                  onClick={handleSimulateAttachment}
                  className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Attach Photo / Evidence</span>
                </button>
              </div>

              {attachments.length > 0 ? (
                <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                      <span className="truncate max-w-[140px] font-medium">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  onClick={handleSimulateAttachment}
                  className="p-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <Upload className="w-4 h-4 mx-auto text-slate-400 mb-1" />
                  <p className="text-[11px] text-slate-500">
                    Click to attach on-site photo or repair evidence (JPG, PNG, PDF)
                  </p>
                </div>
              )}
            </div>

            {/* Contact Preference */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Updates Contact Preference
                </label>
                <div className="flex gap-2">
                  {(['Email', 'WhatsApp', 'Phone'] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setContactPreference(pref)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition ${
                        contactPreference === pref
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Confidential Safety Flag
                </label>
                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={isSensitive}
                    onChange={(e) => setIsSensitive(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Mark as Confidential (Anti-Ragging / Security)</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? 'Registering...' : 'Submit Normal Complaint'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
