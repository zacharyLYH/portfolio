import { ChevronDown, PanelLeftClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tree,
  type TreeViewElement,
} from "@/components/ui/file-tree";
import { portfolioTree, type PortfolioTreeNode } from "@/data/portfolio";
import { cn } from "@/lib/utils";

function toTreeElements(treeNodes: PortfolioTreeNode[]): TreeViewElement[] {
  return treeNodes.map((treeNode) =>
    treeNode.kind === "folder"
      ? {
          id: treeNode.path,
          name: treeNode.name,
          type: "folder",
          children: toTreeElements(treeNode.children),
        }
      : { id: treeNode.path, name: treeNode.name, type: "file" },
  );
}

const treeElements = toTreeElements(portfolioTree);
// Only experience starts open; projects and community stay collapsed.
const initiallyExpandedFolderPaths = ["experience"];

export function Explorer({
  panelWidth,
  activeFilePath,
  onOpenFile,
  onHidePanel,
  isHidden = false,
}: {
  panelWidth: number;
  activeFilePath: string;
  onOpenFile: (filePath: string) => void;
  onHidePanel: () => void;
  isHidden?: boolean;
}) {
  return (
    <aside
      aria-label="Explorer"
      style={{ width: panelWidth }}
      className={cn(
        "flex min-w-0 shrink-0 flex-col bg-panel",
        isHidden && "hidden",
      )}
    >
      <div className="flex h-[35px] items-center justify-between px-3">
        <span className="text-[11px] tracking-[0.08em] text-text">EXPLORER</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onHidePanel}
          aria-label="Hide explorer"
          title="Hide explorer"
          className="size-6 rounded-sm text-faint hover:bg-white/10 hover:text-text"
        >
          <PanelLeftClose aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <div className="flex h-[22px] items-center px-2 text-[11px] font-bold tracking-[0.04em] text-text">
        <ChevronDown aria-hidden="true" className="mr-0.5 size-3.5" />
        PORTFOLIO
      </div>
      <div className="min-h-0 flex-1">
        <Tree
          elements={treeElements}
          initialExpandedItems={initiallyExpandedFolderPaths}
          selectedId={activeFilePath}
          onSelect={onOpenFile}
          sort="none"
          indicator={false}
        />
      </div>
    </aside>
  );
}
