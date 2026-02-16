import { useAppState } from "@/context/AppContext";
import { X, ArrowRightLeft, User, FileText, MessageSquare, Clock } from "lucide-react";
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

  return (
    <div className="fixed inset-y-0 right-0 w-[480px] bg-card border-l shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">
              {selectedCandidate.firstName} {selectedCandidate.lastName}
            </h2>
            <p className="text-xs text-muted-foreground font-mono">{selectedCandidate.id}</p>
          </div>
        </div>
        <button
          onClick={() => selectCandidate(null)}
          className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Global Attributes */}
        <section>
          <SectionLabel icon={User} label="Demographics" />
          <div className="grid grid-cols-2 gap-3 mt-3">
            <InfoField label="Age" value={String(selectedCandidate.age)} />
            <InfoField label="Gender" value={selectedCandidate.gender} />
            <InfoField label="Email" value={selectedCandidate.email} />
            <InfoField label="Phone" value={selectedCandidate.phone} />
            <InfoField label="Source" value={selectedCandidate.source} />
          </div>
        </section>

        <Separator />

        {/* Study-Specific Status */}
        <section>
          <SectionLabel icon={FileText} label={`Study Status — ${currentStudy.protocol}`} />
          <div className="grid grid-cols-2 gap-3 mt-3">
            <InfoField label="Current State" value={state?.stateId?.replace(/-/g, " ") || "—"} className="capitalize" />
            <InfoField label="Eligibility" value={state?.eligibilityStatus || "—"} />
            <InfoField label="Contact Status" value={state?.contactStatus || "—"} />
            <InfoField label="Next Action" value={state?.nextAction || "—"} />
            <InfoField label="Last Activity" value={state?.lastActivity || "—"} />
          </div>
          {state?.notes && (
            <p className="text-xs text-muted-foreground mt-2 italic">{state.notes}</p>
          )}
        </section>

        <Separator />

        {/* Interaction History */}
        <section>
          <SectionLabel icon={Clock} label="Interaction History" />
          <div className="mt-3 space-y-2">
            {selectedCandidate.interactions.map((i, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs">
                <span className="text-muted-foreground w-20 shrink-0">{i.date}</span>
                <span className="font-medium text-muted-foreground w-16 shrink-0">{i.type}</span>
                <span className="text-foreground/80">{i.description}</span>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Relocate */}
        <section>
          <SectionLabel icon={ArrowRightLeft} label="Cross-Study Relocation" />
          {!showRelocate ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 text-xs"
              onClick={() => setShowRelocate(true)}
            >
              <ArrowRightLeft className="h-3.5 w-3.5 mr-1.5" />
              Relocate to Another Study
            </Button>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-xs text-muted-foreground">
                This candidate will be marked as "Relocated" in {currentStudy.protocol} and appear as a new candidate in the target study.
              </p>
              <Select value={targetStudy} onValueChange={setTargetStudy}>
                <SelectTrigger className="text-sm h-9">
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
                <Button size="sm" className="text-xs" onClick={handleRelocate} disabled={!targetStudy}>
                  Confirm Relocation
                </Button>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => { setShowRelocate(false); setTargetStudy(""); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SectionLabel({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</h3>
    </div>
  );
}

function InfoField({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <p className={`text-sm font-medium ${className || ""}`}>{value}</p>
    </div>
  );
}
