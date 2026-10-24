import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Mic,
  MicOff,
  Sparkles,
  X,
  Volume2,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  RotateCw,
  Globe,
} from 'lucide-react';

export const VoiceInputModal: React.FC = () => {
  const {
    isVoiceModalOpen,
    setIsVoiceModalOpen,
    setIsCreateModalOpen,
    setPrefillComplaintData,
    showToast,
  } = useApp();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN'>('en-IN');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [analyzedDraft, setAnalyzedDraft] = useState<any>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = voiceLang;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        setTranscript(currentTranscript.trim());
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          showToast('Microphone access blocked. You can type or pick sample presets below.', 'info');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, [voiceLang]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      showToast('Speech recognition not available on this browser. Type below or use presets.', 'info');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setAnalyzedDraft(null);
      try {
        recognitionRef.current.lang = voiceLang;
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn('Recognition start failed:', e);
      }
    }
  };

  const handleAnalyzeWithAI = async (textToAnalyze?: string) => {
    const targetText = textToAnalyze || transcript;
    if (!targetText.trim()) {
      showToast('Please speak or type a complaint description first.', 'error');
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await api.analyzeVoiceDraft(targetText, voiceLang);
      setAnalyzedDraft(res.draft);
      showToast('AI draft generated! Review the extracted fields below.', 'success');
    } catch (err: any) {
      showToast(err.message || 'AI parsing failed. Please edit manually.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTransferToForm = () => {
    if (analyzedDraft) {
      setPrefillComplaintData({
        ...analyzedDraft,
        description: analyzedDraft.cleanedDescription || transcript,
      });
    } else {
      setPrefillComplaintData({
        title: transcript.slice(0, 60),
        description: transcript,
      });
    }
    setIsVoiceModalOpen(false);
    setIsCreateModalOpen(true);
    showToast('Voice draft transferred to complaint form.', 'success');
  };

  // Preset demo utterances for quick testing
  const samplePresets = [
    {
      label: 'Vending UPI Failure (Hinglish)',
      text: 'Bhai canteen vending machine 2 mein UPI se 45 rupaye cut gaye par Red Bull nahi nikli. Machine motor atak gaya tha.',
      lang: 'hi-IN' as const,
    },
    {
      label: 'LH-102 Projector (English)',
      text: 'In Lecture Hall 102, the ceiling projector lamp overheats and cuts off every 10 minutes during our Data Structures class.',
      lang: 'en-IN' as const,
    },
    {
      label: 'Hostel 3 Washroom Leak (Hindi/English)',
      text: 'Tagore Hostel Block 3 second floor east washroom flush pipe is leaking continuously and corridor is completely flooded.',
      lang: 'en-IN' as const,
    },
  ];

  if (!isVoiceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Voice-to-Complaint AI
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Speak naturally in Hindi, English, or Hinglish
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsVoiceModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language & Mic Controls */}
        <div className="mt-5 flex flex-col items-center justify-center text-center">
          {/* Language pill toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mb-4">
            <button
              type="button"
              onClick={() => setVoiceLang('en-IN')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                voiceLang === 'en-IN'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              English (India)
            </button>
            <button
              type="button"
              onClick={() => setVoiceLang('hi-IN')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                voiceLang === 'hi-IN'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              हिन्दी / Hinglish
            </button>
          </div>

          {/* Large Animated Microphone Button */}
          <div className="relative my-2">
            {isListening && (
              <>
                <span className="animate-ping absolute inset-0 inline-flex h-full w-full rounded-full bg-orange-400 opacity-60"></span>
                <span className="animate-pulse absolute -inset-3 inline-flex h-24 w-24 rounded-full bg-orange-200/50 dark:bg-orange-950/40"></span>
              </>
            )}
            <button
              type="button"
              onClick={toggleListening}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-rose-600 shadow-rose-500/40 ring-4 ring-rose-400'
                  : 'bg-gradient-to-tr from-orange-600 to-amber-500 shadow-orange-500/30 hover:scale-105'
              }`}
            >
              {isListening ? (
                <MicOff className="w-8 h-8 animate-pulse" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          </div>

          <p className="mt-3 text-xs font-bold text-slate-700 dark:text-slate-300">
            {isListening ? (
              <span className="text-orange-600 dark:text-orange-400 animate-pulse">
                🎙️ Listening... Speak your campus issue clearly
              </span>
            ) : (
              'Tap microphone to start speaking'
            )}
          </p>
        </div>

        {/* Live Transcript / Text Fallback Box */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Speech Transcript / Editable Input
            </label>
            {transcript && (
              <button
                type="button"
                onClick={() => setTranscript('')}
                className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your spoken words will appear here in real-time, or you can type directly..."
            rows={3}
            className="w-full text-xs p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Quick Sample Presets */}
        <div className="mt-3">
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-1.5">
            Quick Test Utterances:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {samplePresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTranscript(preset.text);
                  setVoiceLang(preset.lang);
                  handleAnalyzeWithAI(preset.text);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition"
              >
                ✨ {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* AI Structuring CTA */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleAnalyzeWithAI()}
            disabled={isAnalyzing || !transcript.trim()}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 active:scale-95 disabled:opacity-50 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isAnalyzing ? 'AI Analyzing Voice...' : 'Analyze & Structure with AI'}</span>
          </button>
        </div>

        {/* AI Analyzed Preview Card */}
        {analyzedDraft && (
          <div className="mt-4 p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-200 dark:border-emerald-800/60">
              <span className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Structured Draft Ready for Review
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 capitalize">
                {analyzedDraft.urgency || 'Medium'} Urgency
              </span>
            </div>

            <div className="mt-2.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <strong className="text-slate-900 dark:text-white">Title: </strong>
                {analyzedDraft.title}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400">Category: </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {analyzedDraft.category}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Location: </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {analyzedDraft.building || 'Campus'} {analyzedDraft.location || ''}
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                <span className="text-slate-400">Summary: </span>
                {analyzedDraft.cleanedDescription}
              </div>
            </div>

            <button
              type="button"
              onClick={handleTransferToForm}
              className="mt-3.5 w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
            >
              <span>Use Draft in Complaint Form</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
