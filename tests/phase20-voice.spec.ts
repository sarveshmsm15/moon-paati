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
  await page.waitForTimeout(500);
  const cookieAccept = page.getByRole("button", { name: /ACCEPT ALL/i });
  if (await cookieAccept.isVisible().catch(() => false)) {
    await cookieAccept.click();
  }
}

test.describe("Phase 20.1 — English-Only Voice Command Registry, Global Subtitles & Voice Settings", () => {
  test("Earth commands dispatch English-only box-free subtitles and Voice & Communication settings persist", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await enterEarthWorld(page);

    await page.getByRole("button", { name: /atlas/i }).click();
    const subtitle = page.getByTestId("global-voice-subtitle");
    await expect(subtitle).toBeVisible({ timeout: 5000 });
    await expect(subtitle).toContainText(/WILDARION COMMAND/i);

    await page.keyboard.press("Escape");
    await page.getByTestId("earth-settings-btn").click();
    const settingsModal = page.getByTestId("earth-settings-modal");
    await expect(settingsModal).toBeVisible();
    await settingsModal.getByRole("button", { name: "Audio" }).click();

    const voiceSec = page.getByTestId("voice-communication-settings");
    await expect(voiceSec).toBeVisible();
    await expect(voiceSec.getByTestId("voice-language-indicator")).toHaveText(/Lang: EN \(English\)/i);

    await voiceSec.getByRole("button", { name: /▶ losh/i }).click();
    await expect(subtitle).toContainText(/LOSH/i);
    await expect(voiceSec).not.toContainText(/Status: FALLBACK/i);
    await voiceSec.getByRole("button", { name: /Ambient:/i }).click();
    await page.screenshot({ path: `${SCRATCH}/phase20_voice_settings.png` });
    await page.getByTestId("save-earth-settings-btn").click();

    // Verify City Bus modal includes Drive City Bus & triggers voice
    await page.getByRole("button", { name: /menu/i }).click();
    await page.getByRole("button", { name: /city bus/i }).click();
    const driveBusBtn = page.getByTestId("drive-city-bus-btn");
    await expect(driveBusBtn).toBeVisible();
    await driveBusBtn.click();
    await expect(subtitle).toContainText(/Anna Salai City Bus/i);

    await enterEarthWorld(page);
    await page.getByTestId("earth-settings-btn").click();
    await page.getByTestId("earth-settings-modal").getByRole("button", { name: "Audio" }).click();
    await expect(
      page.getByTestId("voice-communication-settings").getByRole("button", { name: /Ambient: MUTED/i })
    ).toBeVisible();
    await expect(
      page.getByTestId("voice-communication-settings").getByTestId("voice-language-indicator")
    ).toHaveText(/Lang: EN \(English\)/i);

    expect(errors).toEqual([]);
  });

  test("Moon Solo entry dispatches English-only Moon World voice briefing subtitle", async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/play?mode=solo", { waitUntil: "domcontentloaded" });
    const soloPlayBtn = page.getByRole("button", { name: /Start Solo Adventure|Play Solo/i }).first();
    await expect(soloPlayBtn).toBeVisible({ timeout: 10000 });
    await soloPlayBtn.click();

    const subtitle = page.getByTestId("global-voice-subtitle");
    await expect(subtitle).toBeVisible({ timeout: 10000 });
    await expect(subtitle).toContainText(/Lunar Settlement/i);
    await page.screenshot({ path: `${SCRATCH}/phase20_moon_voice_subtitle.png` });

    expect(errors).toEqual([]);
  });
});
