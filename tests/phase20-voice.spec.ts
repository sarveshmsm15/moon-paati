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

test.describe("Phase 20 — Voice Command Registry, Global Subtitles & Voice Settings", () => {
  test("Earth commands dispatch box-free subtitles and Voice & Communication settings persist", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await enterEarthWorld(page);

    // Trigger Atlas command -> verifies box-free GlobalVoiceHUD subtitle
    await page.getByRole("button", { name: /atlas/i }).click();
    const subtitle = page.getByTestId("global-voice-subtitle");
    await expect(subtitle).toBeVisible({ timeout: 5000 });
    await expect(subtitle).toContainText(/WILDARION COMMAND/i);

    // Close Atlas and open Settings -> Audio -> Voice & Communication
    await page.keyboard.press("Escape");
    await page.getByTestId("earth-settings-btn").click();
    const settingsModal = page.getByTestId("earth-settings-modal");
    await expect(settingsModal).toBeVisible();
    await settingsModal.getByRole("button", { name: "Audio" }).click();

    const voiceSec = page.getByTestId("voice-communication-settings");
    await expect(voiceSec).toBeVisible();

    // Preview LOSH voice and toggle Ambient mute + TA language
    await voiceSec.getByRole("button", { name: /▶ losh/i }).click();
    await expect(subtitle).toContainText(/LOSH/i);
    await voiceSec.getByRole("button", { name: /Ambient:/i }).click();
    await voiceSec.getByRole("button", { name: /Lang:/i }).click();
    await page.screenshot({ path: `${SCRATCH}/phase20_voice_settings.png` });
    await page.getByTestId("save-earth-settings-btn").click();

    // Reload and verify voice settings persisted
    await enterEarthWorld(page);
    await page.getByTestId("earth-settings-btn").click();
    await page.getByTestId("earth-settings-modal").getByRole("button", { name: "Audio" }).click();
    await expect(
      page.getByTestId("voice-communication-settings").getByRole("button", { name: /Ambient: MUTED/i })
    ).toBeVisible();
    await expect(
      page.getByTestId("voice-communication-settings").getByRole("button", { name: /Lang: TA/i })
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("Moon Solo entry dispatches Moon World voice briefing subtitle", async ({ page }) => {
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
