import { useCallback, useEffect, useRef } from "react";

// Drives the `.scroll-fade` CSS utility: it toggles `data-fade-top` and
// `data-fade-bottom` on the scroll container based on how far it is scrolled, so
// the edge fade only shows on a side that still has hidden content. Pair the
// returned ref with `className="scroll-fade"` and `onScroll={onScroll}`.
export function useScrollFade<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  const update = useCallback(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = element;
    const hasOverflow = scrollHeight - clientHeight > 1;

    element.dataset.fadeTop = hasOverflow && scrollTop > 1 ? "true" : "false";
    element.dataset.fadeBottom =
      hasOverflow && scrollTop + clientHeight < scrollHeight - 1 ? "true" : "false";
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, [update]);

  return { ref, onScroll: update };
}
