import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

const steps = [
  "Discombobulating your request…",
  "Pondering the implications…",
  "Composing a truly brilliant response…",
];

const suggestions = [
  "What have you shipped recently?",
  "Why a code editor for a portfolio?",
  "What do you care about in a codebase?",
];

const mascot = [
  " ▐▛███▜▌",
  "▝▜█████▛▘",
  "  ▘▘ ▝▝",
].join("\n");

export function TerminalClaudeSession({ onExit }: { onExit: () => void }) {
  const [prompt, setPrompt] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [step, setStep] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!event.ctrlKey || event.key.toLowerCase() !== "c") return;
      event.preventDefault();
      onExit();
    };

    window.addEventListener("keydown", handleGlobalKeyDown, true);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown, true);
  }, [onExit]);

  useEffect(() => {
    if (step < 0 || step >= steps.length) return;
    const delay = window.setTimeout(() => setStep((current) => current + 1), 850);
    return () => window.clearTimeout(delay);
  }, [step]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    setSubmitted(prompt.trim());
    setPrompt("");
    setStep(0);
    inputRef.current?.focus();
  };

  const startNewChat = () => {
    setPrompt("");
    setSubmitted("");
    setStep(-1);
    inputRef.current?.focus();
  };

  const busy = step >= 0 && step < steps.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-[#3b3630] bg-[#161513] font-mono text-[11px] text-[#ece8e1]">
      <header className="flex shrink-0 items-start justify-between gap-4 px-4 pt-2.5 pb-2">
        <div className="flex items-start gap-2.5">
          <pre
            aria-hidden="true"
            className="mt-0.5 text-[9px] leading-[9px] text-[#d97757]"
          >
            {mascot}
          </pre>
          <div className="leading-[15px]">
            <p className="text-[12px] font-semibold text-[#f7f3ec]">
              Claude Code{" "}
              <span className="font-normal text-[#8f8a82]">v2.1.4</span>
            </p>
            <p className="text-[#b3ada4]">Fable 5.2 · Max · Fast</p>
            <p className="text-[#8f8a82]">cwd: ~/apps/portfolio</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="shrink-0 rounded border border-[#3b3630] px-1.5 py-0.5 text-[10px] text-[#b3ada4] transition-colors hover:border-[#d97757] hover:text-[#f7f3ec]"
        >
          ctrl+c exit
        </button>
      </header>

      <div
        aria-live="polite"
        className="scroll-area flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-2"
      >
        {!submitted ? (
          <>
            <div className="rounded-md border border-[#7c4b38] px-3 py-2">
              <p className="font-semibold text-[#f7f3ec]">
                <span aria-hidden="true" className="text-[#d97757]">
                  ✻
                </span>{" "}
                Welcome to Claude Code!
              </p>
              <p className="mt-1 text-[#b3ada4]">
                /help for help, /status for your setup
              </p>
            </div>
            <div className="mt-2 space-y-1 text-[#8f8a82]">
              <p className="text-[10px] tracking-[0.08em] text-[#a8a29a] uppercase">
                Try asking
              </p>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setPrompt(suggestion);
                    inputRef.current?.focus();
                  }}
                  className="block w-full truncate text-left text-[#b3ada4] transition-colors hover:text-[#f7f3ec]"
                >
                  <span aria-hidden="true" className="text-[#d97757]">
                    ❯
                  </span>{" "}
                  {suggestion}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="text-[#b3ada4]">
              <span aria-hidden="true" className="text-[#d97757]">
                ❯
              </span>{" "}
              <span className="text-[#f7f3ec]">{submitted}</span>
            </p>
            {busy ? (
              <p className="mt-2 flex items-center gap-1.5 text-[#d97757]">
                <span aria-hidden="true" className="claude-spinner">
                  ✻
                </span>
                {steps[step]}
                <span className="text-[#8f8a82]">(ctrl+c to interrupt)</span>
              </p>
            ) : null}
            {step === steps.length ? (
              <div className="mt-2 flex flex-col gap-1">
                <p className="text-[#f7f3ec]">
                  <span aria-hidden="true" className="text-[#7ee787]">
                    ⏺
                  </span>{" "}
                  Hah! You wish. 😂
                </p>
                <p className="text-[#8f8a82]">
                  This was a scripted gag. No AI was called.
                </p>
                <button
                  type="button"
                  onClick={startNewChat}
                  className="mt-1 w-fit rounded border border-[#4a443d] px-2 py-0.5 text-[10px] text-[#b3ada4] transition-colors hover:border-[#d97757] hover:text-[#f7f3ec]"
                >
                  Start over
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <form onSubmit={submit} className="shrink-0 px-3 pb-2">
        <div className="rounded-md border border-[#4a443d] bg-[#1c1a17] px-2.5 py-1.5 transition-colors focus-within:border-[#d97757]">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="shrink-0 text-[#d97757]">
              ❯
            </span>
            <input
              ref={inputRef}
              autoFocus
              aria-label="Message Claude"
              autoComplete="off"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder={
                submitted
                  ? "Reply to Claude…"
                  : 'Try "how does this portfolio work?"'
              }
              className="min-w-0 flex-1 bg-transparent text-[12px] text-[#f7f3ec] outline-none placeholder:text-[#8f8a82]"
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#2e2a25] pt-1 text-[10px] text-[#8f8a82]">
            <button
              type="button"
              aria-label="Add context"
              className="rounded px-1 py-0.5 transition-colors hover:bg-[#2a2722] hover:text-[#f7f3ec]"
            >
              + add context
            </button>
            <span className="hidden sm:inline">? for shortcuts</span>
            <button
              type="submit"
              aria-label="Send message"
              disabled={!prompt.trim()}
              className="rounded bg-[#d97757] px-2 py-0.5 font-semibold text-[#1c1a17] transition-opacity disabled:opacity-30"
            >
              enter ⏎
            </button>
          </div>
        </div>
        <p className="mt-1 text-center text-[10px] text-[#8f8a82]">
          ctrl+c to return to the terminal
        </p>
      </form>
    </div>
  );
}
