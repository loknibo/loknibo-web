import { useCallback, useId } from "react";

import { CallLocked02Icon, Location01Icon, UserSwitchIcon } from "@hugeicons/core-free-icons";
import { Trans, useTranslation } from "react-i18next";

import type { LocalizedLinkPath } from "@/components/common/localized-link";
import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";

import { useReturnToSearch } from "../return-to";
import type { AuthServiceError } from "../services/mock-auth-service";
import type { AuthMethod } from "../types";

type AuthPageShellProps = {
  children: React.ReactNode;
  description?: string;
  footer?: React.ReactNode;
  showSummary?: boolean;
  title: string;
  showTerms?: boolean;
};

// Split-screen auth layout: the form column on the left and, from the lg
// breakpoint, a photo panel on the right. Entry pages (sign in, sign up) add the
// account highlights to the panel; follow-up steps keep it photo-only.
export function AuthPageShell({
  children,
  description,
  footer,
  showSummary = false,
  title,
  showTerms = false,
}: AuthPageShellProps) {
  const titleId = useId();

  return (
    <div className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section
        aria-labelledby={titleId}
        className="flex justify-center px-5 pt-10 pb-14 sm:px-8 sm:pt-16 lg:items-center lg:py-16"
      >
        <div className="rise-in w-full max-w-md">
          <div className="mb-8">
            <h1
              className="text-[1.75rem] leading-9 font-semibold tracking-tight text-balance sm:text-[2rem] sm:leading-10 [&:lang(bn)]:leading-normal [&:lang(bn)]:tracking-normal"
              id={titleId}
            >
              {title}
            </h1>
            {description ? (
              <p className="mt-2 leading-7 text-pretty text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {children}
          {footer && (
            <div className="mt-8 border-t border-border/70 pt-6 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
          {showTerms && <AuthTerms />}
        </div>
      </section>
      <AuthPhotoPanel showSummary={showSummary} />
    </div>
  );
}

function AuthTerms() {
  const { t } = useTranslation("auth");
  const linkClass = "underline underline-offset-2 hover:text-foreground";

  return (
    <p className="mt-8 text-center text-xs leading-5 text-muted-foreground">
      <Trans
        components={{
          privacy: <LocalizedLink className={linkClass} to="/legal/privacy" />,
          terms: <LocalizedLink className={linkClass} to="/legal/terms" />,
        }}
        i18nKey="shared.terms"
        t={t}
      />
    </p>
  );
}

const accountHighlights = [
  { icon: Location01Icon, key: "local" },
  { icon: UserSwitchIcon, key: "oneAccount" },
  { icon: CallLocked02Icon, key: "contactPrivacy" },
] as const;

function AuthPhotoPanel({ showSummary }: { showSummary: boolean }) {
  const { t } = useTranslation("auth");
  const headingId = useId();

  return (
    <aside
      aria-labelledby={showSummary ? headingId : undefined}
      aria-hidden={showSummary ? undefined : true}
      className="hidden p-4 lg:block"
    >
      <div className="photo-frame sticky top-20 h-[calc(100svh-6rem)] min-h-[32rem] rounded-3xl">
        <Photo
          className="absolute inset-0 object-[50%_40%]"
          decorative
          name="woodworker-bench"
          priority
          sizes="50vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/5"
        />
        {showSummary ? (
          <div className="absolute inset-x-0 bottom-0 p-10 text-white xl:p-12">
            <h2
              className="max-w-sm text-3xl leading-tight font-semibold tracking-tight text-balance [&:lang(bn)]:leading-snug [&:lang(bn)]:tracking-normal"
              id={headingId}
            >
              {t("shared.title")}
            </h2>
            <ul className="mt-8 max-w-md space-y-4">
              {accountHighlights.map(({ icon, key }) => (
                <li className="flex gap-3" key={key}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm">
                    <Icon aria-hidden="true" className="size-4" icon={icon} />
                  </span>
                  <p className="pt-1 text-sm leading-6 text-white/85">
                    {t(`shared.highlights.${key}`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

type AuthFooterLinkProps = {
  children: React.ReactNode;
  prompt: string;
  to: LocalizedLinkPath;
};

export function AuthFooterLink({ children, prompt, to }: AuthFooterLinkProps) {
  const returnSearch = useReturnToSearch();

  return (
    <p>
      {prompt}{" "}
      <LocalizedLink
        className="font-medium text-primary underline-offset-4 hover:underline"
        search={returnSearch}
        to={to}
      >
        {children}
      </LocalizedLink>
    </p>
  );
}

const authErrorKeys = {
  AUTH_CANCELLED: "auth:errors.AUTH_CANCELLED",
  EMAIL_EXISTS: "auth:errors.EMAIL_EXISTS",
  INVALID_CREDENTIALS: "auth:errors.INVALID_CREDENTIALS",
  INVALID_OR_EXPIRED_CODE: "auth:errors.INVALID_OR_EXPIRED_CODE",
  INVALID_OR_EXPIRED_TOKEN: "auth:errors.INVALID_OR_EXPIRED_TOKEN",
  MOCK_AUTH_UNAVAILABLE: "auth:errors.MOCK_AUTH_UNAVAILABLE",
  NETWORK_ERROR: "auth:errors.NETWORK_ERROR",
  PHONE_EXISTS: "auth:errors.PHONE_EXISTS",
} as const;

export function useAuthErrorMessage() {
  const { t } = useTranslation(["auth", "errors"]);

  return useCallback(
    (error: unknown, options: { method?: AuthMethod } = {}): string => {
      if (error && typeof error === "object" && "code" in error) {
        const code = (error as AuthServiceError).code;
        const key =
          code === "INVALID_CREDENTIALS" && options.method === "phone"
            ? "auth:errors.INVALID_CREDENTIALS_PHONE"
            : authErrorKeys[code];

        if (key) {
          return t(key);
        }
      }

      return t("errors:unknown");
    },
    [t],
  );
}
