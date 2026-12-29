import { useMediaQuery } from "./use-media-query";

// Below Tailwind's `sm` breakpoint (640px) the sidebar is presented as an
// off-canvas drawer instead of a docked rail.
const MOBILE_MAX_WIDTH = 639;

export function useIsMobile() {
  return useMediaQuery(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
}
