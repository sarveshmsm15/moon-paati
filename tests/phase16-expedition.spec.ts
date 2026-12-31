import { test, expect, type Page } from "@playwright/test";

const SHOT_DIR =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

async function enterEarthWorld(page: Page, query = "") {
  await page.goto(`/earth${query}`, { waitUntil: "domcontentloaded" });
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
  await page.waitForTimeout(1200);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

async function completeActiveMinigame(page: Page) {
  const slider = page.locator('input[type="range"]');
  if (await slider.isVisible().catch(() => false)) {
    const bandText = await page.locator("text=Target Band:").innerText();
    const m = bandText.match(/(\d+)\s*[–-]\s*(\d+)\s*Hz/);
    if (m) {
      const mid = Math.round((Number(m[1]) + Number(m[2])) / 2);
      await slider.fill(String(mid));
    }
    await page.getByRole("button", { name: /Lock Scan/i }).click();
  } else {
    const seqBtn = page.getByRole("button", { name: /1\. Verify Containment/i });
    if (await seqBtn.isVisible().catch(() => false)) {
      await seqBtn.click();
      await page.getByRole("button", { name: /2\. Calibrate Sensor/i }).click();
      await page.getByRole("button", { name: /3\. Scan Serial Tag/i }).click();
      await page.getByRole("button", { name: /4\. Seal Batch Crate/i }).click();
    } else {
      const pingBtns = page.getByRole("button", { name: /(Ping Beacon|Fracture Node) \d+/i });
      const count = await pingBtns.count();
      for (let i = 0; i < count; i++) {
        const nextBtn = page.getByRole("button", { name: /(Ping Beacon|Fracture Node) \d+/i }).first();
        if (await nextBtn.isVisible().catch(() => false)) {
          await nextBtn.click();
          await page.waitForTimeout(80);
        }
      }
    }
  }
  const okBtn = page.getByRole("button", { name: /^OK$/i });
  await expect(okBtn).toBeVisible({ timeout: 5_000 });
  await okBtn.click();
}

test.describe("Phase 16 — 36-Region Expedition, 72 Sites & 500-Component Gameplay", () => {
  test("verifies all 72 sites on Place Radar, proximity gates, physical extraction, reload persistence, and HQ proximity", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await enterEarthWorld(page);

    // 1. Out-of-range at spawn: no extraction CTA yet
    await expect(page.getByTestId("earth-extract-btn")).toBeHidden();

    // 2. Open Place Radar -> 72 Sites directory -> verify all 72 unique sites & filters
    await page.getByTestId("earth-minimap-expand").click();
    const atlas = page.getByTestId("earth-atlas-overlay");
    await expect(atlas).toBeVisible();
    await atlas.getByTestId("atlas-tab-sites72").click();
    await expect(atlas.locator('[data-testid^="radar-site-"]')).toHaveCount(72);
    await page.screenshot({ path: `${SHOT_DIR}/phase16_radar_72_sites.png` });

    // Region filter: Tamil Nadu shows 2 sites, then reset to all
    const regionSelect = atlas.getByLabel("Filter sites by region");
    await regionSelect.selectOption("tn");
    await expect(atlas.locator('[data-testid^="radar-site-"]')).toHaveCount(2);
    await regionSelect.selectOption("all");
    await expect(atlas.locator('[data-testid^="radar-site-"]')).toHaveCount(72);

    // Status filter: Unvisited = 72, Completed = 0
    await atlas.getByRole("button", { name: "completed", exact: true }).click();
    await expect(atlas.locator('[data-testid^="radar-site-"]')).toHaveCount(0);
    await atlas.getByRole("button", { name: "unvisited", exact: true }).click();
    await expect(atlas.locator('[data-testid^="radar-site-"]')).toHaveCount(72);
    await atlas.getByRole("button", { name: "all", exact: true }).first().click();

    // Pin AP site b, then verify Dr. Mitu HQ & Assembly proximity enforcement before travelling
    const apSiteRow = atlas.getByTestId("radar-site-site_ap_b");
    await apSiteRow.getByRole("button", { name: /^Pin /i }).click();
    await atlas.getByRole("button", { name: "Close full-screen map" }).click();

    // 3. Verify Dr. Mitu HQ rejects handover when Rex is far from Wildarion Spaceport HQ (Z=-320)
    await page.getByRole("button", { name: /0\/500/i }).click();
    await page.getByRole("button", { name: /Dr\. Mitu HQ/i }).click();
    const handoverBtn = page.getByRole("button", { name: /Hand Over Carried Components/i });
    await expect(handoverBtn).toBeDisabled();
    await expect(page.getByRole("button", { name: /Track HQ/i })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/phase16_hq_proximity_gate.png` });
    await page.getByRole("button", { name: "Close expedition drawer" }).click();

    // 4. Use Place Radar -> Track site_ap_b (travels cleanly to Andhra Pradesh at (0, 24) & tracks AP Site B at (21, 43))
    await page.getByTestId("earth-minimap-expand").click();
    const atlasTravel = page.getByTestId("earth-atlas-overlay");
    await atlasTravel.getByTestId("atlas-tab-sites72").click();
    await atlasTravel.getByTestId("radar-site-site_ap_b").getByRole("button", { name: /^Track site /i }).click();
    await expect(atlasTravel).toBeHidden();
    await page.waitForTimeout(800);

    // Move Southeast (S + D + Shift) across obstacle-free terrain into extraction radius (<= 11m) of site_ap_b
    const extractBtn = page.getByTestId("earth-extract-btn");
    await page.keyboard.down("Shift");
    await page.keyboard.down("s");
    await page.keyboard.down("d");
    let foundNearSite = false;
    for (let step = 0; step < 30; step++) {
      if (await extractBtn.isVisible().catch(() => false)) {
        foundNearSite = true;
        break;
      }
      await page.waitForTimeout(250);
    }
    await page.keyboard.up("d");
    await page.keyboard.up("s");
    await page.keyboard.up("Shift");
    expect(foundNearSite).toBe(true);

    // Trigger real minigame extraction -> verify components increase cleanly & no duplicate popup
    await extractBtn.click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${SHOT_DIR}/phase16_extraction_minigame.png` });
    await completeActiveMinigame(page);

    // Verify 0/500 changed to collected units and extract button disappeared (duplicate blocked)
    await expect(page.getByRole("button", { name: /0\/500/i })).toBeHidden();
    await expect(extractBtn).toBeHidden();
    await page.screenshot({ path: `${SHOT_DIR}/phase16_extracted_in_world.png` });

    // 5. Reload page and verify saved expedition progress persists cleanly (no initial overwrite race)
    await page.reload({ waitUntil: "domcontentloaded" });
    await enterEarthWorld(page);
    await expect(page.getByRole("button", { name: /0\/500/i })).toBeHidden();

    // Confirm site status shows COMPLETED in Place Radar
    await page.getByTestId("earth-minimap-expand").click();
    const atlasAfter = page.getByTestId("earth-atlas-overlay");
    await atlasAfter.getByTestId("atlas-tab-sites72").click();
    await atlasAfter.getByRole("button", { name: "completed", exact: true }).click();
    await expect(atlasAfter.locator('[data-testid^="radar-site-"]')).toHaveCount(1);
    await atlasAfter.getByRole("button", { name: "Close full-screen map" }).click();

    // 6. Check mobile landscape (844x390) responsiveness & clean layout
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOT_DIR}/phase16_mobile_landscape_expedition.png` });

    expect(errors).toEqual([]);
  });
});
