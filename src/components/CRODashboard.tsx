import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Building2, Users, XCircle } from "lucide-react";
import { studies, workflowBlocksByStudy } from "@/data/mockData";

interface SiteData {
  name: string;
  country: string;
  activeStudies: number;
  status: "on-track" | "behind";
  enrolled: number;
  target: number;
  referred: number;
  disqualRate: number;
  avgScreeningDays: number;
}

const sitesData: SiteData[] = [
  { name: "Beirut Medical Center", country: "Lebanon", activeStudies: 3, status: "on-track", enrolled: 18, target: 25, referred: 52, disqualRate: 12, avgScreeningDays: 8 },
  { name: "Mount Lebanon Hospital", country: "Lebanon", activeStudies: 2, status: "behind", enrolled: 6, target: 20, referred: 34, disqualRate: 24, avgScreeningDays: 14 },
  { name: "Dubai Clinical Research Hub", country: "UAE", activeStudies: 3, status: "on-track", enrolled: 22, target: 30, referred: 61, disqualRate: 9, avgScreeningDays: 6 },
  { name: "Riyadh University Hospital", country: "Saudi Arabia", activeStudies: 2, status: "behind", enrolled: 10, target: 25, referred: 45, disqualRate: 18, avgScreeningDays: 11 },
];

export function CRODashboard() {
  const [selectedProtocol, setSelectedProtocol] = useState("all");

  const protocols = [{ id: "all", label: "All Studies" }, ...studies.map(s => ({ id: s.id, label: s.protocol }))];

  // Compute top metrics
  const totalActiveSites = sitesData.length;
  const totalEnrolled = sitesData.reduce((s, site) => s + site.enrolled, 0);
  const totalTarget = sitesData.reduce((s, site) => s + site.target, 0);
  const avgDisqualRate = Math.round(sitesData.reduce((s, site) => s + site.disqualRate, 0) / sitesData.length);

  // Filter sites (in real app would filter by protocol assignment)
  const filteredSites = sitesData;

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      {/* Top metrics */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Active Sites</p>
                <p className="text-2xl font-black text-foreground tabular-nums">{totalActiveSites}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-state-enrolled-bg flex items-center justify-center">
                <Users className="h-5 w-5 text-state-enrolled" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Enrolled / Target</p>
                <p className="text-2xl font-black text-foreground tabular-nums">{totalEnrolled} <span className="text-sm font-medium text-muted-foreground">/ {totalTarget}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-state-disqualified-bg flex items-center justify-center">
                <XCircle className="h-5 w-5 text-state-disqualified" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Avg Disqualification Rate</p>
                <p className="text-2xl font-black text-foreground tabular-nums">{avgDisqualRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Protocol tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {protocols.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedProtocol(p.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
              selectedProtocol === p.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Site cards */}
      <div className="space-y-3">
        {filteredSites.map((site, idx) => {
          const pct = Math.round((site.enrolled / site.target) * 100);
          return (
            <Card key={idx}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{site.name}</h3>
                    <p className="text-xs text-muted-foreground">{site.country} · {site.activeStudies} active studies</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs font-semibold",
                      site.status === "on-track"
                        ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                        : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
                    )}
                  >
                    {site.status === "on-track" ? "On Track" : "Behind Target"}
                  </Badge>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                    <span>Enrollment Progress</span>
                    <span className="font-semibold text-foreground tabular-nums">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>

                <div className="grid grid-cols-4 gap-4 pt-2 border-t border-border">
                  <div>
                    <p className="text-xs text-muted-foreground">Enrolled</p>
                    <p className="text-sm font-bold text-foreground tabular-nums">{site.enrolled}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Referred</p>
                    <p className="text-sm font-bold text-foreground tabular-nums">{site.referred}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Disqual. Rate</p>
                    <p className="text-sm font-bold text-foreground tabular-nums">{site.disqualRate}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Screening</p>
                    <p className="text-sm font-bold text-foreground tabular-nums">{site.avgScreeningDays}d</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
