import { type CSSProperties } from "react";

import { cn } from "@/lib/utils";

export function LineShadowText({
  children,
  shadowColor = "black",
  className,
}: {
  children: string;
  shadowColor?: string;
  className?: string;
}) {
  return (
    <span
      style={{ "--shadow-color": shadowColor } as CSSProperties}
      className={cn(
        "relative z-0 inline-flex whitespace-nowrap",
        "after:absolute after:top-[0.04em] after:left-[0.04em] after:whitespace-nowrap after:content-[attr(data-text)]",
        "after:bg-[linear-gradient(45deg,transparent_45%,var(--shadow-color)_45%,var(--shadow-color)_55%,transparent_0)]",
        "after:-z-10 after:bg-size-[0.06em_0.06em] after:bg-clip-text after:text-transparent",
        "after:animate-line-shadow",
        className,
      )}
      data-text={children}
    >
      {children}
    </span>
  );
}
