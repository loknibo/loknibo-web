import { createFileRoute, redirect } from "@tanstack/react-router";

import { getLocalizedPath } from "@/i18n/locale-utils";

export const Route = createFileRoute("/$locale/_authenticated/app/seeker")({
  beforeLoad: ({ context }) => {
    throw redirect({ href: getLocalizedPath("/app/client", context.locale) });
  },
});
