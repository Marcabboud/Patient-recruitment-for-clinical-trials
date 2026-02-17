import { AppProvider, useAppState } from "@/context/AppContext";
import { TopBar } from "@/components/TopBar";
import { WorkflowDashboard } from "@/components/WorkflowDashboard";
import { CandidateList } from "@/components/CandidateList";
import { CandidateProfile } from "@/components/CandidateProfile";

function StudyBanner() {
  const { currentStudy } = useAppState();
  return (
    <div className="px-6 py-3 border-b bg-muted/40 flex items-center gap-3">
      <h1 className="text-lg font-bold text-foreground">{currentStudy.name}</h1>
      <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
        {currentStudy.protocol}
      </span>
      <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
        {currentStudy.sponsor}
      </span>
      <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
        {currentStudy.status}
      </span>
    </div>
  );
}

const Index = () => {
  return (
    <AppProvider>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        <TopBar />
        <StudyBanner />
        <main className="flex-1 overflow-auto flex flex-col">
          <WorkflowDashboard />
          <CandidateList />
        </main>
        <CandidateProfile />
      </div>
    </AppProvider>
  );
};

export default Index;
