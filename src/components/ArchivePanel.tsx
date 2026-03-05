import { useAppState } from "@/context/AppContext";
import { useState } from "react";
import { Archive, ChevronDown, ChevronUp, Users, XCircle, AlertTriangle, ArrowRightLeft, UserX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const archiveStates = [
  { id: "disqualified", label: "Disqualified", icon: XCircle, colorClass: "text-state-disqualified", bgClass: "bg-state-disqualified-bg", borderClass: "border-state-disqualified/30" },
  { id: "screen-failure", label: "Screen Failure", icon: AlertTriangle, colorClass: "text-state-failed", bgClass: "bg-state-failed-bg", borderClass: "border-state-failed/30" },
  { id: "lost-withdrawn", label: "Lost / Withdrawn", icon: UserX, colorClass: "text-state-failed", bgClass: "bg-state-failed-bg", borderClass: "border-state-failed/30" },
  { id: "relocated", label: "Relocated", icon: ArrowRightLeft, colorClass: "text-state-disqualified", bgClass: "bg-state-disqualified-bg", borderClass: "border-state-disqualified/30" },
];

export function ArchivePanel() {
  const { workflowBlocks, currentStudy, selectBlock, selectedBlockId } = useAppState();
  const [isExpanded, setIsExpanded] = useState(false);

  const archiveBlocks = archiveStates.map((as) => {
    const block = workflowBlocks.find((b) => b.id === as.id);
    return { ...as, count: block?.count ?? 0 };
  });

  const totalArchived = archiveBlocks.reduce((sum, b) => sum + b.count, 0);
  const totalPipeline = workflowBlocks.reduce((sum, b) => sum + b.count, 0);
  const conversionRate = totalPipeline > 0
    ? Math.round(((totalPipeline - totalArchived) / totalPipeline) * 100)
    : 0;

  if (totalArchived === 0) return null;

  return (
    <div className="px-6 pb-4">
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {/* Header - always visible */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-state-disqualified-bg flex items-center justify-center">
              <Archive className="h-4 w-4 text-state-disqualified" />
            </div>
            <div className="text-left">
              <h3 className="text-sm font-bold text-foreground">Archive</h3>
              <p className="text-xs text-muted-foreground">
                Participants removed from active pipeline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick stats */}
            <div className="flex items-center gap-3">
              {archiveBlocks.filter(b => b.count > 0).map((b) => (
                <div key={b.id} className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border", b.bgClass, b.colorClass, b.borderClass)}>
                  <b.icon className="h-3 w-3" />
                  <span className="tabular-nums">{b.count}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 border-l border-border pl-4">
              <div className="text-right">
                <span className="text-lg font-bold text-foreground tabular-nums">{totalArchived}</span>
                <span className="text-xs text-muted-foreground ml-1">total</span>
              </div>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </button>

        {/* Expanded content */}
        {isExpanded && (
          <div className="border-t border-border">
            {/* Metrics row */}
            <div className="px-5 py-4 bg-muted/20 flex items-center gap-6 border-b border-border">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Total Leads:</span>
                <span className="text-sm font-bold text-foreground tabular-nums">{totalPipeline}</span>
              </div>
              <div className="h-4 border-l border-border" />
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Archived:</span>
                <span className="text-sm font-bold text-state-disqualified tabular-nums">{totalArchived}</span>
              </div>
              <div className="h-4 border-l border-border" />
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Pipeline Retention:</span>
                <span className={cn(
                  "text-sm font-bold tabular-nums",
                  conversionRate >= 70 ? "text-state-enrolled" : conversionRate >= 50 ? "text-state-engaged" : "text-state-disqualified"
                )}>
                  {conversionRate}%
                </span>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="grid grid-cols-4 divide-x divide-border">
              {archiveBlocks.map((b) => {
                const isActive = selectedBlockId === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => b.count > 0 && selectBlock(isActive ? null : b.id)}
                    className={cn(
                      "px-4 py-4 text-left transition-colors",
                      b.count > 0 ? "hover:bg-muted/40 cursor-pointer" : "opacity-40 cursor-default",
                      isActive && "bg-primary/5"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <b.icon className={cn("h-4 w-4", b.colorClass)} />
                      <span className="text-xs font-semibold text-foreground">{b.label}</span>
                    </div>
                    <span className={cn("text-2xl font-bold tabular-nums", b.count > 0 ? b.colorClass : "text-muted-foreground")}>
                      {b.count}
                    </span>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {totalPipeline > 0 ? Math.round((b.count / totalPipeline) * 100) : 0}% of total
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
