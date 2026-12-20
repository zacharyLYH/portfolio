import { useEffect, useMemo, useState, type RefObject } from "react";
import { PanelLeftClose, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileTypeIcon } from "./FileTypeIcon";
import { fileContentsByPath } from "@/data/content";
import { loadWritingsContent } from "@/data/writings";

const MAX_MATCHES_PER_FILE = 6;
const MAX_TOTAL_MATCHES = 40;

type SearchLineMatch = { lineNumber: number; lineText: string };
type SearchFileResult = {
  filePath: string;
  lineMatches: SearchLineMatch[];
};
type SearchFileSource = readonly [filePath: string, fileContent: string];
type WritingsContentState =
  | { status: "idle" }
  | { status: "ready"; files: SearchFileSource[] }
  | { status: "error" };

function findMatchingFiles(
  searchQuery: string,
  fileSources: readonly SearchFileSource[],
): SearchFileResult[] {
  const normalizedSearchTerm = searchQuery.trim().toLowerCase();
  if (!normalizedSearchTerm) {
    return [];
  }

  const fileResults: SearchFileResult[] = [];
  let remainingMatchBudget = MAX_TOTAL_MATCHES;

  for (const [filePath, fileContent] of fileSources) {
    const lineMatches: SearchLineMatch[] = [];

    for (const [lineIndex, lineText] of fileContent.split("\n").entries()) {
      if (
        lineMatches.length === MAX_MATCHES_PER_FILE ||
        remainingMatchBudget === 0
      ) {
        break;
      }
      if (!lineText.toLowerCase().includes(normalizedSearchTerm)) {
        continue;
      }
      lineMatches.push({
        lineNumber: lineIndex + 1,
        lineText: lineText.trim(),
      });
      remainingMatchBudget -= 1;
    }

    if (lineMatches.length > 0) {
      fileResults.push({ filePath, lineMatches });
    }
    if (remainingMatchBudget === 0) {
      break;
    }
  }

  return fileResults;
}

function highlightSearchMatches(lineText: string, searchQuery: string) {
  const searchTerm = searchQuery.trim();
  if (!searchTerm) {
    return lineText;
  }
  const matchPattern = new RegExp(
    `(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "ig",
  );
  return lineText.split(matchPattern).map((textSegment, segmentIndex) =>
    textSegment.toLowerCase() === searchTerm.toLowerCase() ? (
      <mark
        key={segmentIndex}
        className="rounded-[2px] bg-[#613214] px-0.5 text-[#f0d9b5]"
      >
        {textSegment}
      </mark>
    ) : (
      textSegment
    ),
  );
}

export function SearchPanel({
  panelWidth,
  searchQuery,
  onSearchQueryChange,
  onOpenFile,
  onHidePanel,
  searchInputRef,
}: {
  panelWidth: number;
  searchQuery: string;
  onSearchQueryChange: (nextSearchQuery: string) => void;
  onOpenFile: (filePath: string) => void;
  onHidePanel: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}) {
  const [writingsContent, setWritingsContent] = useState<WritingsContentState>({
    status: "idle",
  });

  useEffect(() => {
    const abortController = new AbortController();

    loadWritingsContent(abortController.signal)
      .then((files) => {
        if (!abortController.signal.aborted) {
          setWritingsContent({ status: "ready", files });
        }
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          setWritingsContent({ status: "error" });
        }
      });

    return () => abortController.abort();
  }, []);

  const fileSources = useMemo<SearchFileSource[]>(
    () => [
      ...Object.entries(fileContentsByPath),
      ...(writingsContent.status === "ready" ? writingsContent.files : []),
    ],
    [writingsContent],
  );
  const fileResults = useMemo(
    () => findMatchingFiles(searchQuery, fileSources),
    [searchQuery, fileSources],
  );
  const isSearchingWritings = writingsContent.status === "idle";
  const totalMatchCount = fileResults.reduce(
    (matchCount, fileResult) => matchCount + fileResult.lineMatches.length,
    0,
  );

  return (
    <aside
      aria-label="Search"
      style={{ width: panelWidth }}
      className="flex min-w-0 shrink-0 flex-col bg-panel"
    >
      <div className="flex h-[35px] items-center justify-between px-3">
        <span className="text-[11px] tracking-[0.08em] text-text">SEARCH</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onHidePanel}
          aria-label="Hide search"
          title="Hide search"
          className="size-6 rounded-sm text-faint hover:bg-white/10 hover:text-text"
        >
          <PanelLeftClose aria-hidden="true" className="size-4" />
        </Button>
      </div>

      <div className="px-2 pb-2">
        <div className="flex items-center gap-1.5 rounded-sm border border-line bg-shell px-2 focus-within:border-brand">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
          <input
            ref={searchInputRef}
            value={searchQuery}
            autoFocus
            onChange={(changeEvent) =>
              onSearchQueryChange(changeEvent.target.value)
            }
            onKeyDown={(keyboardEvent) => {
              if (keyboardEvent.key === "Escape") {
                onHidePanel();
              }
            }}
            placeholder="Search files"
            aria-label="Search files"
            className="h-7 w-full min-w-0 bg-transparent text-[12px] text-text outline-none coarse:text-[11px] placeholder:text-faint"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchQueryChange("")}
              className="text-faint hover:text-text"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="scroll-area min-h-0 flex-1 overflow-auto pb-2">
        {!searchQuery.trim() ? (
          <p className="px-3 py-2 text-[11px] leading-relaxed text-faint">
            Search every file. Ctrl+F or ⌘K.
          </p>
        ) : (
          <>
            {isSearchingWritings ? (
              <p role="status" className="px-3 py-2 text-[11px] text-faint">
                Searching writings…
              </p>
            ) : null}
            {writingsContent.status === "error" ? (
              <p className="px-3 py-2 text-[11px] text-faint">
                Writings search unavailable.
              </p>
            ) : null}
            {totalMatchCount === 0 ? (
              <p className="px-3 py-2 text-[11px] text-faint">
                No results for “{searchQuery.trim()}”.
              </p>
            ) : (
              <ul>
                {fileResults.map((fileResult) => (
                  <li key={fileResult.filePath}>
                    <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-dim">
                      <FileTypeIcon
                        filePath={fileResult.filePath}
                        className="size-3.5"
                      />
                      <span className="truncate">{fileResult.filePath}</span>
                      <span className="ml-auto text-faint">
                        {fileResult.lineMatches.length}
                      </span>
                    </div>
                    <ul>
                      {fileResult.lineMatches.map((lineMatch) => (
                        <li key={lineMatch.lineNumber}>
                          <button
                            type="button"
                            onClick={() => onOpenFile(fileResult.filePath)}
                            aria-label={`${fileResult.filePath} line ${lineMatch.lineNumber}`}
                            className="flex w-full items-start gap-2 px-2 py-0.5 text-left text-[11px] text-dim hover:bg-accent hover:text-text"
                          >
                            <span className="w-6 shrink-0 text-right text-faint">
                              {lineMatch.lineNumber}
                            </span>
                            <span className="min-w-0 truncate font-mono">
                              {highlightSearchMatches(
                                lineMatch.lineText,
                                searchQuery,
                              )}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
