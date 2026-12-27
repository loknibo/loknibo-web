import { createFileRoute, redirect } from "@tanstack/react-router";

import { getLocalizedPath } from "@/i18n/locale-utils";

const redirectSearch = new URLSearchParams({ method: "email", purpose: "register" });

export const Route = createFileRoute("/$locale/auth/verify-email")({
  beforeLoad: ({ context }) => {
    throw redirect({
      href: getLocalizedPath(`/auth/verify?${redirectSearch}`, context.locale),
    });
  },
});
