import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Complaint, RadarIncident, Language, Institution, InstitutionOnboardingRequest } from '../types';
import { api } from '../services/api';
import { DEMO_USERS, INITIAL_COMPLAINTS, INITIAL_RADAR_INCIDENTS } from '../data/mockData';
import { INITIAL_INSTITUTIONS, INITIAL_ONBOARDING_REQUESTS } from '../data/institutions';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export type ActiveTab = 'dashboard' | 'complaints' | 'track' | 'radar' | 'refunds' | 'analytics' | 'platform_admin';

interface AppContextType {
  user: User;
  availableUsers: User[];
  institutions: Institution[];
  currentInstitutionId: string;
  currentInstitution: Institution | undefined;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  complaints: Complaint[];
  radarIncidents: RadarIncident[];
  loading: boolean;
  selectedComplaint: Complaint | null;
  setSelectedComplaint: (complaint: Complaint | null) => void;
  isNormalModalOpen: boolean;
  setIsNormalModalOpen: (open: boolean) => void;
  isQuickModalOpen: boolean;
  setIsQuickModalOpen: (open: boolean) => void;
  isTrackModalOpen: boolean;
  setIsTrackModalOpen: (open: boolean) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  isVoiceModalOpen: boolean;
  setIsVoiceModalOpen: (open: boolean) => void;
  isQrModalOpen: boolean;
  setIsQrModalOpen: (open: boolean) => void;
  isSaathiChatOpen: boolean;
  setIsSaathiChatOpen: (open: boolean) => void;
  isOnboardingModalOpen: boolean;
  setIsOnboardingModalOpen: (open: boolean) => void;
  isDirectoryModalOpen: boolean;
  setIsDirectoryModalOpen: (open: boolean) => void;
  onboardingRequests: InstitutionOnboardingRequest[];
  prefillComplaintData: any;
  setPrefillComplaintData: (data: any) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  switchUser: (userId: string) => Promise<void>;
  switchInstitution: (institutionId: string) => Promise<void>;
  refreshComplaints: () => Promise<void>;
  refreshRadar: () => Promise<void>;
  refreshInstitutions: () => Promise<void>;
  refreshOnboardingRequests: () => Promise<void>;
  runEscalationCheck: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(DEMO_USERS[0]);
  const [availableUsers, setAvailableUsers] = useState<User[]>(DEMO_USERS);
  const [institutions, setInstitutions] = useState<Institution[]>(INITIAL_INSTITUTIONS);
  const [currentInstitutionId, setCurrentInstitutionId] = useState<string>('inst_iiti');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [radarIncidents, setRadarIncidents] = useState<RadarIncident[]>(INITIAL_RADAR_INCIDENTS);
  const [onboardingRequests, setOnboardingRequests] = useState<InstitutionOnboardingRequest[]>(INITIAL_ONBOARDING_REQUESTS);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const [isNormalModalOpen, setIsNormalModalOpen] = useState(false);
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isSaathiChatOpen, setIsSaathiChatOpen] = useState(false);
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [isDirectoryModalOpen, setIsDirectoryModalOpen] = useState(false);
  const [prefillComplaintData, setPrefillComplaintData] = useState<any>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);

  const currentInstitution = institutions.find((i) => i.id === currentInstitutionId);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  const refreshComplaints = async () => {
    try {
      const res = await api.getComplaints(currentInstitutionId);
      setComplaints(res.complaints);
      if (selectedComplaint) {
        const found = res.complaints.find((c) => c.id === selectedComplaint.id);
        if (found) setSelectedComplaint(found);
      }
    } catch (err) {
      console.warn('Using seeded complaints state:', err);
    }
  };

  const runEscalationCheck = async () => {
    try {
      const res = await api.checkAutomaticEscalations();
      if (res.escalatedCount > 0) {
        showToast(`Automatic Escalation Engine: ${res.escalatedCount} overdue tickets escalated to supervisor!`, 'info');
      }
      await refreshComplaints();
    } catch (e) {
      console.warn('Escalation check error:', e);
    }
  };

  const refreshRadar = async () => {
    try {
      const res = await api.getRadar(currentInstitutionId);
      setRadarIncidents(res.radarIncidents);
    } catch (err) {
      console.warn('Using seeded radar state:', err);
    }
  };

  const refreshInstitutions = async () => {
    try {
      const res = await api.getInstitutions();
      setInstitutions(res.institutions);
    } catch (err) {
      console.warn('Using seeded institutions state:', err);
    }
  };

  const refreshOnboardingRequests = async () => {
    try {
      const res = await api.getOnboardingRequests();
      setOnboardingRequests(res.requests);
    } catch (err) {
      console.warn('Using seeded onboarding requests:', err);
    }
  };

  const switchUser = async (userId: string) => {
    setLoading(true);
    try {
      const res = await api.switchUser({ userId });
      setUser(res.user);
      if (res.currentInstitutionId) {
        setCurrentInstitutionId(res.currentInstitutionId);
      }
      showToast(`Active Profile: ${res.user.name} (${res.user.role.toUpperCase()})`, 'info');
      const compRes = await api.getComplaints(res.currentInstitutionId);
      setComplaints(compRes.complaints);
      setSelectedComplaint(null);
    } catch (err) {
      const local = availableUsers.find((u) => u.id === userId);
      if (local) {
        setUser(local);
        if (local.institutionId) setCurrentInstitutionId(local.institutionId);
        showToast(`Switched profile to ${local.name}`, 'info');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchInstitution = async (instId: string) => {
    setLoading(true);
    try {
      const res = await api.switchUser({ institutionId: instId });
      setCurrentInstitutionId(res.currentInstitutionId);
      setUser(res.user);
      const targetInst = institutions.find((i) => i.id === instId);
      showToast(`Campus Switched: ${targetInst?.shortName || instId}`, 'info');
      const compRes = await api.getComplaints(res.currentInstitutionId);
      setComplaints(compRes.complaints);
      setSelectedComplaint(null);
    } catch (err) {
      setCurrentInstitutionId(instId);
      const targetInst = institutions.find((i) => i.id === instId);
      showToast(`Selected ${targetInst?.shortName || instId}`, 'info');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    const init = async () => {
      try {
        const [me, instList] = await Promise.all([
          api.getMe(),
          api.getInstitutions(),
        ]);
        if (me.user) setUser(me.user);
        if (me.currentInstitutionId) setCurrentInstitutionId(me.currentInstitutionId);
        if (me.availableUsers) setAvailableUsers(me.availableUsers);
        if (instList.institutions) setInstitutions(instList.institutions);

        const comp = await api.getComplaints(me.currentInstitutionId);
        if (comp.complaints) setComplaints(comp.complaints);
        const rad = await api.getRadar(me.currentInstitutionId);
        if (rad.radarIncidents) setRadarIncidents(rad.radarIncidents);
      } catch (e) {
        console.log('Seeded state initialized:', e);
      }
    };
    init();
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        availableUsers,
        institutions,
        currentInstitutionId,
        currentInstitution,
        language,
        setLanguage,
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        complaints,
        radarIncidents,
        loading,
        selectedComplaint,
        setSelectedComplaint,
        isNormalModalOpen,
        setIsNormalModalOpen,
        isQuickModalOpen,
        setIsQuickModalOpen,
        isTrackModalOpen,
        setIsTrackModalOpen,
        isCreateModalOpen: isNormalModalOpen,
        setIsCreateModalOpen: setIsNormalModalOpen,
        isVoiceModalOpen,
        setIsVoiceModalOpen,
        isQrModalOpen,
        setIsQrModalOpen,
        isSaathiChatOpen,
        setIsSaathiChatOpen,
        isOnboardingModalOpen,
        setIsOnboardingModalOpen,
        isDirectoryModalOpen,
        setIsDirectoryModalOpen,
        onboardingRequests,
        prefillComplaintData,
        setPrefillComplaintData,
        toasts,
        showToast,
        removeToast,
        switchUser,
        switchInstitution,
        refreshComplaints,
        refreshRadar,
        refreshInstitutions,
        refreshOnboardingRequests,
        runEscalationCheck,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
