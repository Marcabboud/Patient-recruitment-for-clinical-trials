import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Users, TrendingUp, XCircle, Clock, Building2, Copy, Loader2 } from "lucide-react";
import { croStudies, croStudySiteMetrics, croSites } from "@/data/croData";
import { useToast } from "@/hooks/use-toast";

interface Props {
  studyId: string;
  onNavigateToSite?: (siteId: string) => void;
}

export function StudyOverviewPage({ studyId, onNavigateToSite }: Props) {
  const { toast } = useToast();
  const study = croStudies.find(s => s.id === studyId)!;
  const allMetrics = croStudySiteMetrics.filter(m => m.studyId === studyId);

  const totalEnrolled = allMetrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = allMetrics.reduce((s, m) => s + m.target, 0);
  const totalReferred = allMetrics.reduce((s, m) => s + m.referred, 0);
  const overallRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const avgDisqual = allMetrics.length > 0 ? Math.round(allMetrics.reduce((s, m) => s + m.disqualRate, 0) / allMetrics.length) : 0;
  const avgScreening = allMetrics.length > 0 ? Math.round(allMetrics.reduce((s, m) => s + m.avgScreeningDays, 0) / allMetrics.length) : 0;
  const onTrackCount = allMetrics.filter(m => m.status === "on-track").length;

  // Funnel
  const totalPrescreened = allMetrics.reduce((s, m) => s + m.prescreened, 0);
  const totalScreened = allMetrics.reduce((s, m) => s + m.screened, 0);
  const funnelStages = [
    { label: "Referred", count: totalReferred },
    { label: "Pre-screened", count: totalPrescreened },
    { label: "Screened", count: totalScreened },
    { label: "Enrolled", count: totalEnrolled },
  ];
  const maxFunnel = Math.max(funnelStages[0].count, 1);
  const funnelColors = ["bg-state-new", "bg-state-engaged", "bg-state-visit", "bg-state-enrolled"];

  // Report
  const [context, setContext] = useState("");
  const [report, setReport] = useState("");
  const [generating, setGenerating] = useState(false);

  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      setReport(`Enrollment Status: ${study.name} (${study.protocol}) has enrolled ${totalEnrolled} of ${totalTarget} targeted participants across ${allMetrics.length} sites (${overallRate}% completion). ${onTrackCount} of ${allMetrics.length} sites are on track.\n\nPerformance Flags: Average disqualification rate is ${avgDisqual}%${avgDisqual > 15 ? ", above the target threshold" : ", within acceptable range"}. Average screening time is ${avgScreening} days. ${allMetrics.filter(m => m.status === "behind").length > 0 ? `${allMetrics.filter(m => m.status === "behind").length} site(s) are behind target and under review.` : "All sites are performing within expected parameters."} ${context ? `Sponsor note: ${context}` : ""}\n\nNext Steps: ${overallRate >= 50 ? "Continue current strategy. Monitoring visits scheduled per protocol." : "CRO recommends increased outreach at underperforming sites and an operational review to address enrollment barriers."}`);
      setGenerating(false);
    }, 1500);
  };

  const copy = () => {
    navigator.clipboard.writeText(report);
    toast({ title: "Report copied to clipboard" });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">{study.name}</h1>
          <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mt-1">
            <span className="font-semibold text-foreground">{study.protocol}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{study.therapeuticArea}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{study.phase}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{study.sponsor}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{allMetrics.length} participating sites</span>
          </div>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-semibold",
            study.status === "Live"
              ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
              : "border-border text-muted-foreground"
          )}
        >
          {study.status}
        </Badge>
      </div>

      {/* Overall metrics */}
      <div className="grid grid-cols-5 gap-3">
        <MetricCard icon={Users} label="Total Referred" value={String(totalReferred)} />
        <MetricCard icon={TrendingUp} label="Enrolled / Target" value={`${totalEnrolled} / ${totalTarget}`} />
        <MetricCard icon={TrendingUp} label="Enrollment Rate" value={`${overallRate}%`} />
        <MetricCard icon={XCircle} label="Avg Disqual Rate" value={`${avgDisqual}%`} />
        <MetricCard icon={Clock} label="Avg Screening" value={`${avgScreening}d`} />
      </div>

      {/* Overall progress */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span className="font-medium">Overall Enrollment Progress</span>
            <span className="font-bold text-foreground tabular-nums">{totalEnrolled} / {totalTarget} ({overallRate}%)</span>
          </div>
          <Progress value={overallRate} className={cn("h-3", overallRate < 40 && "[&>div]:bg-state-disqualified")} />
          <p className="text-[10px] text-muted-foreground mt-2">
            {onTrackCount} of {allMetrics.length} sites on track
          </p>
        </CardContent>
      </Card>

      {/* Per-site breakdown */}
      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">Performance by Site</h2>
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Site</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Country</th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Enrolled / Target</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground w-32">Progress</th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Disqual</th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Screening</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {allMetrics.map(m => {
                  const site = croSites.find(s => s.id === m.siteId);
                  if (!site) return null;
                  const pct = m.target > 0 ? Math.round((m.enrolled / m.target) * 100) : 0;
                  return (
                    <tr
                      key={m.siteId}
                      className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => onNavigateToSite?.(m.siteId)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="font-medium text-foreground hover:text-primary transition-colors">{site.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{site.country}</td>
                      <td className="px-4 py-3 text-center tabular-nums font-semibold">{m.enrolled} / {m.target}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Progress value={pct} className={cn("h-1.5 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                          <span className="text-xs font-bold tabular-nums text-foreground">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">{m.disqualRate}%</td>
                      <td className="px-4 py-3 text-center tabular-nums">{m.avgScreeningDays}d</td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant="outline" className={cn(
                          "text-[10px] font-semibold",
                          m.status === "on-track"
                            ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                            : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
                        )}>
                          {m.status === "on-track" ? "On Track" : "Behind"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Enrollment funnel */}
      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">Enrollment Funnel (All Sites)</h2>
        <Card>
          <CardContent className="p-5">
            <div className="space-y-2.5">
              {funnelStages.map((stage, i) => {
                const pct = (stage.count / maxFunnel) * 100;
                const dropoff = i > 0 && funnelStages[i - 1].count > 0
                  ? Math.round(((funnelStages[i - 1].count - stage.count) / funnelStages[i - 1].count) * 100)
                  : null;
                return (
                  <div key={stage.label} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground w-24 text-right">{stage.label}</span>
                    <div className="flex-1 h-7 bg-muted rounded-md overflow-hidden relative">
                      <div className={cn("h-full rounded-md", funnelColors[i])} style={{ width: `${pct}%` }} />
                      <span className="absolute inset-y-0 flex items-center pl-2 text-xs font-bold text-foreground">{stage.count}</span>
                    </div>
                    {dropoff !== null && (
                      <span className="text-[10px] text-state-disqualified font-semibold w-12 text-right">-{dropoff}%</span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report generation */}
      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">Generate Sponsor Report</h2>
        <Card>
          <CardContent className="p-5 space-y-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">Sponsor context or specific focus (optional)</p>
              <Textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="min-h-[60px] text-sm"
                placeholder="Add notes to shape the report..."
              />
            </div>
            <Button onClick={generate} disabled={generating} size="sm">
              {generating && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
              Generate Live Enrollment Update
            </Button>
            {report && (
              <div className="space-y-2">
                <div className="border border-border rounded-lg p-4 bg-muted/20 text-sm text-foreground whitespace-pre-line leading-relaxed">
                  {report}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm" onClick={copy}>
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Copy
                  </Button>
                  <span className="text-[10px] text-muted-foreground">Ready to share with sponsor</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <div>
            <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
            <p className="text-sm font-black text-foreground tabular-nums">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
