import { useAppState } from "@/context/AppContext";
import { ArrowLeft, Send, Phone, Calendar, ClipboardCheck, Eye, Archive, ArrowRightLeft, ChevronDown } from "lucide-react";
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

const nextActionConfig: Record<string, { icon: React.ElementType; actions: { label: string; icon: React.ElementType; description: string }[] }> = {
  "Review Profile": {
    icon: Eye,
    actions: [
      { label: "Mark as Reviewed", icon: ClipboardCheck, description: "Complete profile review" },
      { label: "Request More Info", icon: Send, description: "Send information request" },
    ],
  },
  "Request Information": {
    icon: Send,
    actions: [
      { label: "Send Email Request", icon: Send, description: "Email for missing info" },
      { label: "Call Candidate", icon: Phone, description: "Phone call to collect info" },
    ],
  },
  "Initiate Contact": {
    icon: Phone,
    actions: [
      { label: "Send Questionnaire", icon: Send, description: "Send pre-screening questionnaire" },
      { label: "Schedule Call", icon: Phone, description: "Schedule a phone call" },
      { label: "Send Email", icon: Send, description: "Send introduction email" },
    ],
  },
  "Review for Relocation": {
    icon: ArrowRightLeft,
    actions: [
      { label: "Relocate to Study", icon: ArrowRightLeft, description: "Move to another study" },
      { label: "Archive", icon: Archive, description: "Archive candidate" },
    ],
  },
  "Confirm Interest": {
    icon: ClipboardCheck,
    actions: [
      { label: "Send Questionnaire", icon: Send, description: "Send eligibility questionnaire" },
      { label: "Schedule Call", icon: Phone, description: "Schedule confirmation call" },
    ],
  },
  "Follow Up": {
    icon: Phone,
    actions: [
      { label: "Send Reminder", icon: Send, description: "Send follow-up reminder" },
      { label: "Call Candidate", icon: Phone, description: "Attempt phone contact" },
      { label: "Schedule Visit", icon: Calendar, description: "Schedule site visit" },
    ],
  },
  "Prepare for Visit": {
    icon: Calendar,
    actions: [
      { label: "Confirm Visit", icon: ClipboardCheck, description: "Confirm visit details" },
      { label: "Reschedule", icon: Calendar, description: "Reschedule the visit" },
      { label: "Send Reminder", icon: Send, description: "Send visit reminder" },
    ],
  },
  "Review Results": {
    icon: ClipboardCheck,
    actions: [
      { label: "Approve for Enrollment", icon: ClipboardCheck, description: "Mark as eligible" },
      { label: "Mark Screen Failure", icon: Archive, description: "Record screen failure" },
      { label: "Schedule Follow-up", icon: Calendar, description: "Schedule additional screening" },
    ],
  },
  "Monitor": {
    icon: Eye,
    actions: [
      { label: "Log Interaction", icon: ClipboardCheck, description: "Record new interaction" },
      { label: "Schedule Check-in", icon: Calendar, description: "Schedule check-in" },
    ],
  },
  "Archive": {
    icon: Archive,
    actions: [
      { label: "Archive Record", icon: Archive, description: "Archive this candidate" },
    ],
  },
  "Track in New Study": {
    icon: Eye,
    actions: [
      { label: "View in Target Study", icon: Eye, description: "Navigate to target study" },
    ],
  },
};

function NextActionButton({ action, candidate }: { action: string; candidate: Candidate }) {
  const config = nextActionConfig[action];
  if (!config) return <span className="text-muted-foreground">{action}</span>;

  const handleAction = (actionLabel: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toast({
      title: `${actionLabel}`,
      description: `Action triggered for ${candidate.firstName} ${candidate.lastName}`,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs font-semibold gap-1.5 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary hover:border-primary/40"
        >
          <config.icon className="h-3.5 w-3.5" />
          {action}
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 bg-popover border-border">
        {config.actions.map((a) => (
          <DropdownMenuItem
            key={a.label}
            onClick={(e) => handleAction(a.label, e)}
            className="cursor-pointer"
          >
            <a.icon className="h-4 w-4 mr-2 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{a.label}</p>
              <p className="text-xs text-muted-foreground">{a.description}</p>
            </div>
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
        <div className="flex items-center justify-between p-5 border-b-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => selectBlock(null)}
              className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors border"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">{block.label}</h2>
              <p className="text-sm text-muted-foreground font-medium">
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
              <TableRow className="bg-muted/50 border-b-2">
                <TableHead className="w-[80px] text-xs font-bold uppercase tracking-wider py-4">ID</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider py-4">Name</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider py-4">Eligibility</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider py-4">Contact</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider py-4">Next Action</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider py-4">Source</TableHead>
                <TableHead className="w-[110px] text-xs font-bold uppercase tracking-wider py-4">Last Activity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((c) => {
                const state = c.studyStates[currentStudy.id];
                return (
                  <TableRow
                    key={c.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted/40 transition-colors",
                      selectedCandidate?.id === c.id && "bg-primary/10 ring-1 ring-primary/20 hover:bg-primary/15"
                    )}
                    onClick={() => selectCandidate(c)}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground py-3.5">
                      {c.id}
                    </TableCell>
                    <TableCell className="font-semibold text-sm py-3.5">
                      {c.lastName}, {c.firstName}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <StatusBadge status={state?.eligibilityStatus || "—"} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground py-3.5">
                      {state?.contactStatus || "—"}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <NextActionButton action={state?.nextAction || "—"} candidate={c} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs py-3.5">
                      {c.source}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground py-3.5">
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
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
    status === "Pre-Qualified" && "bg-state-qualified-bg text-state-qualified",
    status === "Disqualified" && "bg-state-disqualified-bg text-state-disqualified",
    status === "Screen Failure" && "bg-state-failed-bg text-state-failed",
    status === "Pending" && "bg-muted text-muted-foreground"
  );
  return <span className={style}>{status}</span>;
}
