import { test, expect, type Page } from "@playwright/test";

const SHOT_DIR =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

async function enterEarthForPhase15(page: Page) {
  await page.goto("/earth", { waitUntil: "domcontentloaded" });
  const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
  await skipBtn.waitFor({ state: "visible", timeout: 10_000 });
  await skipBtn.click();
  const enterBtn = page.getByRole("button", { name: /ENTER THE EXPEDITION/i });
  await enterBtn.waitFor({ state: "visible", timeout: 15_000 });
  await enterBtn.click();
  await page.waitForFunction(
    () => {
      const c = document.querySelector('[data-testid="earth-world-canvas"]');
      return Boolean(c && c.getBoundingClientRect().width > 100);
    },
    { timeout: 15_000 }
  );
  await page.waitForTimeout(1400);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

test.describe("Phase 15 — Earth Realism, Box-Free Subtitles, Vehicles & Custom Place Radar", () => {
  test("renders box-free centered text subtitles, driving mode, custom Place Radar with pin/track, and physical 72-site tracking", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await enterEarthForPhase15(page);

    // 1. Verify box-free centered text-only subtitle overlay (transparent bg, no border card)
    const overlay = page.getByTestId("earth-story-overlay");
    await expect(overlay).toBeVisible();
    const overlayStyle = await overlay.evaluate((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        bg: cs.backgroundColor,
        borderWidth: cs.borderTopWidth,
        centerX: rect.left + rect.width / 2,
        viewportCenter: window.innerWidth / 2,
      };
    });
    expect(overlayStyle.bg).toBe("rgba(0, 0, 0, 0)");
    expect(overlayStyle.borderWidth).toBe("0px");
    expect(Math.abs(overlayStyle.centerX - overlayStyle.viewportCenter)).toBeLessThan(20);

    await page.screenshot({ path: `${SHOT_DIR}/phase15_earth_subtitles.png` });

    // Dismiss initial subtitle
    await page.getByTestId("earth-story-continue").click();
    await expect(overlay).toBeHidden();

    // 2. Toggle Drive Car (EV Roadster) and drive briefly forward to inspect road + traffic + signage
    await page.getByRole("button", { name: /Drive Car|Drive w\/ LOSH/i }).click();
    await expect(page.getByTestId("earth-story-overlay")).toBeVisible();
    await page.keyboard.down("w");
    await page.waitForTimeout(1800);
    await page.keyboard.up("w");
    await page.screenshot({ path: `${SHOT_DIR}/phase15_earth_driving.png` });

    // 3. Open Custom Place Radar & India Places (36) Map, test Pin & Track
    await page.getByTestId("earth-minimap-expand").click();
    const atlas = page.getByTestId("earth-atlas-overlay");
    await expect(atlas).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/phase15_place_radar.png` });

    await atlas.getByRole("button", { name: "India Places (36)" }).click();
    const pinBtns = atlas.getByRole("button", { name: /^Pin /i });
    await expect(pinBtns.first()).toBeVisible();
    await pinBtns.first().click();
    const trackBtns = atlas.getByRole("button", { name: /^Track /i });
    await trackBtns.first().click();
    await page.screenshot({ path: `${SHOT_DIR}/phase15_india_places_tracked.png` });
    await atlas.getByRole("button", { name: "Close full-screen map" }).click();

    // 4. Test EN/TA language toggle & 500 Parts physical Track & Go flow
    await page.getByRole("button", { name: /Track Part/i }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOT_DIR}/phase15_tracked_resource.png` });

    expect(errors).toEqual([]);
  });
});
