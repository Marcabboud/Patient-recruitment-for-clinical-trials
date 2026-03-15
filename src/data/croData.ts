// ──────── CRO / Sponsor Extended Data Layer ────────

export interface ContactInfo {
  name: string;
  role: string;
  email: string;
  phone: string;
  initials: string;
  color: string;
}

export interface CROTeamMember extends ContactInfo {
  badge: "CRO";
}

export interface CROSite {
  id: string;
  name: string;
  country: string;
  pi: ContactInfo;
  rc: ContactInfo;
  notes: string;
}

export interface CROStudy {
  id: string;
  name: string;
  protocol: string;
  sponsor: string;
  sponsorId: string;
  status: "Live" | "Completed";
  therapeuticArea: string;
  phase: string;
  startDate: string;
  endDate?: string;
  siteIds: string[];
}

export interface CROStudySiteMetrics {
  siteId: string;
  studyId: string;
  enrolled: number;
  target: number;
  referred: number;
  prescreened: number;
  screened: number;
  disqualRate: number;
  avgScreeningDays: number;
  status: "on-track" | "behind";
  disqualReasons: { reason: string; count: number }[];
  subInvestigators: ContactInfo[];
  croTeam: CROTeamMember[];
}

export interface SharedReport {
  id: string;
  type: "Site Feasibility" | "Live Enrollment Update";
  siteId: string;
  siteName: string;
  studyId?: string;
  studyName?: string;
  date: string;
  content: string;
  sponsorId: string;
}

// ──────── Sites ────────

export const croSites: CROSite[] = [
  {
    id: "site-1",
    name: "Beirut Medical Center",
    country: "Lebanon",
    pi: { name: "Dr. Nadia Khoury", role: "Principal Investigator", email: "n.khoury@beirutmed.lb", phone: "+961 1 234 567", initials: "NK", color: "bg-primary" },
    rc: { name: "Lina Haddad", role: "Research Coordinator", email: "l.haddad@beirutmed.lb", phone: "+961 1 234 568", initials: "LH", color: "bg-state-engaged" },
    notes: "Strong enrollment history. Reliable PI with 8+ years of trial experience. Preferred site for endocrinology studies.",
  },
  {
    id: "site-2",
    name: "Mount Lebanon Hospital",
    country: "Lebanon",
    pi: { name: "Dr. Fadi Mansour", role: "Principal Investigator", email: "f.mansour@mlh.lb", phone: "+961 4 567 890", initials: "FM", color: "bg-state-visit" },
    rc: { name: "Rania Saad", role: "Research Coordinator", email: "r.saad@mlh.lb", phone: "+961 4 567 891", initials: "RS", color: "bg-state-new" },
    notes: "Newer site, still building capacity. Good for cardiology and pulmonology. Monitor disqualification rates closely.",
  },
  {
    id: "site-3",
    name: "Dubai Clinical Research Hub",
    country: "UAE",
    pi: { name: "Dr. Ahmed Al-Rashid", role: "Principal Investigator", email: "a.alrashid@dcrh.ae", phone: "+971 4 321 6789", initials: "AR", color: "bg-state-enrolled" },
    rc: { name: "Fatima Al-Zahra", role: "Research Coordinator", email: "f.alzahra@dcrh.ae", phone: "+971 4 321 6790", initials: "FA", color: "bg-primary" },
    notes: "Top-performing site across all studies. Fast screening, low disqualification. Strong infrastructure and patient access.",
  },
  {
    id: "site-6",
    name: "Abu Dhabi Research Institute",
    country: "UAE",
    pi: { name: "Dr. Mariam Al-Suwaidi", role: "Principal Investigator", email: "m.alsuwaidi@adri.ae", phone: "+971 2 654 3210", initials: "MS", color: "bg-state-engaged" },
    rc: { name: "Khalid Bin Omar", role: "Research Coordinator", email: "k.binomar@adri.ae", phone: "+971 2 654 3211", initials: "KO", color: "bg-state-visit" },
    notes: "Recently onboarded. Running first study. Team is eager and well-trained. Monitor closely during ramp-up.",
  },
  {
    id: "site-4",
    name: "Riyadh University Hospital",
    country: "Saudi Arabia",
    pi: { name: "Dr. Sultan Al-Otaibi", role: "Principal Investigator", email: "s.alotaibi@ruh.sa", phone: "+966 11 987 6543", initials: "SO", color: "bg-state-new" },
    rc: { name: "Noura Al-Qahtani", role: "Research Coordinator", email: "n.alqahtani@ruh.sa", phone: "+966 11 987 6544", initials: "NQ", color: "bg-state-enrolled" },
    notes: "Large patient pool but slower screening process. IRB approvals can take longer. Strong oncology capabilities.",
  },
  {
    id: "site-5",
    name: "Jeddah General Hospital",
    country: "Saudi Arabia",
    pi: { name: "Dr. Hana Al-Harbi", role: "Principal Investigator", email: "h.alharbi@jgh.sa", phone: "+966 12 345 6789", initials: "HH", color: "bg-state-visit" },
    rc: { name: "Youssef Bakhsh", role: "Research Coordinator", email: "y.bakhsh@jgh.sa", phone: "+966 12 345 6790", initials: "YB", color: "bg-state-engaged" },
    notes: "Consistent performer in cardiology. Below target on newer studies. RC capacity may need augmentation.",
  },
  {
    id: "site-7",
    name: "King Fahd Medical City",
    country: "Saudi Arabia",
    pi: { name: "Dr. Abdulaziz Al-Tamimi", role: "Principal Investigator", email: "a.altamimi@kfmc.sa", phone: "+966 11 222 3344", initials: "AT", color: "bg-primary" },
    rc: { name: "Sara Al-Dosari", role: "Research Coordinator", email: "s.aldosari@kfmc.sa", phone: "+966 11 222 3345", initials: "SD", color: "bg-state-new" },
    notes: "Government facility with excellent infrastructure. Long approval timelines but high enrollment once active.",
  },
];

// ──────── Studies ────────

export const croStudies: CROStudy[] = [
  {
    id: "study-1",
    name: "Diabetes Phase II — DM-204",
    protocol: "DM-204-US",
    sponsor: "Meridian Therapeutics",
    sponsorId: "sponsor-meridian",
    status: "Live",
    therapeuticArea: "Endocrinology",
    phase: "Phase II",
    startDate: "2025-09-15",
    siteIds: ["site-1", "site-3", "site-4"],
  },
  {
    id: "study-2",
    name: "Hypertension Phase III — HT-301",
    protocol: "HT-301-GL",
    sponsor: "Cardium Pharma",
    sponsorId: "sponsor-cardium",
    status: "Live",
    therapeuticArea: "Cardiology",
    phase: "Phase III",
    startDate: "2025-06-01",
    siteIds: ["site-1", "site-2", "site-3", "site-5"],
  },
  {
    id: "study-3",
    name: "Asthma Phase II — AS-108",
    protocol: "AS-108-EU",
    sponsor: "Respira Labs",
    sponsorId: "sponsor-respira",
    status: "Live",
    therapeuticArea: "Pulmonology",
    phase: "Phase II",
    startDate: "2026-01-10",
    siteIds: ["site-2", "site-5"],
  },
  {
    id: "study-4",
    name: "Breast Cancer Phase II — ONC-412",
    protocol: "ONC-412-ME",
    sponsor: "NovaCure Biologics",
    sponsorId: "sponsor-novacure",
    status: "Completed",
    therapeuticArea: "Oncology",
    phase: "Phase II",
    startDate: "2024-03-20",
    endDate: "2025-08-15",
    siteIds: ["site-4", "site-7", "site-3"],
  },
  {
    id: "study-5",
    name: "Migraine Phase III — NEU-205",
    protocol: "NEU-205-GL",
    sponsor: "Cerebral Sciences",
    sponsorId: "sponsor-cerebral",
    status: "Completed",
    therapeuticArea: "Neurology",
    phase: "Phase III",
    startDate: "2024-01-05",
    endDate: "2025-06-30",
    siteIds: ["site-1", "site-6", "site-5"],
  },
  {
    id: "study-6",
    name: "Heart Failure Phase II — CD-117",
    protocol: "CD-117-GC",
    sponsor: "Cardium Pharma",
    sponsorId: "sponsor-cardium",
    status: "Live",
    therapeuticArea: "Cardiology",
    phase: "Phase II",
    startDate: "2025-11-01",
    siteIds: ["site-6", "site-7", "site-1"],
  },
];

// ──────── Study-Site Metrics ────────

export const croStudySiteMetrics: CROStudySiteMetrics[] = [
  // study-1: Diabetes — sites 1,3,4
  {
    siteId: "site-1", studyId: "study-1", enrolled: 12, target: 20, referred: 38, prescreened: 32, screened: 28, disqualRate: 10, avgScreeningDays: 7, status: "on-track",
    disqualReasons: [{ reason: "Age criteria", count: 2 }, { reason: "Lab values", count: 1 }, { reason: "Comorbidity", count: 1 }],
    subInvestigators: [{ name: "Dr. Karim Nassar", role: "Sub-Investigator", email: "k.nassar@beirutmed.lb", phone: "+961 1 234 570", initials: "KN", color: "bg-state-visit" }],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
      { name: "Maya Rizk", role: "Monitor", email: "m.rizk@trialflow.com", phone: "+961 70 555 666", initials: "MR", color: "bg-state-engaged", badge: "CRO" },
    ],
  },
  {
    siteId: "site-3", studyId: "study-1", enrolled: 15, target: 20, referred: 42, prescreened: 36, screened: 32, disqualRate: 8, avgScreeningDays: 5, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 2 }, { reason: "Withdrew consent", count: 1 }],
    subInvestigators: [{ name: "Dr. Layla Hassan", role: "Sub-Investigator", email: "l.hassan@dcrh.ae", phone: "+971 4 321 6795", initials: "LH", color: "bg-state-enrolled" }],
    croTeam: [
      { name: "Omar Khalil", role: "CRA", email: "o.khalil@trialflow.com", phone: "+971 50 111 222", initials: "OK", color: "bg-primary", badge: "CRO" },
      { name: "Dina Farouk", role: "Data Manager", email: "d.farouk@trialflow.com", phone: "+971 50 333 444", initials: "DF", color: "bg-state-new", badge: "CRO" },
      { name: "Rami Shalhoub", role: "Monitor", email: "r.shalhoub@trialflow.com", phone: "+971 50 555 666", initials: "RS", color: "bg-state-visit", badge: "CRO" },
    ],
  },
  {
    siteId: "site-4", studyId: "study-1", enrolled: 5, target: 20, referred: 30, prescreened: 22, screened: 18, disqualRate: 20, avgScreeningDays: 12, status: "behind",
    disqualReasons: [{ reason: "Age criteria", count: 3 }, { reason: "Comorbidity", count: 2 }, { reason: "Lab values", count: 1 }, { reason: "Other", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Mohammed Badr", role: "Data Manager", email: "m.badr@trialflow.com", phone: "+966 55 333 444", initials: "MB", color: "bg-state-engaged", badge: "CRO" },
      { name: "Amira Saleh", role: "Monitor", email: "a.saleh@trialflow.com", phone: "+966 55 555 666", initials: "AS", color: "bg-state-new", badge: "CRO" },
    ],
  },

  // study-2: Hypertension — sites 1,2,3,5
  {
    siteId: "site-1", studyId: "study-2", enrolled: 8, target: 15, referred: 25, prescreened: 20, screened: 18, disqualRate: 14, avgScreeningDays: 9, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 2 }, { reason: "Comorbidity", count: 1 }],
    subInvestigators: [{ name: "Dr. Karim Nassar", role: "Sub-Investigator", email: "k.nassar@beirutmed.lb", phone: "+961 1 234 570", initials: "KN", color: "bg-state-visit" }],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
      { name: "Maya Rizk", role: "Monitor", email: "m.rizk@trialflow.com", phone: "+961 70 555 666", initials: "MR", color: "bg-state-engaged", badge: "CRO" },
    ],
  },
  {
    siteId: "site-2", studyId: "study-2", enrolled: 4, target: 15, referred: 22, prescreened: 16, screened: 12, disqualRate: 26, avgScreeningDays: 14, status: "behind",
    disqualReasons: [{ reason: "Lab values", count: 3 }, { reason: "Age criteria", count: 2 }, { reason: "Withdrew consent", count: 1 }, { reason: "Comorbidity", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
      { name: "Maya Rizk", role: "Monitor", email: "m.rizk@trialflow.com", phone: "+961 70 555 666", initials: "MR", color: "bg-state-engaged", badge: "CRO" },
    ],
  },
  {
    siteId: "site-3", studyId: "study-2", enrolled: 10, target: 15, referred: 28, prescreened: 24, screened: 22, disqualRate: 7, avgScreeningDays: 6, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 1 }, { reason: "Other", count: 1 }],
    subInvestigators: [{ name: "Dr. Layla Hassan", role: "Sub-Investigator", email: "l.hassan@dcrh.ae", phone: "+971 4 321 6795", initials: "LH", color: "bg-state-enrolled" }],
    croTeam: [
      { name: "Omar Khalil", role: "CRA", email: "o.khalil@trialflow.com", phone: "+971 50 111 222", initials: "OK", color: "bg-primary", badge: "CRO" },
      { name: "Dina Farouk", role: "Data Manager", email: "d.farouk@trialflow.com", phone: "+971 50 333 444", initials: "DF", color: "bg-state-new", badge: "CRO" },
      { name: "Rami Shalhoub", role: "Monitor", email: "r.shalhoub@trialflow.com", phone: "+971 50 555 666", initials: "RS", color: "bg-state-visit", badge: "CRO" },
    ],
  },
  {
    siteId: "site-5", studyId: "study-2", enrolled: 6, target: 15, referred: 20, prescreened: 16, screened: 14, disqualRate: 16, avgScreeningDays: 10, status: "behind",
    disqualReasons: [{ reason: "Comorbidity", count: 2 }, { reason: "Lab values", count: 1 }, { reason: "Age criteria", count: 1 }],
    subInvestigators: [{ name: "Dr. Tariq Jamil", role: "Sub-Investigator", email: "t.jamil@jgh.sa", phone: "+966 12 345 6792", initials: "TJ", color: "bg-state-visit" }],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Mohammed Badr", role: "Data Manager", email: "m.badr@trialflow.com", phone: "+966 55 333 444", initials: "MB", color: "bg-state-engaged", badge: "CRO" },
      { name: "Amira Saleh", role: "Monitor", email: "a.saleh@trialflow.com", phone: "+966 55 555 666", initials: "AS", color: "bg-state-new", badge: "CRO" },
    ],
  },

  // study-3: Asthma — sites 2,5
  {
    siteId: "site-2", studyId: "study-3", enrolled: 2, target: 10, referred: 12, prescreened: 10, screened: 8, disqualRate: 22, avgScreeningDays: 13, status: "behind",
    disqualReasons: [{ reason: "Comorbidity", count: 2 }, { reason: "Lab values", count: 1 }, { reason: "Other", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-5", studyId: "study-3", enrolled: 0, target: 10, referred: 8, prescreened: 6, screened: 4, disqualRate: 15, avgScreeningDays: 11, status: "behind",
    disqualReasons: [{ reason: "Age criteria", count: 1 }, { reason: "Lab values", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Mohammed Badr", role: "Data Manager", email: "m.badr@trialflow.com", phone: "+966 55 333 444", initials: "MB", color: "bg-state-engaged", badge: "CRO" },
    ],
  },

  // study-4: Oncology (Completed) — sites 4,7,3
  {
    siteId: "site-4", studyId: "study-4", enrolled: 18, target: 20, referred: 45, prescreened: 38, screened: 30, disqualRate: 12, avgScreeningDays: 10, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 3 }, { reason: "Comorbidity", count: 2 }, { reason: "Age criteria", count: 1 }],
    subInvestigators: [{ name: "Dr. Fahd Al-Mutairi", role: "Sub-Investigator", email: "f.almutairi@ruh.sa", phone: "+966 11 987 6550", initials: "FM", color: "bg-state-enrolled" }],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Mohammed Badr", role: "Data Manager", email: "m.badr@trialflow.com", phone: "+966 55 333 444", initials: "MB", color: "bg-state-engaged", badge: "CRO" },
      { name: "Amira Saleh", role: "Monitor", email: "a.saleh@trialflow.com", phone: "+966 55 555 666", initials: "AS", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-7", studyId: "study-4", enrolled: 20, target: 20, referred: 52, prescreened: 44, screened: 35, disqualRate: 9, avgScreeningDays: 8, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 2 }, { reason: "Other", count: 1 }],
    subInvestigators: [{ name: "Dr. Salman Al-Rasheed", role: "Sub-Investigator", email: "s.alrasheed@kfmc.sa", phone: "+966 11 222 3350", initials: "SR", color: "bg-state-visit" }],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Amira Saleh", role: "Monitor", email: "a.saleh@trialflow.com", phone: "+966 55 555 666", initials: "AS", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-3", studyId: "study-4", enrolled: 19, target: 20, referred: 48, prescreened: 40, screened: 33, disqualRate: 6, avgScreeningDays: 5, status: "on-track",
    disqualReasons: [{ reason: "Withdrew consent", count: 1 }],
    subInvestigators: [{ name: "Dr. Layla Hassan", role: "Sub-Investigator", email: "l.hassan@dcrh.ae", phone: "+971 4 321 6795", initials: "LH", color: "bg-state-enrolled" }],
    croTeam: [
      { name: "Omar Khalil", role: "CRA", email: "o.khalil@trialflow.com", phone: "+971 50 111 222", initials: "OK", color: "bg-primary", badge: "CRO" },
      { name: "Dina Farouk", role: "Data Manager", email: "d.farouk@trialflow.com", phone: "+971 50 333 444", initials: "DF", color: "bg-state-new", badge: "CRO" },
    ],
  },

  // study-5: Neurology (Completed) — sites 1,6,5
  {
    siteId: "site-1", studyId: "study-5", enrolled: 14, target: 15, referred: 35, prescreened: 28, screened: 22, disqualRate: 11, avgScreeningDays: 8, status: "on-track",
    disqualReasons: [{ reason: "Comorbidity", count: 2 }, { reason: "Age criteria", count: 1 }],
    subInvestigators: [{ name: "Dr. Karim Nassar", role: "Sub-Investigator", email: "k.nassar@beirutmed.lb", phone: "+961 1 234 570", initials: "KN", color: "bg-state-visit" }],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-6", studyId: "study-5", enrolled: 12, target: 15, referred: 30, prescreened: 24, screened: 20, disqualRate: 13, avgScreeningDays: 9, status: "behind",
    disqualReasons: [{ reason: "Lab values", count: 2 }, { reason: "Comorbidity", count: 1 }, { reason: "Other", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Omar Khalil", role: "CRA", email: "o.khalil@trialflow.com", phone: "+971 50 111 222", initials: "OK", color: "bg-primary", badge: "CRO" },
      { name: "Dina Farouk", role: "Data Manager", email: "d.farouk@trialflow.com", phone: "+971 50 333 444", initials: "DF", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-5", studyId: "study-5", enrolled: 15, target: 15, referred: 38, prescreened: 30, screened: 25, disqualRate: 10, avgScreeningDays: 7, status: "on-track",
    disqualReasons: [{ reason: "Age criteria", count: 2 }, { reason: "Lab values", count: 1 }],
    subInvestigators: [{ name: "Dr. Tariq Jamil", role: "Sub-Investigator", email: "t.jamil@jgh.sa", phone: "+966 12 345 6792", initials: "TJ", color: "bg-state-visit" }],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Mohammed Badr", role: "Data Manager", email: "m.badr@trialflow.com", phone: "+966 55 333 444", initials: "MB", color: "bg-state-engaged", badge: "CRO" },
    ],
  },

  // study-6: Heart Failure — sites 6,7,1
  {
    siteId: "site-6", studyId: "study-6", enrolled: 6, target: 15, referred: 18, prescreened: 14, screened: 11, disqualRate: 15, avgScreeningDays: 10, status: "behind",
    disqualReasons: [{ reason: "Lab values", count: 2 }, { reason: "Age criteria", count: 1 }],
    subInvestigators: [],
    croTeam: [
      { name: "Omar Khalil", role: "CRA", email: "o.khalil@trialflow.com", phone: "+971 50 111 222", initials: "OK", color: "bg-primary", badge: "CRO" },
      { name: "Dina Farouk", role: "Data Manager", email: "d.farouk@trialflow.com", phone: "+971 50 333 444", initials: "DF", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-7", studyId: "study-6", enrolled: 10, target: 15, referred: 28, prescreened: 22, screened: 18, disqualRate: 11, avgScreeningDays: 9, status: "on-track",
    disqualReasons: [{ reason: "Comorbidity", count: 2 }, { reason: "Lab values", count: 1 }],
    subInvestigators: [{ name: "Dr. Salman Al-Rasheed", role: "Sub-Investigator", email: "s.alrasheed@kfmc.sa", phone: "+966 11 222 3350", initials: "SR", color: "bg-state-visit" }],
    croTeam: [
      { name: "Laila Al-Faisal", role: "CRA", email: "l.alfaisal@trialflow.com", phone: "+966 55 111 222", initials: "LF", color: "bg-primary", badge: "CRO" },
      { name: "Amira Saleh", role: "Monitor", email: "a.saleh@trialflow.com", phone: "+966 55 555 666", initials: "AS", color: "bg-state-new", badge: "CRO" },
    ],
  },
  {
    siteId: "site-1", studyId: "study-6", enrolled: 9, target: 15, referred: 22, prescreened: 18, screened: 15, disqualRate: 12, avgScreeningDays: 8, status: "on-track",
    disqualReasons: [{ reason: "Lab values", count: 1 }, { reason: "Age criteria", count: 1 }],
    subInvestigators: [{ name: "Dr. Karim Nassar", role: "Sub-Investigator", email: "k.nassar@beirutmed.lb", phone: "+961 1 234 570", initials: "KN", color: "bg-state-visit" }],
    croTeam: [
      { name: "Jana Makhlouf", role: "CRA", email: "j.makhlouf@trialflow.com", phone: "+961 70 111 222", initials: "JM", color: "bg-primary", badge: "CRO" },
      { name: "Tarek Zein", role: "Data Manager", email: "t.zein@trialflow.com", phone: "+961 70 333 444", initials: "TZ", color: "bg-state-new", badge: "CRO" },
      { name: "Maya Rizk", role: "Monitor", email: "m.rizk@trialflow.com", phone: "+961 70 555 666", initials: "MR", color: "bg-state-engaged", badge: "CRO" },
    ],
  },
];

// ──────── Shared Reports ────────

export const sharedReports: SharedReport[] = [
  {
    id: "report-1",
    type: "Site Feasibility",
    siteId: "site-3",
    siteName: "Dubai Clinical Research Hub",
    date: "2026-02-20",
    content: "Site Profile: Dubai Clinical Research Hub is located in Dubai Healthcare City, UAE. The site has been active on the TrialFlow platform since 2024 and has participated in 3 studies spanning endocrinology, cardiology, and oncology. The facility operates a dedicated clinical research unit with 12 beds and a full-time research staff of 8.\n\nPerformance Track Record: The site maintains a portfolio enrollment rate of 73%, consistently among the highest in the network. Average disqualification rate is 7%, well below the portfolio average. Target hit rate stands at 67% (2 of 3 studies reached full enrollment). Screening time averages 5.3 days, the fastest across all managed sites. Notable performance in the ONC-412 oncology trial with 19/20 enrolled.\n\nRecommendation: Yes — strongly recommended. Dubai Clinical Research Hub demonstrates reliable execution, fast patient throughput, and consistently low disqualification rates. The PI, Dr. Ahmed Al-Rashid, has proven experience across multiple therapeutic areas. The site is well-suited for studies requiring rapid enrollment in the GCC region.",
    sponsorId: "sponsor-meridian",
  },
  {
    id: "report-2",
    type: "Live Enrollment Update",
    siteId: "site-1",
    siteName: "Beirut Medical Center",
    studyId: "study-1",
    studyName: "Diabetes Phase II — DM-204",
    date: "2026-03-10",
    content: "Enrollment Status: Beirut Medical Center has enrolled 12 of 20 targeted participants for DM-204 (60% completion). Current enrollment pace is approximately 2 participants per month. At this rate, the site is projected to reach target by August 2026, within the original timeline.\n\nPerformance Flags: Disqualification rate is 10%, within acceptable range. Screening time averages 7 days. No significant dropout or compliance issues noted. One participant required a protocol deviation review but was ultimately retained.\n\nNext Steps: The site is increasing community outreach to accelerate referrals in Q2 2026. The CRO has scheduled a monitoring visit for April 2026 to review source data and confirm protocol adherence. No corrective actions required at this time.",
    sponsorId: "sponsor-meridian",
  },
  {
    id: "report-3",
    type: "Live Enrollment Update",
    siteId: "site-3",
    siteName: "Dubai Clinical Research Hub",
    studyId: "study-2",
    studyName: "Hypertension Phase III — HT-301",
    date: "2026-03-05",
    content: "Enrollment Status: Dubai Clinical Research Hub has enrolled 10 of 15 targeted participants for HT-301 (67% completion). The site is the top performer for this study, running ahead of schedule with consistent referral volume.\n\nPerformance Flags: Disqualification rate remains low at 7%. Average screening time of 6 days is well within protocol-defined windows. No safety signals or protocol deviations reported. Patient retention is 100% for enrolled participants.\n\nNext Steps: The site anticipates reaching full enrollment by May 2026. The CRO is coordinating with the PI to ensure data lock readiness aligns with the sponsor's timeline. Monthly monitoring visits will continue through study completion.",
    sponsorId: "sponsor-cardium",
  },
  {
    id: "report-4",
    type: "Site Feasibility",
    siteId: "site-4",
    siteName: "Riyadh University Hospital",
    date: "2026-01-15",
    content: "Site Profile: Riyadh University Hospital is a tertiary academic medical center in Riyadh, Saudi Arabia. The site has participated in 2 studies on the platform: one completed (ONC-412, oncology) and one active (DM-204, endocrinology). The facility has strong oncology and endocrinology departments with access to a large, diverse patient population.\n\nPerformance Track Record: Portfolio enrollment rate is 38%, below the network average. The completed oncology study (ONC-412) performed well at 90% enrollment, while the active diabetes study is behind target at 25%. Average disqualification rate is 16%, above average. Screening time averages 11 days, the slowest in the network. Target hit rate is 50% (1 of 2 studies).\n\nRecommendation: Conditional. The site has demonstrated capability in oncology but struggles with enrollment pace in other areas. Recommend for oncology studies only, or with adjusted timelines and additional CRO support for other indications. IRB approval timelines should be factored into planning.",
    sponsorId: "sponsor-novacure",
  },
];

// ──────── Helper Functions ────────

export function getSiteMetrics(siteId: string) {
  return croStudySiteMetrics.filter(m => m.siteId === siteId);
}

export function getSiteStudies(siteId: string) {
  const studyIds = [...new Set(croStudySiteMetrics.filter(m => m.siteId === siteId).map(m => m.studyId))];
  return croStudies.filter(s => studyIds.includes(s.id));
}

export function getSiteActiveStudies(siteId: string) {
  return getSiteStudies(siteId).filter(s => s.status === "Live");
}

export function getSiteCompletedStudies(siteId: string) {
  return getSiteStudies(siteId).filter(s => s.status === "Completed");
}

export function getSiteAvgEnrollmentRate(siteId: string) {
  const metrics = getSiteMetrics(siteId);
  if (metrics.length === 0) return 0;
  return Math.round(metrics.reduce((s, m) => s + (m.target > 0 ? (m.enrolled / m.target) * 100 : 0), 0) / metrics.length);
}

export function getSiteAvgDisqualRate(siteId: string) {
  const metrics = getSiteMetrics(siteId);
  if (metrics.length === 0) return 0;
  return Math.round(metrics.reduce((s, m) => s + m.disqualRate, 0) / metrics.length);
}

export function getSiteIndications(siteId: string) {
  const studies = getSiteStudies(siteId);
  return [...new Set(studies.map(s => s.therapeuticArea))];
}

export function getSiteTargetHitRate(siteId: string) {
  const metrics = getSiteMetrics(siteId);
  if (metrics.length === 0) return { rate: 0, hit: 0, total: 0 };
  const hit = metrics.filter(m => m.enrolled >= m.target).length;
  return { rate: Math.round((hit / metrics.length) * 100), hit, total: metrics.length };
}

export function getStudySiteComparison(studyId: string) {
  return croStudySiteMetrics.filter(m => m.studyId === studyId);
}

export function getSponsorStudies(sponsorId: string) {
  return croStudies.filter(s => s.sponsorId === sponsorId);
}

export function getSponsorReports(sponsorId: string) {
  return sharedReports.filter(r => r.sponsorId === sponsorId);
}
