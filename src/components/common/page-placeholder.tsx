import { BriefcaseBusinessIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { AppShell } from "@/components/layout/app-shell";

type PagePlaceholderProps = {
  title: string;
  description: string;
};

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <AppShell>
      <section className="site-container flex min-h-[65svh] flex-col justify-center gap-5 py-16">
        <div className="grid size-12 place-items-center rounded-xl border border-border bg-muted">
          <HugeiconsIcon aria-hidden="true" icon={BriefcaseBusinessIcon} />
        </div>
        <div className="max-w-2xl">
          <p className="eyebrow">Loknibo</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{description}</p>
        </div>
      </section>
    </AppShell>
  );
}
