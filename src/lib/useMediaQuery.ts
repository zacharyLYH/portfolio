import { useEffect, useState } from "react";

export function useMediaQuery(mediaQuery: string): boolean {
  const [queryMatches, setQueryMatches] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(mediaQuery).matches,
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(mediaQuery);
    const syncQueryMatches = () => setQueryMatches(mediaQueryList.matches);

    syncQueryMatches();
    mediaQueryList.addEventListener("change", syncQueryMatches);
    return () =>
      mediaQueryList.removeEventListener("change", syncQueryMatches);
  }, [mediaQuery]);

  return queryMatches;
}
