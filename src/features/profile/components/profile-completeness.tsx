import { useTranslation } from "react-i18next";

import type { UserProfile } from "../types";

type CompletenessItem = {
  id: "photo" | "email" | "phone" | "address";
  done: boolean;
  href: string;
};

// Computed only from the account's own fields; nothing here is a score from
// the backend or a claim about the account.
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

// A compact progress panel listing only what is still missing, each linking
// to the section where it is fixed. Hidden once everything is done.
export function ProfileCompleteness({ profile }: { profile: UserProfile }) {
  const { t, i18n } = useTranslation("profile");
  const items = completenessItems(profile);
  const done = items.filter((item) => item.done).length;
  const missing = items.filter((item) => !item.done);

  if (missing.length === 0) {
    return null;
  }

  const number = new Intl.NumberFormat(i18n.language);

  return (
    <section
      aria-labelledby="profile-completeness-heading"
      className="mb-10 rounded-2xl bg-muted/50 p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium" id="profile-completeness-heading">
          {t("settings.completeness.title")}
        </h2>
        <p className="text-xs text-muted-foreground tabular-nums">
          {t("settings.completeness.progress", {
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
      <ul className="mt-4 flex flex-wrap gap-2">
        {missing.map((item) => (
          <li key={item.id}>
            <a
              className="inline-flex min-h-9 items-center rounded-full bg-card px-3.5 text-sm font-medium outline-none ring-1 ring-foreground/10 transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
              href={item.href}
            >
              {t(`settings.completeness.items.${item.id}`)}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
