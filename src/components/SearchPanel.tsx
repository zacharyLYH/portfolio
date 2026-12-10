import { useMemo, type RefObject } from "react";
import { PanelLeftClose, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileTypeIcon } from "./FileTypeIcon";
import { files } from "@/data/content";

const MAX_PER_FILE = 6;
const MAX_TOTAL = 40;

type Match = { line: number; text: string };
type Result = { path: string; matches: Match[] };

function find(query: string): Result[] {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  const results: Result[] = [];
  let total = 0;

  for (const [path, content] of Object.entries(files)) {
    const matches: Match[] = [];
    content.split("\n").forEach((text, index) => {
      if (matches.length >= MAX_PER_FILE || total >= MAX_TOTAL) {
        return;
      }
      if (text.toLowerCase().includes(needle)) {
        matches.push({ line: index + 1, text: text.trim() });
        total += 1;
      }
    });
    if (matches.length > 0) {
      results.push({ path, matches });
    }
    if (total >= MAX_TOTAL) {
      break;
    }
  }

  return results;
}

function highlight(text: string, query: string) {
  const needle = query.trim();
  if (!needle) {
    return text;
  }
  const pattern = new RegExp(
    `(${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "ig",
  );
  return text.split(pattern).map((part, index) =>
    part.toLowerCase() === needle.toLowerCase() ? (
      <mark
        key={index}
        className="rounded-[2px] bg-[#613214] px-0.5 text-[#f0d9b5]"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchPanel({
  width,
  query,
  onQueryChange,
  onOpen,
  onHide,
  inputRef,
}: {
  width: number;
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (path: string) => void;
  onHide: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const results = useMemo(() => find(query), [query]);
  const total = results.reduce((count, result) => count + result.matches.length, 0);

  return (
    <aside
      aria-label="Search"
      style={{ width }}
      className="flex min-w-0 shrink-0 flex-col bg-panel"
    >
      <div className="flex h-[35px] items-center justify-between px-3">
        <span className="text-[11px] tracking-[0.08em] text-text">SEARCH</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onHide}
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
            ref={inputRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onHide();
              }
            }}
            placeholder="Search files"
            aria-label="Search files"
            className="h-7 w-full min-w-0 bg-transparent text-[12px] text-text outline-none coarse:text-[11px] placeholder:text-faint"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onQueryChange("")}
              className="text-faint hover:text-text"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="scroll-area min-h-0 flex-1 overflow-auto pb-2">
        {!query.trim() ? (
          <p className="px-3 py-2 text-[11px] leading-relaxed text-faint">
            Search every file. Ctrl+F or ⌘K.
          </p>
        ) : total === 0 ? (
          <p className="px-3 py-2 text-[11px] text-faint">
            No results for “{query.trim()}”.
          </p>
        ) : (
          <ul>
            {results.map((result) => (
              <li key={result.path}>
                <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-dim">
                  <FileTypeIcon path={result.path} className="size-3.5" />
                  <span className="truncate">{result.path}</span>
                  <span className="ml-auto text-faint">
                    {result.matches.length}
                  </span>
                </div>
                <ul>
                  {result.matches.map((match) => (
                    <li key={match.line}>
                      <button
                        type="button"
                        onClick={() => onOpen(result.path)}
                        aria-label={`${result.path} line ${match.line}`}
                        className="flex w-full items-start gap-2 px-2 py-0.5 text-left text-[11px] text-dim hover:bg-accent hover:text-text"
                      >
                        <span className="w-6 shrink-0 text-right text-faint">
                          {match.line}
                        </span>
                        <span className="min-w-0 truncate font-mono">
                          {highlight(match.text, query)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
