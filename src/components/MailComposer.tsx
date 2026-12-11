import { type FocusEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useKeyboardInset } from "@/lib/useKeyboardInset";

const DEFAULT_TO = "leeyihong03@gmail.com";

function keepFieldInView(
  event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  event.currentTarget.scrollIntoView({ block: "nearest" });
}

export function MailComposer() {
  const [to, setTo] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  useKeyboardInset();

  useEffect(() => {
    const open = (event: Event) => {
      const detail = (event as CustomEvent<{ to?: string }>).detail;
      setTo(detail?.to ?? DEFAULT_TO);
      setFrom("");
      setSubject("");
      setBody("");
    };
    window.addEventListener("open-mail", open);
    return () => window.removeEventListener("open-mail", open);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("mail-open", Boolean(to));
    return () => document.documentElement.classList.remove("mail-open");
  }, [to]);

  useEffect(() => {
    if (!to) {
      return;
    }
    bodyRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTo(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [to]);

  if (!to || typeof document === "undefined") {
    return null;
  }

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from.trim());
  const subjectValid = subject.trim().length > 0;
  const canSend = emailValid && subjectValid;

  const send = () => {
    if (!canSend) {
      return;
    }
    const reply = from.trim();
    const message = reply ? `${body}\n\nReply to: ${reply}` : body;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  return createPortal(
    <div className="mail-frame">
      <section
        role="dialog"
        aria-label="New message"
        className="mail-composer fixed right-4 z-50 flex w-[min(24rem,calc(100%_-_2rem))] flex-col overflow-hidden rounded-xl border border-black/10 bg-white text-[#202124] shadow-[0_18px_50px_rgb(0_0_0/45%)]"
      >
      <header className="flex items-center justify-between bg-[#f2f6fc] px-4 py-2.5">
        <h2 className="text-[13px] font-medium">New Message</h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close message"
          onClick={() => setTo(null)}
          className="size-7 rounded-full text-[#444746] hover:bg-black/10 hover:text-[#202124]"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      </header>

      <div className="flex flex-col px-4">
        <div className="flex items-center gap-2 border-b border-[#e0e0e0] py-2 text-[12px]">
          <span className="text-[#5f6368]">To</span>
          <span className="rounded-full bg-[#e8eaed] px-2 py-0.5 text-[11px]">
            {to}
          </span>
        </div>
        <Input
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          placeholder="Your email (so I can reply)"
          aria-label="Your email"
          type="email"
          aria-invalid={from.length > 0 && !emailValid}
          onFocus={keepFieldInView}
          className={`h-9 rounded-none border-0 border-b px-0 text-[13px] shadow-none focus-visible:ring-0 ${
            from.length > 0 && !emailValid
              ? "border-[#d93025]"
              : "border-[#e0e0e0]"
          }`}
        />
        <Input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Subject"
          aria-label="Subject"
          onFocus={keepFieldInView}
          className="h-9 rounded-none border-0 border-b border-[#e0e0e0] px-0 text-[13px] shadow-none focus-visible:ring-0"
        />
        <Textarea
          ref={bodyRef}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write your message"
          aria-label="Message"
          onFocus={keepFieldInView}
          className="min-h-32 resize-none rounded-none border-0 px-0 text-[13px] shadow-none focus-visible:ring-0"
        />
      </div>

      {!canSend ? (
        <p className="px-4 pt-2 text-[10px] text-[#5f6368]">
          Add your email and a subject to send.
        </p>
      ) : null}

      <footer className="flex items-center gap-2 px-4 py-3">
        <Button
          onClick={send}
          disabled={!canSend}
          className="h-8 rounded-full bg-[#0b57d0] px-5 text-[13px] font-medium text-white hover:bg-[#0a4bb5] disabled:opacity-50"
        >
          Send
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Discard draft"
          onClick={() => {
            setSubject("");
            setBody("");
          }}
          className="size-8 rounded-full text-[#444746] hover:bg-black/10 hover:text-[#202124]"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      </footer>
      </section>
    </div>,
    document.body,
  );
}
