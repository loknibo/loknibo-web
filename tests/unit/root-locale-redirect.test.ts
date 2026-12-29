import { isRedirect } from "@tanstack/react-router";

import { beforeEach, describe, expect, it } from "vitest";

import { localeStorageKey } from "@/i18n/locale-preference";
import { Route } from "@/routes/index";

function captureRedirect() {
  const beforeLoad = Route.options.beforeLoad as (() => never) | undefined;

  if (!beforeLoad) {
    throw new Error("The root index route must define a beforeLoad redirect.");
  }

  try {
    beforeLoad();
  } catch (error) {
    return error;
  }

  throw new Error("The root index route beforeLoad must throw a redirect.");
}

describe("root locale redirect", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("redirects '/' to the English prefix when no preference is stored", () => {
    const redirect = captureRedirect();

    expect(isRedirect(redirect)).toBe(true);
    if (isRedirect(redirect)) {
      expect(redirect.options.href).toBe("/en");
      expect(redirect.options.replace).toBe(true);
    }
  });

  it("redirects '/' to a stored Bangla preference", () => {
    localStorage.setItem(localeStorageKey, "bn");

    const redirect = captureRedirect();

    expect(isRedirect(redirect)).toBe(true);
    if (isRedirect(redirect)) {
      expect(redirect.options.href).toBe("/bn");
    }
  });
});
