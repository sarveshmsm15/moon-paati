import { test, expect } from "@playwright/test";

const SHOT_DIR =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

test("3D Spacecraft Assembly Cinematic with Dr. Mitu & Gautham leads to /campaign", async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.addInitScript(() => {
    const exp = {
      version: 1,
      started: true,
      drMituIntroduced: true,
      visitedSiteIds: [],
      siteCollectedCounts: {},
      collectedSiteIds: [],
      completedRegionIds: ["tn"],
      carried: {},
      deposited: {},
      consumed: {
        alloy_plates: 80,
        titanium_fasteners: 50,
        al_li_frames: 55,
        carbon_panels: 45,
        thermal_tiles: 35,
        copper_cables: 45,
        solar_modules: 45,
        guidance_circuits: 35,
        nav_sensors: 35,
        comms_antennas: 20,
        life_support_filters: 30,
        landing_gear: 25,
      },
      completedAssemblyStages: [1, 2, 3, 4, 5, 6, 7],
      spacecraftCompleted: true,
    };
    localStorage.setItem("moonpaati_expedition_500_v1", JSON.stringify(exp));
  });

  await page.goto("/earth", { waitUntil: "domcontentloaded" });

  const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
  if (await skipBtn.isVisible({ timeout: 6_000 }).catch(() => false)) {
    await skipBtn.click();
  }
  const enterBtn = page.getByRole("button", { name: /ENTER THE EXPEDITION/i });
  await enterBtn.waitFor({ state: "visible", timeout: 20_000 });
  await enterBtn.click();
  await page.waitForFunction(
    () => {
      const c = document.querySelector('[data-testid="earth-world-canvas"]');
      return Boolean(c && c.getBoundingClientRect().width > 100);
    },
    { timeout: 20_000 }
  );
  await page.waitForTimeout(800);

  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }

  // Click the HUD "Assemble & Launch ->" button
  const hudAssembleBtn = page.getByTestId("hud-launch-assembly-btn");
  await expect(hudAssembleBtn).toBeVisible({ timeout: 10_000 });
  await hudAssembleBtn.click();

  const cinematic = page.getByTestId("spacecraft-assembly-cinematic");
  await expect(cinematic).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(6500); // Advance into Stage 1/2 assembly
  await page.screenshot({ path: `${SHOT_DIR}/assembly_cinematic_stage1.png` });

  // Proceed to /campaign
  await page.getByTestId("assembly-skip-to-campaign-btn").click();
  await page.waitForURL(/\/campaign/, { timeout: 20_000 });
  await expect(page.getByText(/Wildarion/i).first()).toBeVisible({ timeout: 10_000 });

  expect(errors).toEqual([]);
});
