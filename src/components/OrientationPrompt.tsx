import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PromptDirection = "landscape" | "portrait";

const PROMPT_COPY: Record<PromptDirection, { title: string; body: string }> = {
  landscape: {
    title: "Rotate for a wider view",
    body: "Turn your phone sideways to see the full editor.",
  },
  portrait: {
    title: "Rotate to portrait",
    body: "Turn your phone upright to write your email.",
  },
};

function PhoneIcon({ promptDirection }: { promptDirection: PromptDirection }) {
  return (
    <svg
      viewBox="0 0 26 44"
      aria-hidden="true"
      className={cn(
        "orientation-prompt-phone",
        promptDirection === "portrait" && "is-portrait",
      )}
      focusable="false"
    >
      <rect
        x="1"
        y="1"
        width="24"
        height="42"
        rx="5"
        fill="#1b1d21"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="3.5" y="5" width="19" height="32" rx="2.5" fill="#0f1115" />
      <rect
        x="10"
        y="2.6"
        width="6"
        height="1.2"
        rx="0.6"
        fill="currentColor"
        opacity="0.65"
      />
      <circle
        cx="13"
        cy="40"
        r="1.15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.8"
      />
      <path
        d="M8 13.5h10M8 17h7M8 20.5h9"
        stroke="#4daafc"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect x="8" y="24.5" width="10" height="6" rx="1.2" fill="#d97757" opacity="0.85" />
    </svg>
  );
}

export function OrientationPrompt({
  promptDirection,
  onCancelComposer,
}: {
  promptDirection: PromptDirection;
  onCancelComposer?: () => void;
}) {
  const promptCopy = PROMPT_COPY[promptDirection];

  return (
    <div
      className="orientation-prompt"
      role="dialog"
      aria-label={promptCopy.title}
      aria-modal="false"
      aria-live="polite"
    >
      <Card className="orientation-prompt-card">
        <span className="orientation-prompt-phone-wrap">
          <PhoneIcon promptDirection={promptDirection} />
        </span>
        <span className="orientation-prompt-title">{promptCopy.title}</span>
        <span className="orientation-prompt-body">{promptCopy.body}</span>
        <span className="orientation-prompt-lock">
          <span aria-hidden="true" className="orientation-prompt-lock-icon" />
          <span>
            Screen stuck? Turn off <strong>Portrait Orientation Lock</strong> in
            Control Center.
          </span>
        </span>
        {onCancelComposer ? (
          <Button
            variant="ghost"
            onClick={onCancelComposer}
            className="orientation-prompt-cancel"
          >
            Not now
          </Button>
        ) : null}
      </Card>
    </div>
  );
}
