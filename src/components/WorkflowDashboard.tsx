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
        "relative flex items-center gap-4 p-5 rounded-xl border-2 transition-all duration-150 text-left w-full",
        colors.bg,
        colors.border,
        isSelected
          ? "ring-2 ring-primary shadow-lg scale-[1.03]"
          : "hover:shadow-md hover:scale-[1.01]",
        block.count === 0 && "opacity-40"
      )}
    >
      <span className={cn("text-3xl font-extrabold tabular-nums leading-none", colors.text)}>
        {block.count}
      </span>
      <span className="text-sm font-semibold text-foreground/80 leading-tight">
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
    <div className="flex-1 p-6 flex flex-col min-h-0">
      <div className="flex items-stretch gap-0 flex-1 overflow-x-auto">
        {blocksByStage.map((stage, stageIdx) => (
          <div key={stage.id} className="flex items-stretch flex-1">
            {/* Stage column */}
            <div className="flex-1 min-w-[200px] bg-card rounded-xl border-2 p-5 flex flex-col">
              {/* Stage header */}
              <div className="flex items-center gap-3 mb-5 pb-4 border-b-2">
                <span className="text-xs font-extrabold text-muted-foreground/40 tabular-nums">
                  {stageNumbers[stage.id]}
                </span>
                <h3 className="text-base font-extrabold uppercase tracking-widest text-foreground">
                  {stage.label}
                </h3>
              </div>
              {/* Blocks */}
              <div className="flex flex-col gap-3 flex-1">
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
