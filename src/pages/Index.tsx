import { AppProvider, useAppState } from "@/context/AppContext";
import { TopBar } from "@/components/TopBar";
import { WorkflowDashboard } from "@/components/WorkflowDashboard";
import { CandidateList } from "@/components/CandidateList";
import { CandidateProfile } from "@/components/CandidateProfile";
import { ArchivePanel } from "@/components/ArchivePanel";

function StudyBanner() {
  const { currentStudy } = useAppState();
  return (
    <div className="px-6 py-4 border-b bg-card flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Active Trial</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground leading-tight">{currentStudy.name}</h1>
      </div>
      <div className="flex items-center gap-2 pb-0.5 shrink-0">
        <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
          {currentStudy.protocol}
        </span>
        <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
          {currentStudy.sponsor}
        </span>
        <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
          {currentStudy.status}
        </span>
      </div>
    </div>
  );
}

const Index = () => {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar />
        <StudyBanner />
        <main className="flex-1 overflow-auto">
          <WorkflowDashboard />
          <ArchivePanel />
          <CandidateList />
        </main>
        <CandidateProfile />
      </div>
    </AppProvider>
  );
};

export default Index;
