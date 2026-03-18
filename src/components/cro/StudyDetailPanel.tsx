import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Users, TrendingUp, XCircle, Clock, Copy, Loader2, Building2 } from "lucide-react";
import { croStudies, croStudySiteMetrics, croSites, getStudySiteComparison } from "@/data/croData";
import { useToast } from "@/hooks/use-toast";

interface Props {
  studyId: string;
  siteId: string;
  fullPage?: boolean;
}

type TabId = "overview" | "funnel" | "team" | "report";

const tabDefs: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "funnel", label: "Enrollment Funnel" },
  { id: "team", label: "Team" },
  { id: "report", label: "Report" },
];

export function StudyDetailPanel({ studyId, siteId, fullPage }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const study = croStudies.find(s => s.id === studyId)!;
  const metrics = croStudySiteMetrics.find(m => m.studyId === studyId && m.siteId === siteId)!;

  return (
    <div className="space-y-5">
      {/* Panel header */}
      <div>
        <h1 className={cn(fullPage ? "text-xl font-black text-foreground" : "text-sm font-bold text-foreground")}>
          {study.name}
        </h1>
        <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mt-1">
          <span className="font-semibold text-foreground">{study.protocol}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.therapeuticArea}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.phase}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.startDate}</span>
          <Badge variant="outline" className={cn(
            "text-[10px] font-semibold ml-1",
            study.status === "Live"
              ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
              : "border-border text-muted-foreground"
          )}>
            {study.status}
          </Badge>
        </div>

        {/* Clear site context banner */}
        {(() => {
          const currentSite = croSites.find(s => s.id === siteId);
          const isMultiSite = study.siteIds.length > 1;
          const otherSites = study.siteIds
            .filter((id: string) => id !== siteId)
            .map((id: string) => croSites.find(s => s.id === id))
            .filter(Boolean);
          return (
            <div className={cn(
              "mt-3 rounded-lg border px-4 py-3",
              "border-primary/20 bg-primary/5"
            )}>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Viewing {currentSite?.name}'s participation
                </p>
              </div>
              {isMultiSite && (
                <p className="text-xs text-muted-foreground mt-1 ml-6">
                  This study runs across {study.siteIds.length} sites. Also participating: {otherSites.map((s: any) => `${s.name} (${s.country})`).join(", ")}.
                  Cross-site comparison is available in the Overview tab below.
                </p>
              )}
            </div>
          );
        })()}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {tabDefs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-3 py-2 text-xs font-medium transition-colors border-b-2 -mb-px",
              activeTab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <StudyOverview studyId={studyId} siteId={siteId} metrics={metrics} study={study} />}
      {activeTab === "funnel" && <StudyFunnel metrics={metrics} />}
      {activeTab === "team" && <StudyTeam studyId={studyId} siteId={siteId} metrics={metrics} />}
      {activeTab === "report" && <StudyReport studyId={studyId} siteId={siteId} study={study} metrics={metrics} />}
    </div>
  );
}

// ──────── Study Tab 1: Overview ────────

function StudyOverview({ studyId, siteId, metrics, study }: { studyId: string; siteId: string; metrics: any; study: any }) {
  const pct = metrics.target > 0 ? Math.round((metrics.enrolled / metrics.target) * 100) : 0;
  const comparison = getStudySiteComparison(studyId);
  const multiSite = comparison.length > 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3">
        <MiniMetric icon={Users} label="Total Referred" value={String(metrics.referred)} />
        <MiniMetric icon={TrendingUp} label="Enrolled vs Target" value={`${metrics.enrolled}/${metrics.target}`} />
        <MiniMetric icon={XCircle} label="Disqual Rate" value={`${metrics.disqualRate}%`} />
        <MiniMetric icon={Clock} label="Avg Screening" value={`${metrics.avgScreeningDays}d`} />
      </div>

      {/* Progress bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span>Enrollment Progress</span>
            <span className="font-bold text-foreground tabular-nums">{pct}%</span>
          </div>
          <Progress value={pct} className={cn("h-2.5", pct < 40 && "[&>div]:bg-state-disqualified")} />
        </CardContent>
      </Card>

      {/* Multi-site comparison */}
      {multiSite && (
        <Card>
          <CardContent className="p-4">
            <h4 className="text-xs font-bold text-foreground mb-3">Cross-Site Comparison</h4>
            <div className="grid grid-cols-3 gap-3">
              {comparison.map(c => {
                const site = croSites.find(s => s.id === c.siteId);
                const rate = c.target > 0 ? Math.round((c.enrolled / c.target) * 100) : 0;
                const isCurrent = c.siteId === siteId;
                return (
                  <div key={c.siteId} className={cn("p-3 rounded-lg border", isCurrent ? "border-primary/30 bg-primary/5" : "border-border")}>
                    <p className={cn("text-xs font-medium truncate", isCurrent ? "text-primary" : "text-foreground")}>{site?.name}</p>
                    <p className="text-sm font-bold tabular-nums text-foreground mt-1">{c.enrolled}/{c.target}</p>
                    <p className={cn("text-xs font-bold tabular-nums", rate >= 50 ? "text-state-enrolled" : "text-state-disqualified")}>{rate}%</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ──────── Study Tab 2: Enrollment Funnel ────────

function StudyFunnel({ metrics }: { metrics: any }) {
  const stages = [
    { label: "Referred", count: metrics.referred },
    { label: "Pre-screened", count: metrics.prescreened },
    { label: "Screened", count: metrics.screened },
    { label: "Enrolled", count: metrics.enrolled },
  ];
  const max = Math.max(stages[0].count, 1);
  const colors = ["bg-state-new", "bg-state-engaged", "bg-state-visit", "bg-state-enrolled"];

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5">
          <h4 className="text-xs font-bold text-foreground mb-4">Enrollment Funnel</h4>
          <div className="space-y-2.5">
            {stages.map((stage, i) => {
              const pct = (stage.count / max) * 100;
              const dropoff = i > 0 && stages[i - 1].count > 0
                ? Math.round(((stages[i - 1].count - stage.count) / stages[i - 1].count) * 100)
                : null;
              return (
                <div key={stage.label} className="flex items-center gap-3">
                  <span className="text-xs font-medium text-muted-foreground w-24 text-right">{stage.label}</span>
                  <div className="flex-1 h-7 bg-muted rounded-md overflow-hidden relative">
                    <div className={cn("h-full rounded-md", colors[i])} style={{ width: `${pct}%` }} />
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

      {/* Disqualification Reasons */}
      {metrics.disqualReasons && metrics.disqualReasons.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <h4 className="text-xs font-bold text-foreground mb-3">Disqualification Reasons</h4>
            <div className="space-y-2">
              {(() => {
                const totalDq = metrics.disqualReasons.reduce((s: number, r: any) => s + r.count, 0);
                return metrics.disqualReasons.map((r: any) => {
                  const pct = totalDq > 0 ? Math.round((r.count / totalDq) * 100) : 0;
                  return (
                    <div key={r.reason} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-28 text-right">{r.reason}</span>
                      <div className="flex-1 h-4 bg-muted rounded-sm overflow-hidden">
                        <div className="h-full bg-state-disqualified/60 rounded-sm" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-foreground tabular-nums w-8">{r.count}</span>
                    </div>
                  );
                });
              })()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ──────── Study Tab 3: Team ────────

function StudyTeam({ studyId, siteId, metrics }: { studyId: string; siteId: string; metrics: any }) {
  const site = croSites.find(s => s.id === siteId)!;
  const siteTeam = [site.pi, site.rc, ...metrics.subInvestigators];
  const croTeam = metrics.croTeam;

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <CardContent className="p-4">
          <h4 className="text-xs font-bold text-foreground mb-3">Site Team</h4>
          <div className="space-y-3">
            {siteTeam.map((member: any, i: number) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0", member.color)}>
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{member.name}</p>
                  <p className="text-[10px] text-muted-foreground">{member.role}</p>
                  <a href={`mailto:${member.email}`} className="text-[10px] text-primary hover:underline">{member.email}</a>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <h4 className="text-xs font-bold text-foreground mb-3">CRO Team</h4>
          <div className="space-y-3">
            {croTeam.map((member: any, i: number) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0", member.color)}>
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-medium text-foreground truncate">{member.name}</p>
                    <Badge variant="outline" className="text-[8px] font-bold px-1 py-0 h-3.5 border-primary/30 text-primary">CRO</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{member.role}</p>
                  <a href={`mailto:${member.email}`} className="text-[10px] text-primary hover:underline">{member.email}</a>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──────── Study Tab 4: Report ────────

function StudyReport({ studyId, siteId, study, metrics }: { studyId: string; siteId: string; study: any; metrics: any }) {
  const { toast } = useToast();
  const [context, setContext] = useState("");
  const [report, setReport] = useState("");
  const [generating, setGenerating] = useState(false);
  const site = croSites.find(s => s.id === siteId)!;

  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      const pct = metrics.target > 0 ? Math.round((metrics.enrolled / metrics.target) * 100) : 0;
      const text = `Enrollment Status: ${site.name} has enrolled ${metrics.enrolled} of ${metrics.target} targeted participants for ${study.protocol} (${pct}% completion). ${pct >= 50 ? "The site is progressing at a pace consistent with the original timeline." : "The site is currently behind the projected enrollment pace."} Average screening time is ${metrics.avgScreeningDays} days with ${metrics.referred} total referrals to date.\n\nPerformance Flags: Disqualification rate stands at ${metrics.disqualRate}%${metrics.disqualRate > 15 ? ", which is above the acceptable threshold and warrants attention" : ", within acceptable range"}. ${metrics.avgScreeningDays > 10 ? "Screening time is longer than the network average, which may indicate process bottlenecks." : "Screening time is within expected parameters."} ${context ? `Additional context noted: ${context}` : ""}\n\nNext Steps: ${pct >= 50 ? "Continue current enrollment strategy. Next monitoring visit scheduled per protocol timeline. No corrective actions required." : "The CRO recommends increasing referral outreach and conducting an operational review to identify and address enrollment barriers. An interim monitoring visit has been proposed to assess site readiness and protocol compliance."}`;
      setReport(text);
      setGenerating(false);
    }, 1500);
  };

  const copy = () => {
    navigator.clipboard.writeText(report);
    toast({ title: "Report copied to clipboard" });
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Report Type</p>
        <p className="text-sm font-semibold text-foreground">Live Enrollment Update — {study.protocol} at {site.name}</p>
      </div>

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
        Generate
      </Button>

      {report && (
        <div className="space-y-2">
          <div className="border border-border rounded-lg p-4 bg-card text-sm text-foreground whitespace-pre-line leading-relaxed">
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
    </div>
  );
}

// ──────── Shared ────────

function MiniMetric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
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
