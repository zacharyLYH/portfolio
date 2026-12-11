import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { OfflineDinoGame } from "./OfflineDinoGame";
import { Resizer } from "./Resizer";
import { TerminalClaudeSession } from "./TerminalClaudeSession";

type Entry = { command: string; output: string };
type Mode = "shell" | "claude" | "dino";
type Recommendation = { command: string; description: string };

const initialHistory: Entry[] = [
  { command: "whoami", output: "Zachary Lee · Senior Software Engineer" },
  { command: "help", output: "Type / to browse commands." },
];

const fileCommands: Record<string, string> = {
  readme: "README.md",
  about: "about.md",
  projects: "projects/burrow-ai.md",
  social: "social.ts",
};

function outputTone(entry: Entry): string {
  const name = entry.command.replace(/^\//, "").toLowerCase();
  if (entry.output.startsWith("Unknown")) return "text-[#f85149]";
  if (entry.output.startsWith("Opening")) return "text-[#7ee787]";
  if (entry.command === "^C") return "text-[#7ee787]";
  if (name === "whoami") return "text-[#9cdcfe]";
  if (name === "help") return "text-[#dcdcaa]";
  return "text-dim";
}

const baseRecommendations: Recommendation[] = [
  { command: "readme", description: "Return to the welcome page" },
  { command: "about", description: "Open the about page" },
  { command: "projects", description: "Explore a project" },
  { command: "resume", description: "Download my resume (PDF)" },
  { command: "social", description: "Open email and GitHub links" },
  { command: "whoami", description: "A quick introduction" },
  { command: "claude", description: "Start a playful Claude session" },
  { command: "dino", description: "Play the dinosaur runner" },
  { command: "clear", description: "Clear the terminal" },
];

export default function TerminalPanel({
  onOpen,
}: {
  onOpen: (path: string) => void;
}) {
  const [history, setHistory] = useState(initialHistory);
  const [command, setCommand] = useState("");
  const [height, setHeight] = useState(220);
  const [mode, setMode] = useState<Mode>("shell");
  const [selected, setSelected] = useState(0);
  const outputRef = useRef<HTMLDivElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const activeOptionRef = useRef<HTMLLIElement>(null);
  const previousHeightRef = useRef(height);

  const filter = command.startsWith("/") ? command.slice(1).toLowerCase() : null;
  const suggestions =
    filter === null
      ? []
      : baseRecommendations.filter((item) => item.command.startsWith(filter));

  useEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [history]);

  useEffect(() => {
    if (mode !== "shell") return;

    const focusTerminal = (event: globalThis.KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      event.preventDefault();
      commandInputRef.current?.focus();
      setCommand((current) => `${current}/`);
    };

    window.addEventListener("keydown", focusTerminal);
    return () => window.removeEventListener("keydown", focusTerminal);
  }, [mode]);

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected, suggestions.length]);

  const exitMode = () => {
    setHistory((current) => [
      ...current,
      { command: "^C", output: "Returned to terminal." },
    ]);
    setHeight(previousHeightRef.current);
    setMode("shell");
  };

  const runCommand = (raw: string) => {
    const entered = raw.trim();
    const input = (entered.startsWith("/") ? entered.slice(1) : entered)
      .trim()
      .toLowerCase();
    if (!input) return;

    setCommand("");
    setSelected(0);
    if (input === "clear") {
      setHistory([]);
      return;
    }
    if (input === "claude" || input === "dino") {
      setHistory((current) => [...current, { command: entered, output: "" }]);
      previousHeightRef.current = height;
      setHeight(input === "claude" ? 360 : 320);
      setMode(input);
      return;
    }

    if (input === "resume") {
      const link = document.createElement("a");
      link.href = "/resume.pdf";
      link.download = "Zachary-Lee-Resume.pdf";
      link.click();
      setHistory((current) => [
        ...current,
        { command: entered, output: "Downloading resume.pdf" },
      ]);
      return;
    }

    const path = Object.hasOwn(fileCommands, input)
      ? fileCommands[input]
      : undefined;
    const output =
      input === "help"
        ? "Type / to browse commands."
        : input === "whoami"
          ? "Zachary Lee · Senior Software Engineer · Kuala Lumpur"
          : path
            ? `Opening ${path}`
            : `Unknown command: ${input}. Type / for recommendations.`;

    setHistory((current) => [...current, { command: entered, output }]);
    if (path) onOpen(path);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (suggestions.length) {
      runCommand(`/${suggestions[selected]?.command ?? suggestions[0].command}`);
    } else {
      runCommand(command);
    }
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setSelected((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setSelected((current) =>
        (current - 1 + suggestions.length) % suggestions.length,
      );
    } else if (event.key === "Escape" && filter !== null) {
      event.preventDefault();
      setCommand("");
    }
  };

  return (
    <section
      aria-label="Terminal"
      style={{ height }}
      className="relative flex shrink-0 flex-col bg-titlebar"
    >
      <Resizer
        orientation="horizontal"
        label="Resize terminal"
        value={height}
        min={120}
        max={460}
        onResize={(delta) =>
          setHeight((current) => Math.min(460, Math.max(120, current + delta)))
        }
      />
      <header className="flex h-7 shrink-0 items-center justify-between border-b border-line px-3 font-mono text-[10px] uppercase tracking-wider text-dim">
        <span>
          {mode === "claude" ? "Claude" : mode === "dino" ? "Offline game" : "Terminal"}
        </span>
        {mode !== "shell" ? <span>Ctrl+C to exit</span> : null}
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        {mode === "claude" ? (
          <TerminalClaudeSession onExit={exitMode} />
        ) : mode === "dino" ? (
          <OfflineDinoGame onExit={exitMode} />
        ) : (
          <>
            <div
              ref={outputRef}
              role="log"
              aria-label="Command history"
              onClick={() => commandInputRef.current?.focus()}
              className="scroll-area min-h-0 flex-1 cursor-text overflow-y-auto"
            >
              <pre className="m-0 min-h-0 w-full rounded-sm border border-line bg-shell p-2 font-mono text-[12px] leading-5 whitespace-pre-wrap coarse:text-[11px]">
                {history.map((entry, index) => (
                  <div key={index} className="whitespace-pre-wrap">
                    <div>
                      <span className="text-brand">$</span>{" "}
                      <span
                        className={
                          entry.command === "^C"
                            ? "text-[#f85149]"
                            : "text-[#9cdcfe]"
                        }
                      >
                        {entry.command}
                      </span>
                    </div>
                    {entry.output ? (
                      <div className={outputTone(entry)}>{entry.output}</div>
                    ) : null}
                  </div>
                ))}
                <div>
                  <span className="text-brand">$</span>
                </div>
              </pre>
            </div>
            <form
              onSubmit={submit}
              className="relative flex h-8 shrink-0 items-center gap-2 font-mono text-xs"
            >
              {suggestions.length ? (
                <ul
                  id="terminal-recommendations"
                  role="listbox"
                  aria-label="Command recommendations"
                  className="absolute right-0 bottom-full left-0 z-20 mb-1 max-h-40 overflow-y-auto rounded-md border border-line bg-panel p-1 shadow-xl"
                >
                  {suggestions.map((item, index) => (
                    <li
                      key={item.command}
                      id={`terminal-option-${index}`}
                      ref={index === selected ? activeOptionRef : undefined}
                      role="option"
                      aria-selected={selected === index}
                    >
                      <button
                        type="button"
                        onClick={() => runCommand(`/${item.command}`)}
                        className={`flex w-full items-center justify-between gap-4 rounded-sm px-2 py-1.5 text-left ${selected === index ? "bg-accent text-white" : "text-text hover:bg-panel-2"}`}
                      >
                        <span className="text-brand">/{item.command}</span>
                        <span className="truncate text-[11px] text-faint">
                          {item.description}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <label htmlFor="terminal-command" className="shrink-0 text-brand">
                $
              </label>
              <input
                ref={commandInputRef}
                id="terminal-command"
                autoFocus
                aria-label="Terminal command"
                aria-activedescendant={
                  suggestions.length ? `terminal-option-${selected}` : undefined
                }
                aria-controls={
                  suggestions.length ? "terminal-recommendations" : undefined
                }
                autoComplete="off"
                spellCheck={false}
                value={command}
                onChange={(event) => {
                  setCommand(event.target.value);
                  setSelected(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="type / to browse commands"
                className="terminal-command-input min-w-0 flex-1 bg-transparent text-[#9cdcfe] outline-none placeholder:text-faint"
              />
            </form>
          </>
        )}
      </div>
    </section>
  );
}
