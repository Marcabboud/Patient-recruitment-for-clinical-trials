import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Calendar, TrendingUp, Building2, Users, XCircle, Clock, FileText, Eye } from "lucide-react";
import { croStudies, croSites, croStudySiteMetrics, sharedReports, getSponsorStudies } from "@/data/croData";
import type { CROStudy } from "@/data/croData";

// Map sponsor IDs to display names
const sponsorNames: Record<string, string> = {
  "sponsor-meridian": "Meridian Therapeutics",
  "sponsor-cardium": "Cardium Pharma",
  "sponsor-respira": "Respira Labs",
  "sponsor-novacure": "NovaCure Biologics",
  "sponsor-cerebral": "Cerebral Sciences",
};

const estimatedCompletions: Record<string, { date: string; note: string | null }> = {
  "study-1": { date: "Dec 2026", note: null },
  "study-2": { date: "Mar 2027", note: "~2 months behind" },
  "study-3": { date: "Sep 2027", note: "~4 months behind" },
  "study-6": { date: "Jun 2027", note: "~1 month behind" },
};

// For demo: the sponsor viewing is Meridian Therapeutics
const DEMO_SPONSOR_ID = "sponsor-meridian";

export function SponsorView() {
  const sponsorStudies = getSponsorStudies(DEMO_SPONSOR_ID);
  // Also show studies from other sponsors for demo richness — but only sponsor's own
  // Let the user switch between sponsors for demo
  const allSponsors = [...new Set(croStudies.map(s => s.sponsorId))];
  const [activeSponsorId, setActiveSponsorId] = useState(DEMO_SPONSOR_ID);
  const studies = getSponsorStudies(activeSponsorId);
  const [selectedStudyId, setSelectedStudyId] = useState(studies[0]?.id || "");

  // When sponsor changes, reset study selection
  const handleSponsorChange = (id: string) => {
    setActiveSponsorId(id);
    const s = getSponsorStudies(id);
    setSelectedStudyId(s[0]?.id || "");
  };

  const study = croStudies.find(s => s.id === selectedStudyId);
  if (!study) return <div className="flex-1 p-12 text-center text-muted-foreground">No studies available</div>;

  const metrics = croStudySiteMetrics.filter(m => m.studyId === selectedStudyId);
  const participatingSites = metrics.map(m => ({ ...croSites.find(s => s.id === m.siteId)!, metrics: m }));
  const countries = [...new Set(participatingSites.map(s => s.country))].join(", ");

  const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
  const totalReferred = metrics.reduce((s, m) => s + m.referred, 0);
  const totalScreened = metrics.reduce((s, m) => s + m.screened, 0);
  const totalPrescreened = metrics.reduce((s, m) => s + m.prescreened, 0);
  const enrollmentRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const avgDisqual = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + m.disqualRate, 0) / metrics.length) : 0;
  const onTimeSites = metrics.filter(m => m.status === "on-track").length;
  const completion = estimatedCompletions[selectedStudyId] || { date: "TBD", note: null };
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const funnelData = [
    { label: "Referred", count: totalReferred, color: "bg-state-new" },
    { label: "Pre-screened", count: totalPrescreened, color: "bg-state-engaged" },
    { label: "Screened", count: totalScreened, color: "bg-state-visit" },
    { label: "Enrolled", count: totalEnrolled, color: "bg-state-enrolled" },
  ];
  const maxFunnel = Math.max(funnelData[0].count, 1);

  // Reports for this sponsor
  const reports = sharedReports.filter(r => r.sponsorId === activeSponsorId);

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-8 py-8 space-y-8">
        {/* Sponsor selector (for demo) */}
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

        {/* Study selector tabs */}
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
                {s.name}
              </button>
            ))}
          </div>
        )}

        {/* Study header */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Study Report</p>
          <h1 className="text-2xl font-black text-foreground">{study.name}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span>{study.protocol}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{study.sponsor}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{study.therapeuticArea}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{study.phase}</span>
            <span className="text-muted-foreground/30">·</span>
            <span>{countries}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Generated {today}</p>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-4 gap-5">
          <SponsorMetric label="Total Referred" value={String(totalReferred)} />
          <SponsorMetric label="Enrolled vs Target" value={`${totalEnrolled} / ${totalTarget}`} />
          <SponsorMetric label="Enrollment Rate" value={`${enrollmentRate}%`} />
          <SponsorMetric label="Avg Disqual Rate" value={`${avgDisqual}%`} />
        </div>

        <div className="grid grid-cols-3 gap-5">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">On-Time Sites</p>
              <p className="text-3xl font-black text-foreground tabular-nums">{onTimeSites} <span className="text-lg font-medium text-muted-foreground">/ {metrics.length}</span></p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">Est. Completion</p>
              <p className="text-2xl font-black text-foreground">{completion.date}</p>
              {completion.note && <p className="text-xs text-state-disqualified font-medium mt-1">{completion.note}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-xs font-medium text-muted-foreground mb-1">Status</p>
              <Badge
                variant="outline"
                className={cn(
                  "text-sm font-semibold px-3 py-1",
                  study.status === "Live"
                    ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                    : "border-border text-muted-foreground"
                )}
              >
                {study.status}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Enrollment funnel */}
        <div>
          <h2 className="text-sm font-bold text-foreground mb-4">Enrollment Funnel</h2>
          <Card>
            <CardContent className="p-6">
              <div className="space-y-3">
                {funnelData.map((stage) => {
                  const pct = (stage.count / maxFunnel) * 100;
                  return (
                    <div key={stage.label} className="flex items-center gap-4">
                      <span className="text-sm font-medium text-muted-foreground w-28 text-right">{stage.label}</span>
                      <div className="flex-1 h-10 bg-muted rounded-lg overflow-hidden relative">
                        <div className={cn("h-full rounded-lg transition-all", stage.color)} style={{ width: `${pct}%` }} />
                        <span className="absolute inset-y-0 flex items-center pl-3 text-sm font-bold text-foreground">
                          {stage.count}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Site breakdown table */}
        <div>
          <h2 className="text-sm font-bold text-foreground mb-4">Site Performance</h2>
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Site Name</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Country</th>
                    <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Enrolled / Target</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground w-36">Progress</th>
                    <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Disqual Rate</th>
                    <th className="text-center px-5 py-3 text-xs font-semibold text-muted-foreground">Avg Screening</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {participatingSites.map(ps => {
                    const pct = ps.metrics.target > 0 ? Math.round((ps.metrics.enrolled / ps.metrics.target) * 100) : 0;
                    return (
                      <tr key={ps.id} className="border-b border-border last:border-0">
                        <td className="px-5 py-3.5 font-medium text-foreground">{ps.name}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{ps.country}</td>
                        <td className="px-5 py-3.5 text-center tabular-nums font-semibold">{ps.metrics.enrolled} / {ps.metrics.target}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Progress value={pct} className={cn("h-2 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                            <span className="text-xs font-bold tabular-nums text-foreground">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums">{ps.metrics.disqualRate}%</td>
                        <td className="px-5 py-3.5 text-center tabular-nums">{ps.metrics.avgScreeningDays}d</td>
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

        {/* Reports section */}
        {reports.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-foreground mb-4">Reports</h2>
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

function SponsorMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5 text-center">
        <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-black text-foreground tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
