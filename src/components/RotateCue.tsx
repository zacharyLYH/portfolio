import { Card } from "@/components/ui/card";

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 26 44"
      aria-hidden="true"
      className="rotate-cue-phone"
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
      <rect x="10" y="2.6" width="6" height="1.2" rx="0.6" fill="currentColor" opacity="0.65" />
      <circle cx="13" cy="40" r="1.15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.8" />
      <path d="M8 13.5h10M8 17h7M8 20.5h9" stroke="#4daafc" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
      <rect x="8" y="24.5" width="10" height="6" rx="1.2" fill="#d97757" opacity="0.85" />
    </svg>
  );
}

export function RotateCue() {
  return (
    <div className="rotate-cue-frame" role="status">
      <Card className="rotate-cue">
        <span className="rotate-cue-phone-wrap">
          <PhoneIcon />
        </span>
        <span className="rotate-cue-title">Rotate for a wider view</span>
        <span className="rotate-cue-sub">
          Turn your phone sideways to see the full editor.
        </span>
        <span className="rotate-cue-lock">
          <span aria-hidden="true" className="rotate-cue-lock-icon" />
          <span>
            Screen stuck? Turn off <strong>Portrait Orientation Lock</strong> in
            Control Center.
          </span>
        </span>
      </Card>
    </div>
  );
}
