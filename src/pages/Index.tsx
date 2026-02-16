import { AppProvider } from "@/context/AppContext";
import { TopBar } from "@/components/TopBar";
import { WorkflowDashboard } from "@/components/WorkflowDashboard";
import { CandidateList } from "@/components/CandidateList";
import { CandidateProfile } from "@/components/CandidateProfile";

const Index = () => {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar />
        <main className="flex-1 overflow-auto">
          <WorkflowDashboard />
          <CandidateList />
        </main>
        <CandidateProfile />
      </div>
    </AppProvider>
  );
};

export default Index;
