import { useEffect, useRef, useState } from "react";

import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";

// Pixels of hidden text scrolled per second while the marquee plays. Lower is
// calmer; this keeps long names readable without feeling frantic.
const MARQUEE_SPEED_PX_PER_SECOND = 45;
const MARQUEE_MIN_DURATION_SECONDS = 1.4;
const MARQUEE_MAX_DURATION_SECONDS = 6;

type MarqueeTextProps = {
  text: string;
  className?: string;
};

/**
 * Single-line text that truncates with an ellipsis at rest and, while
 * hovered, slides to reveal the rest of the content and back (a "marquee"
 * reveal), then pauses before repeating. Falls back to a static ellipsis
 * when the text fits or the user prefers reduced motion.
 */
export function MarqueeText({ text, className }: MarqueeTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [overflow, setOverflow] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) {
      return;
    }

    const measure = () => {
      setOverflow(Math.max(0, textEl.scrollWidth - container.clientWidth));
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(textEl);
    return () => observer.disconnect();
    // The observer watches the live DOM nodes directly, so it re-measures on
    // its own whenever `text` changes their rendered width; it needs no
    // dependency on `text` itself.
  }, []);

  const shouldAnimate = isHovering && overflow > 0 && !reduceMotion;
  const travelSeconds = Math.min(
    MARQUEE_MAX_DURATION_SECONDS,
    Math.max(MARQUEE_MIN_DURATION_SECONDS, overflow / MARQUEE_SPEED_PX_PER_SECOND),
  );

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only starts a decorative animation; the full text stays in the DOM and accessible via `title` regardless of pointer state.
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: no action is triggered and nothing becomes keyboard-operable, so no interactive role applies.
    <span
      className={cn("relative block min-w-0 overflow-hidden", className)}
      data-slot="marquee-container"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      ref={containerRef}
      title={text}
    >
      <motion.span
        animate={shouldAnimate ? { x: [0, -overflow, -overflow, 0] } : { x: 0 }}
        className={cn(
          // `align-top` is applied unconditionally: an inline-block's baseline
          // alignment (and thus the parent line box's height) depends on
          // whether it has `overflow-hidden`, so toggling that class between
          // hover states without a fixed vertical-align caused the container
          // to change height on hover.
          "inline-block whitespace-nowrap align-top",
          !shouldAnimate && "max-w-full overflow-hidden text-ellipsis",
        )}
        data-slot="marquee-text"
        ref={textRef}
        transition={
          shouldAnimate
            ? {
                duration: travelSeconds * 2,
                ease: "easeInOut",
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 0.6,
                times: [0, 0.45, 0.55, 1],
              }
            : { duration: 0.2, ease: "easeOut" }
        }
      >
        {text}
      </motion.span>
    </span>
  );
}
