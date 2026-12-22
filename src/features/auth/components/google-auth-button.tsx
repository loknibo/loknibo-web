import { useRouter } from "@tanstack/react-router";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { useAuthReady } from "../hooks/use-auth-ready";

type GoogleAuthButtonProps = {
  labelKey: "login.google" | "register.google";
  scenario?: "success" | "cancelled" | "failure" | "incomplete";
};

export function GoogleAuthButton({ labelKey, scenario = "success" }: GoogleAuthButtonProps) {
  const { t } = useTranslation("auth");
  const locale = useLocale();
  const router = useRouter();
  const ready = useAuthReady();

  return (
    <Button
      className="w-full rounded-xl bg-card"
      disabled={!ready}
      onClick={() => {
        void router.navigate({
          href: getLocalizedPath(
            `/auth/google/callback?scenario=${encodeURIComponent(scenario)}`,
            locale,
          ),
        });
      }}
      type="button"
      variant="outline"
    >
      <GoogleMark />
      {t(labelKey)}
    </Button>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
      <path
        d="M21.8 12.2c0-.7-.1-1.5-.2-2.2H12v4.1h5.5a4.7 4.7 0 0 1-2 3v2.6h3.3c1.9-1.8 3-4.4 3-7.5Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.8-2.4l-3.3-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.2H2.8v2.7A10.2 10.2 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path d="M6.2 13.8a6.1 6.1 0 0 1 0-3.6V7.5H2.8a10 10 0 0 0 0 9l3.4-2.7Z" fill="#FBBC05" />
      <path
        d="M12 6c1.5 0 2.9.5 4 1.5l3-3A10 10 0 0 0 2.8 7.5l3.4 2.7C7 7.8 9.3 6 12 6Z"
        fill="#EA4335"
      />
    </svg>
  );
}
