import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Building2, FlaskConical } from "lucide-react";
import { croStudies, croStudySiteMetrics, croSites } from "@/data/croData";

type CompareMode = "same-study" | "same-indication";

interface Props {
  onNavigateToSite: (siteId: string) => void;
  onNavigateToStudy: (studyId: string) => void;
}

export function CrossSiteComparison({ onNavigateToSite, onNavigateToStudy }: Props) {
  const [mode, setMode] = useState<CompareMode>("same-study");
  const liveStudies = croStudies.filter(s => s.status === "Live");
  const [selectedStudyId, setSelectedStudyId] = useState(liveStudies[0]?.id || "");

  const indications = [...new Set(croStudies.map(s => s.therapeuticArea))];
  const [selectedIndication, setSelectedIndication] = useState(indications[0] || "");

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-black text-foreground">Cross-Site Comparison</h1>
        <p className="text-xs text-muted-foreground mt-1">Compare site performance across studies or indications</p>
      </div>

      {/* Mode toggle */}
      <div className="flex items-center gap-3">
        <div className="flex rounded-lg bg-muted p-0.5">
          <button
            onClick={() => setMode("same-study")}
            className={cn(
              "px-4 py-2 rounded-md text-xs font-medium transition-colors",
              mode === "same-study"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Same Study, Multiple Sites
          </button>
          <button
            onClick={() => setMode("same-indication")}
            className={cn(
              "px-4 py-2 rounded-md text-xs font-medium transition-colors",
              mode === "same-indication"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Same Indication, Different Studies
          </button>
        </div>

        <Badge variant="outline" className="text-[10px] font-semibold px-2 py-1">
          {mode === "same-study" ? "Single-Study View" : "Cross-Study View"}
        </Badge>
      </div>

      {mode === "same-study" ? (
        <SameStudyComparison
          studies={liveStudies}
          selectedStudyId={selectedStudyId}
          onSelectStudy={setSelectedStudyId}
          onNavigateToSite={onNavigateToSite}
        />
      ) : (
        <SameIndicationComparison
          indications={indications}
          selectedIndication={selectedIndication}
          onSelectIndication={setSelectedIndication}
          onNavigateToStudy={onNavigateToStudy}
        />
      )}
    </div>
  );
}

function SameStudyComparison({ studies, selectedStudyId, onSelectStudy, onNavigateToSite }: {
  studies: typeof croStudies;
  selectedStudyId: string;
  onSelectStudy: (id: string) => void;
  onNavigateToSite: (id: string) => void;
}) {
  const metrics = croStudySiteMetrics.filter(m => m.studyId === selectedStudyId);
  const study = croStudies.find(s => s.id === selectedStudyId);

  return (
    <div className="space-y-4">
      {/* Study selector */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {studies.map(s => (
          <button
            key={s.id}
            onClick={() => onSelectStudy(s.id)}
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

      {study && (
        <p className="text-xs text-muted-foreground">
          Comparing {metrics.length} sites participating in <span className="font-semibold text-foreground">{study.name}</span>
        </p>
      )}

      {/* Comparison table */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Site</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Country</th>
                <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Referred</th>
                <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Enrolled / Target</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground w-28">Rate</th>
                <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Disqual</th>
                <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground">Screening</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {metrics.sort((a, b) => {
                const rateA = a.target > 0 ? a.enrolled / a.target : 0;
                const rateB = b.target > 0 ? b.enrolled / b.target : 0;
                return rateB - rateA;
              }).map((m, i) => {
                const site = croSites.find(s => s.id === m.siteId);
                if (!site) return null;
                const pct = m.target > 0 ? Math.round((m.enrolled / m.target) * 100) : 0;
                return (
                  <tr
                    key={m.siteId}
                    className={cn(
                      "border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors",
                      i === 0 && "bg-state-enrolled-bg/30"
                    )}
                    onClick={() => onNavigateToSite(m.siteId)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium text-foreground">{site.name}</span>
                        {i === 0 && <Badge className="text-[8px] h-4 px-1.5 bg-state-enrolled/20 text-state-enrolled border-0">Top</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{site.country}</td>
                    <td className="px-4 py-3 text-center tabular-nums">{m.referred}</td>
                    <td className="px-4 py-3 text-center tabular-nums font-semibold">{m.enrolled} / {m.target}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Progress value={pct} className={cn("h-1.5 flex-1", pct < 40 && "[&>div]:bg-state-disqualified")} />
                        <span className={cn("text-xs font-bold tabular-nums", pct >= 50 ? "text-state-enrolled" : "text-state-disqualified")}>{pct}%</span>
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
  );
}

function SameIndicationComparison({ indications, selectedIndication, onSelectIndication, onNavigateToStudy }: {
  indications: string[];
  selectedIndication: string;
  onSelectIndication: (ind: string) => void;
  onNavigateToStudy: (id: string) => void;
}) {
  const studies = croStudies.filter(s => s.therapeuticArea === selectedIndication);

  return (
    <div className="space-y-4">
      {/* Indication selector */}
      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {indications.map(ind => (
          <button
            key={ind}
            onClick={() => onSelectIndication(ind)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
              selectedIndication === ind
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {ind}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Comparing {studies.length} studies in <span className="font-semibold text-foreground">{selectedIndication}</span> across all sites
      </p>

      <div className="space-y-3">
        {studies.map(study => {
          const metrics = croStudySiteMetrics.filter(m => m.studyId === study.id);
          const totalEnrolled = metrics.reduce((s, m) => s + m.enrolled, 0);
          const totalTarget = metrics.reduce((s, m) => s + m.target, 0);
          const rate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
          const avgDisqual = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + m.disqualRate, 0) / metrics.length) : 0;
          const avgScreening = metrics.length > 0 ? Math.round(metrics.reduce((s, m) => s + m.avgScreeningDays, 0) / metrics.length) : 0;

          return (
            <Card key={study.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigateToStudy(study.id)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-3.5 w-3.5 text-muted-foreground" />
                      <h3 className="text-sm font-bold text-foreground">{study.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{study.protocol} · {study.phase} · {study.sponsor} · {metrics.length} sites</p>
                  </div>
                  <Badge variant="outline" className={cn(
                    "text-[10px] font-semibold",
                    study.status === "Live"
                      ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                      : "border-border text-muted-foreground"
                  )}>
                    {study.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-4 gap-4 text-xs">
                  <div>
                    <p className="text-muted-foreground">Enrolled / Target</p>
                    <p className="font-bold text-foreground tabular-nums">{totalEnrolled} / {totalTarget}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Enrollment Rate</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Progress value={rate} className={cn("h-1.5 flex-1", rate < 40 && "[&>div]:bg-state-disqualified")} />
                      <span className={cn("font-bold tabular-nums", rate >= 50 ? "text-state-enrolled" : "text-state-disqualified")}>{rate}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Disqual</p>
                    <p className="font-bold text-foreground tabular-nums">{avgDisqual}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Screening</p>
                    <p className="font-bold text-foreground tabular-nums">{avgScreening}d</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
