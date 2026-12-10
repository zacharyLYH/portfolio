import { useEffect } from "react";

export function useKeyboardInset() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) {
      return;
    }

    const update = () => {
      const inset = Math.max(
        0,
        window.innerHeight - viewport.height - viewport.offsetTop,
      );
      const keyboardOpen = inset > 120;
      document.documentElement.style.setProperty(
        "--keyboard-inset",
        `${Math.round(inset)}px`,
      );
      document.documentElement.classList.toggle("keyboard-open", keyboardOpen);

      if (keyboardOpen) {
        requestAnimationFrame(() => {
          const focused = document.activeElement;
          if (
            focused instanceof HTMLElement &&
            focused.closest(".mail-composer")
          ) {
            focused.scrollIntoView({ block: "nearest" });
          }
        });
      }
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);

    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.documentElement.style.removeProperty("--keyboard-inset");
      document.documentElement.classList.remove("keyboard-open");
    };
  }, []);
}
