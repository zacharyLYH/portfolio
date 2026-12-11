import { useRef } from "react";
import { cn } from "@/lib/utils";

type ResizeOrientation = "vertical" | "horizontal";

function growthAxisInScreenSpace(
  resizerElement: HTMLElement,
  orientation: ResizeOrientation,
) {
  // The divider grows its panel along +x when vertical and -y when horizontal.
  const growthAxisX = orientation === "horizontal" ? 0 : 1;
  const growthAxisY = orientation === "horizontal" ? -1 : 0;

  // The rotated mobile canvas applies its transform to an ancestor, not to the
  // divider itself, so read the closest transformed element on the way up.
  let transformedElement: HTMLElement | null = resizerElement;
  let transform = getComputedStyle(transformedElement).transform;
  while (transform === "none" && transformedElement.parentElement) {
    transformedElement = transformedElement.parentElement;
    transform = getComputedStyle(transformedElement).transform;
  }
  const matrix = transform === "none" ? null : new DOMMatrixReadOnly(transform);

  return matrix
    ? {
        screenX: matrix.a * growthAxisX + matrix.c * growthAxisY,
        screenY: matrix.b * growthAxisX + matrix.d * growthAxisY,
      }
    : { screenX: growthAxisX, screenY: growthAxisY };
}

export function Resizer({
  resizerLabel,
  onResizeBy,
  className,
  orientation = "vertical",
  resizerValue = 50,
  minimumValue = 0,
  maximumValue = 100,
}: {
  resizerLabel: string;
  onResizeBy: (resizeDelta: number) => void;
  className?: string;
  orientation?: ResizeOrientation;
  resizerValue?: number;
  minimumValue?: number;
  maximumValue?: number;
}) {
  const lastPointerPosition = useRef({ x: 0, y: 0 });
  const screenGrowthAxis = useRef({ screenX: 1, screenY: 0 });
  const isHorizontalResize = orientation === "horizontal";

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={resizerLabel}
      aria-valuenow={resizerValue}
      aria-valuemin={minimumValue}
      aria-valuemax={maximumValue}
      tabIndex={0}
      onPointerDown={(pointerEvent) => {
        lastPointerPosition.current = {
          x: pointerEvent.clientX,
          y: pointerEvent.clientY,
        };
        screenGrowthAxis.current = growthAxisInScreenSpace(
          pointerEvent.currentTarget,
          orientation,
        );
        pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId);
      }}
      onPointerMove={(pointerEvent) => {
        if (!pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
          return;
        }
        const deltaX = pointerEvent.clientX - lastPointerPosition.current.x;
        const deltaY = pointerEvent.clientY - lastPointerPosition.current.y;
        lastPointerPosition.current = {
          x: pointerEvent.clientX,
          y: pointerEvent.clientY,
        };
        const resizeDelta =
          deltaX * screenGrowthAxis.current.screenX +
          deltaY * screenGrowthAxis.current.screenY;
        if (resizeDelta !== 0) {
          onResizeBy(resizeDelta);
        }
      }}
      onPointerUp={(pointerEvent) => {
        if (pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
          pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId);
        }
      }}
      onKeyDown={(keyboardEvent) => {
        if (isHorizontalResize) {
          if (keyboardEvent.key === "ArrowUp") {
            keyboardEvent.preventDefault();
            onResizeBy(16);
          }
          if (keyboardEvent.key === "ArrowDown") {
            keyboardEvent.preventDefault();
            onResizeBy(-16);
          }
          return;
        }
        if (keyboardEvent.key === "ArrowLeft") {
          keyboardEvent.preventDefault();
          onResizeBy(-16);
        }
        if (keyboardEvent.key === "ArrowRight") {
          keyboardEvent.preventDefault();
          onResizeBy(16);
        }
      }}
      className={cn(
        "shrink-0 touch-none bg-line/60 hover:bg-brand focus-visible:bg-brand",
        isHorizontalResize
          ? "h-1 w-full cursor-row-resize"
          : "w-1 cursor-col-resize",
        className,
      )}
    />
  );
}
