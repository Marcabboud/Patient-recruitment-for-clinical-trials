export interface Study {
  id: string;
  name: string;
  protocol: string;
  sponsor: string;
  status: string;
  therapeuticArea: string;
}

export interface WorkflowStage {
  id: string;
  label: string;
}

export type StateColorKey = "new" | "qualified" | "disqualified" | "engaged" | "visit" | "enrolled" | "failed";

export interface WorkflowBlock {
  id: string;
  label: string;
  count: number;
  stage: string;
  colorKey: StateColorKey;
}

export interface StudyState {
  stateId: string;
  eligibilityStatus: string;
  contactStatus: string;
  nextAction: string;
  lastActivity: string;
  notes: string;
}

export interface Interaction {
  date: string;
  type: string;
  description: string;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  source: string;
  studyStates: Record<string, StudyState>;
  globalNotes: string[];
  interactions: Interaction[];
}
