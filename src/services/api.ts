import {
  User,
  Complaint,
  RadarIncident,
  DuplicateCandidate,
  TicketMessage,
  VendingRefundDetails,
  Institution,
  InstitutionOnboardingRequest,
  AttachmentItem,
} from '../types';

export const api = {
  async getMe(): Promise<{ user: User; currentInstitutionId: string; availableUsers: User[] }> {
    const res = await fetch('/api/auth/me');
    if (!res.ok) throw new Error('Failed to fetch user state');
    return res.json();
  },

  async switchUser(payload: { userId?: string; institutionId?: string }): Promise<{
    success: boolean;
    user: User;
    currentInstitutionId: string;
  }> {
    const res = await fetch('/api/auth/switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to switch user or institution');
    return res.json();
  },

  // Public / Student Ticket Tracking with verification
  async trackTicket(id: string, verify?: string): Promise<{ complaint: Complaint }> {
    const params = new URLSearchParams({ id });
    if (verify) params.append('verify', verify);
    const res = await fetch(`/api/track?${params.toString()}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to locate ticket with provided credentials');
    }
    return res.json();
  },

  // Institution Directory
  async getInstitutions(params?: {
    search?: string;
    state?: string;
    city?: string;
    type?: string;
  }): Promise<{ institutions: Institution[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/institutions${query ? `?${query}` : ''}`);
    if (!res.ok) throw new Error('Failed to fetch institutions');
    return res.json();
  },

  async getInstitution(id: string): Promise<{ institution: Institution }> {
    const res = await fetch(`/api/institutions/${id}`);
    if (!res.ok) throw new Error('Failed to fetch institution details');
    return res.json();
  },

  async requestOnboarding(payload: Partial<InstitutionOnboardingRequest>): Promise<{
    success: boolean;
    request: InstitutionOnboardingRequest;
  }> {
    const res = await fetch('/api/institutions/onboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to submit onboarding request');
    }
    return res.json();
  },

  async getOnboardingRequests(): Promise<{ requests: InstitutionOnboardingRequest[] }> {
    const res = await fetch('/api/institutions/onboarding-requests');
    if (!res.ok) throw new Error('Failed to fetch onboarding requests');
    return res.json();
  },

  async approveOnboardingRequest(id: string): Promise<{
    success: boolean;
    institution: Institution;
    request: InstitutionOnboardingRequest;
  }> {
    const res = await fetch(`/api/institutions/onboarding-requests/${id}/approve`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to approve onboarding request');
    return res.json();
  },

  // Complaints
  async getComplaints(institutionId?: string): Promise<{ complaints: Complaint[]; institutionId: string }> {
    const url = institutionId ? `/api/complaints?institutionId=${institutionId}` : '/api/complaints';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch complaints');
    return res.json();
  },

  async getComplaint(id: string): Promise<{ complaint: Complaint }> {
    const res = await fetch(`/api/complaints/${id}`);
    if (!res.ok) throw new Error('Failed to fetch complaint details');
    return res.json();
  },

  async createComplaint(payload: {
    title: string;
    description?: string;
    category: string;
    subcategory?: string;
    location: string;
    building?: string;
    floorOrRoom?: string;
    department?: string;
    qrCodeTag?: string;
    isSensitive?: boolean;
    vendingRefund?: VendingRefundDetails;
    institutionId?: string;
    complaintType?: 'normal' | 'quick';
    entryType?: 'normal' | 'quick';
    urgencyClassification?: 'routine' | 'urgent' | 'critical_safety';
    contactPreference?: 'Email' | 'WhatsApp' | 'Phone' | 'None';
    attachments?: AttachmentItem[];
  }): Promise<{ complaint: Complaint; duplicateCandidates: DuplicateCandidate[] }> {
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to submit complaint');
    return res.json();
  },

  async updateComplaint(
    id: string,
    payload: {
      status?: string;
      priority?: string;
      overrideReason?: string;
      assignedStaffId?: string;
      assignedStaffName?: string;
      notes?: string;
      resolutionNotes?: string;
      expectedResolutionTime?: string;
      vendingRefundUpdate?: Partial<VendingRefundDetails>;
    }
  ): Promise<{ complaint: Complaint }> {
    const res = await fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update complaint');
    return res.json();
  },

  async escalateComplaint(
    id: string,
    reason?: string
  ): Promise<{ success: boolean; complaint: Complaint }> {
    const res = await fetch(`/api/complaints/${id}/escalate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error('Failed to escalate complaint');
    return res.json();
  },

  async checkAutomaticEscalations(): Promise<{ success: boolean; escalatedCount: number }> {
    const res = await fetch('/api/escalation/check', {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to check automatic escalations');
    return res.json();
  },

  async confirmResolution(
    id: string,
    payload: {
      isFixed: boolean;
      rating?: number;
      feedback?: string;
      reopenReason?: string;
    }
  ): Promise<{ complaint: Complaint }> {
    const res = await fetch(`/api/complaints/${id}/confirm-resolution`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to verify resolution');
    return res.json();
  },

  async linkDuplicate(
    id: string,
    masterComplaintId: string
  ): Promise<{ success: boolean; child: Complaint; master: Complaint }> {
    const res = await fetch(`/api/complaints/${id}/link-duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ masterComplaintId }),
    });
    if (!res.ok) throw new Error('Failed to link duplicate incident');
    return res.json();
  },

  async sendMessage(
    id: string,
    content: string,
    isInternalNote?: boolean
  ): Promise<{ message: TicketMessage; complaint: Complaint }> {
    const res = await fetch(`/api/complaints/${id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, isInternalNote }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  async getRadar(institutionId?: string): Promise<{ radarIncidents: RadarIncident[] }> {
    const url = institutionId ? `/api/radar?institutionId=${institutionId}` : '/api/radar';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch radar incidents');
    return res.json();
  },

  async getAnalytics(institutionId?: string): Promise<any> {
    const url = institutionId ? `/api/analytics?institutionId=${institutionId}` : '/api/analytics';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  async analyzeVoiceDraft(
    voiceText: string,
    preferredLanguage?: string,
    institutionId?: string
  ): Promise<{
    draft: {
      title: string;
      category: string;
      subcategory: string;
      building: string;
      location: string;
      urgency: string;
      isSensitive: boolean;
      cleanedDescription: string;
    };
  }> {
    const res = await fetch('/api/ai/voice-draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceText, preferredLanguage, institutionId }),
    });
    if (!res.ok) throw new Error('Failed to parse voice transcript');
    return res.json();
  },

  async chatWithMinuteBuddy(
    userMessage: string,
    history?: any[]
  ): Promise<{ reply: string }> {
    const res = await fetch('/api/ai/ask-minute-buddy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userMessage, history }),
    });
    if (!res.ok) throw new Error('Failed to get AI response');
    return res.json();
  },

  async chatWithSaathi(
    userMessage: string,
    history?: any[]
  ): Promise<{ reply: string }> {
    return this.chatWithMinuteBuddy(userMessage, history);
  },
};

