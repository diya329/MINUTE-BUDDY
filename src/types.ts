export type Role = 'student' | 'faculty' | 'staff' | 'admin' | 'platform_admin';

export type Language = 'en' | 'hi';

export type ComplaintStatus =
  | 'submitted'
  | 'acknowledged'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'reopened'
  | 'escalated'
  | 'closed';

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';

export type UrgencyClassification = 'routine' | 'urgent' | 'critical_safety';

export type ComplaintEntryType = 'normal' | 'quick';

export type Department =
  | 'Estate & Electricity'
  | 'Water & Plumbing'
  | 'IT & Wi-Fi Services'
  | 'Academic & Classroom Tech'
  | 'Hostel Administration'
  | 'Canteen & Vending Committee'
  | 'Transport Facilities'
  | 'Anti-Ragging & Campus Safety'
  | 'General Campus Admin';

export interface CampusLocation {
  id: string;
  name: string;
  address?: string;
  buildings: string[];
}

export interface SLARules {
  criticalHours: number; // e.g. 6 hours
  urgentHours: number; // e.g. 18 hours
  routineHours: number; // e.g. 36 hours
  supervisorEscalationHours: number; // e.g. 12 hours
  adminEscalationHours: number; // e.g. 24 hours
}

export interface Institution {
  id: string;
  officialName: string;
  shortName: string;
  institutionType:
    | 'IIT / National Importance'
    | 'NIT / National Importance'
    | 'State Technical University'
    | 'Private Affiliated Engineering College'
    | 'State Public University';
  state: string;
  city: string;
  officialWebsite: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  campuses: CampusLocation[];
  supportedCategories: string[];
  onboardingStatus: 'pilot_demo_sandbox' | 'pending_verification' | 'active_verified';
  isOfficiallyIntegrated: boolean;
  dataVerificationStatus: string;
  institutionAdminAccountStatus: 'demo_configured' | 'pending_admin_claim' | 'verified_admin';
  aisheCode?: string;
  establishedYear?: number;
  logoBadge: string;
  themeColor: string;
  slaRules: SLARules;
  escalationPolicy: {
    tier1Hours: number;
    tier2Hours: number;
    tier3EscalationRole: string;
  };
}

export interface InstitutionOnboardingRequest {
  id: string;
  collegeName: string;
  shortName: string;
  city: string;
  state: string;
  institutionType: string;
  officialWebsite: string;
  aisheCode: string;
  contactPersonName: string;
  contactPersonDesignation: string;
  contactEmail: string;
  contactPhone: string;
  estimatedStudents: number;
  requestedAt: string;
  status: 'pending_review' | 'approved' | 'rejected';
  adminNotes?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  institutionId?: string;
  department?: Department;
  designation?: string;
  rollNumber?: string;
  hostelRoom?: string;
  departmentName?: string;
  phone?: string;
  avatarUrl?: string;
  isDemo?: boolean;
}

export interface FairQueueScore {
  score: number; // 0 - 100
  suggestedPriority: PriorityLevel;
  factors: {
    safetyRisk: number; // Max 35
    severityAndAcademicImpact: number; // Max 25
    affectedPopulation: number; // Max 15
    waitingTimeDecay: number; // Max 10
    reopenPenalty: number; // Max 15
  };
  explanation: string;
  isOverridden?: boolean;
  overriddenBy?: string;
  overrideReason?: string;
}

export interface VendingRefundDetails {
  machineId: string;
  machineLocation: string;
  paymentMode: 'UPI' | 'Card' | 'Campus Card' | 'Cash';
  transactionUtrOrRef?: string;
  itemSelected: string;
  itemPrice: number;
  failureType: 'Item Stuck in Coil' | 'Payment Debited Item Not Dispensed' | 'Double Debited' | 'Machine Powered Off';
  refundStatus: 'pending' | 'verified_by_operator' | 'refunded' | 'rejected';
  refundResolutionNotes?: string;
  refundReferenceNo?: string;
  processedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: Role;
  action: string;
  notes?: string;
}

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  timestamp: string;
  content: string;
  isInternalNote?: boolean;
}

export interface StudentVerification {
  requestedAt: string;
  isConfirmed?: boolean;
  confirmedAt?: string;
  rating?: number; // 1-5
  feedback?: string;
  reopenReason?: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  url: string;
  type: 'photo' | 'document' | 'audio' | string;
  size?: string;
  uploadedAt: string;
}

export interface Complaint {
  id: string; // e.g. MB-IITI-2026-1042
  institutionId: string; // Multi-tenant isolation key
  isSyntheticDemo: boolean;
  complaintType: ComplaintEntryType; // 'normal' | 'quick'
  entryType?: ComplaintEntryType; // 'normal' | 'quick'
  urgencyClassification: UrgencyClassification; // 'routine' | 'urgent' | 'critical_safety'
  title: string;
  description: string;
  category: string;
  subcategory: string;
  location: string;
  campusId?: string;
  building: string;
  floorOrRoom?: string;
  qrCodeTag?: string;
  createdByStudentId: string;
  studentName: string;
  studentRollNo: string;
  studentContact: string;
  contactPreference?: 'Email' | 'WhatsApp' | 'Phone' | 'None';
  createdByRole?: Role;
  department: Department;
  assignedStaffId?: string;
  assignedStaffName?: string;
  status: ComplaintStatus;
  priority: PriorityLevel;
  fairQueue: FairQueueScore;
  isSensitive: boolean; // Harassment, Ragging, Mental Health
  attachments?: AttachmentItem[];
  vendingRefund?: VendingRefundDetails;
  studentVerification?: StudentVerification;
  reopenCount: number;
  escalationLevel: 0 | 1 | 2; // 0: Normal, 1: Supervisor, 2: Dean/Admin
  escalatedAt?: string;
  escalatedTo?: string;
  escalationReason?: string;
  escalationHistory?: { timestamp: string; to: string; reason: string }[];
  slaDeadline: string;
  slaBreached: boolean;
  masterIncidentId?: string;
  isMasterIncident?: boolean;
  linkedDuplicateIds?: string[];
  messages: TicketMessage[];
  auditHistory: AuditLogEntry[];
  estimatedResolutionHours?: number;
  expectedResolutionTime?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RadarIncident {
  id: string;
  institutionId: string;
  location: string;
  building: string;
  category: string;
  subcategory: string;
  incidentCount: number;
  timeWindowDays: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  trendPercent: number;
  complaintIds: string[];
  lastReportedAt: string;
  status: 'active' | 'mitigating' | 'resolved';
  preventiveInspectionRecommendation: string;
  isAiPredictedPreventive: boolean;
  historicalObservedData: string;
}

export interface DuplicateCandidate {
  masterComplaintId: string;
  masterTitle: string;
  masterLocation: string;
  confidenceScore: number;
  matchingFactors: string[];
}
