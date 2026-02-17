import { useAppState } from "@/context/AppContext";
import { workflowStages } from "@/data/mockData";
import { WorkflowBlock as WorkflowBlockType, StateColorKey } from "@/data/types";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

const colorMap: Record<StateColorKey, { bg: string; border: string; text: string }> = {
  new: { bg: "bg-state-new-bg", border: "border-state-new/30", text: "text-state-new" },
  qualified: { bg: "bg-state-qualified-bg", border: "border-state-qualified/30", text: "text-state-qualified" },
  disqualified: { bg: "bg-state-disqualified-bg", border: "border-state-disqualified/30", text: "text-state-disqualified" },
  engaged: { bg: "bg-state-engaged-bg", border: "border-state-engaged/30", text: "text-state-engaged" },
  visit: { bg: "bg-state-visit-bg", border: "border-state-visit/30", text: "text-state-visit" },
  enrolled: { bg: "bg-state-enrolled-bg", border: "border-state-enrolled/30", text: "text-state-enrolled" },
  failed: { bg: "bg-state-failed-bg", border: "border-state-failed/30", text: "text-state-failed" },
};

const stageNumbers: Record<string, string> = {
  input: "01",
  filtering: "02",
  engagement: "03",
  visit: "04",
  outcome: "05",
};

function WorkflowBlockCard({ block, isSelected, onClick }: { block: WorkflowBlockType; isSelected: boolean; onClick: () => void }) {
  const colors = colorMap[block.colorKey];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all duration-150 text-left w-full",
        colors.bg,
        colors.border,
        isSelected
          ? "ring-2 ring-primary shadow-md scale-[1.02]"
          : "hover:shadow-sm hover:scale-[1.01]",
        block.count === 0 && "opacity-40"
      )}
    >
      <span className={cn("text-xl font-bold tabular-nums leading-none min-w-[28px]", colors.text)}>
        {block.count}
      </span>
      <span className="text-xs font-medium text-foreground/70 leading-tight">
        {block.label}
      </span>
    </button>
  );
}

export function WorkflowDashboard() {
  const { workflowBlocks, selectedBlockId, selectBlock } = useAppState();

  const blocksByStage = workflowStages.map((stage) => ({
    ...stage,
    blocks: workflowBlocks.filter((b) => b.stage === stage.id),
  }));

  // Compute total candidates
  const totalCandidates = workflowBlocks.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="px-6 pt-5 pb-3">
      {/* Summary row */}
      <div className="flex items-center gap-4 mb-4">
        <span className="text-sm font-semibold text-foreground">
          {totalCandidates} candidates
        </span>
        <span className="text-xs text-muted-foreground">across {workflowBlocks.filter(b => b.count > 0).length} active states</span>
      </div>

      {/* Pipeline */}
      <div className="flex items-start gap-0">
        {blocksByStage.map((stage, stageIdx) => (
          <div key={stage.id} className="flex items-start flex-1 min-w-0">
            {/* Stage column */}
            <div className="flex-1 min-w-0 bg-card rounded-lg border p-3">
              {/* Stage header */}
              <div className="flex items-center gap-2 mb-3 pb-2.5 border-b">
                <span className="text-[10px] font-extrabold text-muted-foreground/40 tabular-nums">
                  {stageNumbers[stage.id]}
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {stage.label}
                </h3>
                <span className="ml-auto text-[10px] font-semibold text-muted-foreground tabular-nums">
                  {stage.blocks.reduce((s, b) => s + b.count, 0)}
                </span>
              </div>
              {/* Blocks */}
              <div className="flex flex-col gap-1.5">
                {stage.blocks.map((block) => (
                  <WorkflowBlockCard
                    key={block.id}
                    block={block}
                    isSelected={selectedBlockId === block.id}
                    onClick={() => selectBlock(selectedBlockId === block.id ? null : block.id)}
                  />
                ))}
              </div>
            </div>

            {/* Arrow connector */}
            {stageIdx < blocksByStage.length - 1 && (
              <div className="flex items-center px-1.5 shrink-0 pt-10">
                <ChevronRight className="h-4 w-4 text-muted-foreground/25" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
