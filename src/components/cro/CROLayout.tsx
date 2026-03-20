import { useState } from "react";
import { CROSidebar, SidebarMode } from "./CROSidebar";
import { PortfolioOverview } from "./PortfolioOverview";
import { SiteDetail } from "./SiteDetail";
import { StudyOverviewPage } from "./StudyOverviewPage";
import { StudyDetailPanel } from "./StudyDetailPanel";
import { CrossSiteComparison } from "./CrossSiteComparison";
import {
  ChevronRight, LayoutDashboard, Building2, FlaskConical,
  Search, Bell, GitCompareArrows,
} from "lucide-react";
import { croSites, croStudies } from "@/data/croData";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface CRONavState {
  view: "portfolio" | "site" | "study" | "site-study" | "comparison";
  siteId: string | null;
  studyId: string | null;
  /** Tracks how we got to a site-study combo for breadcrumb ordering */
  entryPath: "site-first" | "study-first";
}

const notifications = [
  { id: 1, text: "Riyadh University Hospital fell behind target on DM-204", time: "2h ago", unread: true },
  { id: 2, text: "Dubai CRH reached 75% enrollment on HT-301", time: "5h ago", unread: true },
  { id: 3, text: "New report shared with Meridian Therapeutics", time: "1d ago", unread: false },
  { id: 4, text: "Jeddah General Hospital screening time exceeds 14 days", time: "2d ago", unread: false },
];

export function CROLayout() {
  const [nav, setNav] = useState<CRONavState>({
    view: "portfolio", siteId: null, studyId: null, entryPath: "site-first",
  });
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("sites");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const goPortfolio = () => setNav({ view: "portfolio", siteId: null, studyId: null, entryPath: "site-first" });
  const goSite = (siteId: string) => setNav({ view: "site", siteId, studyId: null, entryPath: "site-first" });
  const goStudy = (studyId: string) => setNav({ view: "study", siteId: null, studyId, entryPath: "study-first" });
  const goComparison = () => setNav({ view: "comparison", siteId: null, studyId: null, entryPath: "site-first" });

  /** From site → drill into a study at that site */
  const goSiteStudy = (studyId: string, siteId: string) =>
    setNav({ view: "site-study", siteId, studyId, entryPath: "site-first" });

  /** From study overview → drill into a specific site's participation */
  const goStudySite = (siteId: string, studyId: string) =>
    setNav({ view: "site-study", siteId, studyId, entryPath: "study-first" });

  const site = nav.siteId ? croSites.find(s => s.id === nav.siteId) : null;
  const study = nav.studyId ? croStudies.find(s => s.id === nav.studyId) : null;

  const unreadCount = notifications.filter(n => n.unread).length;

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
      <div className="flex-1 overflow-auto flex flex-col">
        {/* ── Top Navigation Bar ── */}
        <div className="sticky top-0 z-10 bg-background border-b border-border px-5 py-2.5 flex items-center gap-3 shrink-0">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
            <button
              onClick={goPortfolio}
              className={cn(
                "flex items-center gap-1.5 font-medium transition-colors shrink-0",
                nav.view === "portfolio"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Portfolio
            </button>

            {nav.view === "comparison" && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  Cross-Site Comparison
                </span>
              </>
            )}

            {/* Site-only */}
            {nav.view === "site" && site && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <span className="flex items-center gap-1.5 font-medium text-foreground truncate">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  {site.name}
                </span>
              </>
            )}

            {/* Study-only */}
            {nav.view === "study" && study && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <span className="flex items-center gap-1.5 font-medium text-foreground truncate">
                  <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                  {study.name}
                </span>
              </>
            )}

            {/* 3-level: site-first → Portfolio > Site > Study */}
            {nav.view === "site-study" && nav.entryPath === "site-first" && site && study && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <button
                  onClick={() => goSite(nav.siteId!)}
                  className="flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors truncate"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  {site.name}
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <span className="flex items-center gap-1.5 font-medium text-foreground truncate">
                  <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                  {study.protocol}
                </span>
              </>
            )}

            {/* 3-level: study-first → Portfolio > Study > Site */}
            {nav.view === "site-study" && nav.entryPath === "study-first" && site && study && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <button
                  onClick={() => goStudy(nav.studyId!)}
                  className="flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors truncate"
                >
                  <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                  {study.name}
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
                <span className="flex items-center gap-1.5 font-medium text-foreground truncate">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  {site.name}
                </span>
              </>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Search */}
            {searchOpen ? (
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={() => { setSearchOpen(false); setSearchQuery(""); }}
                  placeholder="Search sites, studies…"
                  className="h-8 w-52 pl-8 text-xs"
                />
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            {/* Compare */}
            <button
              onClick={goComparison}
              className={cn(
                "h-8 w-8 flex items-center justify-center rounded-md transition-colors",
                nav.view === "comparison"
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
              title="Cross-Site Comparison"
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground relative">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-state-disqualified text-[9px] font-bold text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-bold text-foreground">Notifications</p>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.map(n => (
                    <div
                      key={n.id}
                      className={cn(
                        "px-4 py-3 border-b border-border last:border-0 text-xs",
                        n.unread ? "bg-primary/5" : ""
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {n.unread && <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1 shrink-0" />}
                        <div className={cn(!n.unread && "ml-3.5")}>
                          <p className="text-foreground leading-relaxed">{n.text}</p>
                          <p className="text-muted-foreground mt-1">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Org badge */}
            <div className="h-8 flex items-center gap-2 px-2.5 rounded-md bg-muted/50 border border-border ml-1">
              <div className="h-5 w-5 rounded bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">TF</div>
              <span className="text-xs font-medium text-foreground">TrialFlow CRO</span>
            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1">
          {nav.view === "portfolio" && (
            <PortfolioOverview onSelectSite={goSite} onSelectStudy={goStudy} />
          )}
          {nav.view === "site" && nav.siteId && (
            <SiteDetail siteId={nav.siteId} onOpenStudy={(studyId) => goSiteStudy(studyId, nav.siteId!)} />
          )}
          {nav.view === "study" && nav.studyId && (
            <StudyOverviewPage
              studyId={nav.studyId}
              onNavigateToSite={(siteId) => goStudySite(siteId, nav.studyId!)}
            />
          )}
          {nav.view === "site-study" && nav.siteId && nav.studyId && (
            <div className="p-6">
              <StudyDetailPanel
                studyId={nav.studyId}
                siteId={nav.siteId}
                fullPage
              />
            </div>
          )}
          {nav.view === "comparison" && (
            <CrossSiteComparison onNavigateToSite={goSite} onNavigateToStudy={goStudy} />
          )}
        </div>
      </div>
    </div>
  );
}
