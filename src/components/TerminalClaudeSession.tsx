import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";

const steps = [
  "Discombobulating your request…",
  "Pondering the implications…",
  "Composing a truly brilliant response…",
];

const starterPrompts = ["Write", "Learn", "Code", "Life stuff", "Claude’s choice"];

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

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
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

  return (
    <div
      className="flex min-h-0 flex-1 overflow-hidden rounded-lg border border-[#e7e4de] bg-[#faf9f6] text-[#292724]"
    >
      <aside className="flex w-36 shrink-0 flex-col gap-1 border-r border-[#e7e4de] bg-[#f2f0eb] p-2 text-xs">
        <div className="mb-2 flex items-center gap-2 px-1 py-1.5">
          <span aria-hidden="true" className="text-lg text-[#d97757]">✳</span>
          <span className="font-semibold">Claude</span>
        </div>
        <button
          type="button"
          onClick={startNewChat}
          className="rounded-md bg-[#e9e6df] px-2 py-1.5 text-left font-medium"
        >
          + New chat
        </button>
        <div className="mt-3 space-y-1 text-[#615e58]">
          <p className="px-2 py-1">⌕ Search</p>
          <p className="mt-3 px-2 py-1 text-[9px] font-semibold tracking-wide text-[#8a867f]">PINNED</p>
          <p className="px-2 py-1">Recents</p>
          <p className="px-2 py-1">Projects</p>
          <p className="px-2 py-1">Library</p>
          <p className="px-2 py-1">Explore</p>
        </div>
        <p className="mt-auto border-t border-[#e1ded7] px-2 pt-2 text-[10px] text-[#77736d]">
          Ctrl+C to return
        </p>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col bg-[#faf9f6]">
        <header className="flex h-9 shrink-0 items-center justify-between border-b border-[#eeeae4] px-3 text-xs">
          <button type="button" onClick={startNewChat} className="text-[#57534e]">
            New chat⌄
          </button>
          <span className="rounded-md px-2 py-1 text-[#77736d] hover:bg-[#f0eee9]">
            Fable 5.2 · Max · Fast⌄
          </span>
        </header>

        <div
          aria-live="polite"
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-3 text-sm"
        >
          {!submitted ? (
            <div className="m-auto flex w-full max-w-lg flex-col items-center gap-3 text-center">
              <p className="text-xl font-medium tracking-tight text-[#3b3834]">
                How can I help you today?
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {starterPrompts.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => setPrompt(`${starter}: `)}
                    className="rounded-full border border-[#e6e2db] bg-white px-2.5 py-1 text-[10px] text-[#57534e] hover:bg-[#f3f0eb]"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <p className="max-w-[80%] self-end rounded-2xl bg-[#efede8] px-3 py-2 text-[#37342f]">
                {submitted}
              </p>
              {step >= 0 && step < steps.length ? (
                <p className="flex items-center gap-2 text-[#77736d]">
                  <span aria-hidden="true" className="text-[#d97757]">✳</span>
                  {steps[step]}
                </p>
              ) : null}
              {step === steps.length ? (
                <div className="space-y-1">
                  <p className="font-medium">Hah! You wish. 😂</p>
                  <p className="text-xs text-[#77736d]">This was a scripted gag. No AI was called.</p>
                </div>
              ) : null}
            </>
          )}
        </div>

        <form
          onSubmit={submit}
          className="mx-3 mb-1.5 rounded-xl border border-[#d9d6cf] bg-white p-2 shadow-sm"
        >
          <input
            ref={inputRef}
            autoFocus
            aria-label="Message Claude"
            autoComplete="off"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="How can I help you today?"
            className="mb-1 w-full bg-transparent px-1 py-1 text-sm outline-none placeholder:text-[#96938d]"
          />
          <div className="flex items-center justify-between border-t border-[#f0eee9] pt-1.5 text-[10px] text-[#77736d]">
            <button type="button" aria-label="Add context" className="rounded-full px-2 py-1 hover:bg-[#f3f0eb]">
              +
            </button>
            <span>Ctrl+C to return</span>
            <button
              type="submit"
              aria-label="Send message"
              className="rounded-lg bg-[#d97757] px-2.5 py-1 text-white disabled:opacity-40"
              disabled={!prompt.trim()}
            >
              ↑
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
