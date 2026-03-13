import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Calendar, TrendingUp, Building2 } from "lucide-react";
import { useAppState } from "@/context/AppContext";

const funnelData = [
  { label: "Referred", count: 192, color: "bg-state-new" },
  { label: "Screened", count: 108, color: "bg-state-engaged" },
  { label: "Eligible", count: 72, color: "bg-state-visit" },
  { label: "Enrolled", count: 37, color: "bg-state-enrolled" },
];

const sitePerformance = [
  { name: "Beirut Medical Center", enrolled: 18, disqualRate: 12, status: "on-track" as const },
  { name: "Mount Lebanon Hospital", enrolled: 6, disqualRate: 24, status: "behind" as const },
  { name: "Dubai Clinical Research Hub", enrolled: 22, disqualRate: 9, status: "on-track" as const },
  { name: "Riyadh University Hospital", enrolled: 10, disqualRate: 18, status: "behind" as const },
];

export function SponsorReport() {
  const { currentStudy } = useAppState();
  const maxFunnel = funnelData[0].count;
  const enrollmentRate = Math.round((37 / 100) * 100);
  const onTimeSites = sitePerformance.filter(s => s.status === "on-track").length;
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      {/* Report header */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Study Report</p>
        <h2 className="text-xl font-black text-foreground mb-2">{currentStudy.name}</h2>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{currentStudy.sponsor}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>Lebanon, UAE, Saudi Arabia</span>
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
                <p className="text-2xl font-black text-foreground tabular-nums">{onTimeSites} <span className="text-sm font-medium text-muted-foreground">/ {sitePerformance.length}</span></p>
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
                <p className="text-lg font-black text-foreground">Dec 2026</p>
                <p className="text-[10px] text-state-disqualified font-medium">~2 months behind</p>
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
          {sitePerformance.map((site, idx) => (
            <Card key={idx}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-semibold text-foreground">{site.name}</h4>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-semibold",
                      site.status === "on-track"
                        ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                        : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
                    )}
                  >
                    {site.status === "on-track" ? "On Track" : "Behind"}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Enrolled: <strong className="text-foreground">{site.enrolled}</strong></span>
                  <span>Disqual: <strong className="text-foreground">{site.disqualRate}%</strong></span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
