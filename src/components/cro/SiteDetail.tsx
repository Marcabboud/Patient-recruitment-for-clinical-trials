import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Building2, TrendingUp, XCircle, FlaskConical, ShieldCheck, ChevronDown, ChevronRight } from "lucide-react";
import {
  croSites, croStudies, croStudySiteMetrics,
  getSiteMetrics, getSiteStudies, getSiteActiveStudies, getSiteCompletedStudies,
  getSiteAvgEnrollmentRate, getSiteAvgDisqualRate, getSiteIndications, getSiteTargetHitRate,
} from "@/data/croData";
import { StudyDetailPanel } from "./StudyDetailPanel";
import { SiteReportTab } from "./SiteReportTab";

interface Props {
  siteId: string;
  onOpenStudy?: (studyId: string) => void;
}

type TabId = "overview" | "history" | "indication" | "contacts" | "report";

const tabs: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "history", label: "Performance History" },
  { id: "indication", label: "By Indication" },
  { id: "contacts", label: "Contacts" },
  { id: "report", label: "Report" },
];

export function SiteDetail({ siteId, onOpenStudy }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const site = croSites.find(s => s.id === siteId)!;
  const activeStudies = getSiteActiveStudies(siteId);
  const completedStudies = getSiteCompletedStudies(siteId);
  const enrollRate = getSiteAvgEnrollmentRate(siteId);

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">{site.name}</h1>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span>{site.country}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{activeStudies.length} active {activeStudies.length === 1 ? "study" : "studies"}</span>
            <span className="text-muted-foreground/40">·</span>
            <span>{completedStudies.length} completed</span>
          </div>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-semibold",
            enrollRate >= 50
              ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
              : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
          )}
        >
          {enrollRate >= 50 ? "On Track" : "Behind Target"}
        </Badge>
      </div>

      {/* Tabs */}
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
      {activeTab === "overview" && <OverviewTab siteId={siteId} />}
      {activeTab === "history" && <HistoryTab siteId={siteId} onOpenStudy={onOpenStudy} />}
      {activeTab === "indication" && <IndicationTab siteId={siteId} />}
      {activeTab === "contacts" && <ContactsTab siteId={siteId} />}
      {activeTab === "report" && <SiteReportTab siteId={siteId} />}
    </div>
  );
}

// ──────── Tab 1: Overview ────────

function OverviewTab({ siteId }: { siteId: string }) {
  const site = croSites.find(s => s.id === siteId)!;
  const allStudies = getSiteStudies(siteId);
  const enrollRate = getSiteAvgEnrollmentRate(siteId);
  const disqualRate = getSiteAvgDisqualRate(siteId);
  const indications = getSiteIndications(siteId);
  const targetHit = getSiteTargetHitRate(siteId);
  const [notes, setNotes] = useState(site.notes);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        <SmallMetric icon={FlaskConical} label="Total Studies Run" value={String(allStudies.length)} />
        <SmallMetric icon={TrendingUp} label="Avg Enrollment Rate" value={`${enrollRate}%`} />
        <SmallMetric icon={XCircle} label="Avg Disqual Rate" value={`${disqualRate}%`} />
        <SmallMetric icon={Building2} label="Indications Covered" value={String(indications.length)} />
      </div>

      {/* Reliability */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Reliability</h3>
          </div>
          <p className="text-4xl font-black text-foreground tabular-nums">{targetHit.rate}%</p>
          <p className="text-xs text-muted-foreground mt-1">
            Target Hit Rate — {targetHit.hit} studies on target out of {targetHit.total}
          </p>
        </CardContent>
      </Card>

      {/* Internal Notes */}
      <Card>
        <CardContent className="p-5">
          <h3 className="text-sm font-bold text-foreground mb-2">Internal Notes</h3>
          <p className="text-[10px] text-muted-foreground mb-2">Not visible to sponsors</p>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[80px] text-sm"
            placeholder="Add operational observations, relationship notes, or flags..."
          />
        </CardContent>
      </Card>
    </div>
  );
}

// ──────── Tab 2: Performance History ────────

function HistoryTab({ siteId }: { siteId: string }) {
  const activeStudies = getSiteActiveStudies(siteId);
  const completedStudies = getSiteCompletedStudies(siteId);
  const [expandedStudyId, setExpandedStudyId] = useState<string | null>(null);

  const toggleStudy = (studyId: string) => {
    setExpandedStudyId(prev => prev === studyId ? null : studyId);
  };

  return (
    <div className="space-y-6">
      {/* Active Studies */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-bold text-foreground">Active Studies</h3>
          <Badge variant="outline" className="text-[10px] font-semibold">{activeStudies.length}</Badge>
        </div>
        <div className="space-y-1">
          {activeStudies.map(study => {
            const m = croStudySiteMetrics.find(x => x.siteId === siteId && x.studyId === study.id);
            if (!m) return null;
            const pct = m.target > 0 ? Math.round((m.enrolled / m.target) * 100) : 0;
            const isExpanded = expandedStudyId === study.id;
            return (
              <div key={study.id}>
                <button
                  onClick={() => toggleStudy(study.id)}
                  className="w-full text-left"
                >
                  <Card className={cn(isExpanded && "border-primary/30")}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                        <div className="flex-1 grid grid-cols-7 gap-3 items-center text-xs">
                          <span className="font-semibold text-foreground">{study.protocol}</span>
                          <span className="text-muted-foreground col-span-2 truncate">{study.name}</span>
                          <span className="text-muted-foreground">{study.therapeuticArea}</span>
                          <span className="text-muted-foreground">{study.startDate}</span>
                          <div className="flex items-center gap-1.5">
                            <Progress value={pct} className={cn("h-1.5 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                            <span className="font-bold tabular-nums text-foreground">{m.enrolled}/{m.target}</span>
                          </div>
                          <Badge variant="outline" className="text-[10px] font-semibold border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled justify-self-end">
                            Live
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </button>
                {isExpanded && (
                  <div className="ml-2 border-l-2 border-primary/20 pl-4 py-3">
                    <StudyDetailPanel studyId={study.id} siteId={siteId} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Studies */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-bold text-foreground">Completed Studies</h3>
          <Badge variant="outline" className="text-[10px] font-semibold">{completedStudies.length}</Badge>
        </div>
        <div className="space-y-1">
          {completedStudies.map(study => {
            const m = croStudySiteMetrics.find(x => x.siteId === siteId && x.studyId === study.id);
            if (!m) return null;
            const pct = m.target > 0 ? Math.round((m.enrolled / m.target) * 100) : 0;
            const isExpanded = expandedStudyId === study.id;
            return (
              <div key={study.id}>
                <button
                  onClick={() => toggleStudy(study.id)}
                  className="w-full text-left"
                >
                  <Card className={cn(isExpanded && "border-primary/30")}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                        <div className="flex-1 grid grid-cols-7 gap-3 items-center text-xs">
                          <span className="font-semibold text-foreground">{study.protocol}</span>
                          <span className="text-muted-foreground col-span-2 truncate">{study.name}</span>
                          <span className="text-muted-foreground">{study.therapeuticArea}</span>
                          <span className="text-muted-foreground">{study.startDate} → {study.endDate}</span>
                          <span className="font-bold tabular-nums text-foreground">{m.enrolled}/{m.target}</span>
                          <Badge variant="outline" className="text-[10px] font-semibold border-border text-muted-foreground justify-self-end">
                            Completed
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </button>
                {isExpanded && (
                  <div className="ml-2 border-l-2 border-primary/20 pl-4 py-3">
                    <StudyDetailPanel studyId={study.id} siteId={siteId} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ──────── Tab 3: By Indication ────────

function IndicationTab({ siteId }: { siteId: string }) {
  const studies = getSiteStudies(siteId);
  const metrics = getSiteMetrics(siteId);

  const indicationMap = new Map<string, { count: number; enrollRates: number[]; disqualRates: number[] }>();
  studies.forEach(study => {
    const area = study.therapeuticArea;
    if (!indicationMap.has(area)) indicationMap.set(area, { count: 0, enrollRates: [], disqualRates: [] });
    const entry = indicationMap.get(area)!;
    entry.count++;
    const m = metrics.find(x => x.studyId === study.id);
    if (m) {
      entry.enrollRates.push(m.target > 0 ? (m.enrolled / m.target) * 100 : 0);
      entry.disqualRates.push(m.disqualRate);
    }
  });

  const indications = [...indicationMap.entries()].map(([name, data]) => ({
    name,
    count: data.count,
    avgEnroll: Math.round(data.enrollRates.reduce((a, b) => a + b, 0) / (data.enrollRates.length || 1)),
    avgDisqual: Math.round(data.disqualRates.reduce((a, b) => a + b, 0) / (data.disqualRates.length || 1)),
  }));

  const overallEnroll = getSiteAvgEnrollmentRate(siteId);
  const overallDisqual = getSiteAvgDisqualRate(siteId);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Indication</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">Studies</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground w-40">Avg Enrollment</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">Avg Disqual</th>
              </tr>
            </thead>
            <tbody>
              {indications.map(ind => (
                <tr key={ind.name} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-foreground">{ind.name}</td>
                  <td className="px-4 py-3 text-center tabular-nums">{ind.count}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Progress value={ind.avgEnroll} className={cn("h-1.5 flex-1", ind.avgEnroll < 40 && "[&>div]:bg-state-disqualified")} />
                      <span className={cn("text-xs font-bold tabular-nums", ind.avgEnroll >= 50 ? "text-state-enrolled" : "text-state-disqualified")}>
                        {ind.avgEnroll}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">{ind.avgDisqual}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardContent className="p-5">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Site Averages Across All Indications</h3>
          <div className="flex items-center gap-10">
            <div>
              <p className="text-3xl font-black text-foreground tabular-nums">{overallEnroll}%</p>
              <p className="text-xs text-muted-foreground">Avg Enrollment Rate</p>
            </div>
            <div>
              <p className="text-3xl font-black text-foreground tabular-nums">{overallDisqual}%</p>
              <p className="text-xs text-muted-foreground">Avg Disqualification Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──────── Tab 4: Contacts ────────

function ContactsTab({ siteId }: { siteId: string }) {
  const site = croSites.find(s => s.id === siteId)!;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <ContactCard contact={site.pi} />
        <ContactCard contact={site.rc} />
      </div>
      <p className="text-xs text-muted-foreground">
        Team assignments per study are managed in the Study detail view.
      </p>
    </div>
  );
}

function ContactCard({ contact }: { contact: { name: string; role: string; email: string; phone: string; initials: string; color: string } }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className={cn("h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-primary-foreground", contact.color)}>
            {contact.initials}
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{contact.name}</p>
            <p className="text-xs text-muted-foreground">{contact.role}</p>
          </div>
        </div>
        <div className="space-y-1 text-xs">
          <a href={`mailto:${contact.email}`} className="text-primary hover:underline block">{contact.email}</a>
          <p className="text-muted-foreground">{contact.phone}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ──────── Shared ────────

function SmallMetric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
          <div>
            <p className="text-[11px] font-medium text-muted-foreground leading-tight">{label}</p>
            <p className="text-lg font-black text-foreground tabular-nums">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
