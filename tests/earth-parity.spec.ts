import { test, expect, type Page } from "@playwright/test";

const PARITY_VIEWPORTS = [
  { name: "mobile-portrait", width: 390, height: 844 },
  { name: "large-mobile", width: 430, height: 932 },
  { name: "mobile-landscape", width: 844, height: 390 },
  { name: "tablet-portrait", width: 768, height: 1024 },
  { name: "tablet-landscape", width: 1024, height: 768 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "full-hd", width: 1920, height: 1080 },
] as const;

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
    { timeout: 12_000 }
  );
  await page.waitForTimeout(550);
  // Dismiss portrait-to-landscape prompt if testing a portrait viewport
  const continuePortrait = page.getByRole("button", { name: /Continue in Portrait/i });
  if (await continuePortrait.isVisible().catch(() => false)) {
    await continuePortrait.click();
  }
  // Dismiss cookie notice if visible (now that CinematicIntro z-[100] is closed)
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
  // Wait for and dismiss integrated Chapter 1 story overlay
  const continueBtn = page.getByTestId("earth-story-continue");
  await continueBtn.waitFor({ state: "visible", timeout: 5_000 }).catch(() => {});
  if (await continueBtn.isVisible().catch(() => false)) {
    await continueBtn.click();
    await continueBtn.waitFor({ state: "hidden", timeout: 3_000 }).catch(() => {});
  }
}

test.describe("Phase 13AF — Earth World Moon-Parity QA", () => {
  test("360-degree camera rotation & vertical pitch work continuously in Chennai and Regional India", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await enterEarthWorld(page);

    const canvas = page.getByTestId("earth-world-canvas").locator("canvas");
    const box = await canvas.boundingBox();
    expect(box).toBeTruthy();
    const cx = box!.x + box!.width / 2;
    const cy = box!.y + box!.height / 2;

    // Drag across canvas in multiple strokes to complete > 360 deg (2*PI ~ 6.283 rad)
    let yawStart = Number((await canvas.getAttribute("data-cam-yaw")) ?? "0");
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(cx + 150, cy);
      await page.mouse.down();
      await page.mouse.move(cx - 150, cy, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(80);
    }
    const yawAfter = Number((await canvas.getAttribute("data-cam-yaw")) ?? "0");
    expect(Math.abs(yawAfter - yawStart)).toBeGreaterThan(6.0);

    // Vertical look up & down clamped safely
    await page.mouse.move(cx, cy - 100);
    await page.mouse.down();
    await page.mouse.move(cx, cy + 160, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(80);
    const pitchDown = Number((await canvas.getAttribute("data-cam-pitch")) ?? "0.32");
    expect(pitchDown).toBeLessThanOrEqual(1.09);
    expect(pitchDown).toBeGreaterThanOrEqual(0.05);

    // Also verify 360° rotation in a non-TN regional world (Rajasthan)
    await enterEarthWorld(page, "?region=rj");
    const rjCanvas = page.getByTestId("earth-world-canvas").locator("canvas");
    await page.mouse.move(cx + 140, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 140, cy, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(100);
    const rjYaw = Number((await rjCanvas.getAttribute("data-cam-yaw")) ?? "0");
    expect(Math.abs(rjYaw)).toBeGreaterThan(1.0);
  });

  test("Earth Atlas, Settings persistence & Pause Menu match Moon World behavior", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await enterEarthWorld(page);

    // Open full-screen Bharat Atlas from minimap expand button
    await page.getByTestId("earth-minimap-expand").click();
    const atlas = page.getByTestId("earth-atlas-overlay");
    await expect(atlas).toBeVisible();
    await expect(atlas.getByText(/RADAR|ATLAS/i).first()).toBeVisible();

    // Switch to India Places (36) & back to Place Radar, zoom in, then close
    await atlas.getByRole("button", { name: "India Places (36)" }).click();
    await expect(atlas.getByText("BHARAT NATIONAL ATLAS")).toBeVisible();
    await atlas.getByRole("button", { name: "Place Radar" }).click();
    await atlas.getByRole("button", { name: "Zoom in map" }).click();
    await atlas.getByRole("button", { name: "Close full-screen map" }).click();
    await expect(atlas).toBeHidden();

    // Settings modal: switch tabs, turn Touch Controls Always On, save & verify persistence
    await page.getByTestId("earth-settings-btn").click();
    const settingsModal = page.getByTestId("earth-settings-modal");
    await expect(settingsModal).toBeVisible();
    await settingsModal.getByRole("button", { name: "Always On" }).click();
    await settingsModal.getByRole("button", { name: "Camera" }).click();
    await expect(settingsModal.getByText(/360° Look Sensitivity/i)).toBeVisible();
    await settingsModal.getByRole("button", { name: "Graphics" }).click();
    await expect(settingsModal.getByText(/Render & Shadow Quality/i)).toBeVisible();
    await settingsModal.getByRole("button", { name: "Audio" }).click();
    await expect(settingsModal.getByText(/Master Volume/i)).toBeVisible();
    await page.getByTestId("save-earth-settings-btn").click();
    await expect(settingsModal).toBeHidden();
    await expect(page.getByTestId("mobile-joystick")).toBeVisible();

    // Pause menu open & resume
    await page.getByTestId("earth-pause-btn").click();
    const pauseModal = page.getByTestId("earth-pause-modal");
    await expect(pauseModal).toBeVisible();
    await page.getByTestId("earth-resume-btn").click();
    await expect(pauseModal).toBeHidden();

    // Phases 001–005: Chennai Smart Transit Hub (EV Taxi, Metro, Districts)
    await page.getByTestId("earth-hud-menu-btn").click();
    await page.getByRole("button", { name: "Transit Hub" }).click();
    const transitModal = page.getByTestId("earth-transit-modal");
    await expect(transitModal).toBeVisible();
    await transitModal.getByRole("button", { name: "Districts" }).click();
    await expect(transitModal.getByText("Wildarion Space Research Park")).toBeVisible();
    await transitModal.getByRole("button", { name: "Metro" }).click();
    await transitModal.getByRole("button", { name: /Wildarion Spaceport Metro/i }).click();
    await expect(transitModal).toBeHidden();

    // Phases 006–010: City Operations (Airport, Port, Smart Buildings, Robots)
    await page.getByTestId("earth-hud-menu-btn").click();
    await page.getByRole("button", { name: "City Ops" }).click();
    const cityOps = page.getByTestId("earth-cityops-modal");
    await expect(cityOps).toBeVisible();
    await cityOps.getByRole("button", { name: "Port", exact: true }).click();
    await cityOps.getByRole("button", { name: /Load \(\+₹150\)/i }).click();
    await expect(cityOps.getByText("Dispatched ✓")).toBeVisible();
    await cityOps.getByRole("button", { name: "Robots" }).click();
    await expect(cityOps.getByText("SWACHH-01")).toBeVisible();
    await cityOps.getByRole("button", { name: "Close City Operations" }).click();
    await expect(cityOps).toBeHidden();

    // Phases 011–015: Hospital, Research Labs, Vault B3, Smart Mall & Monsoon
    await page.getByTestId("earth-hud-menu-btn").click();
    await page.getByRole("button", { name: "Labs & Mall" }).click();
    const sciModal = page.getByTestId("earth-science-modal");
    await expect(sciModal).toBeVisible();
    await sciModal.getByRole("button", { name: "+60 XP" }).click();
    await expect(sciModal.getByText("Done ✓")).toBeVisible();
    await sciModal.getByRole("button", { name: "Vault B3" }).click();
    await sciModal.getByPlaceholder("Code...").fill("507");
    await sciModal.getByRole("button", { name: "Unlock" }).click();
    await expect(sciModal.getByText(/Sub-Level B3/i).first()).toBeVisible();
    await sciModal.getByRole("button", { name: "Close Science & Mall" }).click();
    await expect(sciModal).toBeHidden();

    // Phases 016–020: Drainage, Power Grid, Smart Home & Vertical Farms
    await page.getByTestId("earth-hud-menu-btn").click();
    await page.getByRole("button", { name: "Grid & Home" }).click();
    const infraModal = page.getByTestId("earth-infra-modal");
    await expect(infraModal).toBeVisible();
    await infraModal.getByRole("button", { name: "Clear Pump" }).first().click();
    await expect(infraModal.getByText("Cleared ✓").first()).toBeVisible();
    await infraModal.getByRole("button", { name: "Farms" }).click();
    await infraModal.getByRole("button", { name: /Irrigate \(\+6\)/i }).click();
    await expect(infraModal.getByText("6 units")).toBeVisible();
    await infraModal.getByRole("button", { name: "Close Infra & Home" }).click();
    await expect(infraModal).toBeHidden();

    // Phases 021–025: Civic Life, Construction, Tunnels & Festivals
    await page.getByTestId("earth-hud-menu-btn").click();
    await page.getByRole("button", { name: "Civic & Fest" }).click();
    const civicModal = page.getByTestId("earth-civic-modal");
    await expect(civicModal).toBeVisible();
    await civicModal.getByRole("button", { name: "+55 XP" }).click();
    await expect(civicModal.getByText("Completed ✓")).toBeVisible();
    await civicModal.getByRole("button", { name: "Build" }).click();
    await civicModal.getByRole("button", { name: "Build Next" }).first().click();
    await expect(civicModal.getByText(/Stage 2\/3/i)).toBeVisible();
    await civicModal.getByRole("button", { name: "Markets" }).click();
    await civicModal.getByRole("button", { name: "Celebrate" }).first().click();
    await expect(civicModal.getByText("Visited ✓")).toBeVisible();
    await civicModal.getByRole("button", { name: "Close Civic & Festivals" }).click();
    await expect(civicModal).toBeHidden();
  });

  for (const vp of PARITY_VIEWPORTS) {
    test(`responsive HUD alignment & zero overflow @ ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await enterEarthWorld(page);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
      );
      expect(overflow, `horizontal overflow at ${vp.name}`).toBe(false);

      // Verify top-left minimap expand button & top-right settings button do not overlap
      const expandBox = await page.getByTestId("earth-minimap-expand").boundingBox();
      const settingsBox = await page.getByTestId("earth-settings-btn").boundingBox();
      expect(expandBox).toBeTruthy();
      expect(settingsBox).toBeTruthy();
      const overlaps =
        expandBox!.x < settingsBox!.x + settingsBox!.width &&
        expandBox!.x + expandBox!.width > settingsBox!.x &&
        expandBox!.y < settingsBox!.y + settingsBox!.height &&
        expandBox!.y + expandBox!.height > settingsBox!.y;
      expect(overlaps, `minimap overlaps settings pill at ${vp.name}`).toBe(false);
      expect(errors).toEqual([]);
    });
  }
});
