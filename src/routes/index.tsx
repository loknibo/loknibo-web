import { createFileRoute, redirect } from "@tanstack/react-router";

import { readLocalePreference } from "@/i18n/locale-preference";
import { getLocalizedPath } from "@/i18n/locale-utils";

export const Route = createFileRoute("/")({
  // Resolve the locale during routing instead of after hydration. On the server
  // (and prerender) storage is unavailable, so this defaults to the English
  // prefix; a returning visitor with a stored preference is sent to it without a
  // full page reload. The inline head script in __root.tsx covers the static
  // deployment, where this runs only after the bundle loads.
  beforeLoad: () => {
    throw redirect({
      href: getLocalizedPath("/", readLocalePreference()),
      replace: true,
    });
  },
});
