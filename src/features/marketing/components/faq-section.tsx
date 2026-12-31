import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export function FaqSection({ items, title }: { items: FaqItem[]; title: string }) {
  return (
    <section aria-labelledby="faq-heading" className="section-y">
      <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <h2
          className="text-section-title max-w-[14ch] text-balance lg:sticky lg:top-28 lg:self-start"
          id="faq-heading"
        >
          {title}
        </h2>
        <Accordion className="border-t border-border">
          {items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>
                <p>{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
