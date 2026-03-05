import { useAppState } from "@/context/AppContext";
import { workflowStages } from "@/data/mockData";
import { WorkflowBlock as WorkflowBlockType, StateColorKey } from "@/data/types";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { ArchiveBox } from "@/components/ArchivePanel";

const colorMap: Record<StateColorKey, { bg: string; text: string; selectedBorder: string }> = {
  new: { bg: "bg-state-new-bg", text: "text-state-new", selectedBorder: "border-state-new/50" },
  qualified: { bg: "bg-state-qualified-bg", text: "text-state-qualified", selectedBorder: "border-state-qualified/50" },
  disqualified: { bg: "bg-state-disqualified-bg", text: "text-state-disqualified", selectedBorder: "border-state-disqualified/50" },
  engaged: { bg: "bg-state-engaged-bg", text: "text-state-engaged", selectedBorder: "border-state-engaged/50" },
  visit: { bg: "bg-state-visit-bg", text: "text-state-visit", selectedBorder: "border-state-visit/50" },
  enrolled: { bg: "bg-state-enrolled-bg", text: "text-state-enrolled", selectedBorder: "border-state-enrolled/50" },
  failed: { bg: "bg-state-failed-bg", text: "text-state-failed", selectedBorder: "border-state-failed/50" },
};

function WorkflowBlockCard({ block, isSelected, onClick }: { block: WorkflowBlockType; isSelected: boolean; onClick: () => void }) {
  const colors = colorMap[block.colorKey];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all duration-150 text-left w-full",
        colors.bg,
        isSelected
          ? `${colors.selectedBorder} shadow-sm border-2`
          : "border-transparent hover:shadow-sm",
        block.count === 0 && "opacity-30 cursor-default"
      )}
    >
      <span className={cn(
        "text-lg font-bold tabular-nums leading-none min-w-[28px]",
        colors.text
      )}>
        {block.count}
      </span>
      <span className="text-[13px] font-medium text-foreground/70 leading-tight">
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
    <div className="px-6 pt-5 pb-3">
      {/* Summary line */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span className="font-bold text-foreground tabular-nums">{totalCandidates}</span>
          <span>candidates</span>
          <span className="text-muted-foreground/60 mx-1">·</span>
          <span>across</span>
          <span className="font-semibold text-foreground tabular-nums">{workflowBlocks.filter(b => b.count > 0).length}</span>
          <span>active states</span>
        </div>
        <ArchiveBox />
      </div>

      {/* Pipeline */}
      <div className="flex items-stretch gap-0">
        {blocksByStage.map((stage, stageIdx) => (
          <div key={stage.id} className="flex items-stretch flex-1 min-w-0">
            {/* Stage column */}
            <div className="flex-1 min-w-0 bg-card rounded-xl border border-border overflow-hidden">
              {/* Stage header */}
              <div className="px-4 py-3 flex items-baseline justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-muted-foreground/40 tabular-nums">
                    {String(stage.number).padStart(2, "0")}
                  </span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">
                    {stage.label}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                  {stage.total}
                </span>
              </div>

              {/* Divider */}
              <div className="mx-3 border-t border-border" />

              {/* Blocks */}
              <div className="flex flex-col gap-1 p-2.5 pt-2">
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

            {/* Connector */}
            {stageIdx < blocksByStage.length - 1 && (
              <div className="flex items-center px-1 shrink-0">
                <div className="flex items-center">
                  <div className="w-3 h-px bg-border" />
                  <ChevronRight className="h-4 w-4 text-muted-foreground/50 -ml-1.5" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
