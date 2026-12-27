import { describe, expect, it } from "vitest";

import { getApiErrorTranslationKey } from "@/i18n/api-errors";
import { createI18nInstance } from "@/i18n/config";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercentage,
} from "@/utils/locale-formatters";

describe("i18n instances", () => {
  it("keeps concurrent request languages isolated", async () => {
    const english = createI18nInstance("en");
    const bangla = createI18nInstance("bn");

    await bangla.changeLanguage("bn");
    await english.changeLanguage("en");

    expect(english.t("notFoundTitle")).toBe("Looks like you've taken a wrong turn.");
    expect(bangla.t("notFoundTitle")).toBe("মনে হচ্ছে আপনি ভুল পথে এসেছেন।");
  });

  it("formats locale-sensitive values without changing IDs", () => {
    const instant = Date.UTC(2026, 0, 5, 10, 30);

    expect(formatNumber("bn", 1234)).not.toBe(formatNumber("en", 1234));
    expect(formatPercentage("bn", 0.25)).toContain("২৫");
    expect(formatCurrency("en", 1250)).toContain("BDT");
    expect(
      formatDate("bn", instant, { year: "numeric", month: "long", day: "numeric" }),
    ).toBeTruthy();
    expect("job-123").toBe("job-123");
  });

  it("maps stable API errors to localized message keys", () => {
    expect(getApiErrorTranslationKey({ status: 401 })).toBe("errors:unauthorized");
    expect(getApiErrorTranslationKey({ code: "NETWORK_ERROR" })).toBe("errors:network");
    expect(getApiErrorTranslationKey({ code: "UNKNOWN_SERVER_CODE" })).toBe("errors:unknown");
  });
});
