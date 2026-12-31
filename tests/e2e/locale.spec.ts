import { expect, test } from "@playwright/test";

const localePreferenceKey = "loknibo-locale";

test("persists the selected locale and uses English when none exists", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/en");
  await expect(
    page.getByRole("heading", { name: "Good work starts with the right person." }),
  ).toBeVisible();
  // The preference is written on the client, so wait for hydration rather than
  // reading storage as soon as the server-rendered heading appears.
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), localePreferenceKey))
    .toBe("en");

  await page.getByRole("combobox", { name: "Switch language" }).click();
  await page.getByRole("option", { name: "বাংলা", exact: true }).click();
  await expect(page).toHaveURL("/bn");
  expect(await page.evaluate((key) => localStorage.getItem(key), localePreferenceKey)).toBe("bn");

  await page.goto("/");
  await expect(page).toHaveURL("/bn");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
});
