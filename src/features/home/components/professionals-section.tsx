import { useTranslation } from "react-i18next";

import { SeeAllLink } from "@/components/common/see-all-link";

import { SectionHeading } from "../../marketing/components/page-primitives";
import { ProviderCard } from "../../seeker/components/provider-card";
import { ProviderCardSkeleton } from "../../seeker/components/provider-card-skeleton";
import { useNearbyProvidersQuery } from "../../seeker/hooks/use-seeker-discovery";

const FEATURED_LIMIT = 4;

// Shows real discovery results only. While discovery is unavailable (production
// until the backend contract lands) or returns nothing, the section is omitted
// rather than filled with placeholder people.
export function ProfessionalsSection() {
  const { t } = useTranslation("home");
  const { data, isPending, isError } = useNearbyProvidersQuery(null);

  if (isError || (!isPending && (data?.length ?? 0) === 0)) {
    return null;
  }

  return (
    <section aria-labelledby="professionals-heading" className="section-y">
      <div className="site-container">
        <SectionHeading
          action={<SeeAllLink to="/seeker/search">{t("professionals.viewAll")}</SeeAllLink>}
          description={t("professionals.description")}
          id="professionals-heading"
          title={t("professionals.title")}
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isPending
            ? Array.from({ length: FEATURED_LIMIT }, (_, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton placeholders
                <li key={index}>
                  <ProviderCardSkeleton />
                </li>
              ))
            : data.slice(0, FEATURED_LIMIT).map((provider) => (
                <li key={provider.id}>
                  <ProviderCard provider={provider} variant="showcase" />
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
