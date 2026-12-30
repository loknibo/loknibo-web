import { Sparkles } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

type SeekerSectionPlaceholderProps = {
  title: string;
  description?: string;
};

// A branded stand-in for seeker sections that are scaffolded but not yet built
// out. It never fabricates marketplace data; it only states, honestly, that the
// section is on its way. Replaced section by section as each milestone lands.
export function SeekerSectionPlaceholder({ title, description }: SeekerSectionPlaceholderProps) {
  const { t } = useTranslation("seeker");

  return (
    <section className="mx-auto flex min-h-[60svh] w-full max-w-3xl flex-col items-center justify-center gap-5 px-5 py-16 text-center sm:px-6">
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-2xl border border-border bg-brand-soft/40 text-brand-primary"
      >
        <Icon icon={Sparkles} />
      </span>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mx-auto max-w-prose text-sm leading-6 text-muted-foreground sm:text-base">
          {description ?? t("placeholder.body")}
        </p>
      </div>
    </section>
  );
}
