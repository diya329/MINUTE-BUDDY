import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import { PRESET_QR_LOCATIONS } from '../data/categories';
import { api } from '../services/api';
import { UrgencyClassification, AttachmentItem } from '../types';
import {
  Zap,
  X,
  Camera,
  QrCode,
  Mic,
  MicOff,
  AlertTriangle,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Clock,
  ArrowRight,
  Flame,
  Droplets,
  Radio,
  FileCheck2,
  ExternalLink,
  MapPin,
  Building2,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

interface QuickIssueTemplate {
  id: string;
  label: string;
  category: string;
  subcategory: string;
  defaultUrgency: UrgencyClassification;
  icon: string;
}

const QUICK_TEMPLATES: QuickIssueTemplate[] = [
  {
    id: 'water_leak',
    label: 'Hostel Water Leakage',
    category: 'water_supply',
    subcategory: 'pipeline_leakage',
    defaultUrgency: 'urgent',
    icon: 'droplet',
  },
  {
    id: 'power_spark',
    label: 'Electrical Spark / Fuse Blow',
    category: 'electricity',
    subcategory: 'power_failure',
    defaultUrgency: 'urgent',
    icon: 'zap',
  },
  {
    id: 'broken_washroom',
    label: 'Washroom Choked / Broken Tap',
    category: 'cleanliness',
    subcategory: 'washroom_sanitation',
    defaultUrgency: 'routine',
    icon: 'bath',
  },
  {
    id: 'lift_stuck',
    label: 'Hostel / Academic Lift Stuck',
    category: 'infrastructure',
    subcategory: 'lift_breakdown',
    defaultUrgency: 'critical_safety',
    icon: 'box',
  },
  {
    id: 'safety_hazard',
    label: 'Exposed High-Voltage Wire',
    category: 'infrastructure',
    subcategory: 'structural_damage',
    defaultUrgency: 'critical_safety',
    icon: 'flame',
  },
  {
    id: 'mess_food_bad',
    label: 'Spoiled Food in Mess',
    category: 'mess_canteen',
    subcategory: 'food_hygiene',
    defaultUrgency: 'urgent',
    icon: 'utensils',
  },
];

export const QuickComplaintModal: React.FC = () => {
  const {
    isQuickModalOpen,
    setIsQuickModalOpen,
    user,
    currentInstitution,
    currentInstitutionId,
    showToast,
    refreshComplaints,
    setSelectedComplaint,
    setIsTrackModalOpen,
  } = useApp();

  const [selectedTemplate, setSelectedTemplate] = useState<QuickIssueTemplate | null>(QUICK_TEMPLATES[0]);
  const [customTitle, setCustomTitle] = useState('');
  const [urgency, setUrgency] = useState<UrgencyClassification>('urgent');
  const [building, setBuilding] = useState('');
  const [locationDetail, setLocationDetail] = useState('');
  const [qrCodeTag, setQrCodeTag] = useState<string>('');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturingCamera, setIsCapturingCamera] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);

  const availableBuildings = currentInstitution?.campuses[0]?.buildings || [
    'Hostel Block 1',
    'Hostel Block 2',
    'Main Academic Complex',
    'Central Library',
    'Campus Dining Hall',
  ];

  // Speech Recognition reference
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (availableBuildings.length > 0 && !building) {
      setBuilding(availableBuildings[0]);
    }
  }, [availableBuildings, building]);

  // Voice recording logic
  const toggleRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast('Speech recognition is not supported in this browser.', 'error');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onstart = () => {
          setIsRecording(true);
        };

        recognition.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          setVoiceNote(text);
          if (!customTitle) {
            setCustomTitle(text.slice(0, 50));
          }
          setIsRecording(false);
        };

        recognition.onerror = () => {
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (e) {
        setIsRecording(false);
      }
    }
  };

  const handleApplyPresetQR = (preset: any) => {
    setQrCodeTag(preset.id);
    setBuilding(preset.building);
    setLocationDetail(preset.floor);
    if (!customTitle) {
      setCustomTitle(`Issue at ${preset.name}`);
    }
    showToast(`QR location verified: ${preset.name} (${preset.id})`, 'info');
  };

  const simulateCameraCapture = () => {
    setIsCapturingCamera(true);
    setTimeout(() => {
      // High-resolution simulated photo asset with timestamp watermark
      setCapturedPhoto(
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80'
      );
      setIsCapturingCamera(false);
      showToast('Camera snapshot captured with auto-timestamp!', 'success');
    }, 700);
  };

  const handleTemplateSelect = (tmpl: QuickIssueTemplate) => {
    setSelectedTemplate(tmpl);
    setCustomTitle(tmpl.label);
    setUrgency(tmpl.defaultUrgency);
  };

  const handleSubmit = async () => {
    const finalTitle = customTitle.trim() || selectedTemplate?.label || 'Quick Maintenance Issue';
    const finalCategory = selectedTemplate?.category || 'infrastructure';
    const finalSubcategory = selectedTemplate?.subcategory || 'general_repair';

    setIsSubmitting(true);
    try {
      const attachments: AttachmentItem[] = [];
      if (capturedPhoto) {
        attachments.push({
          id: `att_${Date.now()}`,
          name: `camera_snapshot_${Date.now()}.jpg`,
          size: '1.2 MB',
          type: 'photo',
          url: capturedPhoto,
          uploadedAt: new Date().toISOString(),
        });
      }

      const res = await api.createComplaint({
        institutionId: currentInstitutionId,
        title: finalTitle,
        category: finalCategory,
        subcategory: finalSubcategory,
        description: voiceNote
          ? `[VOICE TRANSCRIPT]: "${voiceNote}". Submitted via Minute BUDDY Quick Complaint interface.`
          : `Quick report: ${finalTitle} at ${building} (${locationDetail || 'Floor/Room unspecified'}). Immediate attention requested.`,
        building: building || 'Campus Grounds',
        location: locationDetail || 'Rapid Log',
        isSensitive: false,
        qrCodeTag: qrCodeTag || undefined,
        complaintType: 'quick',
        entryType: 'quick',
        urgencyClassification: urgency,
        attachments,
      });

      setCreatedTicket(res.complaint);
      showToast(`Quick Ticket #${res.complaint.id} queued for priority dispatch!`, 'success');
      await refreshComplaints();
    } catch (err: any) {
      showToast(err.message || 'Failed to submit quick complaint', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setCreatedTicket(null);
    setCustomTitle('');
    setVoiceNote('');
    setCapturedPhoto(null);
    setQrCodeTag('');
    setIsQuickModalOpen(false);
  };

  if (!isQuickModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden text-slate-900 dark:text-slate-100">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-800">
              <Zap className="w-5 h-5 fill-blue-600 dark:fill-blue-400 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Quick Complaint
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                  Rapid 1-Tap Log
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                For urgent campus maintenance, leaks, electrical sparks & washrooms
              </p>
            </div>
          </div>

          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {createdTicket ? (
          /* Confirmation Screen */
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-200 dark:border-emerald-800 shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Dispatched To Maintenance Team
              </span>
              <h4 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Ticket Created Successfully
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Your rapid report has been queued in the campus priority queue. Responsible technicians have been notified.
              </p>
            </div>

            {/* Ticket Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-left space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Unique Complaint ID
                  </span>
                  <div className="font-mono text-base font-black text-blue-600 dark:text-blue-400">
                    {createdTicket.id}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    SLA Resolution Target
                  </span>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 justify-end">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Within 6–18 Hours</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                <div className="font-semibold text-slate-800 dark:text-white">{createdTicket.title}</div>
                <div className="text-[11px] text-slate-500">
                  {createdTicket.building} • {createdTicket.location || 'Direct Location'}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(createdTicket);
                  handleResetAndClose();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
              >
                <span>View Full Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Form Body */
          <div className="py-4 space-y-4 max-h-[72vh] overflow-y-auto pr-1">
            {/* Quick Template Picker */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                1. Select Issue Type (1-Tap)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {QUICK_TEMPLATES.map((tmpl) => {
                  const isSelected = selectedTemplate?.id === tmpl.id;
                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleTemplateSelect(tmpl)}
                      className={`p-2.5 rounded-2xl text-left border transition text-xs font-medium flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md uppercase font-bold tracking-wider bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300">
                          {tmpl.defaultUrgency === 'critical_safety'
                            ? 'Safety'
                            : tmpl.defaultUrgency === 'urgent'
                            ? 'Urgent'
                            : 'Routine'}
                        </span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </div>
                      <span className="leading-snug">{tmpl.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Description or Voice */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Details or Voice Note
                </label>
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-xl transition ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Listening... Tap to Stop' : 'Record Voice'}</span>
                </button>
              </div>

              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. 2nd floor corridor washroom tap broken & water flooding"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
              />

              {voiceNote && (
                <div className="mt-1.5 p-2 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 truncate">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate italic">"{voiceNote}"</span>
                  </div>
                  <button
                    onClick={() => setVoiceNote('')}
                    className="text-slate-400 hover:text-slate-600 text-[10px] ml-2 shrink-0 font-bold"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Urgency Classifier Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Urgency Classifier
                </label>
                <span className="text-[10px] text-slate-400 font-medium">
                  AI-assisted priority assignment
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setUrgency('routine')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition ${
                    urgency === 'routine'
                      ? 'border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  Routine (36h SLA)
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency('urgent')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition ${
                    urgency === 'urgent'
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 shadow-sm font-bold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  Urgent (18h SLA)
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency('critical_safety')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition ${
                    urgency === 'critical_safety'
                      ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 shadow-sm font-black'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  Critical Safety (6h SLA)
                </button>
              </div>
            </div>

            {/* Explicit Emergency Warning Box if Critical Safety */}
            {urgency === 'critical_safety' && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs space-y-2 animate-fade-in">
                <div className="flex items-center gap-2 font-bold text-rose-800 dark:text-rose-300">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Immediate Life-Safety Emergency Guidance</span>
                </div>
                <p className="text-[11px] leading-relaxed text-rose-700 dark:text-rose-300">
                  For active fire hazards, gas leaks, medical emergencies, or physical threats, do not wait for ticket assignment. Contact campus emergency dispatch immediately:
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href="tel:07312438700"
                    className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 flex items-center justify-between text-[11px] font-bold text-rose-800 dark:text-rose-200 hover:bg-rose-100/50 transition"
                  >
                    <span>Campus Control Room</span>
                    <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                  </a>
                  <a
                    href="tel:18001805522"
                    className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 flex items-center justify-between text-[11px] font-bold text-rose-800 dark:text-rose-200 hover:bg-rose-100/50 transition"
                  >
                    <span>Anti-Ragging (24x7)</span>
                    <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                  </a>
                </div>
              </div>
            )}

            {/* Location & QR Code Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  4. Location & QR Scanner
                </label>
                {qrCodeTag && (
                  <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    Tag: {qrCodeTag}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {availableBuildings.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="Floor / Wing / Room No."
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Quick Preset Location Chips */}
              <div className="pt-1">
                <div className="text-[10px] text-slate-400 font-medium mb-1">
                  1-Tap Verified QR Location Tags:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_QR_LOCATIONS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleApplyPresetQR(p)}
                      className={`text-[10px] px-2 py-1 rounded-lg border transition flex items-center gap-1 ${
                        qrCodeTag === p.id
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <QrCode className="w-2.5 h-2.5" />
                      <span>{p.name.split('–')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Camera Capture / Photo Upload */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
                5. Photo Evidence
              </label>

              {capturedPhoto ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-40 group">
                  <img
                    src={capturedPhoto}
                    alt="Captured Evidence"
                    className="w-full h-40 object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCapturedPhoto(null)}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold shadow-md hover:bg-rose-700"
                    >
                      Remove Photo
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-[10px] text-white font-mono">
                    TIMESTAMP: {new Date().toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={simulateCameraCapture}
                    disabled={isCapturingCamera}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4 text-blue-600" />
                    <span>{isCapturingCamera ? 'Activating Camera...' : 'Take Camera Snapshot'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Submit Action Button */}
            <div className="pt-3">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Queuing Priority Ticket...</span>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-white" />
                    <span>Submit Quick Complaint (Priority Queue)</span>
                  </>
                )}
              </button>
              <div className="text-center text-[10px] text-slate-400 mt-2">
                Logged under your authenticated profile: <span className="font-semibold text-slate-600 dark:text-slate-300">{user.name}</span> ({user.rollNumber || user.role})
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
