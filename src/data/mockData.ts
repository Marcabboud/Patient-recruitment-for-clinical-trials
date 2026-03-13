import { Candidate, Study, WorkflowBlock, WorkflowStage } from "./types";

export const studies: Study[] = [
  {
    id: "study-1",
    name: "Diabetes Phase II — DM-204",
    protocol: "DM-204-US",
    sponsor: "Meridian Therapeutics",
    status: "Recruiting",
    therapeuticArea: "Endocrinology",
  },
  {
    id: "study-2",
    name: "Hypertension Phase III — HT-301",
    protocol: "HT-301-GL",
    sponsor: "Cardium Pharma",
    status: "Recruiting",
    therapeuticArea: "Cardiology",
  },
  {
    id: "study-3",
    name: "Asthma Phase II — AS-108",
    protocol: "AS-108-EU",
    sponsor: "Respira Labs",
    status: "Pre-Screening",
    therapeuticArea: "Pulmonology",
  },
];

// ---- CRO / Sponsor shared site data ----

export interface SiteInfo {
  id: string;
  name: string;
  country: string;
}

export interface StudySiteMetrics {
  siteId: string;
  studyId: string;
  enrolled: number;
  target: number;
  referred: number;
  screened: number;
  eligible: number;
  disqualRate: number;
  avgScreeningDays: number;
  status: "on-track" | "behind";
}

export const sites: SiteInfo[] = [
  { id: "site-1", name: "Beirut Medical Center", country: "Lebanon" },
  { id: "site-2", name: "Mount Lebanon Hospital", country: "Lebanon" },
  { id: "site-3", name: "Dubai Clinical Research Hub", country: "UAE" },
  { id: "site-4", name: "Riyadh University Hospital", country: "Saudi Arabia" },
  { id: "site-5", name: "Jeddah General Hospital", country: "Saudi Arabia" },
];

export const studySiteMetrics: StudySiteMetrics[] = [
  // study-1 (Diabetes) — 3 sites
  { siteId: "site-1", studyId: "study-1", enrolled: 12, target: 20, referred: 38, screened: 28, eligible: 18, disqualRate: 10, avgScreeningDays: 7, status: "on-track" },
  { siteId: "site-3", studyId: "study-1", enrolled: 15, target: 20, referred: 42, screened: 32, eligible: 22, disqualRate: 8, avgScreeningDays: 5, status: "on-track" },
  { siteId: "site-4", studyId: "study-1", enrolled: 5, target: 20, referred: 30, screened: 18, eligible: 10, disqualRate: 20, avgScreeningDays: 12, status: "behind" },

  // study-2 (Hypertension) — 4 sites
  { siteId: "site-1", studyId: "study-2", enrolled: 8, target: 15, referred: 25, screened: 18, eligible: 12, disqualRate: 14, avgScreeningDays: 9, status: "on-track" },
  { siteId: "site-2", studyId: "study-2", enrolled: 4, target: 15, referred: 22, screened: 12, eligible: 7, disqualRate: 26, avgScreeningDays: 14, status: "behind" },
  { siteId: "site-3", studyId: "study-2", enrolled: 10, target: 15, referred: 28, screened: 22, eligible: 15, disqualRate: 7, avgScreeningDays: 6, status: "on-track" },
  { siteId: "site-5", studyId: "study-2", enrolled: 6, target: 15, referred: 20, screened: 14, eligible: 9, disqualRate: 16, avgScreeningDays: 10, status: "behind" },

  // study-3 (Asthma) — 2 sites
  { siteId: "site-2", studyId: "study-3", enrolled: 2, target: 10, referred: 12, screened: 8, eligible: 4, disqualRate: 22, avgScreeningDays: 13, status: "behind" },
  { siteId: "site-5", studyId: "study-3", enrolled: 0, target: 10, referred: 8, screened: 4, eligible: 2, disqualRate: 15, avgScreeningDays: 11, status: "behind" },
];

export const workflowStages: WorkflowStage[] = [
  { id: "input", label: "Input" },
  { id: "filtering", label: "Filtering" },
  { id: "engagement", label: "Engagement" },
  { id: "visit", label: "Visit" },
  { id: "outcome", label: "Outcome" },
];

export const workflowBlocksByStudy: Record<string, WorkflowBlock[]> = {
  "study-1": [
    { id: "new", label: "New Candidates", count: 24, stage: "input", colorKey: "new" },
    { id: "incomplete", label: "Incomplete Profiles", count: 8, stage: "input", colorKey: "new" },
    { id: "pre-qualified", label: "Pre-Qualified", count: 18, stage: "filtering", colorKey: "qualified" },
    { id: "disqualified", label: "Disqualified", count: 11, stage: "filtering", colorKey: "disqualified" },
    { id: "contacted", label: "Contacted", count: 14, stage: "engagement", colorKey: "engaged" },
    { id: "awaiting-response", label: "Awaiting Response", count: 6, stage: "engagement", colorKey: "engaged" },
    { id: "scheduled", label: "Scheduled", count: 9, stage: "visit", colorKey: "visit" },
    { id: "screened", label: "Screened", count: 5, stage: "visit", colorKey: "visit" },
    { id: "enrolled", label: "Enrolled", count: 7, stage: "outcome", colorKey: "enrolled" },
    { id: "screen-failure", label: "Screen Failure", count: 3, stage: "outcome", colorKey: "failed" },
    { id: "lost-withdrawn", label: "Lost / Withdrawn", count: 2, stage: "outcome", colorKey: "failed" },
    { id: "relocated", label: "Relocated", count: 1, stage: "outcome", colorKey: "disqualified" },
  ],
  "study-2": [
    { id: "new", label: "New Candidates", count: 31, stage: "input", colorKey: "new" },
    { id: "incomplete", label: "Incomplete Profiles", count: 5, stage: "input", colorKey: "new" },
    { id: "pre-qualified", label: "Pre-Qualified", count: 22, stage: "filtering", colorKey: "qualified" },
    { id: "disqualified", label: "Disqualified", count: 9, stage: "filtering", colorKey: "disqualified" },
    { id: "contacted", label: "Contacted", count: 19, stage: "engagement", colorKey: "engaged" },
    { id: "awaiting-response", label: "Awaiting Response", count: 8, stage: "engagement", colorKey: "engaged" },
    { id: "scheduled", label: "Scheduled", count: 12, stage: "visit", colorKey: "visit" },
    { id: "screened", label: "Screened", count: 7, stage: "visit", colorKey: "visit" },
    { id: "enrolled", label: "Enrolled", count: 10, stage: "outcome", colorKey: "enrolled" },
    { id: "screen-failure", label: "Screen Failure", count: 4, stage: "outcome", colorKey: "failed" },
    { id: "lost-withdrawn", label: "Lost / Withdrawn", count: 1, stage: "outcome", colorKey: "failed" },
    { id: "relocated", label: "Relocated", count: 3, stage: "outcome", colorKey: "disqualified" },
  ],
  "study-3": [
    { id: "new", label: "New Candidates", count: 12, stage: "input", colorKey: "new" },
    { id: "incomplete", label: "Incomplete Profiles", count: 3, stage: "input", colorKey: "new" },
    { id: "pre-qualified", label: "Pre-Qualified", count: 6, stage: "filtering", colorKey: "qualified" },
    { id: "disqualified", label: "Disqualified", count: 4, stage: "filtering", colorKey: "disqualified" },
    { id: "contacted", label: "Contacted", count: 2, stage: "engagement", colorKey: "engaged" },
    { id: "awaiting-response", label: "Awaiting Response", count: 1, stage: "engagement", colorKey: "engaged" },
    { id: "scheduled", label: "Scheduled", count: 0, stage: "visit", colorKey: "visit" },
    { id: "screened", label: "Screened", count: 0, stage: "visit", colorKey: "visit" },
    { id: "enrolled", label: "Enrolled", count: 0, stage: "outcome", colorKey: "enrolled" },
    { id: "screen-failure", label: "Screen Failure", count: 0, stage: "outcome", colorKey: "failed" },
    { id: "lost-withdrawn", label: "Lost / Withdrawn", count: 0, stage: "outcome", colorKey: "failed" },
    { id: "relocated", label: "Relocated", count: 0, stage: "outcome", colorKey: "disqualified" },
  ],
};

const firstNames = ["Sarah", "Michael", "Emily", "James", "Olivia", "Robert", "Lisa", "David", "Jennifer", "Thomas", "Maria", "William", "Jessica", "Daniel", "Karen", "Christopher", "Amanda", "Matthew", "Ashley", "Andrew", "Rachel", "Joshua", "Nicole", "Brian", "Megan", "Kevin", "Stephanie", "Jason", "Laura", "Ryan"];
const lastNames = ["Johnson", "Williams", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris", "Martin", "Thompson", "Garcia", "Martinez", "Robinson", "Clark", "Rodriguez", "Lewis", "Lee", "Walker", "Hall", "Allen", "Young", "King", "Wright", "Scott", "Green"];
const sources = ["Physician Referral", "Self-Referral", "Database", "Community Outreach", "Advertisement", "Relocation"];

let candidateId = 1;

function generateCandidates(studyId: string, stateId: string, count: number): Candidate[] {
  const candidates: Candidate[] = [];
  for (let i = 0; i < count; i++) {
    const fn = firstNames[candidateId % firstNames.length];
    const ln = lastNames[(candidateId * 7) % lastNames.length];
    const age = 28 + (candidateId % 45);
    const daysAgo = Math.floor(Math.random() * 30);
    const lastActivity = new Date();
    lastActivity.setDate(lastActivity.getDate() - daysAgo);

    candidates.push({
      id: `C-${String(candidateId).padStart(4, "0")}`,
      firstName: fn,
      lastName: ln,
      age,
      gender: candidateId % 3 === 0 ? "Female" : candidateId % 3 === 1 ? "Male" : "Female",
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@email.com`,
      phone: `(555) ${String(100 + (candidateId % 900)).padStart(3, "0")}-${String(1000 + (candidateId % 9000)).padStart(4, "0")}`,
      source: stateId === "relocated" ? "Relocation" : sources[candidateId % (sources.length - 1)],
      studyStates: {
        [studyId]: {
          stateId,
          eligibilityStatus: stateId === "disqualified" ? "Disqualified" : stateId === "pre-qualified" || stateId === "contacted" || stateId === "awaiting-response" || stateId === "scheduled" || stateId === "screened" || stateId === "enrolled" ? "Pre-Qualified" : stateId === "screen-failure" ? "Screen Failure" : "Pending",
          contactStatus: ["contacted", "awaiting-response", "scheduled", "screened", "enrolled", "screen-failure"].includes(stateId) ? "Contacted" : stateId === "new" || stateId === "incomplete" ? "Not Contacted" : "Attempted",
          nextAction: getNextAction(stateId),
          lastActivity: lastActivity.toISOString().split("T")[0],
          notes: stateId === "relocated" ? "Previously screened for another study" : "",
        },
      },
      globalNotes: [],
      interactions: [
        { date: lastActivity.toISOString().split("T")[0], type: "System", description: `Entered ${stateId} state` },
      ],
    });
    candidateId++;
  }
  return candidates;
}

function getNextAction(stateId: string): string {
  switch (stateId) {
    case "new": return "Review Profile";
    case "incomplete": return "Request Information";
    case "pre-qualified": return "Initiate Contact";
    case "disqualified": return "Review for Relocation";
    case "contacted": return "Confirm Interest";
    case "awaiting-response": return "Follow Up";
    case "scheduled": return "Prepare for Visit";
    case "screened": return "Review Results";
    case "enrolled": return "Monitor";
    case "screen-failure": return "Review for Relocation";
    case "lost-withdrawn": return "Archive";
    case "relocated": return "Track in New Study";
    default: return "—";
  }
}

export function getCandidatesForStudyState(studyId: string, stateId: string): Candidate[] {
  const blocks = workflowBlocksByStudy[studyId];
  if (!blocks) return [];
  const block = blocks.find((b) => b.id === stateId);
  if (!block || block.count === 0) return [];
  return generateCandidates(studyId, stateId, block.count);
}
