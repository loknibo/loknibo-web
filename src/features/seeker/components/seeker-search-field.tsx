import type { FormEvent } from "react";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";

// The seeker search control, shared by the home and search pages so both stay
// aligned. Input and button are pinned to the same 44px height at every
// breakpoint (the button's `size` variants otherwise shrink it at `sm`), and
// the leading icon is sized explicitly (Icon has no default and renders at 24px
// otherwise).
export function SeekerSearchField({
  value,
  onChange,
  onSubmit,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  className?: string;
}) {
  const { t } = useTranslation("seeker");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      className={cn("flex flex-col gap-2 sm:flex-row sm:items-center", className)}
      onSubmit={handleSubmit}
    >
      <div className="relative flex-1">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
          icon={Search01Icon}
        />
        <Input
          aria-label={t("home.searchLabel")}
          className="h-11 pe-4 ps-10"
          onChange={(event) => onChange(event.target.value)}
          placeholder={t("home.searchPlaceholder")}
          type="search"
          value={value}
        />
      </div>
      <Button className="h-11 min-w-28 px-6 sm:h-11 sm:w-auto" type="submit">
        {t("home.searchSubmit")}
      </Button>
    </form>
  );
}
