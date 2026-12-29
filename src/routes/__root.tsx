import { TanStackDevtools } from "@tanstack/react-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { I18nextProvider } from "react-i18next";

import { ToastProvider } from "@/components/ui/toast";
import { AuthFormDraftProvider } from "@/features/auth/auth-form-draft";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { readLocalePreference, writeLocalePreference } from "@/i18n/locale-preference";
import { getLocaleFromPathname } from "@/i18n/locale-utils";
import { localeConfig } from "@/i18n/locales";
import type { RouterContext } from "@/lib/router-context";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context, location }) => {
    const locale = getLocaleFromPathname(location.pathname, readLocalePreference());
    writeLocalePreference(locale);
    await context.i18n.changeLanguage(locale);

    return { locale };
  },
  component: RootComponent,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  notFoundComponent: NotFoundPage,
  shellComponent: RootDocument,
});

function RootComponent() {
  const { i18n, queryClient } = Route.useRouteContext();

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthFormDraftProvider>
            <Outlet />
          </AuthFormDraftProvider>
        </ToastProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const locale = getLocaleFromPathname(pathname, readLocalePreference());

  return (
    <html
      dir={localeConfig[locale].direction}
      lang={localeConfig[locale].documentLanguage}
      suppressHydrationWarning
    >
      <head>
        <meta content="light dark" name="color-scheme" />
        {/* Redirect the unprefixed root to the stored or default locale before the
            app bundle runs, so the static deployment never paints a blank "/".
            Scoped to exactly "/" so the SPA fallback cannot loop or touch deep
            links. Keep the storage key and locales in sync with locale-preference.ts. */}
        <script>{`(function(){if(window.location.pathname!=="/")return;var l="en";try{var s=localStorage.getItem("loknibo-locale");if(s==="bn"||s==="en")l=s}catch(e){}window.location.replace("/"+l+window.location.search+window.location.hash)})();`}</script>
        <script>{`(function(){try{var t=localStorage.getItem("loknibo-theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.toggle("dark",matchMedia("(prefers-color-scheme: dark)").matches)}})();`}</script>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{ position: "bottom-right" }}
          plugins={[
            {
              name: "TanStack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}
