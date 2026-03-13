import React, { createContext, useContext, useState, useCallback } from "react";
import { Study, WorkflowBlock, Candidate } from "@/data/types";
import { studies, workflowBlocksByStudy, getCandidatesForStudyState } from "@/data/mockData";

export type UserRole = "site" | "cro" | "sponsor";

interface AppState {
  currentStudy: Study;
  studies: Study[];
  workflowBlocks: WorkflowBlock[];
  selectedBlockId: string | null;
  candidates: Candidate[];
  selectedCandidate: Candidate | null;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  setCurrentStudy: (studyId: string) => void;
  selectBlock: (blockId: string | null) => void;
  selectCandidate: (candidate: Candidate | null) => void;
  relocateCandidate: (candidate: Candidate, targetStudyId: string) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>("site");
  const [currentStudyId, setCurrentStudyId] = useState(studies[0].id);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  const currentStudy = studies.find((s) => s.id === currentStudyId)!;
  const workflowBlocks = workflowBlocksByStudy[currentStudyId] || [];

  const setCurrentStudy = useCallback((studyId: string) => {
    setCurrentStudyId(studyId);
    setSelectedBlockId(null);
    setCandidates([]);
    setSelectedCandidate(null);
  }, []);

  const selectBlock = useCallback((blockId: string | null) => {
    setSelectedBlockId(blockId);
    setSelectedCandidate(null);
    if (blockId) {
      setCandidates(getCandidatesForStudyState(currentStudyId, blockId));
    } else {
      setCandidates([]);
    }
  }, [currentStudyId]);

  const selectCandidate = useCallback((candidate: Candidate | null) => {
    setSelectedCandidate(candidate);
  }, []);

  const relocateCandidate = useCallback((candidate: Candidate, targetStudyId: string) => {
    // In a real app, this would update the backend
    console.log(`Relocating ${candidate.id} to study ${targetStudyId}`);
    setSelectedCandidate(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentStudy,
        studies,
        workflowBlocks,
        selectedBlockId,
        candidates,
        selectedCandidate,
        currentRole,
        setCurrentRole,
        setCurrentStudy,
        selectBlock,
        selectCandidate,
        relocateCandidate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used within AppProvider");
  return ctx;
}
