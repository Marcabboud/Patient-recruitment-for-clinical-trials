import { useAppState } from "@/context/AppContext";
import { workflowStages } from "@/data/mockData";
import { WorkflowBlock as WorkflowBlockType, StateColorKey } from "@/data/types";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

const colorMap: Record<StateColorKey, { bg: string; border: string; text: string; countBg: string }> = {
  new: { bg: "bg-state-new-bg", border: "border-state-new/40", text: "text-state-new", countBg: "bg-state-new/15" },
  qualified: { bg: "bg-state-qualified-bg", border: "border-state-qualified/40", text: "text-state-qualified", countBg: "bg-state-qualified/15" },
  disqualified: { bg: "bg-state-disqualified-bg", border: "border-state-disqualified/40", text: "text-state-disqualified", countBg: "bg-state-disqualified/15" },
  engaged: { bg: "bg-state-engaged-bg", border: "border-state-engaged/40", text: "text-state-engaged", countBg: "bg-state-engaged/15" },
  visit: { bg: "bg-state-visit-bg", border: "border-state-visit/40", text: "text-state-visit", countBg: "bg-state-visit/15" },
  enrolled: { bg: "bg-state-enrolled-bg", border: "border-state-enrolled/40", text: "text-state-enrolled", countBg: "bg-state-enrolled/15" },
  failed: { bg: "bg-state-failed-bg", border: "border-state-failed/40", text: "text-state-failed", countBg: "bg-state-failed/15" },
};

function WorkflowBlockCard({ block, isSelected, onClick }: { block: WorkflowBlockType; isSelected: boolean; onClick: () => void }) {
  const colors = colorMap[block.colorKey];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3.5 py-3 rounded-lg border-2 transition-all duration-150 text-left w-full group",
        colors.bg,
        isSelected
          ? `${colors.border} ring-2 ring-primary/40 shadow-md`
          : `border-transparent hover:${colors.border} hover:shadow-sm`,
        block.count === 0 && "opacity-35 cursor-default"
      )}
    >
      {/* Count badge */}
      <span className={cn(
        "text-2xl font-black tabular-nums leading-none min-w-[36px] text-center",
        colors.text
      )}>
        {block.count}
      </span>
      {/* Label */}
      <span className="text-xs font-semibold text-foreground/75 leading-tight">
        {block.label}
      </span>
    </button>
  );
}

export function WorkflowDashboard() {
  const { workflowBlocks, selectedBlockId, selectBlock } = useAppState();

  const blocksByStage = workflowStages.map((stage, idx) => ({
    ...stage,
    number: idx + 1,
    blocks: workflowBlocks.filter((b) => b.stage === stage.id),
    total: workflowBlocks.filter((b) => b.stage === stage.id).reduce((s, b) => s + b.count, 0),
  }));

  const totalCandidates = workflowBlocks.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="px-6 pt-4 pb-4">
      {/* Pipeline */}
      <div className="flex items-stretch gap-0">
        {blocksByStage.map((stage, stageIdx) => (
          <div key={stage.id} className="flex items-stretch flex-1 min-w-0">
            {/* Stage column */}
            <div className="flex-1 min-w-0 bg-card rounded-xl border-2 border-border overflow-hidden">
              {/* Stage header */}
              <div className="px-4 py-3 border-b-2 border-border bg-muted/30 flex items-center gap-3">
                {/* Big step number */}
                <span className="text-4xl font-black tabular-nums text-foreground/10 leading-none select-none">
                  {String(stage.number).padStart(2, "0")}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-extrabold uppercase tracking-widest text-foreground">
                    {stage.label}
                  </h3>
                  <p className="text-xs text-muted-foreground font-medium tabular-nums">
                    {stage.total} candidate{stage.total !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              {/* Blocks */}
              <div className="flex flex-col gap-1.5 p-2.5">
                {stage.blocks.map((block) => (
                  <WorkflowBlockCard
                    key={block.id}
                    block={block}
                    isSelected={selectedBlockId === block.id}
                    onClick={() => block.count > 0 && selectBlock(selectedBlockId === block.id ? null : block.id)}
                  />
                ))}
              </div>
            </div>

            {/* Arrow connector */}
            {stageIdx < blocksByStage.length - 1 && (
              <div className="flex items-center px-2 shrink-0">
                <ChevronRight className="h-5 w-5 text-muted-foreground/30" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary footer */}
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{totalCandidates}</span> total candidates across
        <span className="font-semibold text-foreground">{workflowBlocks.filter(b => b.count > 0).length}</span> active states
      </div>
    </div>
  );
}
