import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}

function CollapsibleContent({
  className,
  keepMounted = true,
  ...props
}: CollapsiblePrimitive.Panel.Props) {
  const reduceMotion = useReducedMotion();

  return (
    <CollapsiblePrimitive.Panel
      className={(state) =>
        cn("overflow-hidden", typeof className === "function" ? className(state) : className)
      }
      data-slot="collapsible-content"
      keepMounted={keepMounted}
      render={(panelProps, state) => {
        const {
          onAnimationEnd: _onAnimationEnd,
          onAnimationIteration: _onAnimationIteration,
          onAnimationStart: _onAnimationStart,
          onDrag: _onDrag,
          onDragEnd: _onDragEnd,
          onDragStart: _onDragStart,
          ...motionProps
        } = panelProps;

        return (
          <motion.div
            {...motionProps}
            animate={{
              height: state.open ? "auto" : 0,
              opacity: state.open ? 1 : 0,
              y: state.open || reduceMotion ? 0 : -4,
            }}
            aria-hidden={!state.open}
            hidden={false}
            inert={!state.open}
            initial={false}
            transition={
              reduceMotion
                ? { duration: 0.1, ease: [0.23, 1, 0.32, 1] }
                : {
                    height: { bounce: 0.2, duration: 0.3, type: "spring" },
                    opacity: { duration: 0.15, ease: [0.23, 1, 0.32, 1] },
                    y: { duration: 0.2, ease: [0.23, 1, 0.32, 1] },
                  }
            }
          />
        );
      }}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
