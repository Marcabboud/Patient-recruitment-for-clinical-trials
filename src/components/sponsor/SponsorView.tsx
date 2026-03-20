import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FileText, Eye, DollarSign, TrendingUp, Users, Building2, Calendar, Target, Clock } from "lucide-react";
import { croStudies, croSites, croStudySiteMetrics, sharedReports, getSponsorStudies } from "@/data/croData";

const sponsorNames: Record<string, string> = {
  "sponsor-meridian": "Meridian Therapeutics",
  "sponsor-cardium": "Cardium Pharma",
  "sponsor-respira": "Respira Labs",
  "sponsor-novacure": "NovaCure Biologics",
  "sponsor-cerebral": "Cerebral Sciences",
};

const studyBudgets: Record<string, { totalBudget: number; spent: number; perPatientCost: number; screeningCost: number; siteFees: number; overheadCost: number }> = {
  "study-1": { totalBudget: 480000, spent: 256000, perPatientCost: 8000, screeningCost: 52000, siteFees: 145000, overheadCost: 59000 },
  "study-2": { totalBudget: 720000, spent: 412000, perPatientCost: 12000, screeningCost: 88000, siteFees: 220000, overheadCost: 104000 },
  "study-3": { totalBudget: 200000, spent: 48000, perPatientCost: 10000, screeningCost: 18000, siteFees: 22000, overheadCost: 8000 },
  "study-4": { totalBudget: 960000, spent: 912000, perPatientCost: 16000, screeningCost: 120000, siteFees: 540000, overheadCost: 252000 },
  "study-5": { totalBudget: 540000, spent: 498000, perPatientCost: 12000, screeningCost: 78000, siteFees: 310000, overheadCost: 110000 },
  "study-6": { totalBudget: 600000, spent: 275000, perPatientCost: 11000, screeningCost: 65000, siteFees: 148000, overheadCost: 62000 },
};

type SponsorTab = "overview" | "sites" | "funnel" | "completion" | "reports";

const sponsorTabs: { id: SponsorTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "sites", label: "Site Performance" },
  { id: "funnel", label: "Enrollment Funnel" },
  { id: "completion", label: "Est. Completion" },
  { id: "reports", label: "Reports" },
];

const DEMO_SPONSOR_ID = "sponsor-meridian";

export function SponsorView() {
  const allSponsors = [...new Set(croStudies.map(s => s.sponsorId))];
  const [activeSponsorId, setActiveSponsorId] = useState(DEMO_SPONSOR_ID);
  const studies = getSponsorStudies(activeSponsorId);
  const [selectedStudyId, setSelectedStudyId] = useState(studies[0]?.id || "");
  const [activeTab, setActiveTab] = useState<SponsorTab>("overview");

  const handleSponsorChange = (id: string) => {
    setActiveSponsorId(id);
    const s = getSponsorStudies(id);
    setSelectedStudyId(s[0]?.id || "");
    setActiveTab("overview");
  };

  const study = croStudies.find(s => s.id === selectedStudyId);
  if (!study) return <div className="flex-1 p-12 text-center text-muted-foreground">No studies available</div>;

  const metrics = croStudySiteMetrics.filter(m => m.studyId === selectedStudyId);
  const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
  const enrollmentRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const budget = studyBudgets[selectedStudyId] || { totalBudget: 0, spent: 0, perPatientCost: 0, screeningCost: 0, siteFees: 0, overheadCost: 0 };

  const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-8 py-8 space-y-6">
        {/* Sponsor selector */}
        <div className="flex items-center gap-2 text-xs">
          {allSponsors.map(sId => (
            <button
              key={sId}
              onClick={() => handleSponsorChange(sId)}
              className={cn(
                "px-3 py-1.5 rounded-full font-medium transition-colors",
                activeSponsorId === sId
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {sponsorNames[sId] || sId}
            </button>
          ))}
        </div>

        {/* Study selector */}
        {studies.length > 1 && (
          <div className="flex items-center gap-1 border-b border-border">
            {studies.map(s => (
              <button
                key={s.id}
                onClick={() => { setSelectedStudyId(s.id); setActiveTab("overview"); }}
                className={cn(
                  "px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
                  selectedStudyId === s.id
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {s.protocol}
              </button>
            ))}
          </div>
        )}

        {/* Study header */}
        <div>
          <h1 className="text-2xl font-black text-foreground">{study.name}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span>{study.protocol}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{study.therapeuticArea}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{study.phase}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{metrics.length} sites</span>
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold ml-1",
                study.status === "Live"
                  ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                  : "border-border text-muted-foreground"
              )}
            >
              {study.status}
            </Badge>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
          {sponsorTabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
                activeTab === t.id
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "overview" && (
          <SponsorOverview
            study={study}
            metrics={metrics}
            totalEnrolled={totalEnrolled}
            totalTarget={totalTarget}
            enrollmentRate={enrollmentRate}
            budget={budget}
            fmt={fmt}
          />
        )}
        {activeTab === "sites" && (
          <SponsorSitePerformance metrics={metrics} />
        )}
        {activeTab === "funnel" && (
          <SponsorFunnel metrics={metrics} />
        )}
        {activeTab === "completion" && (
          <SponsorCompletion
            study={study}
            totalEnrolled={totalEnrolled}
            totalTarget={totalTarget}
            enrollmentRate={enrollmentRate}
            metrics={metrics}
          />
        )}
        {activeTab === "reports" && (
          <SponsorReports sponsorId={activeSponsorId} />
        )}
      </div>
    </div>
  );
}

// ──── Overview ────

function SponsorOverview({ study, metrics, totalEnrolled, totalTarget, enrollmentRate, budget, fmt }: any) {
  const onTrackCount = metrics.filter((m: any) => m.status === "on-track").length;
  const budgetUsed = budget.totalBudget > 0 ? Math.round((budget.spent / budget.totalBudget) * 100) : 0;
  const costPerEnrolled = totalEnrolled > 0 ? Math.round(budget.spent / totalEnrolled) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-5">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Enrollment</p>
            </div>
            <p className="text-3xl font-black text-foreground tabular-nums">
              {totalEnrolled} <span className="text-lg font-medium text-muted-foreground">/ {totalTarget}</span>
            </p>
            <Progress value={enrollmentRate} className={cn("h-2 mt-3", enrollmentRate < 40 && "[&>div]:bg-state-disqualified")} />
            <p className="text-xs text-muted-foreground mt-2">{enrollmentRate}% complete · {onTrackCount}/{metrics.length} sites on track</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Budget Utilization</p>
            </div>
            <p className="text-3xl font-black text-foreground tabular-nums">
              {fmt(budget.spent)} <span className="text-lg font-medium text-muted-foreground">/ {fmt(budget.totalBudget)}</span>
            </p>
            <Progress value={budgetUsed} className={cn("h-2 mt-3", budgetUsed > 90 && "[&>div]:bg-state-disqualified")} />
            <p className="text-xs text-muted-foreground mt-2">{budgetUsed}% used</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Cost Efficiency</p>
            </div>
            <p className="text-3xl font-black text-foreground tabular-nums">{fmt(costPerEnrolled)}</p>
            <p className="text-xs text-muted-foreground mt-1">cost per enrolled patient</p>
            <p className="text-xs text-muted-foreground mt-2">Budgeted: {fmt(budget.perPatientCost)} per patient</p>
          </CardContent>
        </Card>
      </div>

      {/* Spend breakdown */}
      <Card>
        <CardContent className="p-5">
          <h3 className="text-xs font-bold text-foreground mb-3">Spend Breakdown</h3>
          <div className="space-y-3">
            {[
              { label: "Site Fees", amount: budget.siteFees },
              { label: "Screening & Lab", amount: budget.screeningCost },
              { label: "Overhead & Management", amount: budget.overheadCost },
            ].map((item: any) => {
              const pct = budget.spent > 0 ? Math.round((item.amount / budget.spent) * 100) : 0;
              return (
                <div key={item.label} className="flex items-center gap-4">
                  <span className="text-xs font-medium text-muted-foreground w-40">{item.label}</span>
                  <div className="flex-1 h-5 bg-muted rounded overflow-hidden relative">
                    <div className="h-full bg-primary/60 rounded" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-bold text-foreground tabular-nums w-16 text-right">{fmt(item.amount)}</span>
                  <span className="text-[10px] text-muted-foreground tabular-nums w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──── Site Performance ────

function SponsorSitePerformance({ metrics }: { metrics: any[] }) {
  const participatingSites = metrics.map((m: any) => ({ ...croSites.find(s => s.id === m.siteId)!, metrics: m }));

  return (
    <Card>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Site</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Country</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Enrolled / Target</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground w-32">Progress</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Screen Fail</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Screening Time</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Velocity</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {participatingSites.map((ps: any) => {
              const pct = ps.metrics.target > 0 ? Math.round((ps.metrics.enrolled / ps.metrics.target) * 100) : 0;
              const velocity = ps.metrics.referred > 0 ? Math.round((ps.metrics.enrolled / ps.metrics.referred) * 100) : 0;
              return (
                <tr key={ps.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">{ps.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">{ps.country}</td>
                  <td className="px-5 py-3.5 text-center tabular-nums font-semibold">{ps.metrics.enrolled} / {ps.metrics.target}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Progress value={pct} className={cn("h-1.5 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                      <span className="text-xs font-bold tabular-nums">{pct}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-center tabular-nums">{ps.metrics.disqualRate}%</td>
                  <td className="px-5 py-3.5 text-center tabular-nums">{ps.metrics.avgScreeningDays}d</td>
                  <td className="px-5 py-3.5 text-center tabular-nums">{velocity}%</td>
                  <td className="px-5 py-3.5 text-right">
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

// ──── Enrollment Funnel ────

function SponsorFunnel({ metrics }: { metrics: any[] }) {
  const totalReferred = metrics.reduce((s: number, m: any) => s + m.referred, 0);
  const totalPrescreened = metrics.reduce((s: number, m: any) => s + m.prescreened, 0);
  const totalScreened = metrics.reduce((s: number, m: any) => s + m.screened, 0);
  const totalEnrolled = metrics.reduce((s: number, m: any) => s + m.enrolled, 0);

  const stages = [
    { label: "Referred", count: totalReferred, color: "bg-state-new" },
    { label: "Pre-screened", count: totalPrescreened, color: "bg-state-engaged" },
    { label: "Screened", count: totalScreened, color: "bg-state-visit" },
    { label: "Enrolled", count: totalEnrolled, color: "bg-state-enrolled" },
  ];
  const max = Math.max(stages[0].count, 1);

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-sm font-bold text-foreground mb-5">Recruitment Funnel</h3>
          <div className="space-y-3">
            {stages.map((stage, i) => {
              const pct = (stage.count / max) * 100;
              const dropoff = i > 0 && stages[i - 1].count > 0
                ? Math.round(((stages[i - 1].count - stage.count) / stages[i - 1].count) * 100)
                : null;
              const convRate = i > 0 && stages[i - 1].count > 0
                ? Math.round((stage.count / stages[i - 1].count) * 100)
                : null;
              return (
                <div key={stage.label}>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-medium text-muted-foreground w-24 text-right">{stage.label}</span>
                    <div className="flex-1 h-9 bg-muted rounded-md overflow-hidden relative">
                      <div className={cn("h-full rounded-md", stage.color)} style={{ width: `${pct}%` }} />
                      <span className="absolute inset-y-0 flex items-center pl-3 text-sm font-bold text-foreground">{stage.count}</span>
                    </div>
                    <div className="w-20 text-right">
                      {dropoff !== null && (
                        <span className="text-xs text-state-disqualified font-semibold">-{dropoff}% drop</span>
                      )}
                    </div>
                  </div>
                  {convRate !== null && (
                    <div className="ml-28 mt-0.5">
                      <span className="text-[10px] text-muted-foreground">{convRate}% conversion from {stages[i-1].label}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──── Estimated Completion ────

function SponsorCompletion({ study, totalEnrolled, totalTarget, enrollmentRate, metrics }: any) {
  // Simple velocity projection
  const monthsElapsed = (() => {
    const start = new Date(study.startDate);
    const now = new Date();
    return Math.max(1, Math.round((now.getTime() - start.getTime()) / (30 * 24 * 60 * 60 * 1000)));
  })();
  const monthlyRate = totalEnrolled / monthsElapsed;
  const remaining = totalTarget - totalEnrolled;
  const monthsToComplete = monthlyRate > 0 ? Math.ceil(remaining / monthlyRate) : Infinity;
  const estimatedDate = new Date();
  estimatedDate.setMonth(estimatedDate.getMonth() + monthsToComplete);
  const dateStr = monthsToComplete < 100 ? estimatedDate.toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "N/A";

  const behindCount = metrics.filter((m: any) => m.status === "behind").length;
  const confidence = behindCount === 0 ? "High" : behindCount <= metrics.length / 2 ? "Medium" : "Low";
  const confidenceColor = confidence === "High" ? "text-state-enrolled" : confidence === "Medium" ? "text-amber-500" : "text-state-disqualified";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-5">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Estimated Completion</p>
            </div>
            <p className="text-3xl font-black text-foreground">{dateStr}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {monthsToComplete < 100 ? `${monthsToComplete} months from now` : "Insufficient data"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Confidence</p>
            </div>
            <p className={cn("text-3xl font-black", confidenceColor)}>{confidence}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Based on {behindCount} of {metrics.length} sites behind target
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">Enrollment Velocity</p>
            </div>
            <p className="text-3xl font-black text-foreground tabular-nums">{monthlyRate.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground mt-1">patients per month (avg)</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span className="font-medium">Overall Progress</span>
            <span className="font-bold text-foreground tabular-nums">{totalEnrolled} / {totalTarget} ({enrollmentRate}%)</span>
          </div>
          <Progress value={enrollmentRate} className={cn("h-3", enrollmentRate < 40 && "[&>div]:bg-state-disqualified")} />
          <div className="flex items-center justify-between mt-3 text-[10px] text-muted-foreground">
            <span>Started: {study.startDate}</span>
            <span>Projected: {dateStr}</span>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {behindCount > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-amber-800">⚠ {behindCount} site(s) behind target</p>
            <p className="text-xs text-amber-700 mt-1">
              Projected completion may shift if underperforming sites do not accelerate enrollment. The CRO has been notified.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ──── Reports ────

function SponsorReports({ sponsorId }: { sponsorId: string }) {
  const reports = sharedReports.filter(r => r.sponsorId === sponsorId);

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No reports shared yet</p>
        <p className="text-xs text-muted-foreground mt-1">Reports generated by the CRO will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reports.map(r => (
        <ReportCard key={r.id} report={r} />
      ))}
    </div>
  );
}

function ReportCard({ report }: { report: typeof sharedReports[0] }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">{report.type}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {report.studyName ? `${report.studyName} — ` : ""}{report.siteName}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{report.date}</p>
          </div>
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
            <Eye className="h-3.5 w-3.5" />
            {expanded ? "Hide" : "View"}
          </button>
        </div>
        {expanded && (
          <div className="mt-4 border border-border rounded-lg p-4 bg-muted/30 text-sm text-foreground whitespace-pre-line leading-relaxed">{report.content}</div>
        )}
      </CardContent>
    </Card>
  );
}
