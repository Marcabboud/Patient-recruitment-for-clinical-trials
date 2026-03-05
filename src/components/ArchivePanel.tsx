import { useAppState } from "@/context/AppContext";
import { useState } from "react";
import { Archive, Users, XCircle, AlertTriangle, ArrowRightLeft, UserX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const archiveStates = [
  { id: "disqualified", label: "Disqualified", icon: XCircle, colorClass: "text-state-disqualified", bgClass: "bg-state-disqualified-bg", borderClass: "border-state-disqualified/30" },
  { id: "screen-failure", label: "Screen Failure", icon: AlertTriangle, colorClass: "text-state-failed", bgClass: "bg-state-failed-bg", borderClass: "border-state-failed/30" },
  { id: "lost-withdrawn", label: "Lost / Withdrawn", icon: UserX, colorClass: "text-state-failed", bgClass: "bg-state-failed-bg", borderClass: "border-state-failed/30" },
  { id: "relocated", label: "Relocated", icon: ArrowRightLeft, colorClass: "text-state-disqualified", bgClass: "bg-state-disqualified-bg", borderClass: "border-state-disqualified/30" },
];

export function ArchiveBox() {
  const { workflowBlocks, selectBlock, selectedBlockId } = useAppState();
  const [open, setOpen] = useState(false);

  const archiveBlocks = archiveStates.map((as) => {
    const block = workflowBlocks.find((b) => b.id === as.id);
    return { ...as, count: block?.count ?? 0 };
  });

  const totalArchived = archiveBlocks.reduce((sum, b) => sum + b.count, 0);
  const totalPipeline = workflowBlocks.reduce((sum, b) => sum + b.count, 0);
  const retentionRate = totalPipeline > 0
    ? Math.round(((totalPipeline - totalArchived) / totalPipeline) * 100)
    : 0;

  if (totalArchived === 0) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors",
          open && "ring-2 ring-primary/30 shadow-sm"
        )}>
          <Archive className="h-3.5 w-3.5 text-state-disqualified" />
          <span className="text-xs font-semibold text-foreground">Archive</span>
          <span className="text-xs font-bold text-state-disqualified tabular-nums bg-state-disqualified-bg px-1.5 py-0.5 rounded">
            {totalArchived}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 bg-popover border-border shadow-lg">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Archive Summary</h3>
          <p className="text-xs text-muted-foreground">Participants removed from pipeline</p>
        </div>

        {/* Metrics */}
        <div className="px-4 py-3 bg-muted/20 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Leads:</span>
            <span className="text-xs font-bold text-foreground tabular-nums">{totalPipeline}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Retention:</span>
            <span className={cn(
              "text-xs font-bold tabular-nums",
              retentionRate >= 70 ? "text-state-enrolled" : retentionRate >= 50 ? "text-state-engaged" : "text-state-disqualified"
            )}>
              {retentionRate}%
            </span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="divide-y divide-border">
          {archiveBlocks.map((b) => {
            const isActive = selectedBlockId === b.id;
            return (
              <button
                key={b.id}
                onClick={() => {
                  if (b.count > 0) {
                    selectBlock(isActive ? null : b.id);
                    setOpen(false);
                  }
                }}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3 text-left transition-colors",
                  b.count > 0 ? "hover:bg-muted/40 cursor-pointer" : "opacity-40 cursor-default",
                  isActive && "bg-primary/5"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <b.icon className={cn("h-4 w-4", b.colorClass)} />
                  <span className="text-sm font-medium text-foreground">{b.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {totalPipeline > 0 ? Math.round((b.count / totalPipeline) * 100) : 0}%
                  </span>
                  <span className={cn("text-sm font-bold tabular-nums", b.count > 0 ? b.colorClass : "text-muted-foreground")}>
                    {b.count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
