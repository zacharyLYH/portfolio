import { ChevronDown, PanelLeftClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tree,
  type TreeViewElement,
} from "@/components/ui/file-tree";
import { tree, type TreeNode } from "@/data/portfolio";

function toElements(nodes: TreeNode[]): TreeViewElement[] {
  return nodes.map((node) =>
    node.kind === "folder"
      ? {
          id: node.path,
          name: node.name,
          type: "folder",
          children: toElements(node.children),
        }
      : { id: node.path, name: node.name, type: "file" },
  );
}

function folderIds(nodes: TreeNode[]): string[] {
  return nodes.flatMap((node) =>
    node.kind === "folder"
      ? [node.path, ...folderIds(node.children)]
      : [],
  );
}

const elements = toElements(tree);
const expandedItems = folderIds(
  tree.filter((node) => node.path === "experience"),
);

export function Explorer({
  width,
  activePath,
  onOpen,
  onHide,
}: {
  width: number;
  activePath: string;
  onOpen: (path: string) => void;
  onHide: () => void;
}) {
  return (
    <aside
      aria-label="Explorer"
      style={{ width }}
      className="flex min-w-0 shrink-0 flex-col bg-panel"
    >
      <div className="flex h-[35px] items-center justify-between px-3">
        <span className="text-[11px] tracking-[0.08em] text-text">EXPLORER</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onHide}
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
          elements={elements}
          initialExpandedItems={expandedItems}
          selectedId={activePath}
          onSelect={onOpen}
          sort="none"
          indicator={false}
        />
      </div>
    </aside>
  );
}
