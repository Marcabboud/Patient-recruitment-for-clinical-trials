import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Copy, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { croSites, croStudySiteMetrics, getSiteStudies, getSiteAvgEnrollmentRate, getSiteAvgDisqualRate, getSiteTargetHitRate, getSiteIndications } from "@/data/croData";
import { useToast } from "@/hooks/use-toast";

interface Props {
  siteId: string;
}

export function SiteReportTab({ siteId }: Props) {
  const { toast } = useToast();
  const [reportType, setReportType] = useState("feasibility");
  const [context, setContext] = useState("");
  const [report, setReport] = useState("");
  const [generating, setGenerating] = useState(false);
  const site = croSites.find(s => s.id === siteId)!;

  const generate = () => {
    setGenerating(true);
    setTimeout(() => {
      const studies = getSiteStudies(siteId);
      const enrollRate = getSiteAvgEnrollmentRate(siteId);
      const disqualRate = getSiteAvgDisqualRate(siteId);
      const targetHit = getSiteTargetHitRate(siteId);
      const indications = getSiteIndications(siteId);
      const activeCount = studies.filter(s => s.status === "Live").length;
      const completedCount = studies.filter(s => s.status === "Completed").length;

      const text = `Site Profile: ${site.name} is located in ${site.country}. The site has been active on the TrialFlow platform with ${studies.length} total studies (${activeCount} active, ${completedCount} completed). Therapeutic areas covered include ${indications.join(", ")}. The Principal Investigator is ${site.pi.name}, supported by Research Coordinator ${site.rc.name}.\n\nPerformance Track Record: Portfolio enrollment rate stands at ${enrollRate}%, with an average disqualification rate of ${disqualRate}%. Target hit rate is ${targetHit.rate}% (${targetHit.hit} of ${targetHit.total} studies reached enrollment target). ${enrollRate >= 60 ? "The site demonstrates consistent, reliable enrollment performance." : enrollRate >= 40 ? "Enrollment performance is moderate, with room for improvement on certain indications." : "Enrollment performance is below network averages and requires attention."}${context ? ` Additional notes: ${context}` : ""}\n\nRecommendation: ${enrollRate >= 60 ? "Yes — recommended. The site demonstrates strong execution capability and reliable enrollment across therapeutic areas. Well-suited for future studies in the region." : enrollRate >= 40 ? "Conditional — the site shows capability but inconsistent performance across studies. Recommended with enhanced CRO oversight and adjusted enrollment timelines." : "Conditional — not recommended for time-sensitive studies without significant operational support. Consider for studies where the site's specific therapeutic area expertise outweighs pace concerns."}`;
      setReport(text);
      setGenerating(false);
    }, 1500);
  };

  const copy = () => {
    navigator.clipboard.writeText(report);
    toast({ title: "Report copied to clipboard" });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Report Type</p>
        <Select value={reportType} onValueChange={setReportType}>
          <SelectTrigger className="w-64 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="feasibility">Site Feasibility Report</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1.5">Sponsor context or specific focus (optional)</p>
        <Textarea
          value={context}
          onChange={(e) => setContext(e.target.value)}
          className="min-h-[60px] text-sm"
          placeholder="Add notes that will shape the report content..."
        />
      </div>

      <Button onClick={generate} disabled={generating} size="sm">
        {generating && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
        <Sparkles className="h-3.5 w-3.5 mr-1.5" />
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

      {/* Coming soon button */}
      <div className="pt-4 border-t border-border">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" disabled className="opacity-50">
                Create Trial Listing
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Coming soon — push this trial to the TrialFlow participant app</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
