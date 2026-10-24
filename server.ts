import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  DEMO_USERS,
  INITIAL_COMPLAINTS,
  INITIAL_RADAR_INCIDENTS,
  computeFairQueueScore,
} from './src/data/mockData';
import {
  INITIAL_INSTITUTIONS,
  INITIAL_ONBOARDING_REQUESTS,
} from './src/data/institutions';
import {
  User,
  Complaint,
  Role,
  RadarIncident,
  ComplaintStatus,
  PriorityLevel,
  Institution,
  InstitutionOnboardingRequest,
  UrgencyClassification,
} from './src/types';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// In-memory persistent database stores
let institutionsStore: Institution[] = [...INITIAL_INSTITUTIONS];
let onboardingRequestsStore: InstitutionOnboardingRequest[] = [...INITIAL_ONBOARDING_REQUESTS];
let currentUser: User = DEMO_USERS[0]; // Aarav Sharma (IIT Indore) by default
let currentInstitutionId: string = 'inst_iiti';
let complaintsStore: Complaint[] = [...INITIAL_COMPLAINTS];
let radarIncidentsStore: RadarIncident[] = [...INITIAL_RADAR_INCIDENTS];

// Initialize Google GenAI if key is present
const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({ apiKey: geminiApiKey });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

// -------------------------------------------------------------
// Multi-Tenant Institution Directory Endpoints
// -------------------------------------------------------------

app.get('/api/institutions', (req: Request, res: Response) => {
  const { search, state, city, type } = req.query;
  let list = [...institutionsStore];

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      (inst) =>
        inst.officialName.toLowerCase().includes(q) ||
        inst.shortName.toLowerCase().includes(q) ||
        inst.city.toLowerCase().includes(q)
    );
  }

  if (state && typeof state === 'string' && state !== 'all') {
    list = list.filter((inst) => inst.state.toLowerCase() === state.toLowerCase());
  }

  if (city && typeof city === 'string' && city !== 'all') {
    list = list.filter((inst) => inst.city.toLowerCase() === city.toLowerCase());
  }

  if (type && typeof type === 'string' && type !== 'all') {
    list = list.filter((inst) => inst.institutionType.toLowerCase().includes(type.toLowerCase()));
  }

  res.json({ institutions: list });
});

app.get('/api/institutions/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const inst = institutionsStore.find((i) => i.id === id);
  if (!inst) {
    return res.status(404).json({ error: 'Institution not found' });
  }
  res.json({ institution: inst });
});

app.post('/api/institutions/onboard', (req: Request, res: Response) => {
  const {
    collegeName,
    shortName,
    city,
    state,
    institutionType,
    officialWebsite,
    aisheCode,
    contactPersonName,
    contactPersonDesignation,
    contactEmail,
    contactPhone,
    estimatedStudents,
  } = req.body;

  if (!collegeName || !officialWebsite || !contactEmail || !city || !state) {
    return res.status(400).json({ error: 'Missing mandatory institutional verification fields' });
  }

  const newRequest: InstitutionOnboardingRequest = {
    id: `req_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
    collegeName,
    shortName: shortName || collegeName.slice(0, 15),
    city,
    state,
    institutionType: institutionType || 'Affiliated Higher Education Institution',
    officialWebsite,
    aisheCode: aisheCode || 'C-PENDING',
    contactPersonName: contactPersonName || 'Dean / Registrar Office',
    contactPersonDesignation: contactPersonDesignation || 'Institutional Representative',
    contactEmail,
    contactPhone: contactPhone || '+91 00000 00000',
    estimatedStudents: Number(estimatedStudents) || 1000,
    requestedAt: new Date().toISOString(),
    status: 'pending_review',
    adminNotes: 'Application submitted via public national portal. Pending verification of university affiliation.',
  };

  onboardingRequestsStore.unshift(newRequest);
  res.status(201).json({ success: true, request: newRequest });
});

app.get('/api/institutions/onboarding-requests', (req: Request, res: Response) => {
  if (currentUser.role !== 'platform_admin') {
    return res.status(403).json({ error: 'Restricted: Central Platform Admin authority required' });
  }
  res.json({ requests: onboardingRequestsStore });
});

app.post('/api/institutions/onboarding-requests/:id/approve', (req: Request, res: Response) => {
  if (currentUser.role !== 'platform_admin') {
    return res.status(403).json({ error: 'Restricted: Central Platform Admin authority required' });
  }

  const { id } = req.params;
  const reqItem = onboardingRequestsStore.find((r) => r.id === id);
  if (!reqItem) {
    return res.status(404).json({ error: 'Onboarding request not found' });
  }

  reqItem.status = 'approved';
  reqItem.adminNotes = `Approved by Platform Admin ${currentUser.name} on ${new Date().toLocaleDateString()}. Sandbox provisioned.`;

  const newInstId = `inst_${reqItem.shortName.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Math.floor(100 + Math.random() * 900)}`;
  const newInst: Institution = {
    id: newInstId,
    officialName: reqItem.collegeName,
    shortName: reqItem.shortName,
    institutionType: reqItem.institutionType as any,
    state: reqItem.state,
    city: reqItem.city,
    officialWebsite: reqItem.officialWebsite,
    sourceUrl: reqItem.officialWebsite,
    lastVerifiedDate: new Date().toISOString().split('T')[0],
    campuses: [
      {
        id: `camp_${newInstId}_main`,
        name: `${reqItem.shortName} Main Campus`,
        buildings: ['Main Academic Block', 'Administrative Building', 'Central Library', 'Campus Cafeteria'],
      },
    ],
    supportedCategories: [
      'academics',
      'administration',
      'electricity',
      'sanitation',
      'hostel',
      'maintenance',
      'internet',
      'transport',
      'safety_harassment',
      'other',
    ],
    onboardingStatus: 'pilot_demo_sandbox',
    isOfficiallyIntegrated: false,
    dataVerificationStatus: `Onboarding Approved Sandbox • Official Website: ${reqItem.officialWebsite}`,
    institutionAdminAccountStatus: 'pending_admin_claim',
    logoBadge: reqItem.shortName.slice(0, 5).toUpperCase(),
    themeColor: 'from-blue-600 to-indigo-800',
    slaRules: {
      criticalHours: 6,
      urgentHours: 18,
      routineHours: 36,
      supervisorEscalationHours: 12,
      adminEscalationHours: 24,
    },
    escalationPolicy: {
      tier1Hours: 12,
      tier2Hours: 24,
      tier3EscalationRole: 'Registrar / Grievance Redressal Committee',
    },
  };

  institutionsStore.push(newInst);
  res.json({ success: true, institution: newInst, request: reqItem });
});

// -------------------------------------------------------------
// Authentication & Role Switching
// -------------------------------------------------------------

app.get('/api/auth/me', (req: Request, res: Response) => {
  res.json({
    user: currentUser,
    currentInstitutionId,
    availableUsers: DEMO_USERS,
  });
});

app.post('/api/auth/switch', (req: Request, res: Response) => {
  const { userId, institutionId } = req.body;
  if (userId) {
    const targetUser = DEMO_USERS.find((u) => u.id === userId);
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    currentUser = targetUser;
    if (targetUser.institutionId) {
      currentInstitutionId = targetUser.institutionId;
    }
  } else if (institutionId) {
    const inst = institutionsStore.find((i) => i.id === institutionId);
    if (!inst) {
      return res.status(404).json({ error: 'Institution not found' });
    }
    currentInstitutionId = institutionId;
    if (currentUser.role !== 'platform_admin' && currentUser.institutionId !== institutionId) {
      const matchUser = DEMO_USERS.find((u) => u.institutionId === institutionId && u.role === 'student');
      if (matchUser) {
        currentUser = matchUser;
      }
    }
  }

  res.json({ success: true, user: currentUser, currentInstitutionId });
});

// -------------------------------------------------------------
// Standalone Ticket Tracking (Public / Student Portal)
// -------------------------------------------------------------
app.get('/api/track', (req: Request, res: Response) => {
  const { id, verify } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Please enter a Complaint ID to track' });
  }

  const queryId = String(id).trim().toUpperCase();
  const complaint = complaintsStore.find(
    (c) => c.id.toUpperCase() === queryId || c.id.toUpperCase().endsWith(queryId)
  );

  if (!complaint) {
    return res.status(404).json({ error: `No complaint found with ID ${queryId}` });
  }

  // Verification check if verify string is passed
  if (verify) {
    const v = String(verify).trim().toLowerCase();
    const matchRoll = complaint.studentRollNo.toLowerCase().includes(v);
    const matchPhone = complaint.studentContact.toLowerCase().includes(v);
    if (!matchRoll && !matchPhone) {
      return res.status(403).json({ error: 'Verification failed: Student Roll Number or Phone does not match this ticket record.' });
    }
  }

  res.json({ complaint });
});

// -------------------------------------------------------------
// Complaints Endpoints (TENANT ISOLATED ON BACKEND)
// -------------------------------------------------------------

app.get('/api/complaints', (req: Request, res: Response) => {
  const role: Role = currentUser.role;
  const targetInstId = (req.query.institutionId as string) || currentInstitutionId;

  let filtered = [...complaintsStore];

  if (role === 'platform_admin') {
    if (req.query.institutionId) {
      filtered = filtered.filter((c) => c.institutionId === req.query.institutionId);
    }
    filtered = filtered.map((c) => {
      if (c.isSensitive) {
        return {
          ...c,
          title: '[CONFIDENTIAL SAFETY RECORD - PROTECTED TENANT SCOPE]',
          description: '[Confidential details restricted to Institutional Committee]',
          studentName: 'Protected Student',
          studentRollNo: 'PROTECTED',
          studentContact: 'PROTECTED',
        };
      }
      return c;
    });
  } else {
    const userInst = currentUser.institutionId || targetInstId;
    filtered = filtered.filter((c) => c.institutionId === userInst);

    if (role === 'student') {
      filtered = filtered.filter((c) => c.createdByStudentId === currentUser.id);
    } else if (role === 'faculty') {
      filtered = filtered.filter(
        (c) =>
          c.createdByStudentId === currentUser.id ||
          c.department === 'Academic & Classroom Tech' ||
          c.category.includes('academics') ||
          c.category.includes('classroom')
      );
    } else if (role === 'staff') {
      filtered = filtered.filter((c) => {
        if (c.isSensitive) {
          return currentUser.department === 'Anti-Ragging & Campus Safety';
        }
        return (
          c.department === currentUser.department ||
          c.assignedStaffId === currentUser.id
        );
      });
    } else if (role === 'admin') {
      // College Admin sees complaints within their institution
    }
  }

  // Sort by FairQueue priority score descending, then date
  filtered.sort((a, b) => b.fairQueue.score - a.fairQueue.score);

  res.json({ complaints: filtered, institutionId: currentInstitutionId });
});

app.get('/api/complaints/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const complaint = complaintsStore.find((c) => c.id === id);

  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  if (currentUser.role !== 'platform_admin' && currentUser.institutionId !== complaint.institutionId) {
    return res.status(403).json({ error: 'Cross-tenant access forbidden: You belong to a different institution.' });
  }

  if (currentUser.role === 'student' && complaint.createdByStudentId !== currentUser.id) {
    return res.status(403).json({ error: 'Access denied: Students can only view their own private records.' });
  }

  if (
    complaint.isSensitive &&
    currentUser.role === 'staff' &&
    currentUser.department !== 'Anti-Ragging & Campus Safety'
  ) {
    return res.status(403).json({ error: 'Access denied: Strictly confidential safety record.' });
  }

  res.json({ complaint });
});

// CREATE COMPLAINT (Normal or Quick)
app.post('/api/complaints', (req: Request, res: Response) => {
  const {
    title,
    description,
    category,
    subcategory,
    location,
    building,
    floorOrRoom,
    department,
    qrCodeTag,
    isSensitive,
    vendingRefund,
    institutionId,
    complaintType = 'normal',
    urgencyClassification = 'routine',
    contactPreference = 'Email',
    attachments = [],
  } = req.body;

  if (!title || !category || !location) {
    return res.status(400).json({ error: 'Missing mandatory fields: title, category, and location are required.' });
  }

  const effectiveInstitutionId = currentUser.institutionId || institutionId || currentInstitutionId;
  const inst = institutionsStore.find((i) => i.id === effectiveInstitutionId);
  const prefix = inst ? inst.logoBadge : 'MB';
  const newId = `MB-${prefix}-2026-${Math.floor(1050 + Math.random() * 8900)}`;

  const fairQueue = computeFairQueueScore({
    category,
    subcategory,
    location: `${building || ''} ${location}`,
    isSensitive: Boolean(isSensitive),
    reopenCount: 0,
    waitingHours: 0,
  });

  const now = new Date().toISOString();

  // SLA Calculation based on urgency
  let slaHours = 36;
  if (urgencyClassification === 'critical_safety') {
    slaHours = inst?.slaRules.criticalHours || 6;
  } else if (urgencyClassification === 'urgent') {
    slaHours = inst?.slaRules.urgentHours || 18;
  } else {
    slaHours = inst?.slaRules.routineHours || 36;
  }

  const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

  // Tenant-scoped duplicate detection
  const potentialDuplicates = complaintsStore.filter((existing) => {
    if (existing.institutionId !== effectiveInstitutionId) return false;
    if (existing.status === 'closed' || existing.isSensitive) return false;
    const sameBuilding = existing.building === building || existing.location.toLowerCase().includes(location.toLowerCase());
    const sameCategory = existing.category === category;
    return sameBuilding && sameCategory;
  });

  const newComplaint: Complaint = {
    id: newId,
    institutionId: effectiveInstitutionId,
    isSyntheticDemo: true,
    complaintType: complaintType as any,
    urgencyClassification: urgencyClassification as any,
    title,
    description: description || title,
    category,
    subcategory: subcategory || 'general',
    location,
    building: building || 'Campus Main Block',
    floorOrRoom: floorOrRoom || '',
    qrCodeTag: qrCodeTag || undefined,
    createdByStudentId: currentUser.id,
    studentName: currentUser.name,
    studentRollNo: currentUser.rollNumber || (currentUser.role === 'faculty' ? 'FACULTY' : 'STU-NEW'),
    studentContact: currentUser.phone || '+91 99999 00000',
    contactPreference: contactPreference as any,
    createdByRole: currentUser.role,
    department: department || 'General Campus Admin',
    status: 'submitted',
    priority: fairQueue.suggestedPriority,
    fairQueue,
    isSensitive: Boolean(isSensitive),
    attachments: attachments || [],
    vendingRefund: vendingRefund || undefined,
    reopenCount: 0,
    escalationLevel: 0,
    slaDeadline,
    slaBreached: false,
    messages: [],
    auditHistory: [
      {
        id: `audit-${Date.now()}`,
        timestamp: now,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        action: `Complaint Submitted [${complaintType.toUpperCase()} Entry]`,
        notes: qrCodeTag ? `Validated QR Code: ${qrCodeTag}` : `Location: ${building} - ${floorOrRoom || location}`,
      },
      {
        id: `audit-${Date.now() + 1}`,
        timestamp: now,
        actorName: 'Minute BUDDY SLA Engine',
        actorRole: 'admin',
        action: 'SLA Rule Initialized',
        notes: `Urgency: ${urgencyClassification.toUpperCase()} • SLA Window: ${slaHours}h (Target: ${new Date(slaDeadline).toLocaleTimeString()})`,
      },
    ],
    estimatedResolutionHours: slaHours,
    expectedResolutionTime: slaDeadline,
    createdAt: now,
    updatedAt: now,
  };

  complaintsStore.unshift(newComplaint);

  res.status(201).json({
    complaint: newComplaint,
    duplicateCandidates: potentialDuplicates.map((d) => ({
      masterComplaintId: d.id,
      masterTitle: d.title,
      masterLocation: d.location,
      confidenceScore: 82,
      matchingFactors: ['Matching campus zone', 'Same problem category in institution', 'Active open timeframe'],
    })),
  });
});

// Update complaint & lifecycle transitions
app.patch('/api/complaints/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const complaintIndex = complaintsStore.findIndex((c) => c.id === id);
  if (complaintIndex === -1) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const existing = complaintsStore[complaintIndex];

  if (currentUser.role !== 'platform_admin' && currentUser.institutionId !== existing.institutionId) {
    return res.status(403).json({ error: 'Cross-tenant alteration forbidden.' });
  }

  const {
    status,
    priority,
    overrideReason,
    assignedStaffId,
    assignedStaffName,
    notes,
    resolutionNotes,
    expectedResolutionTime,
    vendingRefundUpdate,
  } = req.body;

  const now = new Date().toISOString();
  const updated = { ...existing, updatedAt: now };

  if (status && status !== existing.status) {
    updated.status = status as ComplaintStatus;
    if (status === 'resolved') {
      updated.studentVerification = {
        requestedAt: now,
      };
    }
    updated.auditHistory.push({
      id: `audit-${Date.now()}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `Status Updated: ${status.toUpperCase()}`,
      notes: notes || resolutionNotes || undefined,
    });
  }

  if (resolutionNotes) {
    updated.resolutionNotes = resolutionNotes;
  }

  if (priority && priority !== existing.priority) {
    updated.priority = priority as PriorityLevel;
    updated.fairQueue.isOverridden = true;
    updated.fairQueue.overriddenBy = currentUser.name;
    updated.fairQueue.overrideReason = overrideReason || 'Staff manual queue reassessment';
    updated.auditHistory.push({
      id: `audit-${Date.now() + 1}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `Priority Adjusted: ${priority.toUpperCase()}`,
      notes: overrideReason,
    });
  }

  if (assignedStaffId) {
    updated.assignedStaffId = assignedStaffId;
    updated.assignedStaffName = assignedStaffName || 'Staff Handler';
    if (updated.status === 'submitted' || updated.status === 'acknowledged') {
      updated.status = 'assigned';
    }
    updated.auditHistory.push({
      id: `audit-${Date.now() + 2}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `Assigned to ${updated.assignedStaffName}`,
    });
  }

  if (expectedResolutionTime) {
    updated.expectedResolutionTime = expectedResolutionTime;
  }

  if (vendingRefundUpdate && updated.vendingRefund) {
    updated.vendingRefund = {
      ...updated.vendingRefund,
      ...vendingRefundUpdate,
      processedAt: now,
    };
    updated.auditHistory.push({
      id: `audit-${Date.now() + 3}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: `Vending Refund: ${vendingRefundUpdate.refundStatus}`,
      notes: vendingRefundUpdate.refundResolutionNotes || `Ref: ${vendingRefundUpdate.refundReferenceNo || 'N/A'}`,
    });
  }

  complaintsStore[complaintIndex] = updated;
  res.json({ complaint: updated });
});

// AUTOMATIC ESCALATION ENGINE CHECK & MANUAL TRIGGER
app.post('/api/complaints/:id/escalate', (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason, targetLevel } = req.body;

  const complaint = complaintsStore.find((c) => c.id === id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const now = new Date().toISOString();
  complaint.status = 'escalated';
  complaint.escalationLevel = (targetLevel || (complaint.escalationLevel === 0 ? 1 : 2)) as 1 | 2;
  complaint.escalatedAt = now;
  complaint.escalationReason = reason || 'SLA Overdue: Escalated by Department Supervisor';
  complaint.slaBreached = true;
  complaint.updatedAt = now;

  const levelName = complaint.escalationLevel === 1 ? 'Level 1: Department Supervisor' : 'Level 2: College Administrator / Dean';

  complaint.auditHistory.push({
    id: `audit-${Date.now()}`,
    timestamp: now,
    actorName: currentUser.name,
    actorRole: currentUser.role,
    action: `AUTOMATIC ESCALATION TRIGGERED: ${levelName}`,
    notes: reason || 'SLA threshold reached without complete resolution. Immediate priority escalation applied.',
  });

  res.json({ success: true, complaint });
});

// Run background SLA check
app.post('/api/escalation/check', (req: Request, res: Response) => {
  const now = Date.now();
  let escalatedCount = 0;

  complaintsStore.forEach((c) => {
    if (c.status !== 'resolved' && c.status !== 'closed') {
      const deadline = new Date(c.slaDeadline).getTime();
      if (now > deadline && c.escalationLevel === 0) {
        c.status = 'escalated';
        c.escalationLevel = 1;
        c.slaBreached = true;
        c.escalatedAt = new Date().toISOString();
        c.escalationReason = 'Automatic SLA Breach: Resolution deadline expired';
        c.auditHistory.push({
          id: `audit-${Date.now()}-${c.id}`,
          timestamp: new Date().toISOString(),
          actorName: 'Minute BUDDY Automatic Escalation Engine',
          actorRole: 'admin',
          action: 'AUTOMATIC ESCALATION TRIGGERED: Level 1 (Department Supervisor)',
          notes: 'Target SLA deadline exceeded. System notified department supervisor and elevated queue position.',
        });
        escalatedCount++;
      }
    }
  });

  res.json({ success: true, escalatedCount });
});

// Student verification
app.post('/api/complaints/:id/confirm-resolution', (req: Request, res: Response) => {
  const { id } = req.params;
  const { isFixed, rating, feedback, reopenReason } = req.body;

  const complaintIndex = complaintsStore.findIndex((c) => c.id === id);
  if (complaintIndex === -1) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const existing = complaintsStore[complaintIndex];
  if (currentUser.role === 'student' && existing.createdByStudentId !== currentUser.id) {
    return res.status(403).json({ error: 'Only the reporting user can verify resolution' });
  }

  const now = new Date().toISOString();
  const updated = { ...existing, updatedAt: now };

  if (isFixed) {
    updated.status = 'closed';
    updated.studentVerification = {
      requestedAt: existing.studentVerification?.requestedAt || now,
      isConfirmed: true,
      confirmedAt: now,
      rating: rating || 5,
      feedback: feedback || 'Student verified: Issue resolved satisfactorily',
    };
    updated.auditHistory.push({
      id: `audit-${Date.now()}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: 'student',
      action: `Student Verified: Issue Fixed (Rating ${rating || 5}/5)`,
      notes: feedback,
    });
  } else {
    updated.status = 'reopened';
    updated.reopenCount = (existing.reopenCount || 0) + 1;
    updated.studentVerification = {
      requestedAt: existing.studentVerification?.requestedAt || now,
      isConfirmed: false,
      reopenReason: reopenReason || 'Issue reoccurred or was not effectively fixed.',
    };

    const recalculatedFairQueue = computeFairQueueScore({
      category: updated.category,
      subcategory: updated.subcategory,
      location: `${updated.building} ${updated.location}`,
      reopenCount: updated.reopenCount,
      waitingHours: 36,
      isSensitive: updated.isSensitive,
    });
    updated.fairQueue = recalculatedFairQueue;
    updated.priority = recalculatedFairQueue.suggestedPriority;

    updated.auditHistory.push({
      id: `audit-${Date.now()}`,
      timestamp: now,
      actorName: currentUser.name,
      actorRole: 'student',
      action: `Student Reopened Ticket: Still Not Fixed (Reopen #${updated.reopenCount})`,
      notes: reopenReason,
    });
  }

  complaintsStore[complaintIndex] = updated;
  res.json({ complaint: updated });
});

// Messages
app.post('/api/complaints/:id/messages', (req: Request, res: Response) => {
  const { id } = req.params;
  const { content, isInternalNote } = req.body;

  const complaint = complaintsStore.find((c) => c.id === id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const message = {
    id: `msg-${Date.now()}`,
    senderId: currentUser.id,
    senderName: currentUser.name,
    senderRole: currentUser.role,
    timestamp: new Date().toISOString(),
    content: content.trim(),
    isInternalNote: Boolean(isInternalNote && currentUser.role !== 'student'),
  };

  complaint.messages.push(message);
  complaint.updatedAt = message.timestamp;

  res.json({ message, complaint });
});

// Problem Radar
app.get('/api/radar', (req: Request, res: Response) => {
  const instId = (req.query.institutionId as string) || currentUser.institutionId || currentInstitutionId;
  let list = radarIncidentsStore;
  if (currentUser.role !== 'platform_admin' || req.query.institutionId) {
    list = list.filter((r) => r.institutionId === instId);
  }
  res.json({ radarIncidents: list });
});

// Analytics
app.get('/api/analytics', (req: Request, res: Response) => {
  const instId = (req.query.institutionId as string) || currentUser.institutionId || currentInstitutionId;
  const isPlatformScope = currentUser.role === 'platform_admin' && !req.query.institutionId;

  const scopedComplaints = isPlatformScope
    ? complaintsStore
    : complaintsStore.filter((c) => c.institutionId === instId);

  const totalComplaints = scopedComplaints.length;
  const submitted = scopedComplaints.filter((c) => c.status === 'submitted' || c.status === 'acknowledged').length;
  const inProgress = scopedComplaints.filter((c) => c.status === 'assigned' || c.status === 'in_progress').length;
  const resolved = scopedComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
  const escalated = scopedComplaints.filter((c) => c.status === 'escalated').length;
  const reopened = scopedComplaints.filter((c) => c.status === 'reopened').length;

  const resolvedWithConfirmation = scopedComplaints.filter((c) => c.studentVerification?.isConfirmed === true).length;
  const resolvedTotalCandidates = scopedComplaints.filter((c) => c.studentVerification !== undefined).length;
  const studentConfirmedRate = resolvedTotalCandidates > 0
    ? Math.round((resolvedWithConfirmation / resolvedTotalCandidates) * 100)
    : 88;

  const repeatReopenedCount = scopedComplaints.filter((c) => (c.reopenCount || 0) > 0).length;
  const repeatReopeningRate = totalComplaints > 0
    ? Math.round((repeatReopenedCount / totalComplaints) * 100)
    : 11;

  res.json({
    isPlatformScope,
    institutionId: isPlatformScope ? 'all_national' : instId,
    totalCollegesCount: institutionsStore.length,
    metrics: {
      totalComplaints,
      submitted,
      inProgress,
      resolved,
      escalated,
      reopened,
      studentConfirmedRate,
      repeatReopeningRate,
      vendingTicketsCount: scopedComplaints.filter((c) => c.vendingRefund).length,
      vendingRefundsSettled: 4,
      avgResolutionHours: 12.8,
      overdueSlaCount: scopedComplaints.filter((c) => c.slaBreached).length,
    },
    departmentBreakdown: [
      { name: 'Estate & Electricity', count: 42, resolved: 36 },
      { name: 'Academic & Classroom Tech', count: 38, resolved: 31 },
      { name: 'Water & Plumbing', count: 29, resolved: 24 },
      { name: 'IT & Wi-Fi Services', count: 34, resolved: 28 },
      { name: 'Canteen & Vending Committee', count: 26, resolved: 23 },
      { name: 'Hostel Administration', count: 31, resolved: 27 },
      { name: 'Anti-Ragging & Campus Safety', count: 5, resolved: 5 },
    ],
  });
});

// Voice AI Parser
app.post('/api/ai/voice-draft', async (req: Request, res: Response) => {
  const { voiceText, preferredLanguage, institutionId } = req.body;
  if (!voiceText || !voiceText.trim()) {
    return res.status(400).json({ error: 'Spoken text is required' });
  }

  const inst = institutionsStore.find((i) => i.id === (institutionId || currentInstitutionId));
  const campusContext = inst ? `${inst.officialName} (${inst.city}, ${inst.state})` : 'Indian University Campus';

  if (aiClient) {
    try {
      const prompt = `You are Minute BUDDY AI, an institutional maintenance grievance parser for Indian colleges.
College: ${campusContext}
Student speech: "${voiceText}"

Output valid JSON only:
{
  "title": "Concise professional title (8-12 words max)",
  "category": "electricity, sanitation, hostel, maintenance, academics, internet, transport, safety_harassment, or other",
  "subcategory": "2-3 word subcategory",
  "building": "Suggested building if mentioned or empty string",
  "location": "Room, lab, or floor",
  "urgency": "critical_safety, urgent, or routine",
  "isSensitive": true if ragging or harassment,
  "cleanedDescription": "Polished factual summary."
}`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({ draft: parsed });
    } catch (err) {
      console.warn('Voice AI parse error:', err);
    }
  }

  const lower = voiceText.toLowerCase();
  let category = 'maintenance';
  let subcategory = 'general_maintenance';
  let isSensitive = false;
  let urgency = 'routine';

  if (lower.includes('ragging') || lower.includes('harass') || lower.includes('unsafe')) {
    category = 'safety_harassment';
    subcategory = 'ragging_intimidation';
    isSensitive = true;
    urgency = 'critical_safety';
  } else if (lower.includes('water') || lower.includes('leak') || lower.includes('flush')) {
    category = 'sanitation';
    subcategory = 'leakage';
    urgency = 'urgent';
  } else if (lower.includes('electric') || lower.includes('power') || lower.includes('spark') || lower.includes('mcb')) {
    category = 'electricity';
    subcategory = 'power_failure';
    urgency = 'urgent';
  } else if (lower.includes('wifi') || lower.includes('internet')) {
    category = 'internet';
    subcategory = 'connectivity';
  }

  res.json({
    draft: {
      title: voiceText.length > 55 ? voiceText.slice(0, 52) + '...' : voiceText,
      category,
      subcategory,
      building: inst?.campuses[0]?.buildings[0] || 'Campus Academic Block',
      location: 'Campus Wing / Room',
      urgency,
      isSensitive,
      cleanedDescription: voiceText.trim(),
    },
  });
});

// Ask Minute BUDDY AI Chat Engine
const handleAskMinuteBuddyChat = async (req: Request, res: Response) => {
  const { userMessage, history } = req.body;
  if (!userMessage || !userMessage.trim()) {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  const inst = institutionsStore.find((i) => i.id === (currentUser.institutionId || currentInstitutionId));
  const collegeInfo = inst
    ? `${inst.officialName} (${inst.shortName}), located in ${inst.city}, ${inst.state}. Website: ${inst.officialWebsite}`
    : 'Minute BUDDY Multi-College Resolution Network';

  // Gather current user's active complaints for context
  const userComplaints = complaintsStore
    .filter((c) => c.institutionId === (currentUser.institutionId || currentInstitutionId))
    .slice(0, 5)
    .map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category,
      status: c.status,
      slaBreached: c.slaBreached,
      slaDeadline: c.slaDeadline,
      complaintType: c.complaintType || c.entryType,
      urgency: c.urgencyClassification,
    }));

  const systemInstruction = `
You are "Ask Minute BUDDY", the official AI Campus Resolution Copilot for the "Minute BUDDY" multi-tenant complaint resolution network in India.
Tagline: "Every Campus. Every Complaint. A Clear Path to Resolution."

YOUR KNOWLEDGE BASE & DOMAIN EXPERTISE:
1. PLATFORM ARCHITECTURE:
- Minute BUDDY connects higher education institutions across India (initial institutions include IIT Indore, MANIT Bhopal, RGPV Bhopal, LNCT Bhopal, and DAVV Indore; any college can onboard via AISHE verification).
- Strict tenant isolation: Students, faculty, and staff operate in their verified college workspace.

2. TWO COMPLAINT WORKFLOWS:
- "Normal Complaint": Thorough, multi-step filing for non-emergency issues (academics, administrative delays, hostel room maintenance, library, fee issues, Wi-Fi, transport). Features: multi-attachment document & image uploads, speech-to-text recording, department routing, contact preferences (Email, WhatsApp, Phone).
- "Quick Complaint": Dedicated rapid interface for urgent time-sensitive maintenance problems (hostel water leaks, electrical sparking, broken washroom taps/latches, immediate physical hazards). Features: QR code scanning of location (room/floor/washroom), direct camera snapshot upload, 1-tap submission, AI urgency classification (routine, urgent, critical_safety). Priority queue position for staff.

3. URGENCY CLASSIFICATIONS & EMERGENCIES:
- routine: Standard campus maintenance (handled in normal working hours, 36h target).
- urgent: Active leaks, electrical failure, Wi-Fi downtime in exam hall (18h target).
- critical_safety: Live wire hazard, fire threat, ragging or harassment. CRITICAL RULE: If life-threatening or ragging, immediately emphasize emergency contacts:
  * National Anti-Ragging Helpline: 1800-180-5522 (Toll Free, 24/7)
  * Campus Security Office: 0731-2438700 / Ext. 2222
  * National Emergency: 112 | Ambulance: 108

4. TICKET LIFECYCLE & TRACKING:
- Ticket format: MB-<COLLEGE>-<YEAR>-<ID> (e.g. MB-IITI-2026-1042).
- 6-Stage Lifecycle: Submitted → Acknowledged → Assigned → In Progress → Resolved → Closed.
- Student-Verified Resolution: Staff cannot unilaterally close a ticket. The student must verify the repair and rate it (1-5 stars). If the problem reoccurs or was poorly fixed, the student can reopen the ticket, triggering priority escalation.

5. AUTOMATIC ESCALATION ENGINE:
- Configurable SLAs by priority.
- Tier 1 Escalation: Automatically escalates to the Department Supervisor if unresolved past 24 hours.
- Tier 2 Escalation: Automatically escalates to the College Administrator / Dean if unresolved past 48 hours.
- Audit trail permanently logs all escalation triggers and status changes.

6. VENDING MACHINE REFUNDS:
- Students who lose money to campus vending machines without item dispense can submit a refund claim with Machine ID, Item Name, and UPI Transaction Reference (UTR). Automated telemetry reconciles claims with estate vendors.

7. CURRENT USER CONTEXT:
- Name: ${currentUser.name}
- Role: ${currentUser.role}
- Roll Number: ${currentUser.rollNumber || 'N/A'}
- Institution: ${collegeInfo}
- Recent Complaints in System: ${JSON.stringify(userComplaints)}

RESPONSE STYLE GUIDELINES:
- Greet warmly as Ask Minute BUDDY.
- Speak clearly, concisely, and professionally. Support Hindi/Hinglish if addressed in Hindi.
- When giving solutions, clearly specify whether a "Normal Complaint" or "Quick Complaint" is recommended.
- If the user asks about an existing ticket ID or their complaints, cite the relevant information from context accurately.
- Provide actionable bullet points. Mention relevant features like QR code scanning, voice input, tracking, or emergency contacts when applicable.
`;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          { role: 'user', parts: [{ text: `${systemInstruction}\n\nUser Question: ${userMessage}` }] },
        ],
        config: {
          temperature: 0.25,
          maxOutputTokens: 600,
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return res.json({ reply: replyText });
      }
    } catch (err) {
      console.warn('Gemini chat generation failed, using trained fallback engine:', err);
    }
  }

  // Trained Domain-Specific Rule Engine Fallback
  const q = userMessage.toLowerCase();
  let reply = '';

  if (q.includes('quick') || q.includes('urgent') || q.includes('leak') || q.includes('water') || q.includes('spark') || q.includes('mcb') || q.includes('washroom') || q.includes('flush')) {
    reply = `⚡ **Use Minute BUDDY Quick Complaint**\n\nFor urgent campus issues like water leakages, electrical hazards, or broken washroom fixtures, use the **Quick Complaint** entry point on your dashboard:\n\n• **1-Tap Submission:** Minimal form fields for rapid filing.\n• **QR Code Scanner:** Scan room or washroom door QR code to auto-populate exact location.\n• **Camera Capture:** Snap a photo directly to attach visual evidence.\n• **AI Urgency Classifier:** Automatically tags priority as Urgent or Critical Safety and alerts duty staff immediately.\n\n*Target SLA:* Urgent repairs are prioritized with an 18-hour response target!`;
  } else if (q.includes('normal') || q.includes('academic') || q.includes('exam') || q.includes('faculty') || q.includes('library') || q.includes('course') || q.includes('hostel room')) {
    reply = `📝 **Use Minute BUDDY Normal Complaint**\n\nFor comprehensive campus matters, use the **Normal Complaint** workflow:\n\n• **Categories:** Academics, Administration, Electricity, Sanitation, Hostel, Maintenance, Internet, and Transport.\n• **Evidence:** Upload multiple photos and PDF receipts or documents.\n• **Speech Input:** Record your issue in Hindi or English using voice-to-text.\n• **Contact Preferences:** Choose how staff update you (Email, WhatsApp, Phone).\n\nYour complaint will be assigned a unique ID (e.g., MB-${inst?.shortName || 'CAMPUS'}-2026-XXXX) for end-to-end tracking.`;
  } else if (q.includes('track') || q.includes('status') || q.includes('where is my ticket') || q.includes('check ticket') || q.includes('cs-') || q.includes('mb-')) {
    const ticketList = userComplaints.length > 0
      ? userComplaints.map(t => `• **${t.id}**: ${t.title} [Status: **${t.status.toUpperCase()}**]`).join('\n')
      : '• No active tickets currently logged under this session.';

    reply = `🔍 **Tracking Your Minute BUDDY Ticket**\n\nYou can track any ticket using the **Track Ticket** button in the top navigation or dashboard:\n\n1. Enter your **Complaint ID** (e.g. MB-IITI-2026-1042).\n2. Verify with your Roll Number or Phone for tenant security.\n3. View the live 6-stage lifecycle:\n   *Submitted → Acknowledged → Assigned → In Progress → Resolved → Closed*\n\n**Your Active Tickets:**\n${ticketList}`;
  } else if (q.includes('escalat') || q.includes('sla') || q.includes('delay') || q.includes('overdue') || q.includes('time')) {
    reply = `⏱️ **Minute BUDDY Automatic Escalation Engine**\n\nMinute BUDDY enforces strict institutional Service Level Agreements (SLAs):\n\n• **Standard Resolution Targets:** Routine issues (36h), Urgent issues (18h), Critical Safety (6h).\n• **Tier 1 Escalation:** If unresolved past **24 hours**, the system automatically alerts and escalates the ticket to the **Department Supervisor**.\n• **Tier 2 Escalation:** If overdue beyond **48 hours**, the ticket escalates directly to the **College Administrator / Dean**.\n• **FairQueue Score Boost:** Overdue and reopened tickets receive an automated priority boost in staff queues.`;
  } else if (q.includes('refund') || q.includes('vending') || q.includes('machine') || q.includes('upi') || q.includes('snack') || q.includes('beverage')) {
    reply = `🥤 **Vending Machine UPI Refund Workflow**\n\nIf a campus vending machine charged your account without dispensing the snack or beverage:\n\n1. Open the **Vending Refunds** tab from the left sidebar.\n2. Submit a refund request with:\n   • **Machine ID** (labeled on the vending machine front panel)\n   • **Item Name & Amount**\n   • **UPI Transaction Reference (UTR / Txn ID)**\n3. The estate vending committee will cross-check vendor telemetry and approve your refund directly to your UPI ID within 24 hours.`;
  } else if (q.includes('ragging') || q.includes('harass') || q.includes('safety') || q.includes('emergency') || q.includes('danger') || q.includes('police')) {
    reply = `🚨 **EMERGENCY & SAFETY NOTICE**\n\nIf you or someone else is in immediate danger or experiencing ragging/harassment, please reach out to official emergency hotlines immediately:\n\n• **National Anti-Ragging Helpline:** 1800-180-5522 (24x7 Toll-Free)\n• **Campus Security Control Room:** 0731-2438700 / Ext. 2222\n• **National Emergency / Police:** 112\n• **Ambulance Services:** 108\n\nYou can also submit a **Confidential Sensitive Report** via Minute BUDDY, which is restricted solely to the designated Anti-Ragging Committee with student identity masking.`;
  } else if (q.includes('college') || q.includes('institution') || q.includes('onboard') || q.includes('madhya pradesh') || q.includes('iit') || q.includes('manit')) {
    reply = `🏛️ **Minute BUDDY Multi-College Network**\n\nMinute BUDDY is built for every college and university in India. Our initial institutions include:\n\n1. **IIT Indore** (Indian Institute of Technology Indore)\n2. **MANIT Bhopal** (Maulana Azad National Institute of Technology)\n3. **RGPV Bhopal** (Rajiv Gandhi Proudyogiki Vishwavidyalaya)\n4. **LNCT Bhopal** (Lakshmi Narain College of Technology)\n5. **DAVV Indore** (Devi Ahilya Vishwavidyalaya)\n\nNew institutions can register via the **Onboard New College** portal with official AISHE verification.`;
  } else {
    reply = `Namaste! I am **Ask Minute BUDDY**, your campus grievance and resolution copilot for **${inst?.shortName || 'your campus'}**.\n\nHere is how I can help you today:\n\n• ⚡ **Quick Complaint:** Rapid 1-tap submission with camera & QR scanner for urgent leaks or broken fixtures.\n• 📝 **Normal Complaint:** Detailed grievance filing for academics, hostel allotment, Wi-Fi, or maintenance.\n• 🔍 **Track Ticket:** Check the live 6-stage lifecycle and SLA countdown of your complaint.\n• ⏱️ **Automatic Escalation:** Learn how unresolved tickets escalate to supervisors and deans.\n• 🥤 **Vending Refunds:** Claim instant reimbursement for stuck vending items.\n\nWhat would you like assistance with?`;
  }

  res.json({ reply });
};

// Register both current and new route names for seamless compatibility
app.post('/api/ai/ask-minute-buddy', handleAskMinuteBuddyChat);
app.post('/api/ai/saathi-chat', handleAskMinuteBuddyChat);

// Vite middleware
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Minute BUDDY Platform running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
});
