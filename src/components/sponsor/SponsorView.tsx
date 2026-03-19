import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FileText, Eye, DollarSign, TrendingUp, Users, Building2 } from "lucide-react";
import { croStudies, croSites, croStudySiteMetrics, sharedReports, getSponsorStudies } from "@/data/croData";

const sponsorNames: Record<string, string> = {
  "sponsor-meridian": "Meridian Therapeutics",
  "sponsor-cardium": "Cardium Pharma",
  "sponsor-respira": "Respira Labs",
  "sponsor-novacure": "NovaCure Biologics",
  "sponsor-cerebral": "Cerebral Sciences",
};

// Budget data per study
const studyBudgets: Record<string, { totalBudget: number; spent: number; perPatientCost: number; screeningCost: number; siteFees: number; overheadCost: number }> = {
  "study-1": { totalBudget: 480000, spent: 256000, perPatientCost: 8000, screeningCost: 52000, siteFees: 145000, overheadCost: 59000 },
  "study-2": { totalBudget: 720000, spent: 412000, perPatientCost: 12000, screeningCost: 88000, siteFees: 220000, overheadCost: 104000 },
  "study-3": { totalBudget: 200000, spent: 48000, perPatientCost: 10000, screeningCost: 18000, siteFees: 22000, overheadCost: 8000 },
  "study-4": { totalBudget: 960000, spent: 912000, perPatientCost: 16000, screeningCost: 120000, siteFees: 540000, overheadCost: 252000 },
  "study-5": { totalBudget: 540000, spent: 498000, perPatientCost: 12000, screeningCost: 78000, siteFees: 310000, overheadCost: 110000 },
  "study-6": { totalBudget: 600000, spent: 275000, perPatientCost: 11000, screeningCost: 65000, siteFees: 148000, overheadCost: 62000 },
};

const DEMO_SPONSOR_ID = "sponsor-meridian";

export function SponsorView() {
  const allSponsors = [...new Set(croStudies.map(s => s.sponsorId))];
  const [activeSponsorId, setActiveSponsorId] = useState(DEMO_SPONSOR_ID);
  const studies = getSponsorStudies(activeSponsorId);
  const [selectedStudyId, setSelectedStudyId] = useState(studies[0]?.id || "");

  const handleSponsorChange = (id: string) => {
    setActiveSponsorId(id);
    const s = getSponsorStudies(id);
    setSelectedStudyId(s[0]?.id || "");
  };

  const study = croStudies.find(s => s.id === selectedStudyId);
  if (!study) return <div className="flex-1 p-12 text-center text-muted-foreground">No studies available</div>;

  const metrics = croStudySiteMetrics.filter(m => m.studyId === selectedStudyId);
  const participatingSites = metrics.map(m => ({ ...croSites.find(s => s.id === m.siteId)!, metrics: m }));

  const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
  const enrollmentRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const onTrackCount = metrics.filter(m => m.status === "on-track").length;

  const budget = studyBudgets[selectedStudyId] || { totalBudget: 0, spent: 0, perPatientCost: 0, screeningCost: 0, siteFees: 0, overheadCost: 0 };
  const budgetUsed = budget.totalBudget > 0 ? Math.round((budget.spent / budget.totalBudget) * 100) : 0;
  const costPerEnrolled = totalEnrolled > 0 ? Math.round(budget.spent / totalEnrolled) : 0;

  const reports = sharedReports.filter(r => r.sponsorId === activeSponsorId);

  const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(0)}K` : `$${n}`;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto px-8 py-10 space-y-10">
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
                onClick={() => setSelectedStudyId(s.id)}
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

        {/* Key metrics — 3 clean cards */}
        <div className="grid grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-medium text-muted-foreground">Enrollment</p>
              </div>
              <p className="text-3xl font-black text-foreground tabular-nums">{totalEnrolled} <span className="text-lg font-medium text-muted-foreground">/ {totalTarget}</span></p>
              <div className="mt-3">
                <Progress value={enrollmentRate} className={cn("h-2", enrollmentRate < 40 && "[&>div]:bg-state-disqualified")} />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{enrollmentRate}% complete · {onTrackCount}/{metrics.length} sites on track</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-medium text-muted-foreground">Budget Utilization</p>
              </div>
              <p className="text-3xl font-black text-foreground tabular-nums">{fmt(budget.spent)} <span className="text-lg font-medium text-muted-foreground">/ {fmt(budget.totalBudget)}</span></p>
              <div className="mt-3">
                <Progress value={budgetUsed} className={cn("h-2", budgetUsed > 90 && "[&>div]:bg-state-disqualified")} />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{budgetUsed}% of total budget used</p>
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
              <p className="text-xs text-muted-foreground mt-2">
                Budgeted: {fmt(budget.perPatientCost)} per patient
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Budget breakdown */}
        <div>
          <h2 className="text-sm font-bold text-foreground mb-3">Spend Breakdown</h2>
          <Card>
            <CardContent className="p-5">
              <div className="space-y-3">
                {[
                  { label: "Site Fees", amount: budget.siteFees },
                  { label: "Screening & Lab", amount: budget.screeningCost },
                  { label: "Overhead & Management", amount: budget.overheadCost },
                ].map(item => {
                  const pct = budget.spent > 0 ? Math.round((item.amount / budget.spent) * 100) : 0;
                  return (
                    <div key={item.label} className="flex items-center gap-4">
                      <span className="text-xs font-medium text-muted-foreground w-40">{item.label}</span>
                      <div className="flex-1 h-6 bg-muted rounded overflow-hidden relative">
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

        {/* Site breakdown */}
        <div>
          <h2 className="text-sm font-bold text-foreground mb-3">Site Performance</h2>
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Site</th>
                    <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Enrolled / Target</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground w-32">Progress</th>
                    <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Disqual</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {participatingSites.map(ps => {
                    const pct = ps.metrics.target > 0 ? Math.round((ps.metrics.enrolled / ps.metrics.target) * 100) : 0;
                    return (
                      <tr key={ps.id} className="border-b border-border last:border-0">
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="font-medium text-foreground">{ps.name}</p>
                            <p className="text-[10px] text-muted-foreground">{ps.country}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums font-semibold">{ps.metrics.enrolled} / {ps.metrics.target}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Progress value={pct} className={cn("h-1.5 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                            <span className="text-xs font-bold tabular-nums">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums">{ps.metrics.disqualRate}%</td>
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
        </div>

        {/* Reports */}
        {reports.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-foreground mb-3">CRO Reports</h2>
            <div className="space-y-3">
              {reports.map(r => (
                <ReportCard key={r.id} report={r} />
              ))}
            </div>
          </div>
        )}
      </div>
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
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Eye className="h-3.5 w-3.5" />
            {expanded ? "Hide" : "View"}
          </button>
        </div>
        {expanded && (
          <div className="mt-4 border border-border rounded-lg p-4 bg-muted/30 text-sm text-foreground whitespace-pre-line leading-relaxed">
            {report.content}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
