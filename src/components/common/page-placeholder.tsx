import { BriefcaseBusinessIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/app-shell";
import type { PageTranslationKey } from "@/i18n/page-translations";

type PagePlaceholderProps = {
  page: PageTranslationKey;
  values?: Record<string, string>;
};

export function PagePlaceholder({ page, values = {} }: PagePlaceholderProps) {
  return (
    <AppShell>
      <PagePlaceholderContent page={page} values={values} />
    </AppShell>
  );
}

export function PagePlaceholderContent({ page, values = {} }: PagePlaceholderProps) {
  const { t } = useTranslation(["auth", "common", "home", "jobs", "legal", "profile", "settings"]);
  let title = "";
  let description = "";

  switch (page) {
    case "account":
      title = t("profile:account.title");
      description = t("profile:account.description");
      break;
    case "jobDetails":
      title = t("jobs:jobDetails.title", { jobId: values.jobId ?? "" });
      description = t("jobs:jobDetails.description");
      break;
    case "jobs":
      title = t("jobs:jobs.title");
      description = t("jobs:jobs.description");
      break;
    case "login":
      title = t("auth:login.title");
      description = t("auth:login.description");
      break;
    case "onboarding":
      title = t("auth:onboarding.title");
      description = t("auth:onboarding.description");
      break;
    case "privacy":
      title = t("legal:privacy.title");
      description = t("legal:privacy.description");
      break;
    case "profile":
      title = t("profile:profile.title");
      description = t("profile:profile.description");
      break;
    case "provider":
      title = t("profile:provider.title");
      description = t("profile:provider.description");
      break;
    case "register":
      title = t("auth:register.title");
      description = t("auth:register.description");
      break;
    case "seeker":
      title = t("profile:seeker.title");
      description = t("profile:seeker.description");
      break;
    case "settings":
      title = t("settings:title");
      description = t("settings:description");
      break;
    case "terms":
      title = t("legal:terms.title");
      description = t("legal:terms.description");
      break;
    case "workers":
      title = t("jobs:workers.title");
      description = t("jobs:workers.description");
      break;
    case "workspace":
      title = t("profile:workspace.title");
      description = t("profile:workspace.description");
      break;
    case "home":
      title = t("home:meta.title");
      description = t("home:meta.description");
      break;
  }

  return (
    <section className="site-container flex min-h-[65svh] flex-col justify-center gap-5 py-16">
      <div className="grid size-12 place-items-center rounded-xl border border-border bg-muted">
        <HugeiconsIcon aria-hidden="true" icon={BriefcaseBusinessIcon} />
      </div>
      <div className="max-w-2xl">
        <p className="eyebrow">{t("common:brand")}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}
