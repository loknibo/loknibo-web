import { CheckmarkCircle02Icon, CircleIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { authService } from "@/features/auth/services/mock-auth-service";

import type { UserProfile } from "../types";

import { ProfileAvatar } from "./profile-avatar";

type CompletenessItem = {
  id: "photo" | "email" | "phone" | "address";
  done: boolean;
  href: string;
};

// Completeness is computed only from the account's own fields; nothing here is
// a score from the backend or a claim about the account.
function completenessItems(profile: UserProfile): CompletenessItem[] {
  return [
    { id: "photo", done: profile.avatarUrl !== null, href: "#personal" },
    {
      id: "email",
      done: profile.email.value !== null && profile.email.verified,
      href: "#personal",
    },
    {
      id: "phone",
      done: profile.phone.value !== null && profile.phone.verified,
      href: "#personal",
    },
    { id: "address", done: profile.address !== null, href: "#address" },
  ];
}

export function ProfileOverview({ profile }: { profile: UserProfile }) {
  const { t, i18n } = useTranslation(["profile", "seeker"]);
  const mode = authService.getStoredSession()?.user.mode ?? null;
  const items = completenessItems(profile);
  const done = items.filter((item) => item.done).length;
  const number = new Intl.NumberFormat(i18n.language);
  const contact = profile.email.value ?? profile.phone.value;

  return (
    <div className="grid overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="rise-in flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <ProfileAvatar
          alt={t("profile:settings.picture.alt")}
          avatarUrl={profile.avatarUrl}
          className="size-20 text-2xl sm:size-24"
          name={profile.fullName}
        />
        <div className="min-w-0">
          <p className="text-app-section break-words">{profile.fullName}</p>
          {contact ? (
            <p className="mt-1 truncate text-sm text-muted-foreground">{contact}</p>
          ) : null}
          {mode ? (
            <p className="mt-3 inline-flex rounded-full bg-brand-soft/60 px-3 py-1 text-xs font-medium text-brand-text">
              {mode === "provider"
                ? t("seeker:workspace.providerName")
                : t("seeker:workspace.seekerName")}
            </p>
          ) : null}
        </div>
      </div>

      <section
        aria-labelledby="profile-completeness-heading"
        className="border-t border-border bg-muted/40 p-6 sm:p-8 lg:border-s lg:border-t-0"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium" id="profile-completeness-heading">
            {t("profile:settings.completeness.title")}
          </h2>
          <p className="text-xs text-muted-foreground tabular-nums">
            {t("profile:settings.completeness.progress", {
              done: number.format(done),
              total: number.format(items.length),
            })}
          </p>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-brand-primary transition-[width] duration-500"
            style={{ width: `${(done / items.length) * 100}%` }}
          />
        </div>
        {done === items.length ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("profile:settings.completeness.complete")}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {items.map((item) => (
              <li className="flex items-center gap-2.5 text-sm" key={item.id}>
                <Icon
                  aria-hidden="true"
                  className={cn(
                    "size-4.5 shrink-0",
                    item.done ? "text-brand-primary" : "text-muted-foreground/60",
                  )}
                  icon={item.done ? CheckmarkCircle02Icon : CircleIcon}
                />
                {item.done ? (
                  <span className="text-muted-foreground line-through decoration-muted-foreground/40">
                    {t(`profile:settings.completeness.items.${item.id}`)}
                  </span>
                ) : (
                  <a className="font-medium underline-offset-4 hover:underline" href={item.href}>
                    {t(`profile:settings.completeness.items.${item.id}`)}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
