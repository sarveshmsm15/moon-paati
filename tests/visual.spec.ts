import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-portrait", width: 390, height: 844 },
  { name: "mobile-landscape", width: 844, height: 390 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

for (const vp of VIEWPORTS) {
  test(`visual & overflow check @ ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const overflowHome = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflowHome, `horizontal overflow on / at ${vp.name}`).toBe(false);

    await page.goto("/earth", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/WILDARION/i).first()).toBeVisible({ timeout: 10_000 });
    const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
    await expect(skipBtn).toBeVisible({ timeout: 6_000 });
    await skipBtn.click();
    await expect(page.getByRole("button", { name: /ENTER THE EXPEDITION/i })).toBeEnabled({ timeout: 12_000 });
    const overflowEarth = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflowEarth, `horizontal overflow on /earth intro at ${vp.name}`).toBe(false);
    expect(errors, `runtime errors at ${vp.name}`).toEqual([]);
  });
}
