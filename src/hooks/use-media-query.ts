import { useEffect, useState } from "react";

// Tracks a CSS media query. Starts `false` on the server and the first client
// render to avoid hydration mismatches, then syncs to the real match in an
// effect and on every subsequent change.
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const onChange = () => {
      setMatches(mediaQueryList.matches);
    };

    onChange();
    mediaQueryList.addEventListener("change", onChange);
    return () => mediaQueryList.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
