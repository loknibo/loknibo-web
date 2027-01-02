import { PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

import { ProviderPage, ProviderPageHeader } from "./components/provider-page";
import { useProviderIdentityQuery } from "./hooks/use-provider-identity";
import type { ProviderIdentity } from "./types";

type SetupItem = {
  id: "completeProfile" | "verifyPhone" | "createGig" | "serviceAreas" | "publishGig";
  done: boolean;
  required: boolean;
  href: LocalizedLinkPath;
};

// Computed only from the account's own stored fields; nothing here is a score
// or a claim from a backend. Gig-related tasks stay pending until the gig
// workspace ships, and link to it rather than fabricating progress.
function setupItems(identity: ProviderIdentity): SetupItem[] {
  return [
    {
      id: "completeProfile",
      done: Boolean(identity.bio),
      required: false,
      href: "/provider/profile",
    },
    {
      id: "verifyPhone",
      done: identity.verification.phone === "verified",
      required: true,
      href: "/profile#personal",
    },
    { id: "createGig", done: false, required: true, href: "/provider/gigs" },
    { id: "serviceAreas", done: false, required: false, href: "/provider/gigs" },
    { id: "publishGig", done: false, required: true, href: "/provider/gigs" },
  ];
}

export function ProviderOverviewPage() {
  const { t, i18n } = useTranslation("provider");
  const { data: identity, isLoading } = useProviderIdentityQuery();

  if (isLoading) {
    return (
      <ProviderPage>
        <Skeleton className="h-9 w-64 rounded-lg" />
        <div className="mt-8 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.overview.title")}</span>
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  if (!identity) {
    return null;
  }

  const items = setupItems(identity);
  const done = items.filter((item) => item.done).length;
  const number = new Intl.NumberFormat(i18n.language);

  return (
    <ProviderPage>
      <ProviderPageHeader
        actions={
          <LocalizedLink className={buttonVariants()} to="/provider/gigs">
            <Icon aria-hidden="true" icon={PlusSignIcon} />
            {t("overview.createGig")}
          </LocalizedLink>
        }
        description={t("overview.subtitle")}
        title={t("overview.greeting", { name: identity.displayName })}
      />

      <section
        aria-labelledby="provider-setup-heading"
        className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h2 className="text-app-section" id="provider-setup-heading">
              {t("overview.setup.title")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("overview.setup.description")}</p>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {t("overview.setup.progress", {
              done: number.format(done),
              total: number.format(items.length),
            })}
          </p>
        </div>
        <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-brand-primary transition-[width] duration-500"
            style={{ width: `${(done / items.length) * 100}%` }}
          />
        </div>
        <ul className="mt-5 space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <LocalizedLink
                className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors hover:bg-muted/50"
                to={item.href}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-6 shrink-0 place-items-center rounded-full ${
                    item.done
                      ? "bg-brand-soft text-brand-primary"
                      : "border border-border text-transparent"
                  }`}
                >
                  <Icon className="size-3.5" icon={Tick02Icon} />
                </span>
                <span className="min-w-0 flex-1 text-sm font-medium">
                  {t(`overview.setup.items.${item.id}`)}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {item.required ? t("overview.setup.required") : t("overview.setup.optional")}
                </span>
              </LocalizedLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="provider-performance-heading" className="mt-8">
        <h2 className="text-app-section" id="provider-performance-heading">
          {t("overview.performance.title")}
        </h2>
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
          <p className="mx-auto max-w-md text-sm leading-6 text-muted-foreground">
            {t("overview.performance.empty")}
          </p>
        </div>
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <EmptyPanel body={t("overview.requests.empty")} title={t("overview.requests.title")} />
        <EmptyPanel body={t("overview.activity.empty")} title={t("overview.activity.title")} />
      </div>
    </ProviderPage>
  );
}

function EmptyPanel({ title, body }: { title: string; body: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-app-section">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
    </section>
  );
}
