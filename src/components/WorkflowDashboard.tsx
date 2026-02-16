import { useAppState } from "@/context/AppContext";
import { workflowStages } from "@/data/mockData";
import { WorkflowBlock as WorkflowBlockType, StateColorKey } from "@/data/types";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

const colorMap: Record<StateColorKey, { bg: string; border: string; text: string; countBg: string }> = {
  new: { bg: "bg-state-new-bg", border: "border-state-new/30", text: "text-state-new", countBg: "bg-state-new/10" },
  qualified: { bg: "bg-state-qualified-bg", border: "border-state-qualified/30", text: "text-state-qualified", countBg: "bg-state-qualified/10" },
  disqualified: { bg: "bg-state-disqualified-bg", border: "border-state-disqualified/30", text: "text-state-disqualified", countBg: "bg-state-disqualified/10" },
  engaged: { bg: "bg-state-engaged-bg", border: "border-state-engaged/30", text: "text-state-engaged", countBg: "bg-state-engaged/10" },
  visit: { bg: "bg-state-visit-bg", border: "border-state-visit/30", text: "text-state-visit", countBg: "bg-state-visit/10" },
  enrolled: { bg: "bg-state-enrolled-bg", border: "border-state-enrolled/30", text: "text-state-enrolled", countBg: "bg-state-enrolled/10" },
  failed: { bg: "bg-state-failed-bg", border: "border-state-failed/30", text: "text-state-failed", countBg: "bg-state-failed/10" },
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
        "relative flex items-center gap-4 p-4 rounded-lg border transition-all duration-150 text-left w-full",
        colors.bg,
        colors.border,
        isSelected
          ? "ring-2 ring-primary shadow-md scale-[1.02]"
          : "hover:shadow-sm hover:scale-[1.01]",
        block.count === 0 && "opacity-40"
      )}
    >
      <span className={cn("text-2xl font-bold tabular-nums leading-none", colors.text)}>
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

  return (
    <div className="p-6">
      <div className="flex items-stretch gap-0 overflow-x-auto">
        {blocksByStage.map((stage, stageIdx) => (
          <div key={stage.id} className="flex items-stretch">
            {/* Stage column */}
            <div className="flex-1 min-w-[200px] bg-card rounded-lg border p-4">
              {/* Stage header */}
              <div className="flex items-center gap-2 mb-4 pb-3 border-b">
                <span className="text-[10px] font-bold text-muted-foreground/50 tabular-nums">
                  {stageNumbers[stage.id]}
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wide text-foreground">
                  {stage.label}
                </h3>
              </div>
              {/* Blocks */}
              <div className="flex flex-col gap-2">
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

            {/* Arrow connector between stages */}
            {stageIdx < blocksByStage.length - 1 && (
              <div className="flex items-center px-2 shrink-0">
                <ChevronRight className="h-5 w-5 text-muted-foreground/30" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
