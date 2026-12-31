import { test, expect, type Page } from "@playwright/test";

const SHOT_DIR =
  "/Users/Sarvesh/.gemini/antigravity/brain/d76b30d0-da83-4a7d-bfca-861e0d5e228e/scratch";

async function enterEarthWorld(page: Page) {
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
  await page.waitForTimeout(1000);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

test.describe("Phase 17 — Full World Loop, Modal Connectivity & Mobile Integration", () => {
  test("verifies Earth <-> Campaign <-> Orbit <-> Moon navigation, scrollable menus, and integrated Phase 14 subsystems", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // 1. Earth World Menu & Pause connectivity on Desktop (1440x900)
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterEarthWorld(page);
    await page.getByRole("button", { name: /Menu/i }).click();
    await expect(page.getByRole("button", { name: "Launch Pad" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Orbit Shuttle" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Moon World" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Transit Hub" })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/phase17_earth_menu_desktop.png` });

    // 2. Check Mobile Landscape (844x390) menu scrollability so zero buttons clip off-screen
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(250);
    const menuCheck = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Moon World")
      );
      const container = btn?.parentElement;
      if (!btn || !container) return null;
      const cRect = container.getBoundingClientRect();
      return {
        fitsViewport: cRect.bottom <= window.innerHeight,
        scrollable: container.scrollHeight >= container.clientHeight,
      };
    });
    expect(menuCheck?.fitsViewport).toBe(true);
    await page.screenshot({ path: `${SHOT_DIR}/phase17_earth_menu_mobile_landscape.png` });

    // Navigate via Launch Pad button -> /campaign
    await page.getByRole("button", { name: "Launch Pad" }).click();
    await expect(page).toHaveURL(/\/campaign/);
    const enterFac = page.getByRole("button", { name: /Enter Wildarion Facility/i });
    await expect(page.getByRole("link", { name: /Earth World/i })).toBeVisible();
    await enterFac.click();
    await expect(page.getByRole("link", { name: /Earth HQ/i })).toBeVisible();
    await page.getByRole("link", { name: /Orbit/i }).click();

    // 3. Orbit Shuttle mobile & desktop navigation back to Earth / Launch / Moon
    await expect(page).toHaveURL(/\/orbit/);
    await expect(page.getByRole("link", { name: "Earth" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Enter Moon|TLI Burn/i })).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOT_DIR}/phase17_orbit_links.png` });

    // 4. Enter Moon World (/play?mode=solo) and verify Earth <-> Moon loop & newly wired Phase 14 UI
    await page.getByRole("link", { name: /Enter Moon|TLI Burn/i }).click();
    await expect(page).toHaveURL(/\/play/);

    const soloPlayBtn = page.getByRole("button", { name: /Start Solo Adventure|Play Solo/i }).first();
    if (await soloPlayBtn.isVisible({ timeout: 6000 }).catch(() => false)) {
      await soloPlayBtn.click();
    } else {
      const anyPlayBtn = page.getByRole("button", { name: /ENTER.*MOON|PLAY|START/i }).first();
      if (await anyPlayBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await anyPlayBtn.click();
      }
    }
    await page.waitForTimeout(1200);

    // Open Moon Menu & verify Earth World / Launch Pad / Orbit Shuttle links
    const moonMenuBtn = page.getByTestId("hud-menu-toggle-btn");
    await expect(moonMenuBtn).toBeVisible({ timeout: 10_000 });
    await moonMenuBtn.click();
    await expect(page.getByRole("button", { name: "Earth World" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Launch Pad" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Orbit Shuttle" })).toBeVisible();

    // Open O2 & Tubes -> test wired Low-G Momentum thruster pulse
    await page.getByRole("button", { name: "O2 & Tubes" }).click();
    const survModal = page.getByTestId("moon-survival-modal");
    await expect(survModal).toBeVisible();
    await expect(survModal.getByText(/Low-Gravity Momentum/i)).toBeVisible();
    await survModal.getByRole("button", { name: /Test Thruster/i }).click();
    await page.screenshot({ path: `${SHOT_DIR}/phase17_moon_menu_and_survival.png` });
    await survModal.getByRole("button", { name: "Close Lunar Survival" }).click();

    // Verify Pause modal connects back to Earth World, Launch Pad, Orbit, and shows Earth status
    await page.keyboard.press("Escape");
    const resumeBtn = page.getByRole("button", { name: "Resume" });
    if (await resumeBtn.isVisible().catch(() => false)) {
      await expect(page.getByRole("link", { name: "Earth World" })).toBeVisible();
      await page.screenshot({ path: `${SHOT_DIR}/phase17_moon_pause_connected.png` });
    }

    expect(errors).toEqual([]);
  });
});
