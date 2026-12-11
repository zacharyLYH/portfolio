import { useRef } from "react";
import { cn } from "@/lib/utils";

export function Resizer({
  label,
  onResize,
  className,
  orientation = "vertical",
  value = 50,
  min = 0,
  max = 100,
}: {
  label: string;
  onResize: (delta: number) => void;
  className?: string;
  orientation?: "vertical" | "horizontal";
  value?: number;
  min?: number;
  max?: number;
}) {
  const last = useRef(0);
  const horizontal = orientation === "horizontal";

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={(event) => {
        last.current = horizontal ? event.clientY : event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          return;
        }
        const position = horizontal ? event.clientY : event.clientX;
        const delta = horizontal
          ? last.current - position
          : position - last.current;
        if (delta !== 0) {
          last.current = position;
          onResize(delta);
        }
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
      onKeyDown={(event) => {
        if (horizontal) {
          if (event.key === "ArrowUp") {
            event.preventDefault();
            onResize(16);
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            onResize(-16);
          }
          return;
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onResize(-16);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          onResize(16);
        }
      }}
      className={cn(
        "shrink-0 touch-none bg-line/60 hover:bg-brand focus-visible:bg-brand",
        horizontal ? "h-1 w-full cursor-row-resize" : "w-1 cursor-col-resize",
        className,
      )}
    />
  );
}
