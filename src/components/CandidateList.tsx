import { useAppState } from "@/context/AppContext";
import { X, Send, Phone, Calendar, ClipboardCheck, Eye, Archive, ArrowRightLeft, ChevronDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { Candidate } from "@/data/types";

const nextActionConfig: Record<string, {
  icon: React.ElementType;
  color: string;
  nextState?: string;
  actions: { label: string; icon: React.ElementType; description: string; nextState?: string }[];
}> = {
  "Review Profile": {
    icon: Eye,
    color: "text-state-new border-state-new/30 bg-state-new-bg hover:bg-state-new/20",
    actions: [
      { label: "Mark as Reviewed → Pre-Qualify", icon: ClipboardCheck, description: "Move candidate to Pre-Qualified", nextState: "pre-qualified" },
      { label: "Request More Info", icon: Send, description: "Send information request", nextState: "incomplete" },
    ],
  },
  "Request Information": {
    icon: Send,
    color: "text-state-new border-state-new/30 bg-state-new-bg hover:bg-state-new/20",
    actions: [
      { label: "Send Email Request", icon: Send, description: "Email for missing info" },
      { label: "Call Candidate", icon: Phone, description: "Phone call to collect info" },
    ],
  },
  "Initiate Contact": {
    icon: Phone,
    color: "text-state-qualified border-state-qualified/30 bg-state-qualified-bg hover:bg-state-qualified/20",
    actions: [
      { label: "Send Questionnaire", icon: Send, description: "Send pre-screening questionnaire", nextState: "awaiting-response" },
      { label: "Schedule Call", icon: Phone, description: "Schedule a phone call", nextState: "contacted" },
      { label: "Send Email", icon: Send, description: "Send introduction email", nextState: "contacted" },
    ],
  },
  "Review for Relocation": {
    icon: ArrowRightLeft,
    color: "text-state-disqualified border-state-disqualified/30 bg-state-disqualified-bg hover:bg-state-disqualified/20",
    actions: [
      { label: "Relocate to Study", icon: ArrowRightLeft, description: "Move to another study", nextState: "relocated" },
      { label: "Archive", icon: Archive, description: "Archive candidate", nextState: "lost-withdrawn" },
    ],
  },
  "Confirm Interest": {
    icon: ClipboardCheck,
    color: "text-state-engaged border-state-engaged/30 bg-state-engaged-bg hover:bg-state-engaged/20",
    actions: [
      { label: "Send Eligibility Questionnaire", icon: Send, description: "Send eligibility questionnaire", nextState: "awaiting-response" },
      { label: "Schedule Call", icon: Phone, description: "Schedule confirmation call", nextState: "scheduled" },
    ],
  },
  "Follow Up": {
    icon: Phone,
    color: "text-state-engaged border-state-engaged/30 bg-state-engaged-bg hover:bg-state-engaged/20",
    actions: [
      { label: "Send Reminder", icon: Send, description: "Send follow-up reminder" },
      { label: "Call Candidate", icon: Phone, description: "Attempt phone contact", nextState: "contacted" },
      { label: "Schedule Visit", icon: Calendar, description: "Schedule site visit", nextState: "scheduled" },
    ],
  },
  "Prepare for Visit": {
    icon: Calendar,
    color: "text-state-visit border-state-visit/30 bg-state-visit-bg hover:bg-state-visit/20",
    actions: [
      { label: "Confirm Visit Details", icon: ClipboardCheck, description: "Confirm visit details", nextState: "screened" },
      { label: "Reschedule", icon: Calendar, description: "Reschedule the visit" },
      { label: "Send Reminder", icon: Send, description: "Send visit reminder" },
    ],
  },
  "Review Results": {
    icon: ClipboardCheck,
    color: "text-state-visit border-state-visit/30 bg-state-visit-bg hover:bg-state-visit/20",
    actions: [
      { label: "Approve → Enroll", icon: ClipboardCheck, description: "Mark as eligible and enroll", nextState: "enrolled" },
      { label: "Mark Screen Failure", icon: Archive, description: "Record screen failure", nextState: "screen-failure" },
      { label: "Schedule Follow-up", icon: Calendar, description: "Schedule additional screening" },
    ],
  },
  "Monitor": {
    icon: Eye,
    color: "text-state-enrolled border-state-enrolled/30 bg-state-enrolled-bg hover:bg-state-enrolled/20",
    actions: [
      { label: "Log Interaction", icon: ClipboardCheck, description: "Record new interaction" },
      { label: "Schedule Check-in", icon: Calendar, description: "Schedule check-in" },
    ],
  },
  "Archive": {
    icon: Archive,
    color: "text-state-failed border-state-failed/30 bg-state-failed-bg hover:bg-state-failed/20",
    actions: [
      { label: "Archive Record", icon: Archive, description: "Archive this candidate", nextState: "lost-withdrawn" },
    ],
  },
  "Track in New Study": {
    icon: Eye,
    color: "text-muted-foreground border-border bg-muted hover:bg-muted/80",
    actions: [
      { label: "View in Target Study", icon: Eye, description: "Navigate to target study" },
    ],
  },
};

function NextActionButton({ action, candidate }: { action: string; candidate: Candidate }) {
  const config = nextActionConfig[action];
  if (!config) return <span className="text-muted-foreground text-sm">—</span>;

  const handleAction = (actionLabel: string, nextState: string | undefined, e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = nextState
      ? `${candidate.firstName} ${candidate.lastName} moved to "${nextState.replace(/-/g, " ")}"`
      : `Action triggered for ${candidate.firstName} ${candidate.lastName}`;
    toast({ title: actionLabel, description: msg });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-8 text-xs font-bold gap-1.5 border transition-colors",
            config.color
          )}
        >
          <config.icon className="h-3.5 w-3.5" />
          {action}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-popover border-border shadow-lg">
        <div className="px-3 py-2 border-b">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Choose Action</p>
        </div>
        {config.actions.map((a) => (
          <DropdownMenuItem
            key={a.label}
            onClick={(e) => handleAction(a.label, a.nextState, e)}
            className="cursor-pointer py-2.5"
          >
            <a.icon className="h-4 w-4 mr-2.5 text-muted-foreground shrink-0" />
            <div>
              <p className="text-sm font-semibold">{a.label}</p>
              <p className="text-xs text-muted-foreground">{a.description}</p>
            </div>
            {a.nextState && (
              <span className="ml-auto text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
                → moves
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CandidateList() {
  const { candidates, selectedBlockId, workflowBlocks, selectBlock, selectCandidate, selectedCandidate, currentStudy } = useAppState();

  if (!selectedBlockId) return null;

  const block = workflowBlocks.find((b) => b.id === selectedBlockId);
  if (!block) return null;

  return (
    <div className="px-6 pb-6">
      <div className="bg-card rounded-xl border-2 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b-2 bg-muted/20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => selectBlock(null)}
              className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors border-2 border-border"
              title="Close list"
            >
              <X className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">{block.label}</h2>
              <p className="text-xs text-muted-foreground font-medium">
                {candidates.length} candidate{candidates.length !== 1 ? "s" : ""} · {currentStudy.name}
              </p>
            </div>
          </div>
        </div>

        {candidates.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground text-sm">
            No candidates in this state.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 border-b-2 hover:bg-muted/40">
                <TableHead className="w-[90px] text-xs font-black uppercase tracking-wider py-3.5">ID</TableHead>
                <TableHead className="text-xs font-black uppercase tracking-wider py-3.5">Name</TableHead>
                <TableHead className="text-xs font-black uppercase tracking-wider py-3.5">Eligibility</TableHead>
                <TableHead className="text-xs font-black uppercase tracking-wider py-3.5">Contact</TableHead>
                <TableHead className="text-xs font-black uppercase tracking-wider py-3.5">Next Action</TableHead>
                <TableHead className="text-xs font-black uppercase tracking-wider py-3.5">Source</TableHead>
                <TableHead className="w-[110px] text-xs font-black uppercase tracking-wider py-3.5">Last Activity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((c) => {
                const state = c.studyStates[currentStudy.id];
                const isSelected = selectedCandidate?.id === c.id;
                return (
                  <TableRow
                    key={c.id}
                    className={cn(
                      "cursor-pointer transition-colors border-b",
                      isSelected
                        ? "bg-primary/15 border-l-4 border-l-primary hover:bg-primary/20"
                        : "hover:bg-muted/50 border-l-4 border-l-transparent"
                    )}
                    onClick={() => selectCandidate(c)}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground py-3.5">
                      {c.id}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <span className={cn(
                        "text-sm font-bold",
                        isSelected ? "text-primary" : "text-foreground"
                      )}>
                        {c.lastName}, {c.firstName}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <StatusBadge status={state?.eligibilityStatus || "—"} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground py-3.5 font-medium">
                      {state?.contactStatus || "—"}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <NextActionButton action={state?.nextAction || "—"} candidate={c} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs py-3.5 font-medium">
                      {c.source}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground py-3.5 font-medium">
                      {state?.lastActivity || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const style = cn(
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold",
    status === "Pre-Qualified" && "bg-state-qualified-bg text-state-qualified border border-state-qualified/30",
    status === "Disqualified" && "bg-state-disqualified-bg text-state-disqualified border border-state-disqualified/30",
    status === "Screen Failure" && "bg-state-failed-bg text-state-failed border border-state-failed/30",
    status === "Pending" && "bg-muted text-muted-foreground border border-border"
  );
  return <span className={style}>{status}</span>;
}
