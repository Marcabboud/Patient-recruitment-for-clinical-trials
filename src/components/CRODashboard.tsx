import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Building2, Users, XCircle, Clock, TrendingUp, BarChart3 } from "lucide-react";
import { studies, sites, studySiteMetrics } from "@/data/mockData";

type TabId = string; // study id or "site-overview"

export function CRODashboard() {
  const [selectedTab, setSelectedTab] = useState<TabId>(studies[0].id);

  const tabs = [
    ...studies.map(s => ({ id: s.id, label: s.protocol })),
    { id: "site-overview", label: "Site Overview" },
  ];

  return (
    <div className="flex-1 overflow-auto p-6 space-y-6">
      {/* Study / overview tabs */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setSelectedTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
              selectedTab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {selectedTab === "site-overview" ? <SiteOverview /> : <StudyView studyId={selectedTab} />}
    </div>
  );
}

// ──────── Per-study view ────────

function StudyView({ studyId }: { studyId: string }) {
  const study = studies.find(s => s.id === studyId)!;
  const metrics = studySiteMetrics.filter(m => m.studyId === studyId);
  const participatingSites = metrics.map(m => sites.find(s => s.id === m.siteId)!);

  const totalReferred = metrics.reduce((s, m) => s + m.referred, 0);
  const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
  const enrollmentRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const avgDisqual = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + m.disqualRate, 0) / metrics.length) : 0;
  const avgScreening = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + m.avgScreeningDays, 0) / metrics.length) : 0;

  return (
    <div className="space-y-6">
      {/* Study header */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="text-lg font-black text-foreground">{study.name}</h2>
        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
          <span>{study.protocol}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{study.therapeuticArea}</span>
          <span className="text-muted-foreground/40">·</span>
          <span>{participatingSites.map(s => s.name).join(", ")}</span>
        </div>
      </div>

      {/* Metrics bar */}
      <div className="grid grid-cols-5 gap-4">
        <MetricCard icon={Users} label="Total Referred" value={String(totalReferred)} bgClass="bg-state-new-bg" iconClass="text-state-new" />
        <MetricCard icon={TrendingUp} label="Total Enrolled" value={`${totalEnrolled} / ${totalTarget}`} bgClass="bg-state-enrolled-bg" iconClass="text-state-enrolled" />
        <MetricCard icon={BarChart3} label="Enrollment Rate" value={`${enrollmentRate}%`} bgClass="bg-primary/10" iconClass="text-primary" />
        <MetricCard icon={XCircle} label="Avg Disqual Rate" value={`${avgDisqual}%`} bgClass="bg-state-disqualified-bg" iconClass="text-state-disqualified" />
        <MetricCard icon={Clock} label="Avg Screening" value={`${avgScreening}d`} bgClass="bg-state-engaged-bg" iconClass="text-state-engaged" />
      </div>

      {/* Site cards */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3">Site Performance</h3>
        <div className="space-y-3">
          {metrics.map((m) => {
            const site = sites.find(s => s.id === m.siteId)!;
            const pct = m.target > 0 ? Math.round((m.enrolled / m.target) * 100) : 0;
            return (
              <Card key={m.siteId}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">{site.name}</h4>
                      <p className="text-xs text-muted-foreground">{site.country}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Enrollment Progress</span>
                      <span className="font-semibold text-foreground tabular-nums">{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                  <div className="grid grid-cols-4 gap-4 pt-2 border-t border-border">
                    <Stat label="Enrolled" value={String(m.enrolled)} />
                    <Stat label="Referred" value={String(m.referred)} />
                    <Stat label="Disqual. Rate" value={`${m.disqualRate}%`} />
                    <Stat label="Avg Screening" value={`${m.avgScreeningDays}d`} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ──────── Site Overview (cross-study) ────────

function SiteOverview() {
  const siteStats = sites
    .map(site => {
      const siteMetrics = studySiteMetrics.filter(m => m.siteId === site.id);
      if (siteMetrics.length === 0) return null;
      const studyIds = [...new Set(siteMetrics.map(m => m.studyId))];
      const avgEnrollRate = Math.round(
        siteMetrics.reduce((s, m) => s + (m.target > 0 ? (m.enrolled / m.target) * 100 : 0), 0) / siteMetrics.length
      );
      const avgDisqual = Math.round(siteMetrics.reduce((s, m) => s + m.disqualRate, 0) / siteMetrics.length);
      return { site, totalStudies: studyIds.length, avgEnrollRate, avgDisqual };
    })
    .filter(Boolean) as { site: typeof sites[0]; totalStudies: number; avgEnrollRate: number; avgDisqual: number }[];

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="text-lg font-black text-foreground">Site Overview</h2>
        <p className="text-xs text-muted-foreground mt-1">Long-term performance across all studies</p>
      </div>
      <div className="space-y-3">
        {siteStats.map(({ site, totalStudies, avgEnrollRate, avgDisqual }) => (
          <Card key={site.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold text-foreground">{site.name}</h4>
                  <p className="text-xs text-muted-foreground">{site.country}</p>
                </div>
                <Badge variant="outline" className="text-xs font-semibold border-primary/30 bg-primary/10 text-primary">
                  {totalStudies} {totalStudies === 1 ? "study" : "studies"}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                <Stat label="Avg Enrollment Rate" value={`${avgEnrollRate}%`} />
                <Stat label="Avg Disqual Rate" value={`${avgDisqual}%`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ──────── Shared small components ────────

function MetricCard({ icon: Icon, label, value, bgClass, iconClass }: { icon: any; label: string; value: string; bgClass: string; iconClass: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center", bgClass)}>
            <Icon className={cn("h-4 w-4", iconClass)} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-muted-foreground leading-tight">{label}</p>
            <p className="text-lg font-black text-foreground tabular-nums">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: "on-track" | "behind" }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-semibold",
        status === "on-track"
          ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
          : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
      )}
    >
      {status === "on-track" ? "On Track" : "Behind Target"}
    </Badge>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-bold text-foreground tabular-nums">{value}</p>
    </div>
  );
}
