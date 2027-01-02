import { Tick02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

import type { UserProfile } from "../types";

type CompletenessItem = {
  id: "photo" | "email" | "phone" | "address";
  done: boolean;
};

// Computed only from the account's own fields; nothing here is a score from
// the backend or a claim about the account.
function completenessItems(profile: UserProfile): CompletenessItem[] {
  return [
    { id: "photo", done: profile.avatarUrl !== null },
    { id: "email", done: profile.email.value !== null && profile.email.verified },
    { id: "phone", done: profile.phone.value !== null && profile.phone.verified },
    { id: "address", done: profile.address !== null },
  ];
}

const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// A read-only nudge toward a fuller profile: a progress ring paired with a
// compact two-column checklist where finished steps are checked off and struck
// through. It is a hint, not a control, so nothing here is focusable. The whole
// panel is hidden once every step is done.
export function ProfileCompleteness({ profile }: { profile: UserProfile }) {
  const { t, i18n } = useTranslation("profile");
  const items = completenessItems(profile);
  const total = items.length;
  const done = items.filter((item) => item.done).length;

  if (done === total) {
    return null;
  }

  const number = new Intl.NumberFormat(i18n.language);

  return (
    <section
      aria-labelledby="profile-completeness-heading"
      className="mb-8 rounded-2xl border bg-card p-4 sm:p-5"
    >
      <div className="flex items-center gap-3.5">
        <div className="relative shrink-0">
          <svg aria-hidden="true" className="size-11 -rotate-90" viewBox="0 0 40 40">
            <circle
              className="stroke-muted"
              cx="20"
              cy="20"
              fill="none"
              r={RING_RADIUS}
              strokeWidth="4"
            />
            <circle
              className="stroke-brand-primary transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
              cx="20"
              cy="20"
              fill="none"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - done / total)}
              strokeLinecap="round"
              strokeWidth="4"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums">
            <span aria-hidden="true">
              {number.format(done)}/{number.format(total)}
            </span>
            <span className="sr-only">
              {t("settings.completeness.progress", {
                done: number.format(done),
                total: number.format(total),
              })}
            </span>
          </span>
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold" id="profile-completeness-heading">
            {t("settings.completeness.title")}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("settings.completeness.subtitle")}
          </p>
        </div>
      </div>
      <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {items.map((item) => (
          <li className="flex items-center gap-2 text-sm" key={item.id}>
            {item.done ? (
              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-brand-primary text-primary-foreground">
                <Icon aria-hidden="true" className="size-2.5" icon={Tick02Icon} />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border border-foreground/25"
              />
            )}
            <span className={item.done ? "text-muted-foreground line-through" : undefined}>
              {t(`settings.completeness.items.${item.id}`)}
            </span>
            <span className="sr-only">
              {item.done
                ? t("settings.completeness.status.done")
                : t("settings.completeness.status.todo")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
