import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  portfolioPaths,
  resumeDownloadHref,
  resumeFileName,
} from "@/data/content";
import { portfolioProfile } from "@/data/portfolio";
import { OfflineDinoGame } from "./OfflineDinoGame";
import { Resizer } from "./Resizer";
import { TerminalClaudeSession } from "./TerminalClaudeSession";

type TerminalHistoryEntry = { command: string; output: string };
type TerminalMode = "shell" | "claude" | "dino";
type SlashCommandRecommendation = { command: string; description: string };

const initialTerminalHistory: TerminalHistoryEntry[] = [
  {
    command: "whoami",
    output: `${portfolioProfile.name} · ${portfolioProfile.title}`,
  },
  { command: "help", output: "Type / to browse commands." },
];

const commandTargetFilePaths: Record<string, string> = {
  readme: portfolioPaths.readme,
  about: portfolioPaths.about,
  projects: portfolioPaths.burrowAi,
  social: portfolioPaths.social,
};

function terminalOutputTone(historyEntry: TerminalHistoryEntry): string {
  const commandName = historyEntry.command.replace(/^\//, "").toLowerCase();
  if (historyEntry.output.startsWith("Unknown")) return "text-[#f85149]";
  if (historyEntry.output.startsWith("Opening")) return "text-[#7ee787]";
  if (historyEntry.command === "^C") return "text-[#7ee787]";
  if (commandName === "whoami") return "text-[#9cdcfe]";
  if (commandName === "help") return "text-[#dcdcaa]";
  return "text-dim";
}

const slashCommandRecommendations: SlashCommandRecommendation[] = [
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
  onOpenFile,
}: {
  onOpenFile: (filePath: string) => void;
}) {
  const [terminalHistory, setTerminalHistory] =
    useState(initialTerminalHistory);
  const [commandInput, setCommandInput] = useState("");
  const [terminalHeightPx, setTerminalHeightPx] = useState(220);
  const [terminalMode, setTerminalMode] = useState<TerminalMode>("shell");
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const terminalOutputRef = useRef<HTMLDivElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const activeSuggestionRef = useRef<HTMLLIElement>(null);
  const heightBeforeSessionRef = useRef(terminalHeightPx);

  const suggestionQuery = commandInput.startsWith("/")
    ? commandInput.slice(1).toLowerCase()
    : null;
  const matchingSuggestions =
    suggestionQuery === null
      ? []
      : slashCommandRecommendations.filter((slashCommand) =>
          slashCommand.command.startsWith(suggestionQuery),
        );

  useEffect(() => {
    const terminalOutput = terminalOutputRef.current;
    if (terminalOutput) {
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }
  }, [terminalHistory]);

  useEffect(() => {
    if (terminalMode !== "shell") return;

    const focusTerminalOnSlash = (keyboardEvent: globalThis.KeyboardEvent) => {
      if (
        keyboardEvent.key !== "/" ||
        keyboardEvent.metaKey ||
        keyboardEvent.ctrlKey ||
        keyboardEvent.altKey ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }
      const eventTarget = keyboardEvent.target as HTMLElement | null;
      if (
        eventTarget?.closest(
          "input, textarea, select, [contenteditable='true']",
        )
      ) {
        return;
      }
      keyboardEvent.preventDefault();
      commandInputRef.current?.focus();
      setCommandInput((currentCommandInput) => `${currentCommandInput}/`);
    };

    window.addEventListener("keydown", focusTerminalOnSlash);
    return () => window.removeEventListener("keydown", focusTerminalOnSlash);
  }, [terminalMode]);

  useEffect(() => {
    activeSuggestionRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedSuggestionIndex, matchingSuggestions.length]);

  const returnToShell = () => {
    setTerminalHistory((currentHistory) => [
      ...currentHistory,
      { command: "^C", output: "Returned to terminal." },
    ]);
    setTerminalHeightPx(heightBeforeSessionRef.current);
    setTerminalMode("shell");
  };

  const runTerminalCommand = (rawCommandInput: string) => {
    const enteredCommand = rawCommandInput.trim();
    const normalizedCommand = (
      enteredCommand.startsWith("/") ? enteredCommand.slice(1) : enteredCommand
    )
      .trim()
      .toLowerCase();
    if (!normalizedCommand) return;

    setCommandInput("");
    setSelectedSuggestionIndex(0);
    if (normalizedCommand === "clear") {
      setTerminalHistory([]);
      return;
    }
    if (normalizedCommand === "claude" || normalizedCommand === "dino") {
      setTerminalHistory((currentHistory) => [
        ...currentHistory,
        { command: enteredCommand, output: "" },
      ]);
      heightBeforeSessionRef.current = terminalHeightPx;
      setTerminalHeightPx(normalizedCommand === "claude" ? 360 : 320);
      setTerminalMode(normalizedCommand);
      return;
    }

    if (normalizedCommand === "resume") {
      const resumeDownloadLink = document.createElement("a");
      resumeDownloadLink.href = resumeDownloadHref;
      resumeDownloadLink.download = resumeFileName;
      resumeDownloadLink.click();
      setTerminalHistory((currentHistory) => [
        ...currentHistory,
        { command: enteredCommand, output: "Downloading resume.pdf" },
      ]);
      return;
    }

    const targetFilePath = Object.hasOwn(
      commandTargetFilePaths,
      normalizedCommand,
    )
      ? commandTargetFilePaths[normalizedCommand]
      : undefined;
    const commandOutput =
      normalizedCommand === "help"
        ? "Type / to browse commands."
        : normalizedCommand === "whoami"
          ? `${portfolioProfile.name} · ${portfolioProfile.title} · ${portfolioProfile.city}`
          : targetFilePath
            ? `Opening ${targetFilePath}`
            : `Unknown command: ${normalizedCommand}. Type / for recommendations.`;

    setTerminalHistory((currentHistory) => [
      ...currentHistory,
      { command: enteredCommand, output: commandOutput },
    ]);
    if (targetFilePath) {
      onOpenFile(targetFilePath);
    }
  };

  const submitTerminalCommand = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    if (matchingSuggestions.length) {
      runTerminalCommand(
        `/${matchingSuggestions[selectedSuggestionIndex]?.command ?? matchingSuggestions[0].command}`,
      );
    } else {
      runTerminalCommand(commandInput);
    }
  };

  const handleCommandInputKeyDown = (
    keyboardEvent: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (keyboardEvent.key === "ArrowDown" && matchingSuggestions.length) {
      keyboardEvent.preventDefault();
      setSelectedSuggestionIndex(
        (currentIndex) => (currentIndex + 1) % matchingSuggestions.length,
      );
    } else if (keyboardEvent.key === "ArrowUp" && matchingSuggestions.length) {
      keyboardEvent.preventDefault();
      setSelectedSuggestionIndex(
        (currentIndex) =>
          (currentIndex - 1 + matchingSuggestions.length) %
          matchingSuggestions.length,
      );
    } else if (keyboardEvent.key === "Escape" && suggestionQuery !== null) {
      keyboardEvent.preventDefault();
      setCommandInput("");
    }
  };

  return (
    <section
      aria-label="Terminal"
      style={{ height: terminalHeightPx }}
      className="relative flex shrink-0 flex-col bg-titlebar"
    >
      <Resizer
        orientation="horizontal"
        resizerLabel="Resize terminal"
        resizerValue={terminalHeightPx}
        minimumValue={120}
        maximumValue={460}
        onResizeBy={(resizeDelta) =>
          setTerminalHeightPx((currentHeight) =>
            Math.min(460, Math.max(120, currentHeight + resizeDelta)),
          )
        }
      />
      <header className="flex h-7 shrink-0 items-center justify-between border-b border-line px-3 font-mono text-[10px] uppercase tracking-wider text-dim">
        <span>
          {terminalMode === "claude"
            ? "Claude"
            : terminalMode === "dino"
              ? "Offline game"
              : "Terminal"}
        </span>
        {terminalMode !== "shell" ? <span>Ctrl+C to exit</span> : null}
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
        {terminalMode === "claude" ? (
          <TerminalClaudeSession onExitSession={returnToShell} />
        ) : terminalMode === "dino" ? (
          <OfflineDinoGame onExitGame={returnToShell} />
        ) : (
          <>
            <div
              ref={terminalOutputRef}
              role="log"
              aria-label="Command history"
              onClick={() => commandInputRef.current?.focus()}
              className="scroll-area min-h-0 flex-1 cursor-text overflow-y-auto"
            >
              <pre className="m-0 min-h-0 w-full rounded-sm border border-line bg-shell p-2 font-mono text-[12px] leading-5 whitespace-pre-wrap coarse:text-[11px]">
                {terminalHistory.map((historyEntry, entryIndex) => (
                  <div key={entryIndex} className="whitespace-pre-wrap">
                    <div>
                      <span className="text-brand">$</span>{" "}
                      <span
                        className={
                          historyEntry.command === "^C"
                            ? "text-[#f85149]"
                            : "text-[#9cdcfe]"
                        }
                      >
                        {historyEntry.command}
                      </span>
                    </div>
                    {historyEntry.output ? (
                      <div className={terminalOutputTone(historyEntry)}>
                        {historyEntry.output}
                      </div>
                    ) : null}
                  </div>
                ))}
                <div>
                  <span className="text-brand">$</span>
                </div>
              </pre>
            </div>
            <form
              onSubmit={submitTerminalCommand}
              className="relative flex h-8 shrink-0 items-center gap-2 font-mono text-xs"
            >
              {matchingSuggestions.length ? (
                <ul
                  id="terminal-recommendations"
                  role="listbox"
                  aria-label="Command recommendations"
                  className="absolute right-0 bottom-full left-0 z-20 mb-1 max-h-40 overflow-y-auto rounded-md border border-line bg-panel p-1 shadow-xl"
                >
                  {matchingSuggestions.map((slashCommand, suggestionIndex) => (
                    <li
                      key={slashCommand.command}
                      id={`terminal-option-${suggestionIndex}`}
                      ref={
                        suggestionIndex === selectedSuggestionIndex
                          ? activeSuggestionRef
                          : undefined
                      }
                      role="option"
                      aria-selected={selectedSuggestionIndex === suggestionIndex}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          runTerminalCommand(`/${slashCommand.command}`)
                        }
                        className={`flex w-full items-center justify-between gap-4 rounded-sm px-2 py-1.5 text-left ${
                          selectedSuggestionIndex === suggestionIndex
                            ? "bg-accent text-white"
                            : "text-text hover:bg-panel-2"
                        }`}
                      >
                        <span className="text-brand">
                          /{slashCommand.command}
                        </span>
                        <span className="truncate text-[11px] text-faint">
                          {slashCommand.description}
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
                  matchingSuggestions.length
                    ? `terminal-option-${selectedSuggestionIndex}`
                    : undefined
                }
                aria-controls={
                  matchingSuggestions.length
                    ? "terminal-recommendations"
                    : undefined
                }
                autoComplete="off"
                spellCheck={false}
                value={commandInput}
                onChange={(changeEvent) => {
                  setCommandInput(changeEvent.target.value);
                  setSelectedSuggestionIndex(0);
                }}
                onKeyDown={handleCommandInputKeyDown}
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
