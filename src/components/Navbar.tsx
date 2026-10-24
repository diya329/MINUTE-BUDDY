import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../data/translations';
import {
  ShieldAlert,
  Moon,
  Sun,
  Globe,
  Sparkles,
  PlusCircle,
  QrCode,
  Mic,
  ChevronDown,
  Building2,
  ArrowRight,
  ShieldCheck,
  Award,
  FileText,
  Zap,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    user,
    availableUsers,
    switchUser,
    currentInstitution,
    institutions,
    language,
    setLanguage,
    theme,
    toggleTheme,
    setIsCreateModalOpen,
    setIsNormalModalOpen,
    setIsQuickModalOpen,
    setIsTrackModalOpen,
    setIsVoiceModalOpen,
    setIsQrModalOpen,
    setIsSaathiChatOpen,
    setIsDirectoryModalOpen,
    setIsOnboardingModalOpen,
    setActiveTab,
  } = useApp();

  const tr = useTranslation(language);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'student':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
      case 'faculty':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border-purple-300 dark:border-purple-700';
      case 'staff':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-300 dark:border-blue-700';
      case 'admin':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-300 dark:border-amber-700';
      case 'platform_admin':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-700';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & Brand + Campus Selector */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-500/20 text-white font-black text-sm shrink-0">
              MB
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                  Minute BUDDY
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 tracking-wide uppercase border border-blue-200 dark:border-blue-800">
                  Campus Platform
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block truncate max-w-xs font-medium">
                Every Campus. Every Complaint. A Clear Path to Resolution.
              </p>
            </div>

            {/* Active College Switcher Pill */}
            <button
              type="button"
              onClick={() => setIsDirectoryModalOpen(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 bg-slate-50 dark:bg-slate-800/80 text-xs text-left transition ml-2 max-w-[210px] truncate"
              title="Click to switch institution or view directory"
            >
              <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <div className="min-w-0 truncate">
                <span className="font-bold text-slate-900 dark:text-white block truncate">
                  {currentInstitution?.shortName || 'Select Campus'}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {currentInstitution?.city}, {currentInstitution?.state}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0 ml-0.5" />
            </button>
          </div>

          {/* Center Quick Action Buttons (Desktop) */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={() => setIsTrackModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
              title="Track Complaint Status by ID"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>Track Ticket</span>
            </button>

            <button
              onClick={() => setIsVoiceModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
              title="Voice Complaint in Hindi / English"
            >
              <Mic className="w-3.5 h-3.5 text-blue-600" />
              <span>Voice</span>
            </button>

            <button
              onClick={() => setIsQrModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
              title="Scan Classroom, Hostel, or Location QR"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR Scan</span>
            </button>

            <button
              onClick={() => setIsSaathiChatOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors border border-blue-200"
              title="Ask Minute BUDDY AI Campus Resolution Copilot"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Ask Minute BUDDY</span>
            </button>

            {user.role === 'platform_admin' && (
              <button
                onClick={() => setActiveTab('platform_admin')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Super Admin</span>
              </button>
            )}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Complaint CTA */}
            <button
              onClick={() => setIsQuickModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 shadow-sm active:scale-95 transition-all"
              title="Rapid 1-tap urgent repair log"
            >
              <Zap className="w-3.5 h-3.5 fill-blue-400 text-blue-400" />
              <span className="hidden xs:inline">Quick</span>
            </button>

            {/* Normal Complaint CTA */}
            <button
              onClick={() => setIsNormalModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 active:scale-95 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Complaint</span>
            </button>

            {/* Mobile College Switcher Trigger */}
            <button
              type="button"
              onClick={() => setIsDirectoryModalOpen(true)}
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              title="Switch Campus"
            >
              <Building2 className="w-4 h-4 text-orange-600" />
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Switch language: English / हिन्दी"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold">{language === 'en' ? 'HI' : 'EN'}</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            {/* Role Switcher Menu */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold transition ${getRoleBadge(
                  user.role
                )}`}
              >
                <div className="w-2 h-2 rounded-full bg-current"></div>
                <span className="capitalize">{user.role.replace('_', ' ')}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Demo Profile & College
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Test multi-tenant permissions across students, faculty, staff, & admin
                    </p>
                  </div>
                  <div className="py-1 max-h-80 overflow-y-auto">
                    {availableUsers.map((u) => {
                      const userCollege = institutions.find((i) => i.id === u.institutionId);
                      return (
                        <button
                          key={u.id}
                          onClick={() => {
                            switchUser(u.id);
                            setIsRoleDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition ${
                            u.id === user.id ? 'bg-indigo-50/70 dark:bg-indigo-950/40' : ''
                          }`}
                        >
                          <img
                            src={u.avatarUrl}
                            alt={u.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-600 mt-0.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {u.name}
                              </p>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.2 rounded border uppercase shrink-0 ${getRoleBadge(
                                  u.role
                                )}`}
                              >
                                {u.role.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {userCollege?.shortName ? `${userCollege.shortName} • ` : ''}
                              {u.role === 'student'
                                ? `${u.rollNumber}`
                                : u.role === 'faculty'
                                ? `${u.departmentName || 'Faculty'}`
                                : u.role === 'staff'
                                ? `${u.department}`
                                : `${u.designation || 'Administrator'}`}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 px-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[11px]">
                    <button
                      onClick={() => {
                        setIsRoleDropdownOpen(false);
                        setIsDirectoryModalOpen(true);
                      }}
                      className="font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Browse All 5 MP Colleges</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
