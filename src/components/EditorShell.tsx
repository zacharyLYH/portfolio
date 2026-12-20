import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Files, Home, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { portfolioPaths } from "@/data/content";
import {
  readWorkspaceRoute,
  routeForFilePath,
  writeWorkspaceRoute,
} from "@/lib/routes";
import { isWritingPath } from "@/lib/writings-path";
import { displayLanguage, fileNameOf } from "@/lib/file-type";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/utils";
import { Explorer } from "./Explorer";
import { FileTypeIcon } from "./FileTypeIcon";
import { Resizer } from "./Resizer";
import { StatusBar } from "./StatusBar";
import { Welcome } from "./Welcome";

const WELCOME_FILE_PATH = portfolioPaths.readme;

function readInitialWorkspaceState(): {
  openFilePaths: string[];
  activeFilePath: string;
} {
  const route = readWorkspaceRoute();
  const filePath =
    route && route.kind !== "welcome" ? route.filePath : WELCOME_FILE_PATH;

  return { openFilePaths: [filePath], activeFilePath: filePath };
}

const FileView = lazy(() =>
  import("./FileView").then((module) => ({ default: module.FileView })),
);

const WritingView = lazy(() =>
  import("./WritingView").then((module) => ({ default: module.WritingView })),
);

const SearchPanel = lazy(() =>
  import("./SearchPanel").then((module) => ({ default: module.SearchPanel })),
);

const TerminalPanel = lazy(() => import("./TerminalPanel"));

function ActivityBar({
  isExplorerPanelOpen,
  isSearchPanelOpen,
  onToggleExplorerPanel,
  onOpenSearchPanel,
  onOpenWelcomeScreen,
}: {
  isExplorerPanelOpen: boolean;
  isSearchPanelOpen: boolean;
  onToggleExplorerPanel: () => void;
  onOpenSearchPanel: () => void;
  onOpenWelcomeScreen: () => void;
}) {
  return (
    <nav
      aria-label="Activity bar"
      className="flex w-12 shrink-0 flex-col items-center border-r border-line bg-titlebar"
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleExplorerPanel}
        aria-label={isExplorerPanelOpen ? "Hide explorer" : "Show explorer"}
        aria-pressed={isExplorerPanelOpen}
        title="Explorer"
        className={cn(
          "relative size-12 rounded-none",
          isExplorerPanelOpen
            ? "text-white after:absolute after:inset-y-0 after:left-0 after:w-0.5 after:bg-brand"
            : "text-faint hover:text-text",
        )}
      >
        <Files aria-hidden="true" className="size-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onOpenSearchPanel}
        aria-label="Search files"
        aria-pressed={isSearchPanelOpen}
        title="Search"
        className={cn(
          "relative size-12 rounded-none",
          isSearchPanelOpen
            ? "text-white after:absolute after:inset-y-0 after:left-0 after:w-0.5 after:bg-brand"
            : "text-faint hover:text-text",
        )}
      >
        <Search aria-hidden="true" className="size-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onOpenWelcomeScreen}
        aria-label="Open README"
        title="README"
        className="size-12 rounded-none text-faint hover:text-text"
      >
        <Home aria-hidden="true" className="size-6" />
      </Button>
    </nav>
  );
}

function TabStrip({
  openFilePaths,
  activeFilePath,
  onSelectFile,
  onCloseFile,
}: {
  openFilePaths: string[];
  activeFilePath: string | null;
  onSelectFile: (filePath: string) => void;
  onCloseFile: (filePath: string) => void;
}) {
  return (
    <nav
      aria-label="Open editors"
      className="scroll-area flex h-[35px] min-w-0 shrink-0 items-stretch overflow-x-auto overflow-y-hidden border-b border-line bg-titlebar"
    >
      {openFilePaths.map((filePath) => {
        const isActiveTab = filePath === activeFilePath;
        const fileLabel = fileNameOf(filePath);
        return (
          <div
            key={filePath}
            role="presentation"
            onAuxClick={(mouseEvent) => {
              if (mouseEvent.button === 1) {
                mouseEvent.preventDefault();
                onCloseFile(filePath);
              }
            }}
            className={cn(
              "group relative flex h-full min-w-32 max-w-60 flex-[0_1_15rem] items-center border-r border-line",
              isActiveTab
                ? "bg-shell text-white before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-brand"
                : "bg-titlebar text-dim",
            )}
          >
            <Button
              variant="ghost"
              aria-current={isActiveTab ? "page" : undefined}
              title={fileLabel}
              onClick={() => onSelectFile(filePath)}
              className={cn(
                "h-full min-w-0 flex-1 justify-start gap-1.5 overflow-hidden rounded-none pr-1 pl-2.5 text-[13px] font-normal coarse:text-[11px]",
                isActiveTab
                  ? "bg-shell text-white hover:bg-shell hover:text-white"
                  : "text-dim hover:bg-shell hover:text-text",
              )}
            >
              <FileTypeIcon filePath={filePath} />
              <span className="truncate">{fileLabel}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Close ${fileLabel}`}
              title={`Close ${fileLabel}`}
              onClick={() => onCloseFile(filePath)}
              className={cn(
                "mr-0.5 size-6 rounded-sm hover:bg-white/15",
                isActiveTab
                  ? "text-text"
                  : "text-transparent group-hover:text-dim",
              )}
            >
              <X aria-hidden="true" className="size-3.5" />
            </Button>
          </div>
        );
      })}
    </nav>
  );
}

function EmptyEditor({ onOpenWelcome }: { onOpenWelcome: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-shell text-[13px] text-dim">
      <p>No editors open.</p>
      <Button
        variant="link"
        onClick={onOpenWelcome}
        className="h-auto p-0 text-[13px] text-brand"
      >
        Open README
      </Button>
    </div>
  );
}

export function EditorShell() {
  const [initialWorkspaceState] = useState(() => readInitialWorkspaceState());
  const [openFilePaths, setOpenFilePaths] = useState<string[]>(
    initialWorkspaceState.openFilePaths,
  );
  const [activeFilePath, setActiveFilePath] = useState<string | null>(
    initialWorkspaceState.activeFilePath,
  );
  const [isExplorerPanelOpen, setIsExplorerPanelOpen] = useState(true);
  const [visibleSidebarPanel, setVisibleSidebarPanel] = useState<
    "explorer" | "search"
  >("explorer");
  const [fileSearchQuery, setFileSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [explorerPanelWidth, setExplorerPanelWidth] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 900px)").matches
      ? 172
      : 184,
  );
  const isDesktopViewport = useMediaQuery("(min-width: 1024px)");

  const openSearchPanel = useCallback(() => {
    setVisibleSidebarPanel("search");
    setIsExplorerPanelOpen(true);
    requestAnimationFrame(() => searchInputRef.current?.focus());
  }, []);

  useEffect(() => {
    const handleFindShortcut = (keyboardEvent: KeyboardEvent) => {
      if (!(keyboardEvent.metaKey || keyboardEvent.ctrlKey)) {
        return;
      }
      const pressedKey = keyboardEvent.key.toLowerCase();
      if (pressedKey !== "f" && pressedKey !== "k") {
        return;
      }
      const eventTarget = keyboardEvent.target as HTMLElement | null;
      if (eventTarget?.closest("input, textarea")) {
        return;
      }
      keyboardEvent.preventDefault();
      openSearchPanel();
    };
    window.addEventListener("keydown", handleFindShortcut);
    return () => window.removeEventListener("keydown", handleFindShortcut);
  }, [openSearchPanel]);

  useEffect(() => {
    if (!readWorkspaceRoute()) {
      writeWorkspaceRoute("/", "replace");
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const route = readWorkspaceRoute();
      const filePath =
        route && route.kind !== "welcome" ? route.filePath : WELCOME_FILE_PATH;

      if (!route) {
        writeWorkspaceRoute("/", "replace");
      }

      setOpenFilePaths((currentFilePaths) =>
        currentFilePaths.includes(filePath)
          ? currentFilePaths
          : [...currentFilePaths, filePath],
      );
      setActiveFilePath(filePath);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openFile = (filePath: string) => {
    setOpenFilePaths((currentFilePaths) =>
      currentFilePaths.includes(filePath)
        ? currentFilePaths
        : [...currentFilePaths, filePath],
    );
    setActiveFilePath(filePath);
    if (filePath !== activeFilePath) {
      writeWorkspaceRoute(routeForFilePath(filePath));
    }
  };

  const openWelcomeScreen = () => openFile(WELCOME_FILE_PATH);

  const closeFileTab = (filePath: string) => {
    const closedTabIndex = openFilePaths.indexOf(filePath);
    if (closedTabIndex === -1) {
      return;
    }
    const remainingFilePaths = openFilePaths.filter(
      (openFilePath) => openFilePath !== filePath,
    );
    const nextActiveFilePath =
      filePath === activeFilePath
        ? (remainingFilePaths[closedTabIndex] ??
          remainingFilePaths[closedTabIndex - 1] ??
          null)
        : activeFilePath;

    setOpenFilePaths(remainingFilePaths);
    if (filePath === activeFilePath) {
      setActiveFilePath(nextActiveFilePath);
    }
    if (nextActiveFilePath !== activeFilePath) {
      writeWorkspaceRoute(routeForFilePath(nextActiveFilePath), "replace");
    }
  };

  return (
    <div className="editor-canvas" data-testid="editor-canvas">
      <div className="flex min-h-0 flex-1">
        <ActivityBar
          isExplorerPanelOpen={
            isExplorerPanelOpen && visibleSidebarPanel === "explorer"
          }
          isSearchPanelOpen={
            isExplorerPanelOpen && visibleSidebarPanel === "search"
          }
          onToggleExplorerPanel={() => {
            if (visibleSidebarPanel === "explorer") {
              setIsExplorerPanelOpen((isOpen) => !isOpen);
            } else {
              setVisibleSidebarPanel("explorer");
              setIsExplorerPanelOpen(true);
            }
          }}
          onOpenSearchPanel={() => {
            if (visibleSidebarPanel === "search") {
              setIsExplorerPanelOpen((isOpen) => !isOpen);
            } else {
              openSearchPanel();
            }
          }}
          onOpenWelcomeScreen={openWelcomeScreen}
        />
        {isExplorerPanelOpen && visibleSidebarPanel === "search" ? (
          <Suspense
            fallback={
              <aside
                aria-hidden="true"
                style={{ width: explorerPanelWidth }}
                className="shrink-0 bg-panel"
              />
            }
          >
            <SearchPanel
              panelWidth={explorerPanelWidth}
              searchQuery={fileSearchQuery}
              onSearchQueryChange={setFileSearchQuery}
              onOpenFile={openFile}
              onHidePanel={() => setIsExplorerPanelOpen(false)}
              searchInputRef={searchInputRef}
            />
          </Suspense>
        ) : null}
        <Explorer
          panelWidth={explorerPanelWidth}
          activeFilePath={activeFilePath ?? ""}
          onOpenFile={openFile}
          onHidePanel={() => setIsExplorerPanelOpen(false)}
          isHidden={!isExplorerPanelOpen || visibleSidebarPanel !== "explorer"}
        />
        {isExplorerPanelOpen ? (
          <Resizer
            resizerLabel="Resize explorer"
            resizerValue={explorerPanelWidth}
            minimumValue={160}
            maximumValue={360}
            onResizeBy={(resizeDelta) =>
              setExplorerPanelWidth((currentWidth) =>
                Math.min(360, Math.max(160, currentWidth + resizeDelta)),
              )
            }
          />
        ) : null}
        <main
          aria-label="Editor"
          className="flex min-w-0 flex-1 flex-col bg-shell"
        >
          <TabStrip
            openFilePaths={openFilePaths}
            activeFilePath={activeFilePath}
            onSelectFile={openFile}
            onCloseFile={closeFileTab}
          />
          {activeFilePath === null ? (
            <EmptyEditor onOpenWelcome={openWelcomeScreen} />
          ) : activeFilePath === WELCOME_FILE_PATH ? (
            <Welcome onOpenFile={openFile} />
          ) : isWritingPath(activeFilePath) ? (
            <Suspense fallback={<div className="min-h-0 flex-1 bg-shell" />}>
              <WritingView key={activeFilePath} filePath={activeFilePath} />
            </Suspense>
          ) : (
            <Suspense fallback={<div className="min-h-0 flex-1 bg-shell" />}>
              <FileView filePath={activeFilePath} />
            </Suspense>
          )}
          {isDesktopViewport ? (
            <Suspense
              fallback={
                <div className="h-[200px] shrink-0 border-t border-line bg-titlebar" />
              }
            >
              <TerminalPanel onOpenFile={openFile} />
            </Suspense>
          ) : null}
        </main>
      </div>

      <StatusBar editorLanguage={displayLanguage(activeFilePath)} />
    </div>
  );
}
