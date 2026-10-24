import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Sparkles,
  X,
  Send,
  Zap,
  FileText,
  Search,
  Receipt,
  PhoneCall,
  Clock,
  RotateCcw,
  Copy,
  Check,
  Building2,
  Mic,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  time: string;
}

export const AskMinuteBuddy: React.FC = () => {
  const {
    isSaathiChatOpen,
    setIsSaathiChatOpen,
    user,
    currentInstitution,
    setIsNormalModalOpen,
    setIsQuickModalOpen,
    setIsTrackModalOpen,
    setActiveTab,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Namaste ${user.name}! I am Ask Minute BUDDY, your AI Campus Resolution Copilot for ${currentInstitution?.shortName || 'your campus'}.\n\nI can help you navigate complaint filings, explain the difference between Normal & Quick Complaints, track ticket lifecycles, understand SLA escalation policies, or claim vending machine refunds.\n\nHow can I help you resolve a campus issue today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsLoading(true);

    try {
      const res = await api.chatWithMinuteBuddy(text);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: res.reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: 'I am currently operating in offline mode. For urgent issues, please submit a Quick Complaint or call Campus Security at 0731-2438700 / Ext. 2222.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeechInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setInputValue(transcript);
        handleSend(transcript);
      }
    };

    recognition.start();
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: `Conversation reset. Namaste ${user.name}! Ask Minute BUDDY is ready to assist you. Choose a quick action below or type any question.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const quickActionPrompts = [
    { label: '⚡ File Quick Complaint', action: () => setIsQuickModalOpen(true) },
    { label: '📝 Submit Normal Complaint', action: () => setIsNormalModalOpen(true) },
    { label: '🔍 Track Ticket Status', action: () => setIsTrackModalOpen(true) },
    { label: '⏱️ SLA Escalation Rules', prompt: 'How does the automatic escalation engine work?' },
    { label: '🥤 Vending Refund Guide', prompt: 'How do I claim a refund for a stuck vending machine snack?' },
    { label: '🚨 Campus Emergency', prompt: 'What are the campus emergency contact numbers and anti-ragging helpline?' },
  ];

  if (!isSaathiChatOpen) {
    return (
      <button
        onClick={() => setIsSaathiChatOpen(true)}
        className="fixed bottom-20 sm:bottom-6 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/90 shadow-xl shadow-blue-900/10 hover:scale-105 active:scale-95 transition-all group"
        aria-label="Open Ask Minute BUDDY"
      >
        <div className="relative flex items-center justify-center w-7 h-7 rounded-xl bg-blue-600 text-white shadow-xs">
          <Sparkles className="w-4 h-4 text-white" />
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        </div>
        <div className="flex flex-col text-left">
          <span className="text-xs font-black tracking-tight text-slate-900 flex items-center gap-1.5">
            <span>Ask Minute BUDDY</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase">
              AI Copilot
            </span>
          </span>
          <span className="text-[10px] text-slate-500 font-medium">Resolution & SLA Guide</span>
        </div>
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 animate-fade-in ${
        isExpanded
          ? 'bottom-4 right-4 sm:right-6 w-[96vw] sm:w-[540px] h-[85vh]'
          : 'bottom-20 sm:bottom-6 right-3 sm:right-6 w-[94vw] sm:w-[420px] h-[580px]'
      }`}
    >
      {/* Sleek Pure White Header with Blue Branding */}
      <div className="p-4 bg-white border-b border-slate-200/80 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20 shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 tracking-tight">
                Ask Minute BUDDY
              </h3>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
              <span>{currentInstitution?.shortName || 'Campus'}</span>
              <span>•</span>
              <span>Resolution & Escalation Copilot</span>
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={clearChat}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title="Reset conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="hidden sm:block p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title={isExpanded ? 'Collapse' : 'Expand window'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsSaathiChatOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title="Close Ask Minute BUDDY"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
            >
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1">
                <span className="font-semibold text-slate-500">
                  {isUser ? user.name : 'Ask Minute BUDDY'}
                </span>
                <span>•</span>
                <span>{m.time}</span>
              </div>

              <div
                className={`p-3.5 rounded-2xl max-w-[88%] text-xs leading-relaxed whitespace-pre-wrap relative shadow-2xs ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-tr-xs'
                    : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200/90'
                }`}
              >
                {/* Parse bold text cleanly */}
                <div>
                  {m.text.split('\n').map((line, lIdx) => (
                    <p key={lIdx} className={lIdx > 0 ? 'mt-1.5' : ''}>
                      {line}
                    </p>
                  ))}
                </div>

                {/* Inline Action Triggers for Assistant Responses */}
                {!isUser && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {m.text.toLowerCase().includes('quick complaint') && (
                      <button
                        onClick={() => setIsQuickModalOpen(true)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition"
                      >
                        <Zap className="w-3 h-3 text-blue-600" />
                        <span>Open Quick Complaint</span>
                      </button>
                    )}
                    {m.text.toLowerCase().includes('normal complaint') && (
                      <button
                        onClick={() => setIsNormalModalOpen(true)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition"
                      >
                        <FileText className="w-3 h-3 text-slate-600" />
                        <span>Open Normal Complaint</span>
                      </button>
                    )}
                    {m.text.toLowerCase().includes('track') && (
                      <button
                        onClick={() => setIsTrackModalOpen(true)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                      >
                        <Search className="w-3 h-3 text-emerald-600" />
                        <span>Track Ticket</span>
                      </button>
                    )}
                    {m.text.toLowerCase().includes('vending') && (
                      <button
                        onClick={() => setActiveTab('refunds')}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition"
                      >
                        <Receipt className="w-3 h-3 text-purple-600" />
                        <span>Vending Refunds</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleCopy(m.id, m.text)}
                      className="ml-auto p-1 text-slate-400 hover:text-slate-600 rounded transition"
                      title="Copy response"
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 p-3 bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs max-w-[70%] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"></span>
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce delay-100"></span>
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce delay-200"></span>
            <span className="text-[11px] font-medium text-slate-500 ml-1">
              Ask Minute BUDDY is thinking...
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Action Chips */}
      <div className="px-3 py-2 bg-white border-t border-slate-100 overflow-x-auto shrink-0">
        <div className="flex gap-1.5 whitespace-nowrap">
          {quickActionPrompts.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (q.action) {
                  q.action();
                } else if (q.prompt) {
                  handleSend(q.prompt);
                }
              }}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 transition"
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pure White Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about tickets, Quick vs Normal, SLAs, or refunds..."
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-2xs"
          />
        </div>

        <button
          type="button"
          onClick={handleSpeechInput}
          className={`p-2.5 rounded-xl border transition ${
            isListening
              ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
          }`}
          title="Voice input (English / Hindi)"
        >
          <Mic className="w-4 h-4" />
        </button>

        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition shadow-sm shadow-blue-500/20 active:scale-95"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

// Also export as SaathiAIAssistant for backward compatibility
export const SaathiAIAssistant = AskMinuteBuddy;
