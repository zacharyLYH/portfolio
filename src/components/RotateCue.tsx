import { RotateCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { RainbowButton } from "@/components/ui/rainbow-button";

export function RotateCue() {
  return (
    <RainbowButton asChild className="rotate-cue-frame">
      <div role="status">
        <Card className="rotate-cue">
          <RotateCw
            aria-hidden="true"
            className="rotate-cue-icon"
            strokeWidth={1.75}
          />
          <span className="rotate-cue-title">Rotate for a wider view</span>
          <span className="rotate-cue-sub">
            Turn your phone sideways to see the full editor
          </span>
        </Card>
      </div>
    </RainbowButton>
  );
}
