import { cn } from "@/lib/utils";
import { Building2, ChevronDown, LayoutDashboard } from "lucide-react";
import { croSites, getSiteActiveStudies, getSiteAvgEnrollmentRate } from "@/data/croData";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface CROSidebarProps {
  selectedSiteId: string | null;
  onSelectSite: (siteId: string | null) => void;
}

export function CROSidebar({ selectedSiteId, onSelectSite }: CROSidebarProps) {
  // Group sites by country, sorted by number of active sites descending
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

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col shrink-0 overflow-y-auto">
      {/* Portfolio Overview */}
      <div className="p-3 border-b border-border">
        <button
          onClick={() => onSelectSite(null)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            selectedSiteId === null
              ? "bg-primary/10 text-primary"
              : "text-foreground hover:bg-muted"
          )}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          Portfolio Overview
        </button>
      </div>

      {/* Sites by country */}
      <div className="flex-1 p-3 space-y-1">
        {sortedCountries.map(({ country, sites }) => (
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
        ))}
      </div>
    </div>
  );
}
