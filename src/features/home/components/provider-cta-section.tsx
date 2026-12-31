import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";

// Full-bleed photo with a dark scrim. Text is white in both themes because it
// always sits on the photo, never on a theme surface.
export function ProviderCtaSection() {
  const { t } = useTranslation("home");

  return (
    <section aria-labelledby="provider-cta-heading" className="site-container">
      <div className="photo-frame relative overflow-hidden rounded-3xl">
        <Photo
          className="absolute inset-0 object-[86%_20%] sm:object-[70%_center]"
          decorative
          name="street-tailor"
          sizes="(min-width: 1280px) 1216px, 100vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-black/90 via-black/70 to-black/5 sm:bg-linear-to-r sm:from-black/85 sm:via-black/60 sm:to-black/10 sm:rtl:bg-linear-to-l"
        />
        <div className="relative flex min-h-[28rem] flex-col justify-end p-7 pt-60 sm:min-h-[32rem] sm:pt-12 sm:p-12 lg:p-16">
          <div className="max-w-xl text-white">
            <h2 className="text-section-title text-balance" id="provider-cta-heading">
              {t("provider.title")}
            </h2>
            <p className="mt-4 text-lead text-pretty text-white/85">{t("provider.description")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LocalizedLink
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 font-medium text-neutral-950 text-sm outline-none transition-[background-color,transform] duration-150 hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.97]"
                data-provider-action=""
                to="/auth/register"
              >
                {t("provider.action")}
                <Icon
                  aria-hidden="true"
                  className="size-4 rtl:rotate-180"
                  icon={ArrowRight01Icon}
                />
              </LocalizedLink>
              <LocalizedLink
                className="inline-flex h-11 items-center rounded-full px-5 font-medium text-sm text-white outline-none ring-1 ring-white/40 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
                to="/for-professionals"
              >
                {t("provider.learnMore")}
              </LocalizedLink>
            </div>
            <p className="mt-5 text-sm text-white/70">{t("provider.note")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
