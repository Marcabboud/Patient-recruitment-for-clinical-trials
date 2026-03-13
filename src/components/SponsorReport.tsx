import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Calendar, TrendingUp, Building2 } from "lucide-react";
import { studies, sites, studySiteMetrics } from "@/data/mockData";

const estimatedCompletions: Record<string, { date: string; note: string | null }> = {
  "study-1": { date: "Dec 2026", note: null },
  "study-2": { date: "Mar 2027", note: "~2 months behind" },
  "study-3": { date: "Sep 2027", note: "~4 months behind" },
};

export function SponsorReport() {
  const [selectedStudyId, setSelectedStudyId] = useState(studies[0].id);
  const study = studies.find(s => s.id === selectedStudyId)!;
  const metrics = studySiteMetrics.filter(m => m.studyId === selectedStudyId);
  const participatingSites = metrics.map(m => ({ ...sites.find(s => s.id === m.siteId)!, metrics: m }));
  const countries = [...new Set(participatingSites.map(s => s.country))].join(", ");

  const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
  const totalReferred = metrics.reduce((s, m) => s + m.referred, 0);
  const totalScreened = metrics.reduce((s, m) => s + m.screened, 0);
  const totalEligible = metrics.reduce((s, m) => s + m.eligible, 0);
  const enrollmentRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const onTimeSites = metrics.filter(m => m.status === "on-track").length;
  const completion = estimatedCompletions[selectedStudyId] || { date: "TBD", note: null };
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const funnelData = [
    { label: "Referred", count: totalReferred, color: "bg-state-new" },
    { label: "Screened", count: totalScreened, color: "bg-state-engaged" },
    { label: "Eligible", count: totalEligible, color: "bg-state-visit" },
    { label: "Enrolled", count: totalEnrolled, color: "bg-state-enrolled" },
  ];
  const maxFunnel = Math.max(funnelData[0].count, 1);

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      {/* Study selector tabs */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {studies.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedStudyId(s.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
              selectedStudyId === s.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {s.protocol}
          </button>
        ))}
      </div>

      {/* Report header */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Study Report</p>
        <h2 className="text-xl font-black text-foreground mb-2">{study.name}</h2>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{study.protocol}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.sponsor}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.therapeuticArea}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{countries}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>Sites: {participatingSites.map(s => s.name).join(", ")}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>Generated {today}</span>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-state-enrolled-bg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-state-enrolled" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Enrollment Rate</p>
                <p className="text-2xl font-black text-foreground tabular-nums">{enrollmentRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">On-Time Sites</p>
                <p className="text-2xl font-black text-foreground tabular-nums">{onTimeSites} <span className="text-sm font-medium text-muted-foreground">/ {metrics.length}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-state-engaged-bg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-state-engaged" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Est. Completion</p>
                <p className="text-lg font-black text-foreground">{completion.date}</p>
                {completion.note && <p className="text-[10px] text-state-disqualified font-medium">{completion.note}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enrollment funnel */}
      <Card>
        <CardContent className="p-5">
          <h3 className="text-sm font-bold text-foreground mb-4">Enrollment Funnel</h3>
          <div className="space-y-3">
            {funnelData.map((stage) => {
              const pct = (stage.count / maxFunnel) * 100;
              return (
                <div key={stage.label} className="flex items-center gap-3">
                  <span className="text-xs font-medium text-muted-foreground w-20 text-right">{stage.label}</span>
                  <div className="flex-1 h-8 bg-muted rounded-md overflow-hidden relative">
                    <div
                      className={cn("h-full rounded-md transition-all", stage.color)}
                      style={{ width: `${pct}%` }}
                    />
                    <span className="absolute inset-y-0 flex items-center pl-2 text-xs font-bold text-foreground" style={{ left: `${Math.min(pct, 90)}%` }}>
                      {stage.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Site performance grid */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3">Site Performance</h3>
        <div className="grid grid-cols-2 gap-3">
          {participatingSites.map((ps) => (
            <Card key={ps.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-semibold text-foreground">{ps.name}</h4>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-semibold",
                      ps.metrics.status === "on-track"
                        ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                        : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
                    )}
                  >
                    {ps.metrics.status === "on-track" ? "On Track" : "Behind"}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Enrolled: <strong className="text-foreground">{ps.metrics.enrolled}</strong></span>
                  <span>Disqual: <strong className="text-foreground">{ps.metrics.disqualRate}%</strong></span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
