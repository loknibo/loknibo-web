import { useCallback, useId } from "react";

import { CallLocked02Icon, Location01Icon, UserSwitchIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import type { LocalizedLinkPath } from "@/components/common/localized-link";
import { LocalizedLink } from "@/components/common/localized-link";
import { Icon } from "@/components/ui/icon";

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
    <section aria-labelledby={titleId} className="site-container pt-8 pb-12 sm:py-12 lg:py-16">
      <div
        className={cn(
          "mx-auto w-full max-w-md sm:max-w-120",
          showSummary &&
            "lg:grid lg:max-w-5xl lg:grid-cols-[30rem_minmax(0,1fr)] lg:items-start lg:gap-16 xl:gap-20",
        )}
      >
        <div className="sm:rounded-2xl sm:border sm:border-border/80 sm:bg-card sm:p-10">
          <div className="mb-8">
            <h1
              className="text-xl leading-8 font-semibold tracking-tight text-balance sm:text-[1.75rem] sm:leading-9 [&:lang(bn)]:tracking-normal"
              id={titleId}
            >
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {children}
          {footer && (
            <div className="mt-8 border-t border-border/70 pt-6 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}

          {showTerms && (
            <p className="mt-8 text-xs text-muted-foreground/60 text-center">
              By proceeding you agree to the{" "}
              <LocalizedLink className="underline text-primary" to="/legal/terms">
                terms
              </LocalizedLink>{" "}
              and{" "}
              <LocalizedLink className="underline text-primary" to="/legal/privacy">
                privacy policy
              </LocalizedLink>
              .
            </p>
          )}
        </div>
        {showSummary && <AuthAccountSummary />}
      </div>
    </section>
  );
}

const accountHighlights = [
  { icon: Location01Icon, key: "local" },
  { icon: UserSwitchIcon, key: "oneAccount" },
  { icon: CallLocked02Icon, key: "contactPrivacy" },
] as const;

function AuthAccountSummary() {
  const { t } = useTranslation("auth");
  const headingId = useId();

  return (
    <aside aria-labelledby={headingId} className="hidden lg:block lg:pt-10">
      <h2
        className="max-w-sm text-xl leading-7 font-semibold tracking-tight text-balance [&:lang(bn)]:tracking-normal"
        id={headingId}
      >
        {t("shared.title")}
      </h2>
      <ul className="mt-8 max-w-sm space-y-5">
        {accountHighlights.map(({ icon, key }) => (
          <li className="flex gap-3" key={key}>
            <Icon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-brand-primary"
              icon={icon}
              // strokeWidth={1.8}
            />
            <p className="text-sm leading-6 text-muted-foreground">
              {t(`shared.highlights.${key}`)}
            </p>
          </li>
        ))}
      </ul>
    </aside>
  );
}

type AuthFooterLinkProps = {
  children: React.ReactNode;
  prompt: string;
  to: LocalizedLinkPath;
};

export function AuthFooterLink({ children, prompt, to }: AuthFooterLinkProps) {
  return (
    <p>
      {prompt}{" "}
      <LocalizedLink
        className="font-medium text-primary underline-offset-4 hover:underline"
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
