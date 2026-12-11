import { useEffect } from "react";

export function useKeyboardInset() {
  useEffect(() => {
    const visualViewport = window.visualViewport;
    if (!visualViewport) {
      return;
    }

    const updateKeyboardInset = () => {
      const keyboardInsetPx = Math.max(
        0,
        window.innerHeight - visualViewport.height - visualViewport.offsetTop,
      );
      const isKeyboardOpen = keyboardInsetPx > 120;
      document.documentElement.style.setProperty(
        "--keyboard-inset",
        `${Math.round(keyboardInsetPx)}px`,
      );
      document.documentElement.classList.toggle(
        "keyboard-open",
        isKeyboardOpen,
      );

      if (isKeyboardOpen) {
        requestAnimationFrame(() => {
          const focusedElement = document.activeElement;
          if (
            focusedElement instanceof HTMLElement &&
            focusedElement.closest(".mail-composer")
          ) {
            focusedElement.scrollIntoView({ block: "nearest" });
          }
        });
      }
    };

    updateKeyboardInset();
    visualViewport.addEventListener("resize", updateKeyboardInset);
    visualViewport.addEventListener("scroll", updateKeyboardInset);

    return () => {
      visualViewport.removeEventListener("resize", updateKeyboardInset);
      visualViewport.removeEventListener("scroll", updateKeyboardInset);
      document.documentElement.style.removeProperty("--keyboard-inset");
      document.documentElement.classList.remove("keyboard-open");
    };
  }, []);
}
