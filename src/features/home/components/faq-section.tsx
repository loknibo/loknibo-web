import { useTranslation } from "react-i18next";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  "what",
  "find",
  "pricing",
  "multiple",
  "categories",
  "account",
  "becomeProvider",
  "work",
  "signup",
] as const;

export function FaqSection() {
  const { t } = useTranslation("home");

  return (
    <section aria-labelledby="faq-heading" className="section-y">
      <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <h2
          className="text-section-title max-w-[14ch] text-balance lg:sticky lg:top-28 lg:self-start"
          id="faq-heading"
        >
          {t("faq.title")}
        </h2>
        <Accordion className="border-t border-border">
          {questions.map((key) => (
            <AccordionItem key={key} value={key}>
              <AccordionTrigger>{t(`faq.items.${key}.question`)}</AccordionTrigger>
              <AccordionContent>
                <p>{t(`faq.items.${key}.answer`)}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
