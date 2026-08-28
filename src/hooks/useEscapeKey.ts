import { useEffect } from "react";

// Closes a modal when the user presses Escape. Every modal in this app
// could only be closed by clicking the X or the backdrop — a keyboard-only
// user (can't or doesn't use a mouse) had no way to close one at all.
export function useEscapeKey(onEscape: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onEscape]);
}
