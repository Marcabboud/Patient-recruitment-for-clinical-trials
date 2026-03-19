import { cn } from "@/lib/utils";
import { Building2, ChevronDown, FlaskConical, LayoutDashboard } from "lucide-react";
import { croSites, croStudies, getSiteActiveStudies, getSiteAvgEnrollmentRate, croStudySiteMetrics } from "@/data/croData";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export type SidebarMode = "sites" | "studies";

interface CROSidebarProps {
  mode: SidebarMode;
  onModeChange: (mode: SidebarMode) => void;
  selectedSiteId: string | null;
  selectedStudyId: string | null;
  onSelectSite: (siteId: string | null) => void;
  onSelectStudy: (studyId: string) => void;
}

export function CROSidebar({ mode, onModeChange, selectedSiteId, selectedStudyId, onSelectSite, onSelectStudy }: CROSidebarProps) {
  // Sites grouped by country
  const byCountry = croSites.reduce<Record<string, typeof croSites>>((acc, site) => {
    if (!acc[site.country]) acc[site.country] = [];
    acc[site.country].push(site);
    return acc;
  }, {});

  const sortedCountries = Object.entries(byCountry)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([country, sites]) => ({
      country,
      sites: [...sites].sort((a, b) => getSiteAvgEnrollmentRate(b.id) - getSiteAvgEnrollmentRate(a.id)),
    }));

  // Studies grouped by status
  const liveStudies = croStudies.filter(s => s.status === "Live");
  const completedStudies = croStudies.filter(s => s.status === "Completed");

  const getStudyEnrollment = (studyId: string) => {
    const metrics = croStudySiteMetrics.filter(m => m.studyId === studyId);
    const enrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
    const target = metrics.reduce((s, m) => s + m.target, 0);
    return { enrolled, target, rate: target > 0 ? Math.round((enrolled / target) * 100) : 0 };
  };

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col shrink-0 overflow-y-auto">
      {/* Portfolio Overview */}
      <div className="p-3 border-b border-border">
        <button
          onClick={() => onSelectSite(null)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            selectedSiteId === null && selectedStudyId === null
              ? "bg-primary/10 text-primary"
              : "text-foreground hover:bg-muted"
          )}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          Portfolio Overview
        </button>
      </div>

      {/* Mode toggle */}
      <div className="px-3 pt-3 pb-1">
        <div className="flex rounded-lg bg-muted p-0.5">
          <button
            onClick={() => onModeChange("sites")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
              mode === "sites"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Building2 className="h-3 w-3" />
            By Site
          </button>
          <button
            onClick={() => onModeChange("studies")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
              mode === "studies"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <FlaskConical className="h-3 w-3" />
            By Study
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-3 space-y-1">
        {mode === "sites" ? (
          /* ── Sites by country ── */
          sortedCountries.map(({ country, sites }) => (
            <Collapsible key={country} defaultOpen>
              <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2 group">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {country}
                </span>
                <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-0.5">
                {sites.map(site => {
                  const activeCount = getSiteActiveStudies(site.id).length;
                  const enrollRate = getSiteAvgEnrollmentRate(site.id);
                  return (
                    <button
                      key={site.id}
                      onClick={() => onSelectSite(site.id)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors",
                        selectedSiteId === site.id
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{site.name}</p>
                          <p className="text-[10px] text-muted-foreground">{activeCount} live</p>
                        </div>
                      </div>
                      <span className={cn(
                        "text-xs font-bold tabular-nums shrink-0 ml-2",
                        enrollRate >= 50 ? "text-state-enrolled" : "text-state-disqualified"
                      )}>
                        {enrollRate}%
                      </span>
                    </button>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          ))
        ) : (
          /* ── Studies by status ── */
          <>
            {[{ label: "Live Studies", studies: liveStudies }, { label: "Completed", studies: completedStudies }].map(group => (
              group.studies.length > 0 && (
                <Collapsible key={group.label} defaultOpen={group.label === "Live Studies"}>
                  <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2 group">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      {group.label}
                    </span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-0.5">
                    {group.studies.map(study => {
                      const { enrolled, target, rate } = getStudyEnrollment(study.id);
                      return (
                        <button
                          key={study.id}
                          onClick={() => onSelectStudy(study.id)}
                          className={cn(
                            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors",
                            selectedStudyId === study.id
                              ? "bg-primary/10 text-primary"
                              : "text-foreground hover:bg-muted"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">{study.protocol}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{study.therapeuticArea} · {study.siteIds.length} sites</p>
                          </div>
                          <span className={cn(
                            "text-xs font-bold tabular-nums shrink-0 ml-2",
                            rate >= 50 ? "text-state-enrolled" : "text-state-disqualified"
                          )}>
                            {rate}%
                          </span>
                        </button>
                      );
                    })}
                  </CollapsibleContent>
                </Collapsible>
              )
            ))}
          </>
        )}
      </div>
    </div>
  );
}
