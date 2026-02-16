import { useAppState } from "@/context/AppContext";
import { ArrowLeft, ArrowRightLeft } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function CandidateList() {
  const { candidates, selectedBlockId, workflowBlocks, selectBlock, selectCandidate, selectedCandidate, currentStudy } = useAppState();

  if (!selectedBlockId) return null;

  const block = workflowBlocks.find((b) => b.id === selectedBlockId);
  if (!block) return null;

  return (
    <div className="px-6 pb-6">
      <div className="bg-card rounded-lg border shadow-sm">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <button
              onClick={() => selectBlock(null)}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-base font-bold">{block.label}</h2>
              <p className="text-xs text-muted-foreground">
                {candidates.length} candidate{candidates.length !== 1 ? "s" : ""} · {currentStudy.name}
              </p>
            </div>
          </div>
        </div>

        {candidates.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No candidates in this state.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="text-xs">
                <TableHead className="w-[80px]">ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Eligibility</TableHead>
                <TableHead>Contact Status</TableHead>
                <TableHead>Next Action</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className="w-[100px]">Last Activity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((c) => {
                const state = c.studyStates[currentStudy.id];
                return (
                  <TableRow
                    key={c.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted/50 text-sm",
                      selectedCandidate?.id === c.id && "bg-primary/10 ring-1 ring-primary/20 hover:bg-primary/15"
                    )}
                    onClick={() => selectCandidate(c)}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {c.id}
                    </TableCell>
                    <TableCell className="font-medium">
                      {c.lastName}, {c.firstName}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={state?.eligibilityStatus || "—"} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {state?.contactStatus || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {state?.nextAction || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {c.source}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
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
    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
    status === "Pre-Qualified" && "bg-state-qualified-bg text-state-qualified",
    status === "Disqualified" && "bg-state-disqualified-bg text-state-disqualified",
    status === "Screen Failure" && "bg-state-failed-bg text-state-failed",
    status === "Pending" && "bg-muted text-muted-foreground"
  );
  return <span className={style}>{status}</span>;
}
