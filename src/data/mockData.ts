import { User, Complaint, RadarIncident, FairQueueScore, PriorityLevel } from '../types';

export const DEMO_USERS: User[] = [
  // --- IIT INDORE USERS ---
  {
    id: 'user_iiti_student_aarav',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@iiti.ac.in',
    role: 'student',
    institutionId: 'inst_iiti',
    rollNumber: '2023-CS-042',
    hostelRoom: 'Hostel Homi Bhabha Rm 218',
    phone: '+91 98765 43210',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_iiti_student_priya',
    name: 'Priya Patel',
    email: 'priya.patel@iiti.ac.in',
    role: 'student',
    institutionId: 'inst_iiti',
    rollNumber: '2023-EC-109',
    hostelRoom: 'Hostel Kalpana Chawla Rm 104',
    phone: '+91 98123 45678',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_iiti_faculty_ananya',
    name: 'Prof. Ananya Roy',
    email: 'ananya.roy@iiti.ac.in',
    role: 'faculty',
    institutionId: 'inst_iiti',
    department: 'Academic & Classroom Tech',
    departmentName: 'Computer Science & Engineering',
    designation: 'Associate Professor & LHC-102 Incharge',
    phone: '+91 98222 11000',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_iiti_staff_rajesh',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@iiti.ac.in',
    role: 'staff',
    institutionId: 'inst_iiti',
    department: 'Estate & Electricity',
    designation: 'Senior Electrical Supervisor (Simrol Campus)',
    phone: '+91 94111 22334',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_iiti_admin_vikram',
    name: 'Dr. Vikram Sengupta',
    email: 'dean.infra@iiti.ac.in',
    role: 'admin',
    institutionId: 'inst_iiti',
    department: 'General Campus Admin',
    designation: 'Dean of Student Affairs & Infrastructure (IIT Indore)',
    phone: '+91 91000 99887',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },

  // --- MANIT BHOPAL USERS ---
  {
    id: 'user_manit_student_rohit',
    name: 'Rohit Verma',
    email: 'rohit.v@manit.ac.in',
    role: 'student',
    institutionId: 'inst_manit',
    rollNumber: '211114088',
    hostelRoom: 'Hostel 10 (Mega Hostel) Rm 402',
    phone: '+91 97555 44332',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_manit_staff_manoj',
    name: 'Manoj Tiwari',
    email: 'manoj.estate@manit.ac.in',
    role: 'staff',
    institutionId: 'inst_manit',
    department: 'Water & Plumbing',
    designation: 'Chief Sanitation & Water Officer (MANIT)',
    phone: '+91 94250 11223',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_manit_admin_kk',
    name: 'Prof. K. K. Sharma',
    email: 'dsw@manit.ac.in',
    role: 'admin',
    institutionId: 'inst_manit',
    department: 'General Campus Admin',
    designation: 'Dean of Student Welfare (MANIT Bhopal)',
    phone: '+91 94251 33445',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },

  // --- RGPV BHOPAL USERS ---
  {
    id: 'user_rgpv_student_anjali',
    name: 'Anjali Dubey',
    email: 'anjali.dubey@uitrgpv.ac.in',
    role: 'student',
    institutionId: 'inst_rgpv',
    rollNumber: '0101IT221015',
    hostelRoom: 'UIT Girls Hostel Block B Rm 112',
    phone: '+91 96300 12345',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
  {
    id: 'user_rgpv_admin_rajput',
    name: 'Dr. R. S. Rajput',
    email: 'registrar@rgpv.ac.in',
    role: 'admin',
    institutionId: 'inst_rgpv',
    department: 'General Campus Admin',
    designation: 'Registrar & Head of Campus Services (RGPV Bhopal)',
    phone: '+91 755 2734913',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },

  // --- CENTRAL PLATFORM ADMINISTRATOR ---
  {
    id: 'user_super_admin',
    name: 'Shri Narendra Shastri',
    email: 'superadmin@minutebuddy.ac.in',
    role: 'platform_admin',
    designation: 'National Platform Director (Minute BUDDY Network)',
    phone: '+91 11 2345 6789',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
    isDemo: true,
  },
];

export function computeFairQueueScore(data: {
  category: string;
  subcategory?: string;
  location: string;
  reopenCount?: number;
  waitingHours?: number;
  isSensitive?: boolean;
}): FairQueueScore {
  let safetyRisk = 5;
  let severityAndAcademicImpact = 8;
  let affectedPopulation = 4;
  const waitingHours = data.waitingHours || 0;
  const waitingTimeDecay = Math.min(10, Math.floor(waitingHours / 12) * 2);
  const reopenCount = data.reopenCount || 0;
  const reopenPenalty = Math.min(15, reopenCount * 8);

  const cat = data.category.toLowerCase();
  const sub = (data.subcategory || '').toLowerCase();
  const loc = data.location.toLowerCase();

  // Safety Hazard calculation
  if (data.isSensitive || cat.includes('safety') || cat.includes('harassment')) {
    safetyRisk = 35;
    severityAndAcademicImpact = 24;
    affectedPopulation = 10;
  } else if (cat.includes('electric') && (sub.includes('spark') || sub.includes('mcb'))) {
    safetyRisk = 28;
    severityAndAcademicImpact = 18;
  } else if (cat.includes('water') && (sub.includes('pressure') || sub.includes('ro'))) {
    safetyRisk = 18;
    severityAndAcademicImpact = 14;
  } else if (cat.includes('washroom') || cat.includes('sanitation')) {
    safetyRisk = 15;
    severityAndAcademicImpact = 12;
  }

  // Academic impact
  if (loc.includes('lecture') || loc.includes('lhc') || cat.includes('projector') || cat.includes('academic') || cat.includes('classroom')) {
    severityAndAcademicImpact = Math.max(severityAndAcademicImpact, 22);
    affectedPopulation = Math.max(affectedPopulation, 12);
  } else if (loc.includes('library') || cat.includes('internet') || cat.includes('wifi')) {
    severityAndAcademicImpact = Math.max(severityAndAcademicImpact, 16);
    affectedPopulation = Math.max(affectedPopulation, 10);
  }

  const total = Math.min(100, Math.max(10, safetyRisk + severityAndAcademicImpact + affectedPopulation + waitingTimeDecay + reopenPenalty));

  let suggestedPriority: PriorityLevel = 'low';
  if (total >= 75) suggestedPriority = 'critical';
  else if (total >= 50) suggestedPriority = 'high';
  else if (total >= 30) suggestedPriority = 'medium';

  const factorReasons: string[] = [];
  if (safetyRisk >= 20) factorReasons.push(`High Safety/Health Hazard (+${safetyRisk} pts)`);
  if (severityAndAcademicImpact >= 15) factorReasons.push(`High Academic/Living Disruption (+${severityAndAcademicImpact} pts)`);
  if (affectedPopulation >= 8) factorReasons.push(`Shared Campus Population Impact (+${affectedPopulation} pts)`);
  if (waitingTimeDecay > 0) factorReasons.push(`Wait Time Decay (+${waitingTimeDecay} pts for ${waitingHours}h elapsed)`);
  if (reopenPenalty > 0) factorReasons.push(`Unresolved Reopen Escalation (+${reopenPenalty} pts)`);

  const explanation = factorReasons.length > 0
    ? factorReasons.join(' • ')
    : 'Standard maintenance priority based on single-room non-urgent utility impact.';

  return {
    score: total,
    suggestedPriority,
    factors: {
      safetyRisk,
      severityAndAcademicImpact,
      affectedPopulation,
      waitingTimeDecay,
      reopenPenalty,
    },
    explanation,
  };
}

export const INITIAL_COMPLAINTS: Complaint[] = [
  // --- IIT INDORE COMPLAINTS ---
  {
    id: 'MB-IITI-2026-1042',
    institutionId: 'inst_iiti',
    isSyntheticDemo: true,
    complaintType: 'quick',
    urgencyClassification: 'urgent',
    title: 'UPI debited ₹45 but Red Bull drink did not dispense from coil 3B',
    description: 'Scanned the QR code on the vending machine in Central Dining Facility. Amount ₹45 debited via PhonePe (UTR 429381749102). Spiral motor turned halfway and jammed. No drink dispensed.',
    category: 'failed_payments_missing_items',
    subcategory: 'upi_debited_no_dispense',
    location: 'Central Dining Facility & Cafeteria',
    building: 'Central Dining Facility & Cafeteria',
    floorOrRoom: 'Ground Floor Vending Bay',
    qrCodeTag: 'QR-IITI-VEND-01',
    createdByStudentId: 'user_iiti_student_aarav',
    studentName: 'Aarav Sharma',
    studentRollNo: '2023-CS-042',
    studentContact: '+91 98765 43210',
    contactPreference: 'WhatsApp',
    department: 'Canteen & Vending Committee',
    assignedStaffId: 'user_iiti_staff_rajesh',
    assignedStaffName: 'Rajesh Kumar',
    status: 'in_progress',
    priority: 'medium',
    fairQueue: {
      score: 42,
      suggestedPriority: 'medium',
      factors: {
        safetyRisk: 2,
        severityAndAcademicImpact: 14,
        affectedPopulation: 4,
        waitingTimeDecay: 6,
        reopenPenalty: 0,
      },
      explanation: 'Financial transaction dispute • Timed wait decay applied • Single user item dispute.',
    },
    isSensitive: false,
    vendingRefund: {
      machineId: 'VM-IITI-CAFE-01',
      machineLocation: 'Central Dining Facility Ground Floor',
      paymentMode: 'UPI',
      transactionUtrOrRef: 'UTR 429381749102',
      itemSelected: 'Red Bull Energy Drink (250ml)',
      itemPrice: 45,
      failureType: 'Payment Debited Item Not Dispensed',
      refundStatus: 'verified_by_operator',
      refundResolutionNotes: 'Operator inspected drop sensor timeout at 14:12 PM. Refund requisition initiated back to student VPA.',
      refundReferenceNo: 'REF-IITI-2026-8819',
      processedAt: '2026-10-24T01:30:00Z',
    },
    reopenCount: 0,
    escalationLevel: 0,
    slaDeadline: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
    slaBreached: false,
    messages: [
      {
        id: 'msg-1',
        senderId: 'user_iiti_student_aarav',
        senderName: 'Aarav Sharma',
        senderRole: 'student',
        timestamp: '2026-10-23T18:40:00Z',
        content: 'Attached UPI screenshot from PhonePe. Please check VM-IITI-CAFE-01 coil 3B.',
      },
    ],
    auditHistory: [
      {
        id: 'audit-1',
        timestamp: '2026-10-23T18:38:00Z',
        actorName: 'Aarav Sharma',
        actorRole: 'student',
        action: 'Complaint Submitted [Quick Flow]',
        notes: 'Submitted via QR Quick Flow for IIT Indore',
      },
      {
        id: 'audit-2',
        timestamp: '2026-10-23T19:00:00Z',
        actorName: 'Minute BUDDY Engine',
        actorRole: 'admin',
        action: 'Status Updated: Acknowledged',
        notes: 'Assigned to Canteen Supervisor Sunita Verma',
      },
      {
        id: 'audit-3',
        timestamp: '2026-10-24T01:20:00Z',
        actorName: 'Rajesh Kumar',
        actorRole: 'staff',
        action: 'Status Updated: In Progress',
        notes: 'Physical audit of coil 3B completed',
      },
    ],
    createdAt: '2026-10-23T18:38:00Z',
    updatedAt: '2026-10-24T01:30:00Z',
  },
  {
    id: 'MB-IITI-2026-1038',
    institutionId: 'inst_iiti',
    isSyntheticDemo: true,
    complaintType: 'normal',
    urgencyClassification: 'urgent',
    title: 'Ceiling projector lamp flickering and shutting down during lectures in LHC Nalanda-102',
    description: 'During Prof. Ananya Roy Data Structures lecture in LHC-102, projector lamp shuts down every 10 minutes with overheat warning LED. Entire class of 120 students disrupted.',
    category: 'academics',
    subcategory: 'projector_lamp',
    location: 'Lecture Hall Complex (LHC - Nalanda)',
    building: 'Lecture Hall Complex (LHC - Nalanda)',
    floorOrRoom: 'LHC-102 (1st Floor)',
    createdByStudentId: 'user_iiti_student_aarav',
    studentName: 'Aarav Sharma',
    studentRollNo: '2023-CS-042',
    studentContact: '+91 98765 43210',
    contactPreference: 'Email',
    department: 'Academic & Classroom Tech',
    assignedStaffId: 'user_iiti_staff_rajesh',
    assignedStaffName: 'Rajesh Kumar',
    status: 'resolved',
    priority: 'high',
    fairQueue: {
      score: 72,
      suggestedPriority: 'high',
      factors: {
        safetyRisk: 8,
        severityAndAcademicImpact: 24,
        affectedPopulation: 14,
        waitingTimeDecay: 10,
        reopenPenalty: 16,
      },
      explanation: 'High Academic Disruption (120+ students impacted) • Core lecture hall infrastructure • Reopen history.',
    },
    isSensitive: false,
    studentVerification: {
      requestedAt: '2026-10-24T02:00:00Z',
    },
    reopenCount: 1,
    escalationLevel: 0,
    slaDeadline: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
    slaBreached: false,
    messages: [],
    auditHistory: [
      {
        id: 'audit-10',
        timestamp: '2026-10-22T09:15:00Z',
        actorName: 'Aarav Sharma',
        actorRole: 'student',
        action: 'Complaint Submitted [Normal Flow]',
      },
      {
        id: 'audit-11',
        timestamp: '2026-10-22T10:00:00Z',
        actorName: 'Rajesh Kumar',
        actorRole: 'staff',
        action: 'Status Updated: Assigned',
      },
      {
        id: 'audit-13',
        timestamp: '2026-10-24T02:00:00Z',
        actorName: 'Rajesh Kumar',
        actorRole: 'staff',
        action: 'Status Updated: Resolved',
        notes: 'Full bulb swap. Awaiting student verification.',
      },
    ],
    createdAt: '2026-10-22T09:15:00Z',
    updatedAt: '2026-10-24T02:00:00Z',
  },
  {
    id: 'MB-IITI-2026-1004',
    institutionId: 'inst_iiti',
    isSyntheticDemo: true,
    complaintType: 'quick',
    urgencyClassification: 'critical_safety',
    title: 'Unlit pathway with zero streetlights behind Basic Sciences Pod D after 8 PM',
    description: 'Confidential Safety Report: Pathway between Takshashila Pod and Kalpana Chawla Girls Hostel lacks adequate night lighting.',
    category: 'safety_harassment',
    subcategory: 'dark_isolated_spot',
    location: 'School of Basic Sciences & Pod D',
    building: 'School of Basic Sciences & Pod D',
    floorOrRoom: 'Outer Pathway to Girls Hostel',
    createdByStudentId: 'user_iiti_student_priya',
    studentName: 'Priya Patel',
    studentRollNo: '2023-EC-109',
    studentContact: '+91 98123 45678',
    contactPreference: 'Phone',
    department: 'Anti-Ragging & Campus Safety',
    assignedStaffId: 'user_iiti_admin_vikram',
    assignedStaffName: 'Dr. Vikram Sengupta',
    status: 'in_progress',
    priority: 'critical',
    fairQueue: {
      score: 95,
      suggestedPriority: 'critical',
      factors: {
        safetyRisk: 35,
        severityAndAcademicImpact: 25,
        affectedPopulation: 15,
        waitingTimeDecay: 10,
        reopenPenalty: 10,
      },
      explanation: 'Critical Night Safety Risk • Confidential Anti-Ragging & Women Safety Committee Protocol.',
    },
    isSensitive: true,
    reopenCount: 0,
    escalationLevel: 0,
    slaDeadline: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    slaBreached: false,
    messages: [],
    auditHistory: [
      {
        id: 'audit-50',
        timestamp: '2026-10-22T21:30:00Z',
        actorName: 'Priya Patel',
        actorRole: 'student',
        action: 'Confidential Safety Report Filed',
      },
    ],
    createdAt: '2026-10-22T21:30:00Z',
    updatedAt: '2026-10-23T09:00:00Z',
  },

  // --- MANIT BHOPAL COMPLAINTS (Demonstrating Automatic Escalation) ---
  {
    id: 'MB-MANIT-2026-2001',
    institutionId: 'inst_manit',
    isSyntheticDemo: true,
    complaintType: 'quick',
    urgencyClassification: 'critical_safety',
    title: 'Severe continuous water pipeline leakage in Hostel 10 (Mega Hostel) 4th Floor',
    description: 'Main supply riser line near room 412 has developed a joint rupture. Water is accumulating near electrical distribution boxes in the east wing.',
    category: 'sanitation',
    subcategory: 'low_pressure',
    location: 'Hostel 10 (Mega Hostel Boys)',
    building: 'Hostel 10 (Mega Hostel Boys)',
    floorOrRoom: '4th Floor East Wing',
    createdByStudentId: 'user_manit_student_rohit',
    studentName: 'Rohit Verma',
    studentRollNo: '211114088',
    studentContact: '+91 97555 44332',
    contactPreference: 'Phone',
    department: 'Water & Plumbing',
    assignedStaffId: 'user_manit_staff_manoj',
    assignedStaffName: 'Manoj Tiwari',
    status: 'escalated',
    priority: 'critical',
    fairQueue: {
      score: 91,
      suggestedPriority: 'critical',
      factors: {
        safetyRisk: 32,
        severityAndAcademicImpact: 22,
        affectedPopulation: 15,
        waitingTimeDecay: 10,
        reopenPenalty: 12,
      },
      explanation: 'Critical Flood Hazard near electrical conduits • Overdue SLA triggered automatic supervisor escalation.',
    },
    isSensitive: false,
    reopenCount: 1,
    escalationLevel: 1, // Escalated to supervisor
    escalatedAt: '2026-10-23T22:00:00Z',
    escalationReason: 'Automatic SLA Breach: Critical hazard unaddressed for >12 hours.',
    slaDeadline: '2026-10-23T22:00:00Z',
    slaBreached: true,
    messages: [],
    auditHistory: [
      {
        id: 'audit-m1',
        timestamp: '2026-10-23T10:00:00Z',
        actorName: 'Rohit Verma',
        actorRole: 'student',
        action: 'Complaint Submitted [Quick Flow]',
      },
      {
        id: 'audit-m2',
        timestamp: '2026-10-23T22:00:00Z',
        actorName: 'Minute BUDDY Automatic Escalation Engine',
        actorRole: 'admin',
        action: 'AUTOMATIC ESCALATION TRIGGERED: Level 1 (Department Supervisor)',
        notes: 'SLA deadline (12h) exceeded without on-site resolution. Alert sent to Chief Sanitation Officer and Dean Student Welfare.',
      },
    ],
    createdAt: '2026-10-23T10:00:00Z',
    updatedAt: '2026-10-23T22:00:00Z',
  },

  // --- RGPV BHOPAL COMPLAINTS ---
  {
    id: 'MB-RGPV-2026-3001',
    institutionId: 'inst_rgpv',
    isSyntheticDemo: true,
    complaintType: 'normal',
    urgencyClassification: 'urgent',
    title: 'Wi-Fi Access Point AP-UIT-IT-02 unresponsive in UIT Computer Science Labs',
    description: 'Students in Lab 3 and Lab 4 cannot connect to the campus captive portal. Ethernet dropouts during practical coding exams.',
    category: 'internet',
    subcategory: 'captive_portal',
    location: 'UIT Academic Block I (Computer Science & IT)',
    building: 'UIT Academic Block I (Computer Science & IT)',
    floorOrRoom: '2nd Floor Lab 3 & 4',
    createdByStudentId: 'user_rgpv_student_anjali',
    studentName: 'Anjali Dubey',
    studentRollNo: '0101IT221015',
    studentContact: '+91 96300 12345',
    contactPreference: 'Email',
    department: 'IT & Wi-Fi Services',
    status: 'acknowledged',
    priority: 'high',
    fairQueue: {
      score: 65,
      suggestedPriority: 'high',
      factors: {
        safetyRisk: 0,
        severityAndAcademicImpact: 24,
        affectedPopulation: 15,
        waitingTimeDecay: 10,
        reopenPenalty: 16,
      },
      explanation: 'Academic laboratory facility disruption during semester practicals.',
    },
    isSensitive: false,
    reopenCount: 0,
    escalationLevel: 0,
    slaDeadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    slaBreached: false,
    messages: [],
    auditHistory: [
      {
        id: 'audit-r1',
        timestamp: '2026-10-23T15:30:00Z',
        actorName: 'Anjali Dubey',
        actorRole: 'student',
        action: 'Complaint Submitted [Normal Flow]',
      },
      {
        id: 'audit-r2',
        timestamp: '2026-10-23T16:00:00Z',
        actorName: 'Minute BUDDY Engine',
        actorRole: 'admin',
        action: 'Status Updated: Acknowledged',
        notes: 'Ticket registered in UIT IT Helpdesk queue',
      },
    ],
    createdAt: '2026-10-23T15:30:00Z',
    updatedAt: '2026-10-23T16:00:00Z',
  },
];

export const INITIAL_RADAR_INCIDENTS: RadarIncident[] = [
  {
    id: 'RADAR-IITI-01',
    institutionId: 'inst_iiti',
    location: 'Lecture Hall Complex (LHC - Nalanda) - LHC 102',
    building: 'Lecture Hall Complex (LHC - Nalanda)',
    category: 'academics',
    subcategory: 'projector_lamp',
    incidentCount: 5,
    timeWindowDays: 14,
    trend: 'increasing',
    trendPercent: 66,
    complaintIds: ['MB-IITI-2026-1038'],
    lastReportedAt: '2026-10-23T11:00:00Z',
    status: 'mitigating',
    isAiPredictedPreventive: true,
    historicalObservedData: 'Repeated thermal trip shutdowns and HDMI color dropouts logged across 3 academic departments in LHC Nalanda-102.',
    preventiveInspectionRecommendation: 'AI Preventive Recommendation: Inspect false-ceiling exhaust trap above LHC-102. Partial blockage from ductwork creates thermal cutoff during long lecture schedules.',
  },
  {
    id: 'RADAR-MANIT-01',
    institutionId: 'inst_manit',
    location: 'Hostel 10 (Mega Hostel Boys) - 4th Floor East Riser',
    building: 'Hostel 10 (Mega Hostel Boys)',
    category: 'sanitation',
    subcategory: 'low_pressure',
    incidentCount: 7,
    timeWindowDays: 30,
    trend: 'stable',
    trendPercent: 14,
    complaintIds: ['MB-MANIT-2026-2001'],
    lastReportedAt: '2026-10-23T10:00:00Z',
    status: 'active',
    isAiPredictedPreventive: true,
    historicalObservedData: '7 joint seepage and low water pressure logs during morning peak pumping hours (6 AM - 9 AM).',
    preventiveInspectionRecommendation: 'AI Preventive Recommendation: Install pressure regulator valve on the 4th floor manifold and replace aged cast-iron junction clamps.',
  },
];
