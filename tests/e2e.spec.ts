import { test, expect } from "@playwright/test";

test.describe("MOON PAATI End-to-End & Multiplayer", () => {
  test("landing page renders hero and navigation without runtime errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await expect(page.getByText("MOON PAATI").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Play Now/i }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("arcade renders all 4 playable mini-games", async ({ page }) => {
    await page.goto("/arcade");
    await expect(page.getByRole("button", { name: "Ingredient Crush" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Spice Sorting" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Ingredient Memory" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Zero-G Kitchen" })).toBeVisible();

    await page.getByRole("button", { name: "Ingredient Memory" }).click();
    await expect(page.getByText(/Matched: 0\/6/)).toBeVisible();
  });

  test("solo 3D game launches with GTA minimap, mission tracker, and inventory HUD", async ({ page }) => {
    await page.goto("/play");
    await page.getByRole("button", { name: "Start Solo" }).click();

    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByText(/Crater Exploration Zone|Paati's Kitchen/)).toBeVisible();
    await expect(page.getByText(/Paati's First Lunar Dosa/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Rice/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Heal/ })).toBeVisible();
  });

  test("two independent browsers join the same Duo Co-op MP-XXXXXX room and chat", async ({ browser }) => {
    const ctxA = await browser.newContext();
    const ctxB = await browser.newContext();
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    await pageA.goto("/play");
    await pageA.getByRole("button", { name: "Create Duo Room" }).click();

    const roomBadgeA = pageA.getByTestId("duo-room-badge");
    await expect(roomBadgeA).toBeVisible({ timeout: 10_000 });
    const badgeText = await roomBadgeA.innerText();
    const match = badgeText.match(/MP-[A-Z0-9]{6}/);
    expect(match).not.toBeNull();
    const roomCode = match![0];

    await pageB.goto("/play");
    await pageB.getByPlaceholder("MP-7K9Q2X").fill(roomCode);
    await pageB.getByRole("button", { name: "Join" }).click();

    await expect(pageA.getByText(`${roomCode} (2)`)).toBeVisible({ timeout: 10_000 });
    await expect(pageB.getByText(`${roomCode} (2)`)).toBeVisible({ timeout: 10_000 });

    await pageA.getByPlaceholder("Say...").fill("Vanakkam teammate!");
    await pageA.getByRole("button", { name: "Send" }).click();
    await expect(pageB.getByText("Vanakkam teammate!")).toBeVisible({ timeout: 5_000 });

    await ctxA.close();
    await ctxB.close();
  });
});
