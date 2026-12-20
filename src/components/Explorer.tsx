import { useMemo, useRef, useState } from "react";
import { ChevronDown, PanelLeftClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tree,
  type TreeViewElement,
} from "@/components/ui/file-tree";
import { portfolioTree, type PortfolioTreeNode } from "@/data/portfolio";
import type { WritingTreeNode } from "@/data/writings";
import { cn } from "@/lib/utils";

const WRITINGS_FOLDER_ID = "writings";

function toTreeElements(
  treeNodes: readonly (PortfolioTreeNode | WritingTreeNode)[],
): TreeViewElement[] {
  return treeNodes.map((treeNode) =>
    treeNode.kind === "folder"
      ? {
          id: treeNode.path,
          name: treeNode.name,
          type: "folder",
          children: toTreeElements(treeNode.children ?? []),
        }
      : { id: treeNode.path, name: treeNode.name, type: "file" },
  );
}

const portfolioTreeElements = toTreeElements(portfolioTree);
// Only experience starts open; projects, community, and writings stay collapsed.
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
  const [writingsChildren, setWritingsChildren] = useState<
    TreeViewElement[] | null
  >(null);
  const [writingsLoadState, setWritingsLoadState] = useState<
    "idle" | "loading" | "error"
  >("idle");
  const writingsRequestStarted = useRef(false);

  const loadWritings = (treeElementId: string) => {
    if (
      treeElementId !== WRITINGS_FOLDER_ID ||
      writingsChildren !== null ||
      writingsRequestStarted.current
    ) {
      return;
    }

    writingsRequestStarted.current = true;
    setWritingsLoadState("loading");

    void import("@/data/writings")
      .then(async (writings) => {
        const index = await writings.loadWritingsIndex();
        const elements = toTreeElements(
          writings.buildWritingsTree(index.files),
        );

        setWritingsChildren(
          elements.length > 0
            ? elements
            : [
                {
                  id: "writings-empty",
                  name: "No writings yet",
                  type: "file",
                  isSelectable: false,
                },
              ],
        );
        setWritingsLoadState("idle");
      })
      .catch(() => setWritingsLoadState("error"))
      .finally(() => {
        writingsRequestStarted.current = false;
      });
  };

  const writingsTreeElement = useMemo<TreeViewElement>(() => {
    const children: TreeViewElement[] = writingsChildren ?? [
      {
        id: "writings-status",
        name:
          writingsLoadState === "error"
            ? "Couldn't load writings"
            : "Loading writings…",
        type: "file",
        isSelectable: false,
      },
    ];

    return {
      id: WRITINGS_FOLDER_ID,
      name: WRITINGS_FOLDER_ID,
      type: "folder",
      children,
    };
  }, [writingsChildren, writingsLoadState]);

  const treeElements = useMemo(() => {
    const rootElements = [...portfolioTreeElements];
    let writingsInsertIndex = rootElements.length;

    for (let elementIndex = rootElements.length - 1; elementIndex >= 0; elementIndex -= 1) {
      if (rootElements[elementIndex].type === "folder") {
        writingsInsertIndex = elementIndex + 1;
        break;
      }
    }

    return [
      ...rootElements.slice(0, writingsInsertIndex),
      writingsTreeElement,
      ...rootElements.slice(writingsInsertIndex),
    ];
  }, [writingsTreeElement]);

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
          onExpand={loadWritings}
          sort="none"
          indicator={false}
        />
      </div>
    </aside>
  );
}
