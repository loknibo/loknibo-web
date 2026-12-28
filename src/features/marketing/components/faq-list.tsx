import { useState } from "react";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type FaqItem = {
  answer: string;
  question: string;
};

export function FaqList({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduceMotion = useReducedMotion();

  return (
    <div className="border-t border-border">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div className="border-b border-border" key={item.question}>
            <h3>
              <button
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium hover:text-primary"
                onClick={() => setOpenIndex(open ? null : index)}
                type="button"
              >
                {item.question}
                <HugeiconsIcon
                  aria-hidden="true"
                  className={`size-5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  icon={ArrowDown01Icon}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden"
                  exit={{ height: 0, opacity: 0 }}
                  initial={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.2, ease: [0.23, 1, 0.32, 1] }}
                >
                  <p className="max-w-3xl pb-6 leading-7 text-muted-foreground">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
