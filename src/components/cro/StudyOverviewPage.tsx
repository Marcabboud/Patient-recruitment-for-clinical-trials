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

type TabId = "overview" | "sites" | "enrollment" | "team" | "report";

const tabs: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "sites", label: "Sites" },
  { id: "enrollment", label: "Enrollment Funnel" },
  { id: "team", label: "Team" },
  { id: "report", label: "Report" },
];

export function StudyOverviewPage({ studyId, onNavigateToSite }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const study = croStudies.find(s => s.id === studyId)!;
  const allMetrics = croStudySiteMetrics.filter(m => m.studyId === studyId);

  const totalEnrolled = allMetrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = allMetrics.reduce((s, m) => s + m.target, 0);
  const totalReferred = allMetrics.reduce((s, m) => s + m.referred, 0);
  const overallRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const avgDisqual = allMetrics.length > 0 ? Math.round(allMetrics.reduce((s, m) => s + m.disqualRate, 0) / allMetrics.length) : 0;
  const avgScreening = allMetrics.length > 0 ? Math.round(allMetrics.reduce((s, m) => s + m.avgScreeningDays, 0) / allMetrics.length) : 0;
  const onTrackCount = allMetrics.filter(m => m.status === "on-track").length;

  return (
    <div className="p-6 space-y-5">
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

      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
              activeTab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "overview" && (
        <OverviewContent
          totalReferred={totalReferred}
          totalEnrolled={totalEnrolled}
          totalTarget={totalTarget}
          overallRate={overallRate}
          avgDisqual={avgDisqual}
          avgScreening={avgScreening}
          onTrackCount={onTrackCount}
          siteCount={allMetrics.length}
        />
      )}
      {activeTab === "sites" && (
        <SitesContent allMetrics={allMetrics} onNavigateToSite={onNavigateToSite} />
      )}
      {activeTab === "enrollment" && (
        <EnrollmentContent allMetrics={allMetrics} />
      )}
      {activeTab === "team" && (
        <TeamContent allMetrics={allMetrics} />
      )}
      {activeTab === "report" && (
        <ReportContent
          study={study}
          totalEnrolled={totalEnrolled}
          totalTarget={totalTarget}
          overallRate={overallRate}
          avgDisqual={avgDisqual}
          avgScreening={avgScreening}
          onTrackCount={onTrackCount}
          siteCount={allMetrics.length}
        />
      )}
    </div>
  );
}

// ──── Tab: Overview ────

function OverviewContent({ totalReferred, totalEnrolled, totalTarget, overallRate, avgDisqual, avgScreening, onTrackCount, siteCount }: any) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-5 gap-3">
        <MetricCard icon={Users} label="Total Referred" value={String(totalReferred)} />
        <MetricCard icon={TrendingUp} label="Enrolled / Target" value={`${totalEnrolled} / ${totalTarget}`} />
        <MetricCard icon={TrendingUp} label="Enrollment Rate" value={`${overallRate}%`} />
        <MetricCard icon={XCircle} label="Avg Disqual Rate" value={`${avgDisqual}%`} />
        <MetricCard icon={Clock} label="Avg Screening" value={`${avgScreening}d`} />
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span className="font-medium">Overall Enrollment Progress</span>
            <span className="font-bold text-foreground tabular-nums">{totalEnrolled} / {totalTarget} ({overallRate}%)</span>
          </div>
          <Progress value={overallRate} className={cn("h-3", overallRate < 40 && "[&>div]:bg-state-disqualified")} />
          <p className="text-[10px] text-muted-foreground mt-2">
            {onTrackCount} of {siteCount} sites on track
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ──── Tab: Sites ────

function SitesContent({ allMetrics, onNavigateToSite }: { allMetrics: any[]; onNavigateToSite?: (id: string) => void }) {
  return (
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
  );
}

// ──── Tab: Enrollment Funnel ────

function EnrollmentContent({ allMetrics }: { allMetrics: any[] }) {
  const totalReferred = allMetrics.reduce((s: number, m: any) => s + m.referred, 0);
  const totalPrescreened = allMetrics.reduce((s: number, m: any) => s + m.prescreened, 0);
  const totalScreened = allMetrics.reduce((s: number, m: any) => s + m.screened, 0);
  const totalEnrolled = allMetrics.reduce((s: number, m: any) => s + m.enrolled, 0);

  const funnelStages = [
    { label: "Referred", count: totalReferred },
    { label: "Pre-screened", count: totalPrescreened },
    { label: "Screened", count: totalScreened },
    { label: "Enrolled", count: totalEnrolled },
  ];
  const maxFunnel = Math.max(funnelStages[0].count, 1);
  const funnelColors = ["bg-state-new", "bg-state-engaged", "bg-state-visit", "bg-state-enrolled"];

  // Aggregate disqual reasons
  const reasonMap = new Map<string, number>();
  allMetrics.forEach((m: any) => {
    m.disqualReasons?.forEach((r: any) => {
      reasonMap.set(r.reason, (reasonMap.get(r.reason) || 0) + r.count);
    });
  });
  const reasons = [...reasonMap.entries()].sort((a, b) => b[1] - a[1]);
  const totalDq = reasons.reduce((s, [, c]) => s + c, 0);

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="p-5">
          <h3 className="text-xs font-bold text-foreground mb-4">Enrollment Funnel (All Sites)</h3>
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

      {reasons.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <h3 className="text-xs font-bold text-foreground mb-3">Disqualification Reasons (All Sites)</h3>
            <div className="space-y-2">
              {reasons.map(([reason, count]) => {
                const pct = totalDq > 0 ? Math.round((count / totalDq) * 100) : 0;
                return (
                  <div key={reason} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 text-right">{reason}</span>
                    <div className="flex-1 h-4 bg-muted rounded-sm overflow-hidden">
                      <div className="h-full bg-state-disqualified/60 rounded-sm" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-foreground tabular-nums w-8">{count}</span>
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

// ──── Tab: Team ────

function TeamContent({ allMetrics }: { allMetrics: any[] }) {
  // Gather unique CRO team across all sites
  const croTeamMap = new Map<string, any>();
  allMetrics.forEach((m: any) => {
    m.croTeam?.forEach((t: any) => {
      if (!croTeamMap.has(t.email)) croTeamMap.set(t.email, { ...t, sites: [] });
      const site = croSites.find(s => s.id === m.siteId);
      if (site) croTeamMap.get(t.email)!.sites.push(site.name);
    });
  });
  const croTeam = [...croTeamMap.values()];

  return (
    <div className="space-y-5">
      {/* Per-site teams */}
      {allMetrics.map((m: any) => {
        const site = croSites.find(s => s.id === m.siteId);
        if (!site) return null;
        const siteTeam = [site.pi, site.rc, ...(m.subInvestigators || [])];
        return (
          <Card key={m.siteId}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                <h4 className="text-xs font-bold text-foreground">{site.name} — Site Team</h4>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {siteTeam.map((member: any, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-bold text-primary-foreground shrink-0", member.color)}>
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{member.name}</p>
                      <p className="text-[10px] text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* CRO team summary */}
      <Card>
        <CardContent className="p-4">
          <h4 className="text-xs font-bold text-foreground mb-3">CRO Team</h4>
          <div className="grid grid-cols-3 gap-3">
            {croTeam.map((member: any, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-bold text-primary-foreground shrink-0", member.color)}>
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-medium text-foreground truncate">{member.name}</p>
                    <Badge variant="outline" className="text-[8px] font-bold px-1 py-0 h-3.5 border-primary/30 text-primary">CRO</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──── Tab: Report ────

function ReportContent({ study, totalEnrolled, totalTarget, overallRate, avgDisqual, avgScreening, onTrackCount, siteCount }: any) {
  const { toast } = useToast();
  const [context, setContext] = useState("");
  const [report, setReport] = useState("");
  const [generating, setGenerating] = useState(false);

  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      setReport(`Enrollment Status: ${study.name} (${study.protocol}) has enrolled ${totalEnrolled} of ${totalTarget} targeted participants across ${siteCount} sites (${overallRate}% completion). ${onTrackCount} of ${siteCount} sites are on track.\n\nPerformance Flags: Average disqualification rate is ${avgDisqual}%${avgDisqual > 15 ? ", above the target threshold" : ", within acceptable range"}. Average screening time is ${avgScreening} days. ${context ? `Sponsor note: ${context}` : ""}\n\nNext Steps: ${overallRate >= 50 ? "Continue current strategy. Monitoring visits scheduled per protocol." : "CRO recommends increased outreach at underperforming sites and an operational review to address enrollment barriers."}`);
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
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Sponsor context or specific focus (optional)</p>
        <Textarea value={context} onChange={(e) => setContext(e.target.value)} className="min-h-[60px] text-sm" placeholder="Add notes to shape the report..." />
      </div>
      <Button onClick={generate} disabled={generating} size="sm">
        {generating && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
        Generate Live Enrollment Update
      </Button>
      {report && (
        <div className="space-y-2">
          <div className="border border-border rounded-lg p-4 bg-muted/20 text-sm text-foreground whitespace-pre-line leading-relaxed">{report}</div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={copy}><Copy className="h-3.5 w-3.5 mr-1.5" />Copy</Button>
            <span className="text-[10px] text-muted-foreground">Ready to share with sponsor</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ──── Shared ────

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
