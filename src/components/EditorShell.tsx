import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Files, Home, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Explorer } from "./Explorer";
import { FileTypeIcon } from "./FileTypeIcon";
import { MailComposer } from "./MailComposer";
import { Resizer } from "./Resizer";
import { SearchPanel } from "./SearchPanel";
import { StatusBar } from "./StatusBar";
import { Welcome } from "./Welcome";

const WELCOME_PATH = "README.md";

const FileView = lazy(() =>
  import("./FileView").then((module) => ({ default: module.FileView })),
);

const TerminalPanel = lazy(() => import("./TerminalPanel"));

const languageByExtension: Record<string, string> = {
  md: "Markdown",
  ts: "TypeScript",
  py: "Python",
  json: "JSON",
};

function languageFor(path: string | null): string {
  if (!path) {
    return "Markdown";
  }
  const extension = path.split(".").pop() ?? "";
  return languageByExtension[extension] ?? "Plain Text";
}

function useDesktopLayout(): boolean {
  const [desktop, setDesktop] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return desktop;
}

function tabLabel(path: string): string {
  return path.split("/").pop() ?? path;
}

function ActivityBar({
  explorerOpen,
  searchOpen,
  onToggleExplorer,
  onSearch,
  onWelcome,
}: {
  explorerOpen: boolean;
  searchOpen: boolean;
  onToggleExplorer: () => void;
  onSearch: () => void;
  onWelcome: () => void;
}) {
  return (
    <nav
      aria-label="Activity bar"
      className="flex w-12 shrink-0 flex-col items-center border-r border-line bg-titlebar"
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleExplorer}
        aria-label={explorerOpen ? "Hide explorer" : "Show explorer"}
        aria-pressed={explorerOpen}
        title="Explorer"
        className={cn(
          "relative size-12 rounded-none",
          explorerOpen
            ? "text-white after:absolute after:inset-y-0 after:left-0 after:w-0.5 after:bg-brand"
            : "text-faint hover:text-text",
        )}
      >
        <Files aria-hidden="true" className="size-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onSearch}
        aria-label="Search files"
        aria-pressed={searchOpen}
        title="Search"
        className={cn(
          "relative size-12 rounded-none",
          searchOpen
            ? "text-white after:absolute after:inset-y-0 after:left-0 after:w-0.5 after:bg-brand"
            : "text-faint hover:text-text",
        )}
      >
        <Search aria-hidden="true" className="size-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onWelcome}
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
  tabs,
  activePath,
  onSelect,
  onClose,
}: {
  tabs: string[];
  activePath: string | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}) {
  return (
    <nav
      aria-label="Open editors"
      className="scroll-area flex h-[35px] shrink-0 items-stretch overflow-x-auto border-b border-line bg-titlebar"
    >
      {tabs.map((path) => {
        const active = path === activePath;
        const label = tabLabel(path);
        return (
          <div
            key={path}
            role="presentation"
            onAuxClick={(event) => {
              if (event.button === 1) {
                event.preventDefault();
                onClose(path);
              }
            }}
            className={cn(
              "group relative flex h-full max-w-60 shrink-0 items-center border-r border-line",
              active
                ? "bg-shell text-white before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-brand"
                : "bg-titlebar text-dim",
            )}
          >
            <Button
              variant="ghost"
              aria-current={active ? "page" : undefined}
              title={label}
              onClick={() => onSelect(path)}
              className={cn(
                "h-full min-w-0 justify-start gap-1.5 rounded-none pr-1 pl-2.5 text-[13px] font-normal coarse:text-[11px]",
                active
                  ? "bg-shell text-white hover:bg-shell hover:text-white"
                  : "text-dim hover:bg-shell hover:text-text",
              )}
            >
              <FileTypeIcon path={path} />
              <span className="truncate">{label}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Close ${label}`}
              title={`Close ${label}`}
              onClick={() => onClose(path)}
              className={cn(
                "mr-0.5 size-6 rounded-sm hover:bg-white/15",
                active ? "text-text" : "text-transparent group-hover:text-dim",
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

function EmptyEditor({ onWelcome }: { onWelcome: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-shell text-[13px] text-dim">
      <p>No editors open.</p>
      <Button
        variant="link"
        onClick={onWelcome}
        className="h-auto p-0 text-[13px] text-brand"
      >
        Open README
      </Button>
    </div>
  );
}

export function EditorShell() {
  const [tabs, setTabs] = useState<string[]>([WELCOME_PATH]);
  const [activePath, setActivePath] = useState<string | null>(WELCOME_PATH);
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [sidebarView, setSidebarView] = useState<"explorer" | "search">(
    "explorer",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [explorerWidth, setExplorerWidth] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 900px)").matches
      ? 172
      : 184,
  );
  const desktop = useDesktopLayout();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key !== "f" && key !== "k") {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea")) {
        return;
      }
      event.preventDefault();
      setSidebarView("search");
      setExplorerOpen(true);
      requestAnimationFrame(() => searchInputRef.current?.focus());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openFile = (path: string) => {
    setTabs((current) => (current.includes(path) ? current : [...current, path]));
    setActivePath(path);
  };

  const openWelcome = () => openFile(WELCOME_PATH);

  const closeTab = (path: string) => {
    const index = tabs.indexOf(path);
    if (index === -1) {
      return;
    }
    const nextTabs = tabs.filter((tab) => tab !== path);
    setTabs(nextTabs);
    if (path === activePath) {
      setActivePath(nextTabs[index] ?? nextTabs[index - 1] ?? null);
    }
  };

  return (
    <div className="editor-canvas" data-testid="editor-canvas">
      <div className="flex min-h-0 flex-1">
        <ActivityBar
          explorerOpen={explorerOpen && sidebarView === "explorer"}
          searchOpen={explorerOpen && sidebarView === "search"}
          onToggleExplorer={() => {
            if (sidebarView === "explorer") {
              setExplorerOpen((value) => !value);
            } else {
              setSidebarView("explorer");
              setExplorerOpen(true);
            }
          }}
          onSearch={() => {
            if (sidebarView === "search") {
              setExplorerOpen((value) => !value);
            } else {
              setSidebarView("search");
              setExplorerOpen(true);
              requestAnimationFrame(() => searchInputRef.current?.focus());
            }
          }}
          onWelcome={openWelcome}
        />
        {explorerOpen ? (
          <>
            {sidebarView === "search" ? (
              <SearchPanel
                width={explorerWidth}
                query={searchQuery}
                onQueryChange={setSearchQuery}
                onOpen={openFile}
                onHide={() => setExplorerOpen(false)}
                inputRef={searchInputRef}
              />
            ) : (
              <Explorer
                width={explorerWidth}
                activePath={activePath ?? ""}
                onOpen={openFile}
                onHide={() => setExplorerOpen(false)}
              />
            )}
            <Resizer
              label="Resize explorer"
              value={explorerWidth}
              min={160}
              max={360}
              onResize={(delta) =>
                setExplorerWidth((width) =>
                  Math.min(360, Math.max(160, width + delta)),
                )
              }
            />
          </>
        ) : null}
        <main
          aria-label="Editor"
          className="flex min-w-0 flex-1 flex-col bg-shell"
        >
          <TabStrip
            tabs={tabs}
            activePath={activePath}
            onSelect={openFile}
            onClose={closeTab}
          />
          {activePath === null ? (
            <EmptyEditor onWelcome={openWelcome} />
          ) : activePath === WELCOME_PATH ? (
            <Welcome onOpen={openFile} />
          ) : (
            <Suspense fallback={<div className="min-h-0 flex-1 bg-shell" />}>
              <FileView path={activePath} />
            </Suspense>
          )}
          {desktop ? (
            <Suspense
              fallback={
                <div className="h-[200px] shrink-0 border-t border-line bg-titlebar" />
              }
            >
              <TerminalPanel onOpen={openFile} />
            </Suspense>
          ) : null}
        </main>
      </div>

      <StatusBar language={languageFor(activePath)} />
      <MailComposer />
    </div>
  );
}
