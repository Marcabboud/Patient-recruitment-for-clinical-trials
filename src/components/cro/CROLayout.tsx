import { useState } from "react";
import { CROSidebar, SidebarMode } from "./CROSidebar";
import { PortfolioOverview } from "./PortfolioOverview";
import { SiteDetail } from "./SiteDetail";
import { StudyOverviewPage } from "./StudyOverviewPage";
import { ChevronRight, LayoutDashboard, Building2, FlaskConical } from "lucide-react";
import { croSites, croStudies } from "@/data/croData";
import { cn } from "@/lib/utils";

export interface CRONavState {
  view: "portfolio" | "site" | "study";
  siteId: string | null;
  studyId: string | null;
}

export function CROLayout() {
  const [nav, setNav] = useState<CRONavState>({ view: "portfolio", siteId: null, studyId: null });
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("sites");

  const goPortfolio = () => setNav({ view: "portfolio", siteId: null, studyId: null });
  const goSite = (siteId: string) => setNav({ view: "site", siteId, studyId: null });
  const goStudy = (studyId: string, siteId?: string) => setNav({ view: "study", siteId: siteId || null, studyId });

  const site = nav.siteId ? croSites.find(s => s.id === nav.siteId) : null;
  const study = nav.studyId ? croStudies.find(s => s.id === nav.studyId) : null;

  return (
    <div className="flex-1 flex overflow-hidden">
      <CROSidebar
        mode={sidebarMode}
        onModeChange={setSidebarMode}
        selectedSiteId={nav.siteId}
        selectedStudyId={nav.studyId}
        onSelectSite={(siteId) => siteId ? goSite(siteId) : goPortfolio()}
        onSelectStudy={(studyId) => goStudy(studyId)}
      />
      <div className="flex-1 overflow-auto">
        {/* Breadcrumb Bar */}
        <div className="sticky top-0 z-10 bg-background border-b border-border px-6 py-3 flex items-center gap-1.5 text-sm">
          <button
            onClick={goPortfolio}
            className={cn(
              "flex items-center gap-1.5 font-medium transition-colors",
              nav.view === "portfolio"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Portfolio
          </button>

          {nav.view === "site" && site && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <Building2 className="h-3.5 w-3.5" />
                {site.name}
              </span>
            </>
          )}

          {nav.view === "study" && study && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <FlaskConical className="h-3.5 w-3.5" />
                {study.name}
              </span>
            </>
          )}
        </div>

        {/* Content */}
        {nav.view === "portfolio" && (
          <PortfolioOverview onSelectSite={goSite} />
        )}
        {nav.view === "site" && nav.siteId && (
          <SiteDetail siteId={nav.siteId} onOpenStudy={(studyId) => goStudy(studyId)} />
        )}
        {nav.view === "study" && nav.studyId && (
          <StudyOverviewPage studyId={nav.studyId} onNavigateToSite={goSite} />
        )}
      </div>
    </div>
  );
}
