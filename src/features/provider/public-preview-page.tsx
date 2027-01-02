import {
  ArrowLeft01Icon,
  Clock01Icon,
  Location01Icon,
  StarIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { ProviderCover } from "@/features/seeker/components/provider-cover";
import { VerifiedBadge } from "@/features/seeker/components/verified-badge";

import { ProviderLink } from "./components/provider-link";
import { ProviderPage } from "./components/provider-page";
import { GigCover } from "./gigs/components/gig-cover";
import { useGigPriceLabel } from "./gigs/gig-display";
import type { ProviderGig } from "./gigs/types";
import { useGigsQuery } from "./gigs/use-gigs";
import { useProviderIdentityQuery } from "./hooks/use-provider-identity";
import {
  groupGigsByCategory,
  previewCategorySlugs,
  previewCoverGig,
  previewPrimaryCategorySlug,
  previewServiceAreas,
  publishedGigs,
} from "./public-preview";
import type { ProviderIdentity } from "./types";

const whitespacePattern = /\s+/;

function initials(name: string): string {
  return name
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function ProviderPublicPreviewPage() {
  const { t } = useTranslation("provider");
  const { data: identity, isLoading: identityLoading } = useProviderIdentityQuery();
  const { data: gigs, isLoading: gigsLoading } = useGigsQuery();

  if (identityLoading || gigsLoading) {
    return (
      <ProviderPage>
        <Skeleton className="h-6 w-32 rounded-lg" />
        <div className="mt-6 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.profilePreview.title")}</span>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  if (!identity) {
    return null;
  }

  return <PreviewView gigs={publishedGigs(gigs ?? [])} identity={identity} />;
}

function PreviewView({ identity, gigs }: { identity: ProviderIdentity; gigs: ProviderGig[] }) {
  const { t } = useTranslation("provider");
  const { t: tSeeker } = useTranslation("seeker");
  const priceLabel = useGigPriceLabel();

  const name = identity.businessName ?? identity.displayName;
  // Only a genuine "verified" status earns the badge. Phone verification is the
  // single level wired for the initial release, so the public profile treats a
  // verified phone as the verified mark — never an account flag or assumption.
  const isVerified = identity.verification.phone === "verified";
  const categorySlugs = previewCategorySlugs(gigs);
  const serviceAreas = previewServiceAreas(gigs);
  const groups = groupGigsByCategory(gigs);
  const coverGig = previewCoverGig(gigs);
  const primaryCategorySlug = previewPrimaryCategorySlug(gigs);

  return (
    <ProviderPage>
      <ProviderLink
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        to="/provider/profile"
      >
        <Icon aria-hidden="true" className="size-4" icon={ArrowLeft01Icon} />
        {t("preview.backToProfile")}
      </ProviderLink>

      <div className="mt-4 flex items-center gap-2">
        <Icon aria-hidden="true" className="size-4 text-brand-primary" icon={ViewIcon} />
        <h1 className="text-app-title">{t("preview.title")}</h1>
      </div>
      <p className="mt-2 text-sm text-muted-foreground text-pretty">{t("preview.subtitle")}</p>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" icon={Location01Icon} />
        {t("preview.privacyNote")}
      </p>

      {gigs.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
          {t("preview.notDiscoverable")}
        </p>
      ) : null}

      <section
        aria-label={t("preview.frameLabel")}
        className="mt-6 overflow-hidden rounded-3xl border border-border bg-card"
      >
        {coverGig ? (
          <GigCover className="h-36 w-full rounded-none sm:h-48" gig={coverGig} />
        ) : (
          <ProviderCover
            categorySlug={primaryCategorySlug ?? ""}
            className="h-36 w-full rounded-none sm:h-48"
            iconClassName="-end-3 -bottom-7 size-36 sm:size-44"
          />
        )}

        <div className="px-5 pb-6 sm:px-8">
          <span
            aria-hidden="true"
            className="relative z-10 -mt-10 grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-soft text-2xl font-semibold text-brand-primary shadow-sm ring-4 ring-card sm:-mt-12 sm:size-24"
          >
            {identity.avatarUrl ? (
              <img alt="" className="size-full object-cover" src={identity.avatarUrl} />
            ) : (
              initials(name)
            )}
          </span>

          <div className="mt-4 flex items-center gap-2">
            <h2 className="text-app-section text-balance">{name}</h2>
            {isVerified ? (
              <VerifiedBadge focusable iconClassName="size-5" label={t("preview.verified")} />
            ) : null}
          </div>

          {categorySlugs.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {categorySlugs.map((slug) => (
                <li
                  className="rounded-full bg-brand-soft/60 px-3 py-1 text-sm font-medium text-brand-text"
                  key={slug}
                >
                  {tSeeker(`categories.items.${slug}`, { defaultValue: slug })}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Icon aria-hidden="true" className="size-4" icon={StarIcon} />
              {t("preview.noReviewsShort")}
            </span>
            {identity.yearsOfExperience ? (
              <span>{t("preview.experience", { count: identity.yearsOfExperience })}</span>
            ) : null}
            {serviceAreas.length > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Icon aria-hidden="true" className="size-4" icon={Location01Icon} />
                {serviceAreas[0]}
              </span>
            ) : null}
          </div>

          <PreviewSection title={t("preview.aboutTitle")}>
            <p
              className={
                identity.bio
                  ? "max-w-prose text-sm leading-6 text-foreground text-pretty"
                  : "text-sm text-muted-foreground"
              }
            >
              {identity.bio || t("preview.noAbout")}
            </p>
          </PreviewSection>

          <PreviewSection count={gigs.length || undefined} title={t("preview.servicesTitle")}>
            {gigs.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("preview.noServices")}</p>
            ) : (
              <div className="space-y-6">
                {groups.map((group) => (
                  <div key={group.categorySlug}>
                    {groups.length > 1 ? (
                      <h4 className="mb-3 text-sm font-medium text-muted-foreground">
                        {tSeeker(`categories.items.${group.categorySlug}`, {
                          defaultValue: group.categorySlug,
                        })}
                      </h4>
                    ) : null}
                    <ul className="divide-y divide-border overflow-hidden rounded-2xl ring-1 ring-foreground/10">
                      {group.gigs.map((gig) => (
                        <li
                          className="grid grid-cols-[1fr_auto] items-start gap-x-6 px-4 py-4 sm:px-5"
                          key={gig.id}
                        >
                          <div className="min-w-0">
                            <p className="font-medium">{gig.title}</p>
                            {gig.shortDescription ? (
                              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                {gig.shortDescription}
                              </p>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-sm font-medium tabular-nums">
                            {priceLabel(gig)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </PreviewSection>

          <PreviewSection title={t("preview.coverageTitle")}>
            {serviceAreas.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {serviceAreas.map((area) => (
                  <li
                    className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm text-foreground"
                    key={area}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-3.5 text-muted-foreground"
                      icon={Location01Icon}
                    />
                    {area}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{t("preview.noCoverage")}</p>
            )}
          </PreviewSection>

          <PreviewSection title={t("preview.reviewsTitle")}>
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Icon aria-hidden="true" className="mt-0.5 size-4" icon={Clock01Icon} />
              <div>
                <p className="font-medium text-foreground">{t("preview.noReviewsTitle")}</p>
                <p className="mt-0.5">{t("preview.noReviews")}</p>
              </div>
            </div>
          </PreviewSection>
        </div>
      </section>
    </ProviderPage>
  );
}

function PreviewSection({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 border-t border-border pt-6">
      <h3 className="text-app-section mb-4">
        {title}
        {typeof count === "number" ? (
          <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">{count}</span>
        ) : null}
      </h3>
      {children}
    </section>
  );
}
