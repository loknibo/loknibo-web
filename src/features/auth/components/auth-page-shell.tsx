import { useCallback } from "react";

import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Separator } from "@/components/ui/separator";

import type { AuthServiceError } from "../services/mock-auth-service";

type AuthPageShellProps = {
  children: React.ReactNode;
  description: string;
  title: string;
};

export function AuthPageShell({ children, description, title }: AuthPageShellProps) {
  const { t } = useTranslation(["auth", "common"]);
  const points = t("shared.points", { returnObjects: true });

  return (
    <section className="site-container py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden border-r border-border/70 bg-secondary/75 p-10 lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 size-72 rounded-full border-[48px] border-primary/10"
          />
          <div className="relative">
            <p className="eyebrow">{t("shared.eyebrow")}</p>
            <h2 className="mt-5 max-w-sm text-4xl font-semibold tracking-tight text-balance">
              {t("shared.title")}
            </h2>
            <p className="mt-5 max-w-sm leading-7 text-muted-foreground">
              {t("shared.description")}
            </p>
          </div>
          <div className="relative mt-16">
            <ol className="space-y-5">
              {points.map((point, index) => (
                <li className="flex gap-4" key={point}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-foreground/85">{point}</p>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-xs leading-5 text-muted-foreground">{t("shared.privacy")}</p>
          </div>
        </aside>
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold text-primary lg:hidden">
                {t("common:brand")}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

type AuthFooterLinkProps = {
  children: React.ReactNode;
  prompt: string;
  to: string;
};

export function AuthFooterLink({ children, prompt, to }: AuthFooterLinkProps) {
  return (
    <p className="mt-7 text-center text-sm text-muted-foreground">
      {prompt}{" "}
      <LocalizedLink className="font-semibold text-primary hover:underline" to={to}>
        {children}
      </LocalizedLink>
    </p>
  );
}

export function AuthDivider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-1 text-sm text-muted-foreground">
      <Separator className="flex-1" />
      <span>{children}</span>
      <Separator className="flex-1" />
    </div>
  );
}

const authErrorKeys = {
  AUTH_CANCELLED: "auth:errors.AUTH_CANCELLED",
  EMAIL_EXISTS: "auth:errors.EMAIL_EXISTS",
  INVALID_CREDENTIALS: "auth:errors.INVALID_CREDENTIALS",
  INVALID_OR_EXPIRED_TOKEN: "auth:errors.INVALID_OR_EXPIRED_TOKEN",
  MOCK_AUTH_UNAVAILABLE: "auth:errors.MOCK_AUTH_UNAVAILABLE",
  NETWORK_ERROR: "auth:errors.NETWORK_ERROR",
  UNVERIFIED_EMAIL: "auth:errors.UNVERIFIED_EMAIL",
} as const;

export function useAuthErrorMessage() {
  const { t } = useTranslation(["auth", "errors"]);

  return useCallback(
    (error: unknown): string => {
      if (error && typeof error === "object" && "code" in error) {
        const code = (error as AuthServiceError).code;
        const key = authErrorKeys[code];

        if (key) {
          return t(key);
        }
      }

      return t("errors:unknown");
    },
    [t],
  );
}
