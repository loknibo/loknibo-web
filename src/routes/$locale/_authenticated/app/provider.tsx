import { createFileRoute, redirect } from "@tanstack/react-router";

import { getLocalizedPath } from "@/i18n/locale-utils";

export const Route = createFileRoute("/$locale/_authenticated/app/provider")({
  beforeLoad: ({ context }) => {
    throw redirect({ href: getLocalizedPath("/app/find-work", context.locale) });
  },
});
