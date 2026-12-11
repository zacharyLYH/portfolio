import { type FocusEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useKeyboardInset } from "@/lib/useKeyboardInset";

function scrollFieldIntoView(
  focusEvent: FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  focusEvent.currentTarget.scrollIntoView({ block: "nearest" });
}

export function MailComposer({
  recipientEmail,
  isComposerHidden,
  onCloseComposer,
}: {
  recipientEmail: string;
  isComposerHidden: boolean;
  onCloseComposer: () => void;
}) {
  const [senderEmail, setSenderEmail] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const emailBodyRef = useRef<HTMLTextAreaElement>(null);
  useKeyboardInset();

  useEffect(() => {
    if (!isComposerHidden) {
      emailBodyRef.current?.focus();
    }
  }, [isComposerHidden]);

  useEffect(() => {
    const handleCloseOnEscape = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") {
        onCloseComposer();
      }
    };
    window.addEventListener("keydown", handleCloseOnEscape);
    return () => window.removeEventListener("keydown", handleCloseOnEscape);
  }, [onCloseComposer]);

  if (typeof document === "undefined") {
    return null;
  }

  const hasValidSenderEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    senderEmail.trim(),
  );
  const hasInvalidSenderEmail = senderEmail.length > 0 && !hasValidSenderEmail;
  const canSendEmail =
    hasValidSenderEmail && emailSubject.trim().length > 0;

  const sendEmail = () => {
    if (!canSendEmail) {
      return;
    }
    const plainTextEmailBody = [emailBody.trim(), `Reply to: ${senderEmail.trim()}`]
      .filter(Boolean)
      .join("\n\n");
    window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainTextEmailBody)}`;
  };

  return createPortal(
    <div
      className="mail-frame"
      style={isComposerHidden ? { display: "none" } : undefined}
    >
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
            onClick={onCloseComposer}
            className="size-7 rounded-full text-[#444746] hover:bg-black/10 hover:text-[#202124]"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </header>

        <div className="flex flex-col px-4">
          <div className="flex items-center gap-2 border-b border-[#e0e0e0] py-2 text-[12px]">
            <span className="text-[#5f6368]">To</span>
            <span className="rounded-full bg-[#e8eaed] px-2 py-0.5 text-[11px]">
              {recipientEmail}
            </span>
          </div>
          <Input
            value={senderEmail}
            onChange={(changeEvent) => setSenderEmail(changeEvent.target.value)}
            placeholder="Your email (so I can reply)"
            aria-label="Your email"
            type="email"
            aria-invalid={hasInvalidSenderEmail}
            onFocus={scrollFieldIntoView}
            className={`h-9 rounded-none border-0 border-b px-0 text-[13px] shadow-none focus-visible:ring-0 ${
              hasInvalidSenderEmail
                ? "border-[#d93025]"
                : "border-[#e0e0e0]"
            }`}
          />
          <Input
            value={emailSubject}
            onChange={(changeEvent) =>
              setEmailSubject(changeEvent.target.value)
            }
            placeholder="Subject"
            aria-label="Subject"
            onFocus={scrollFieldIntoView}
            className="h-9 rounded-none border-0 border-b border-[#e0e0e0] px-0 text-[13px] shadow-none focus-visible:ring-0"
          />
          <Textarea
            ref={emailBodyRef}
            value={emailBody}
            onChange={(changeEvent) => setEmailBody(changeEvent.target.value)}
            placeholder="Write your message"
            aria-label="Message"
            onFocus={scrollFieldIntoView}
            className="min-h-32 resize-none rounded-none border-0 px-0 text-[13px] shadow-none focus-visible:ring-0"
          />
        </div>

        {!canSendEmail ? (
          <p className="px-4 pt-2 text-[10px] text-[#5f6368]">
            Add your email and a subject to send.
          </p>
        ) : null}

        <footer className="flex items-center gap-2 px-4 py-3">
          <Button
            onClick={sendEmail}
            disabled={!canSendEmail}
            className="h-8 rounded-full bg-[#0b57d0] px-5 text-[13px] font-medium text-white hover:bg-[#0a4bb5] disabled:opacity-50"
          >
            Send
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Discard draft"
            onClick={() => {
              setEmailSubject("");
              setEmailBody("");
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
