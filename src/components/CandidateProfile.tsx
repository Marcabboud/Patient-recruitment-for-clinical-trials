import { useAppState } from "@/context/AppContext";
import { X, ArrowRightLeft, User, FileText, Clock, Send, Phone, Calendar, ClipboardCheck, Eye, Archive, ChevronRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { Candidate } from "@/data/types";

const actionIconMap: Record<string, React.ElementType> = {
  "Review Profile": Eye,
  "Request Information": Send,
  "Initiate Contact": Phone,
  "Review for Relocation": ArrowRightLeft,
  "Confirm Interest": ClipboardCheck,
  "Follow Up": Phone,
  "Prepare for Visit": Calendar,
  "Review Results": ClipboardCheck,
  "Monitor": Eye,
  "Archive": Archive,
  "Track in New Study": Eye,
};

const actionColorMap: Record<string, string> = {
  "Review Profile": "bg-state-new-bg text-state-new border-state-new/40 hover:bg-state-new/30",
  "Request Information": "bg-state-new-bg text-state-new border-state-new/40 hover:bg-state-new/30",
  "Initiate Contact": "bg-state-qualified-bg text-state-qualified border-state-qualified/40 hover:bg-state-qualified/30",
  "Review for Relocation": "bg-state-disqualified-bg text-state-disqualified border-state-disqualified/40 hover:bg-state-disqualified/30",
  "Confirm Interest": "bg-state-engaged-bg text-state-engaged border-state-engaged/40 hover:bg-state-engaged/30",
  "Follow Up": "bg-state-engaged-bg text-state-engaged border-state-engaged/40 hover:bg-state-engaged/30",
  "Prepare for Visit": "bg-state-visit-bg text-state-visit border-state-visit/40 hover:bg-state-visit/30",
  "Review Results": "bg-state-visit-bg text-state-visit border-state-visit/40 hover:bg-state-visit/30",
  "Monitor": "bg-state-enrolled-bg text-state-enrolled border-state-enrolled/40 hover:bg-state-enrolled/30",
  "Archive": "bg-state-failed-bg text-state-failed border-state-failed/40 hover:bg-state-failed/30",
  "Track in New Study": "bg-muted text-muted-foreground border-border hover:bg-accent",
};

function NextActionPanel({ candidate, nextAction }: { candidate: Candidate; nextAction: string }) {
  const Icon = actionIconMap[nextAction] || ClipboardCheck;
  const colorClass = actionColorMap[nextAction] || "bg-primary/10 text-primary border-primary/30 hover:bg-primary/20";

  const handleAction = () => {
    toast({
      title: `Executing: ${nextAction}`,
      description: `Action initiated for ${candidate.firstName} ${candidate.lastName}`,
    });
  };

  return (
    <button
      onClick={handleAction}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 transition-all duration-150 text-left group",
        colorClass
      )}
    >
      <div className="h-9 w-9 rounded-lg bg-current/10 flex items-center justify-center shrink-0">
        <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider opacity-70 mb-0.5">Next Action</p>
        <p className="text-sm font-extrabold leading-tight">{nextAction}</p>
      </div>
      <ChevronRight className="h-4 w-4 opacity-50 group-hover:opacity-100 shrink-0 transition-opacity" />
    </button>
  );
}

export function CandidateProfile() {
  const { selectedCandidate, selectCandidate, currentStudy, studies, relocateCandidate } = useAppState();
  const [showRelocate, setShowRelocate] = useState(false);
  const [targetStudy, setTargetStudy] = useState("");

  if (!selectedCandidate) return null;

  const state = selectedCandidate.studyStates[currentStudy.id];
  const otherStudies = studies.filter((s) => s.id !== currentStudy.id);

  const handleRelocate = () => {
    if (targetStudy) {
      relocateCandidate(selectedCandidate, targetStudy);
      setShowRelocate(false);
      setTargetStudy("");
    }
  };

  const initials = `${selectedCandidate.firstName[0]}${selectedCandidate.lastName[0]}`;

  return (
    <div className="fixed inset-y-0 right-0 w-[440px] bg-card border-l-2 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b-2 bg-muted/20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-primary/15 border-2 border-primary/25 flex items-center justify-center">
            <span className="text-sm font-black text-primary">{initials}</span>
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight">
              {selectedCandidate.firstName} {selectedCandidate.lastName}
            </h2>
            <p className="text-xs text-muted-foreground font-mono">{selectedCandidate.id} · {selectedCandidate.age}y · {selectedCandidate.gender}</p>
          </div>
        </div>
        <button
          onClick={() => selectCandidate(null)}
          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors border-2 border-border"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">

        {/* Next Action — prominent CTA */}
        {state?.nextAction && state.nextAction !== "—" && (
          <div className="px-5 pt-5 pb-3">
            <NextActionPanel candidate={selectedCandidate} nextAction={state.nextAction} />
          </div>
        )}

        {/* Study Status */}
        <div className="px-5 pb-4">
          <SectionLabel icon={FileText} label={`Study Status — ${currentStudy.protocol}`} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <InfoField label="Current State" value={state?.stateId?.replace(/-/g, " ") || "—"} capitalize />
            <InfoField label="Eligibility" value={state?.eligibilityStatus || "—"} />
            <InfoField label="Contact Status" value={state?.contactStatus || "—"} />
            <InfoField label="Last Activity" value={state?.lastActivity || "—"} />
          </div>
          {state?.notes && (
            <p className="text-xs text-muted-foreground mt-3 italic bg-muted/60 px-3 py-2 rounded-lg">{state.notes}</p>
          )}
        </div>

        <Separator />

        {/* Demographics */}
        <div className="px-5 py-4">
          <SectionLabel icon={User} label="Contact & Demographics" />
          <div className="mt-3 space-y-2">
            <ContactRow label="Email" value={selectedCandidate.email} />
            <ContactRow label="Phone" value={selectedCandidate.phone} />
            <ContactRow label="Source" value={selectedCandidate.source} />
          </div>
        </div>

        <Separator />

        {/* Interaction History */}
        <div className="px-5 py-4">
          <SectionLabel icon={Clock} label="Activity Log" />
          <div className="mt-3 space-y-1">
            {selectedCandidate.interactions.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No activity recorded.</p>
            ) : (
              selectedCandidate.interactions.map((i, idx) => (
                <div key={idx} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="shrink-0 mt-0.5">
                    <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-foreground">{i.type}</span>
                      <span className="text-[10px] text-muted-foreground">{i.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{i.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Separator />

        {/* Relocate */}
        <div className="px-5 py-4">
          <SectionLabel icon={ArrowRightLeft} label="Cross-Study Relocation" />
          {!showRelocate ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 text-xs font-semibold border-2"
              onClick={() => setShowRelocate(true)}
            >
              <ArrowRightLeft className="h-3.5 w-3.5 mr-1.5" />
              Relocate to Another Study
            </Button>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-xs text-muted-foreground bg-muted/60 px-3 py-2 rounded-lg">
                Candidate will be marked "Relocated" in <strong>{currentStudy.protocol}</strong> and tracked in the target study.
              </p>
              <Select value={targetStudy} onValueChange={setTargetStudy}>
                <SelectTrigger className="text-sm h-9 border-2">
                  <SelectValue placeholder="Select target study..." />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {otherStudies.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="text-sm">
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button size="sm" className="text-xs font-bold" onClick={handleRelocate} disabled={!targetStudy}>
                  Confirm Relocation
                </Button>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => { setShowRelocate(false); setTargetStudy(""); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
}

function SectionLabel({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">{label}</h3>
    </div>
  );
}

function InfoField({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div className="bg-muted/40 rounded-lg px-3 py-2.5">
      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">{label}</span>
      <p className={cn("text-sm font-semibold text-foreground leading-tight", capitalize && "capitalize")}>{value}</p>
    </div>
  );
}

function ContactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="text-xs font-bold text-muted-foreground w-12 shrink-0">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}
