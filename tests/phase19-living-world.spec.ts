import { expect, test, type Page } from "@playwright/test";

const SCRATCH =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

async function enterEarthWorld(page: Page) {
  await page.goto("/earth", { waitUntil: "domcontentloaded" });
  const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
  if (await skipBtn.isVisible({ timeout: 6000 }).catch(() => false)) {
    await skipBtn.click();
  }
  const enterBtn = page.getByRole("button", { name: /ENTER THE EXPEDITION/i });
  await enterBtn.waitFor({ state: "visible", timeout: 15000 });
  await enterBtn.click();
  await page.waitForFunction(
    () => {
      const c = document.querySelector('[data-testid="earth-world-canvas"]');
      return Boolean(c && c.getBoundingClientRect().width > 100);
    },
    { timeout: 15000 }
  );
  await page.waitForTimeout(600);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

test.describe("Phase 19 — Living Open World, LOSH GLB Replacement & Moon Landscape HUD", () => {
  test("Earth loads ec4_losh_walk.glb (never ec_losh_girl.glb) and persists Living World events", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    const oldLoshRequests: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (req) => {
      if (req.url().includes("ec_losh_girl.glb")) {
        oldLoshRequests.push(req.url());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await enterEarthWorld(page);

    // Open Menu -> Living World
    const menuBtn = page.getByRole("button", { name: /menu/i });
    await expect(menuBtn).toBeVisible({ timeout: 15000 });
    await menuBtn.click();

    const livingBtn = page.getByRole("button", { name: /living world/i });
    await expect(livingBtn).toBeVisible();
    await livingBtn.click();

    const modal = page.getByTestId("living-world-modal");
    await expect(modal).toBeVisible();

    // Check in with LOSH
    await page.getByRole("button", { name: /check in with losh/i }).click();

    // Start and complete Wildarion Telemetry Calibration event
    const hqCard = page.getByTestId("living-event-evt_earth_hq_telemetry");
    await hqCard.getByRole("button", { name: /start event/i }).click();
    await hqCard.getByRole("button", { name: /complete event/i }).click();
    await expect(hqCard.getByText("Completed")).toBeVisible();

    await page.screenshot({ path: `${SCRATCH}/phase19_earth_living_world.png` });

    // Reload and verify Living World state persisted
    await enterEarthWorld(page);
    await page.getByRole("button", { name: /menu/i }).click();
    await page.getByRole("button", { name: /living world/i }).click();
    await expect(
      page.getByTestId("living-event-evt_earth_hq_telemetry").getByText("Completed")
    ).toBeVisible();

    expect(oldLoshRequests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("Moon mobile landscape (844x390) challenge tracker does not overlap virtual joystick", async ({
    browser,
  }) => {
    test.setTimeout(90000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/play?mode=solo", { waitUntil: "domcontentloaded" });
    const soloPlayBtn = page.getByRole("button", { name: /Start Solo Adventure|Play Solo/i }).first();
    if (await soloPlayBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
      await soloPlayBtn.click();
    } else {
      const anyPlayBtn = page.getByRole("button", { name: /ENTER.*MOON|PLAY|START/i }).first();
      if (await anyPlayBtn.isVisible({ timeout: 5000 }).catch(() => false)) await anyPlayBtn.click();
    }

    const tracker = page.getByTestId("moon-challenge-tracker");
    await expect(tracker).toBeVisible({ timeout: 25000 });

    const trackerBox = await tracker.boundingBox();
    expect(trackerBox).not.toBeNull();
    // On 844x390 landscape, bottom joystick occupies ~bottom 120px (y >= 270).
    // Tracker must stay cleanly above y=260!
    expect(trackerBox!.y + trackerBox!.height).toBeLessThan(260);

    await page.screenshot({ path: `${SCRATCH}/phase19_moon_mobile_landscape.png` });
    expect(errors).toEqual([]);
    await context.close();
  });
});
