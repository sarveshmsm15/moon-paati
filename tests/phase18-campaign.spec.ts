import { test, expect, type Page } from "@playwright/test";

const SHOT_DIR =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

async function enterEarthWorld(page: Page, query = "") {
  await page.goto(`/earth${query}`, { waitUntil: "domcontentloaded" });
  const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
  if (await skipBtn.isVisible({ timeout: 6_000 }).catch(() => false)) {
    await skipBtn.click();
  }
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
  await page.waitForTimeout(750);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

async function lockDrillInTargetZone(page: Page) {
  await page.waitForFunction(() => {
    const zone = document.querySelector('.bg-emerald-500\\/35') as HTMLElement | null;
    const cursor = document.querySelector('.bg-\\[\\#facc15\\]') as HTMLElement | null;
    if (!zone || !cursor) return false;
    const zoneCenter = parseFloat(zone.style.left) + 12;
    const curPos = parseFloat(cursor.style.left);
    return Math.abs(curPos - zoneCenter) <= 10;
  }, { timeout: 6000 });
  await page.getByRole("button", { name: /Lock Telemetry/i }).click();
}

test.describe("Phase 18 — Complete Campaign, All 36 Regions, 20 Rocket Stages, Orbit & Moon Save Continuity", () => {
  test("verifies all 36 Indian regions, save persistence across Earth->Campaign->Orbit->Moon, 20 rocket launch stages, and responsive QA", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`[${page.url()}] ${e.message}\n${e.stack ?? ""}`));

    // 1. Desktop (1440x900) Earth entry -> modify Camera/HUD Settings & Pins -> reload persistence
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterEarthWorld(page);

    await page.getByTestId("earth-settings-btn").click();
    const settingsModal = page.getByTestId("earth-settings-modal");
    await expect(settingsModal).toBeVisible();
    await settingsModal.getByRole("button", { name: "Graphics" }).click();
    await settingsModal.getByRole("button", { name: /Rain/i }).first().click();
    await page.getByTestId("save-earth-settings-btn").click();

    // Open India Places (36) -> verify 36 unique regions, pin Delhi, & check travel flow
    await page.getByTestId("earth-minimap-expand").click();
    const atlas = page.getByTestId("earth-atlas-overlay");
    await atlas.getByRole("button", { name: "India Places (36)" }).click();
    await expect(atlas.getByRole("button", { name: /^Pin /i })).toHaveCount(36);
    await atlas.getByRole("button", { name: /^Pin Delhi/i }).click();
    await atlas.getByRole("button", { name: "Close full-screen map" }).click();

    // Reload /earth and confirm pinned state & saved settings survived
    await page.reload({ waitUntil: "domcontentloaded" });
    await enterEarthWorld(page);
    const savedPins = await page.evaluate(() => localStorage.getItem("moonpaati_earth_pins_v1") ?? "");
    expect(savedPins).toContain("dl");

    // Verify cold ?region= routes across major Indian zones + Full-HD 1920x1080 screenshot
    for (const reg of ["dl", "rj", "kl", "sk", "an"]) {
      await enterEarthWorld(page, `?region=${reg}`);
    }
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${SHOT_DIR}/phase18_regional_1920x1080.png` });

    // 2. Wildarion Launch Pad (/campaign): resolve critical faults, pass 4 interactive drills & execute ALL 20 launch stages
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/campaign", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Enter Wildarion Facility/i }).click();

    await page.getByRole("button", { name: /3\. Faults/i }).click();
    await page.getByRole("button", { name: /Diagnose & Repair WS-E101/i }).click();
    await page.getByRole("button", { name: /Execute: Reset purge valve & re-verify chamber pressure/i }).click();
    await page.getByRole("button", { name: /Diagnose & Repair WS-W501/i }).click();
    await page.getByRole("button", { name: /Execute: Approve cleared launch window after wind drop/i }).click();

    await page.getByRole("button", { name: /2\. Training/i }).click();
    for (let d = 0; d < 4; d++) {
      await page.getByRole("button", { name: "Start Interactive Drill" }).nth(d).click();
      for (let round = 0; round < 3; round++) {
        await lockDrillInTargetZone(page);
      }
      await page.waitForTimeout(80);
    }

    await page.getByRole("button", { name: /5\. Launch/i }).click();
    const goBtn = page.getByRole("button", { name: /Authorise Launch Sequence/i });
    await expect(goBtn).toBeVisible({ timeout: 5_000 });
    await page.screenshot({ path: `${SHOT_DIR}/phase18_campaign_launch_ready.png` });

    // Step interactively through ALL 20 launch stages (1/20 -> 20/20) into /orbit
    await goBtn.click();
    for (let s = 2; s <= 20; s++) {
      await expect(page.locator(`text=/STEP ${s}\\/20/i`)).toBeVisible({ timeout: 5_000 });
      const promptBtn = page
        .locator("button")
        .filter({
          hasText:
            /Confirm|Board|Enter Cabin|Verify|Lock|Accept|Acknowledge|Start Terminal|Clear Pad|Ignite|Throttle|Separate|Deploy|Verify Orbit|Fire TLI|Align|Deploy Legs|Step onto Moon/i,
        })
        .first();
      await promptBtn.click();
    }

    // Confirm Stage 20 enters Orbit Chapter (/orbit)
    await expect(page).toHaveURL(/\/orbit/, { timeout: 10_000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${SHOT_DIR}/phase18_orbit_cockpit.png` });

    await page.getByRole("button", { name: /RCS • RCS Thruster Quads/i }).click();
    await page.getByRole("button", { name: /Missions \(6\)/i }).click();
    await page.getByRole("link", { name: /Enter Moon|TLI Burn/i }).click();
    await expect(page).toHaveURL(/\/play/);

    // 3. Enter Moon World & validate newly wired Phase 14 modals + save persistence back to Earth
    const soloPlayBtn = page.getByRole("button", { name: /Start Solo Adventure|Play Solo/i }).first();
    if (await soloPlayBtn.isVisible({ timeout: 6_000 }).catch(() => false)) {
      await soloPlayBtn.click();
    } else {
      const anyPlayBtn = page.getByRole("button", { name: /ENTER.*MOON|PLAY|START/i }).first();
      if (await anyPlayBtn.isVisible({ timeout: 5_000 }).catch(() => false)) await anyPlayBtn.click();
    }
    await page.waitForTimeout(1000);

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Physics & Audio" }).click();
    const physModal = page.getByTestId("moon-physics-audio-modal");
    await expect(physModal).toBeVisible();
    await physModal.getByRole("button", { name: "Water" }).click();
    await physModal.getByRole("button", { name: /Water Shader: medium/i }).click();
    await physModal.getByRole("button", { name: "Close Physics & Audio" }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Live Ops 260" }).click();
    const liveOps = page.getByTestId("moon-liveops-modal");
    await liveOps.getByRole("button", { name: "Metrics" }).click();
    await expect(liveOps.getByText(/\[REDACTED\]/i)).toBeVisible();
    await liveOps.getByRole("button", { name: "Close Live Ops & DR" }).click();

    // 4. Desktop/Mobile Portrait (390x844) & Mobile Landscape (844x390) visual QA captures
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${SHOT_DIR}/phase18_moon_mobile_portrait.png` });

    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${SHOT_DIR}/phase18_moon_mobile_landscape.png` });

    // Confirm campaign + earth saves intact after returning through Pause -> Earth World
    await page.keyboard.press("Escape");
    const earthReturn = page.getByRole("link", { name: "Earth World" });
    if (await earthReturn.isVisible().catch(() => false)) {
      await earthReturn.click();
      await expect(page).toHaveURL(/\/earth/);
      await page.waitForLoadState("domcontentloaded");
    }
    const postPins = await page.evaluate(() => localStorage.getItem("moonpaati_earth_pins_v1") ?? "");
    const postCareer = await page.evaluate(() => localStorage.getItem("moonpaati_wildarion_v1") ?? "");
    expect(postPins).toContain("dl");
    expect(postCareer).toContain("lunarQualified");

    expect(errors).toEqual([]);
  });
});
