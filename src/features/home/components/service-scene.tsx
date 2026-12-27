import { useTranslation } from "react-i18next";

export function ServiceScene() {
  const { t } = useTranslation("home");

  return (
    <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-brand-soft">
      <svg
        aria-label={t("hero.sceneLabel")}
        className="h-auto w-full"
        role="img"
        viewBox="0 0 640 700"
      >
        <rect className="fill-background" height="700" width="640" />
        <path className="fill-brand-soft" d="M0 0h640v440H0z" />
        <path className="fill-card" d="M0 440h640v260H0z" />
        <path className="stroke-border" d="M0 440h640" strokeWidth="2" />

        <path className="fill-card stroke-border" d="M62 88h216v252H62z" strokeWidth="3" />
        <path className="fill-brand-soft" d="M80 106h180v216H80z" />
        <path className="stroke-border" d="M170 106v216M80 214h180" strokeWidth="3" />
        <path
          className="stroke-primary"
          d="M99 124h52v70H99zM189 124h52v70h-52zM99 233h52v70H99zM189 233h52v70h-52z"
          fill="none"
          strokeWidth="2"
        />
        <path className="fill-primary" d="M92 114h65v8H92zM183 114h65v8h-65z" />

        <rect
          className="fill-card stroke-border"
          height="132"
          rx="14"
          width="244"
          x="338"
          y="82"
          strokeWidth="3"
        />
        <path className="fill-brand-soft" d="M357 104h206v52H357z" />
        <path className="stroke-primary" d="M374 130h172" strokeLinecap="round" strokeWidth="8" />
        <path
          className="stroke-muted-foreground"
          d="M374 172h172M392 191h136"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          className="stroke-primary"
          d="M398 214v76M542 214v76"
          strokeLinecap="round"
          strokeWidth="4"
        />

        <path
          className="stroke-foreground"
          d="M385 268 326 616M520 268l54 348M350 436h192M365 352h164M333 526h203"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="7"
        />

        <path
          className="fill-brand-secondary"
          d="M392 322c13-25 34-39 65-39 31 0 52 14 65 39l-19 130h-92z"
        />
        <path className="fill-primary" d="M416 318h82v28h-82z" />
        <circle className="fill-brand-text" cx="457" cy="248" r="43" />
        <path className="fill-card" d="M422 247h70v38c-14 20-48 20-70 0z" />
        <path className="fill-foreground" d="M434 287h46l8 38h-62z" />
        <path
          className="fill-brand-text"
          d="M420 243c2-32 18-48 45-48 24 0 42 16 46 48-29-13-60-13-91 0z"
        />
        <path
          className="stroke-brand-text"
          d="m422 355-46 41-25-28M506 355l45 34 16-24"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="18"
        />
        <path
          className="stroke-brand-secondary"
          d="m407 451-29 170M507 451l25 170"
          strokeLinecap="round"
          strokeWidth="30"
        />
        <path
          className="stroke-brand-text"
          d="M353 642h49M511 642h49"
          strokeLinecap="round"
          strokeWidth="18"
        />
        <path
          className="stroke-primary"
          d="m374 395-29-54-35 5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="13"
        />
        <path className="fill-foreground" d="M278 337h35v34h-35z" />
        <path className="stroke-primary" d="M290 331v-47" strokeLinecap="round" strokeWidth="8" />
        <path
          className="stroke-primary"
          d="m280 286-16-15m45 16 13-16"
          strokeLinecap="round"
          strokeWidth="5"
        />

        <path className="fill-brand-soft stroke-border" d="M50 558h222v92H50z" strokeWidth="3" />
        <path
          className="stroke-primary"
          d="M82 592h72M82 620h126"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <path className="fill-card stroke-border" d="M106 522h110v58H106z" strokeWidth="3" />
        <path className="fill-primary" d="M126 537h70v8h-70z" />
        <path className="stroke-border" d="M126 560h70" strokeWidth="5" />
      </svg>
      <div className="flex items-center justify-between gap-4 border-t border-border bg-card px-5 py-4">
        <p className="max-w-sm text-sm font-medium">{t("hero.tagline")}</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-primary" />
      </div>
    </div>
  );
}
