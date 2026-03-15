import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Building2, Users, TrendingUp, XCircle } from "lucide-react";
import { croSites, croStudies, croStudySiteMetrics, getSiteActiveStudies, getSiteCompletedStudies, getSiteAvgEnrollmentRate, getSiteAvgDisqualRate } from "@/data/croData";

interface Props {
  onSelectSite: (siteId: string) => void;
}

export function PortfolioOverview({ onSelectSite }: Props) {
  const totalSites = croSites.length;
  const liveStudies = croStudies.filter(s => s.status === "Live");
  const liveMetrics = croStudySiteMetrics.filter(m => liveStudies.some(s => s.id === m.studyId));
  const totalEnrolled = liveMetrics.reduce((s, m) => s + m.enrolled, 0);
  const totalTarget = liveMetrics.reduce((s, m) => s + m.target, 0);
  const portfolioRate = totalTarget > 0 ? Math.round((totalEnrolled / totalTarget) * 100) : 0;
  const portfolioDisqual = liveMetrics.length > 0 ? Math.round(liveMetrics.reduce((s, m) => s + m.disqualRate, 0) / liveMetrics.length) : 0;

  // CRO staff count — unique names across all croTeam arrays
  const allStaff = new Set<string>();
  croStudySiteMetrics.forEach(m => m.croTeam.forEach(t => allStaff.add(t.email)));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-black text-foreground">Portfolio Overview</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Aggregate metrics across all managed sites and live studies</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard icon={Building2} label="Total Managed Sites" value={String(totalSites)} bgClass="bg-primary/10" iconClass="text-primary" />
        <MetricCard icon={Users} label="Total Enrolled vs Target" value={`${totalEnrolled} / ${totalTarget}`} bgClass="bg-state-enrolled-bg" iconClass="text-state-enrolled" />
        <MetricCard icon={TrendingUp} label="Portfolio Enrollment Rate" value={`${portfolioRate}%`} bgClass="bg-state-new-bg" iconClass="text-state-new" />
        <MetricCard icon={XCircle} label="Portfolio Avg Disqual Rate" value={`${portfolioDisqual}%`} bgClass="bg-state-disqualified-bg" iconClass="text-state-disqualified" />
      </div>

      {/* Sites table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Site Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Country</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">Active</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">Completed</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">CRO Staff</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground w-40">Avg Enrollment</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">Avg Disqual</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {croSites.map(site => {
                  const active = getSiteActiveStudies(site.id).length;
                  const completed = getSiteCompletedStudies(site.id).length;
                  const enrollRate = getSiteAvgEnrollmentRate(site.id);
                  const disqualRate = getSiteAvgDisqualRate(site.id);
                  const siteStaff = new Set<string>();
                  croStudySiteMetrics.filter(m => m.siteId === site.id).forEach(m => m.croTeam.forEach(t => siteStaff.add(t.email)));

                  return (
                    <tr
                      key={site.id}
                      className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => onSelectSite(site.id)}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">{site.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{site.country}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{active}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{completed}</td>
                      <td className="px-4 py-3 text-center tabular-nums">{siteStaff.size}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Progress value={enrollRate} className={cn("h-1.5 flex-1", enrollRate < 40 && "[&>div]:bg-state-disqualified")} />
                          <span className={cn("text-xs font-bold tabular-nums", enrollRate >= 50 ? "text-state-enrolled" : "text-state-disqualified")}>
                            {enrollRate}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">{disqualRate}%</td>
                      <td className="px-4 py-3 text-right">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-semibold",
                            enrollRate >= 50
                              ? "border-state-enrolled/30 bg-state-enrolled-bg text-state-enrolled"
                              : "border-state-disqualified/30 bg-state-disqualified-bg text-state-disqualified"
                          )}
                        >
                          {enrollRate >= 50 ? "On Track" : "Behind Target"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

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
