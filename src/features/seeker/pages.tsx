import { useTranslation } from "react-i18next";

import { SeekerSectionPlaceholder } from "./components/seeker-section-placeholder";

// Placeholder screens for seeker sections that are routed and guarded but built
// out in later milestones. Each is replaced with its real implementation as the
// corresponding milestone lands; none fabricate marketplace data.

export function SeekerSearchPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.search.title")} />;
}

export function SeekerCategoriesPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.categories.title")} />;
}

export function SeekerCategoryPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.categories.title")} />;
}

export function SeekerProviderPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.provider.title")} />;
}

export function SeekerRequestsPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.requests.title")} />;
}

export function SeekerRequestNewPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.requestNew.title")} />;
}

export function SeekerRequestDetailsPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.requestDetails.title")} />;
}

export function SeekerSavedPage() {
  const { t } = useTranslation("seeker");
  return <SeekerSectionPlaceholder title={t("meta.saved.title")} />;
}
