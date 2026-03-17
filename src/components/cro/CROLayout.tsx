import { useState } from "react";
import { CROSidebar } from "./CROSidebar";
import { PortfolioOverview } from "./PortfolioOverview";
import { SiteDetail } from "./SiteDetail";
import { StudyDetailPanel } from "./StudyDetailPanel";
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

  const goPortfolio = () => setNav({ view: "portfolio", siteId: null, studyId: null });
  const goSite = (siteId: string) => setNav({ view: "site", siteId, studyId: null });
  const goStudy = (studyId: string, siteId: string) => setNav({ view: "study", siteId, studyId });

  const site = nav.siteId ? croSites.find(s => s.id === nav.siteId) : null;
  const study = nav.studyId ? croStudies.find(s => s.id === nav.studyId) : null;

  return (
    <div className="flex-1 flex overflow-hidden">
      <CROSidebar
        selectedSiteId={nav.siteId}
        onSelectSite={(siteId) => siteId ? goSite(siteId) : goPortfolio()}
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

          {site && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              <button
                onClick={() => goSite(site.id)}
                className={cn(
                  "flex items-center gap-1.5 font-medium transition-colors",
                  nav.view === "site"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Building2 className="h-3.5 w-3.5" />
                {site.name}
              </button>
            </>
          )}

          {study && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <FlaskConical className="h-3.5 w-3.5" />
                {study.protocol}
              </span>
            </>
          )}
        </div>

        {/* Content */}
        {nav.view === "portfolio" && (
          <PortfolioOverview onSelectSite={goSite} />
        )}
        {nav.view === "site" && nav.siteId && (
          <SiteDetail siteId={nav.siteId} onOpenStudy={(studyId) => goStudy(studyId, nav.siteId!)} />
        )}
        {nav.view === "study" && nav.studyId && nav.siteId && (
          <div className="p-6">
            <StudyDetailPanel studyId={nav.studyId} siteId={nav.siteId} fullPage />
          </div>
        )}
      </div>
    </div>
  );
}
