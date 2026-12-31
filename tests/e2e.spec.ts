import { test, expect } from "@playwright/test";

test.describe("MOON PAATI Solo Adventure & E2E", () => {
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

  test("play lobby highlights Solo Adventure and marks Duo Co-op as Coming Soon", async ({ page }) => {
    await page.goto("/play");
    await expect(page.getByRole("button", { name: /Start Solo Adventure/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Duo Co-op — Coming Soon/i })).toBeDisabled();
  });

  test("solo 3D game launches with GTA minimap, mission tracker, and inventory HUD", async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto("/play");
    await page.getByRole("button", { name: /Ananya/i }).click();
    await page.getByRole("button", { name: /Start Solo Adventure/i }).click();

    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByText("Astronaut Ananya").last()).toBeVisible();
    await expect(page.getByText(/Crater Exploration Zone|Paati's Kitchen/)).toBeVisible();
    await expect(page.getByText(/S55 •/).first()).toBeVisible();
    await expect(page.getByText(/Paati's First Lunar Dosa/i)).toBeVisible();
    await page.getByTestId("unified-pantry-toggle").click();
    const drawer = page.getByTestId("unified-pantry-drawer");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText("Starlight Rice")).toBeVisible();
    await expect(drawer.getByText("Crater Onion")).toBeVisible();
    await expect(drawer.getByText("Space Health Kit")).toBeVisible();

    // Phases 026–030: Deep Moon Exploration (Biomes, Caves/Craters, Stations, Alien Vault)
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Deep Moon" }).click();
    const moonExp = page.getByTestId("moon-exploration-modal");
    await expect(moonExp).toBeVisible();
    await moonExp.getByRole("button", { name: "Caves/Craters" }).click();
    await moonExp.getByRole("button", { name: "Scan (+80)" }).first().click();
    await expect(moonExp.getByText("Mapped ✓")).toBeVisible();
    await moonExp.getByRole("button", { name: "Alien Vault" }).click();
    await moonExp.getByPlaceholder("MOON-7").fill("MOON-7");
    await moonExp.getByRole("button", { name: "Align" }).click();
    await expect(moonExp.getByText(/Ancient lunar beacon calibrated/i)).toBeVisible();
    await moonExp.getByRole("button", { name: "Close Lunar Exploration" }).click();

    // Phases 031–035: Lunar Lava Tubes, Dust Storms, O2 & Radiation Shield
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "O2 & Tubes" }).click();
    const surv = page.getByTestId("moon-survival-modal");
    await expect(surv).toBeVisible();
    await surv.getByRole("button", { name: "Equip Rad-Shield" }).click();
    await expect(surv.getByText("Shielded ✓")).toBeVisible();
    await surv.getByRole("button", { name: "Survey" }).first().click();
    await expect(surv.getByText("Surveyed ✓")).toBeVisible();
    await surv.getByRole("button", { name: "Close Lunar Survival" }).click();

    // Verify Phases 036-040 Rover, Mining, Crystals & Ice modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Rover & Mine" }).click();
    const mineModal = page.getByTestId("moon-mining-modal");
    await expect(mineModal).toBeVisible();
    await mineModal.getByRole("button", { name: "Mining", exact: true }).click();
    await mineModal.getByRole("button", { name: "Mine", exact: true }).first().click();
    await expect(mineModal.getByText("Mined ✓")).toBeVisible();
    await mineModal.getByRole("button", { name: "Crystals & Ice" }).click();
    await mineModal.getByRole("button", { name: "Collect" }).first().click();
    await expect(mineModal.getByText("Collected ✓")).toBeVisible();
    await mineModal.getByRole("button", { name: "Close Rover & Mining" }).click();

    // Verify Phases 041-045 Observatory, Labs, Wrecks, Signals & Comms modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Obs & Comms" }).click();
    const obsModal = page.getByTestId("moon-observatory-modal");
    await expect(obsModal).toBeVisible();
    await obsModal.getByRole("button", { name: "Track", exact: true }).first().click();
    await expect(obsModal.getByText("Mapped ✓")).toBeVisible();
    await obsModal.getByRole("button", { name: "Signals", exact: true }).click();
    await obsModal.getByRole("button", { name: "Scan", exact: true }).first().click();
    await expect(obsModal.getByText("Decoded ✓")).toBeVisible();
    await obsModal.getByRole("button", { name: "Close Observatory & Comms" }).click();

    // Verify Phases 046-050 Polar Base, Ecosystems, Gravity, Alien City & Expeditions modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Polar Base" }).click();
    const polarModal = page.getByTestId("moon-polar-modal");
    await expect(polarModal).toBeVisible();
    await polarModal.getByRole("button", { name: "Sample", exact: true }).first().click();
    await expect(polarModal.getByText("Studied ✓")).toBeVisible();
    await polarModal.getByRole("button", { name: "Polar Base", exact: true }).click();
    await polarModal.getByRole("button", { name: "Upgrade", exact: true }).first().click();
    await expect(polarModal.getByText("Lv.2")).toBeVisible();
    await polarModal.getByRole("button", { name: "Close Polar Base" }).click();

    // Verify Phases 051-055 Alien Species, Territories, Bosses, Stealth & Tracking modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Alien Ops" }).click();
    const alienModal = page.getByTestId("moon-alien-combat-modal");
    await expect(alienModal).toBeVisible();
    await alienModal.getByRole("button", { name: "Catalog", exact: true }).first().click();
    await expect(alienModal.getByText("Cataloged ✓")).toBeVisible();
    await alienModal.getByRole("button", { name: "Boss", exact: true }).click();
    await alienModal.getByRole("button", { name: /Execute Tactical Strike/i }).click();
    await expect(alienModal.getByText("Stage 2/3")).toBeVisible();
    await alienModal.getByRole("button", { name: "Close Alien Combat" }).click();

    // Verify Phases 056-060 Base Defense, Patrols, Camo, Rescue & Invasion modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Base Defense" }).click();
    const defModal = page.getByTestId("moon-defense-modal");
    await expect(defModal).toBeVisible();
    await defModal.getByRole("button", { name: "Engage", exact: true }).first().click();
    await expect(defModal.getByText("Cleared ✓")).toBeVisible();
    await defModal.getByRole("button", { name: "Rescue", exact: true }).click();
    await defModal.getByRole("button", { name: "Extract", exact: true }).first().click();
    await expect(defModal.getByText("Rescued ✓")).toBeVisible();
    await defModal.getByRole("button", { name: "Close Base Defense" }).click();

    // Verify Phases 061-065 Xenobiology, Glyphs, Tech & AI Intel modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Xenobiology" }).click();
    const xenoModal = page.getByTestId("moon-xenobiology-modal");
    await expect(xenoModal).toBeVisible();
    await xenoModal.getByRole("button", { name: "Investigate", exact: true }).first().click();
    await expect(xenoModal.getByText("Sampled ✓")).toBeVisible();
    await xenoModal.getByRole("button", { name: "Glyphs & Tech", exact: true }).click();
    await xenoModal.getByRole("button", { name: "Decode", exact: true }).first().click();
    await expect(xenoModal.getByText("Decoded ✓")).toBeVisible();
    await xenoModal.getByRole("button", { name: "Close Xenobiology" }).click();

    // Verify Phases 066-070 Tactical Ops, Hazards, Zero-G, Defence & Titan Boss modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Tactical Ops" }).click();
    const tacModal = page.getByTestId("moon-tactical-modal");
    await expect(tacModal).toBeVisible();
    await tacModal.getByRole("button", { name: "Trigger", exact: true }).first().click();
    await expect(tacModal.getByText("Detonated ✓")).toBeVisible();
    await tacModal.getByRole("button", { name: "Titan Boss", exact: true }).click();
    await tacModal.getByRole("button", { name: /Fire Orbital Rail-Strike/i }).click();
    await expect(tacModal.getByText("Titan HP: 50%")).toBeVisible();
    await tacModal.getByRole("button", { name: "Close Tactical Ops" }).click();

    // Verify Phases 071-075 Non-Lethal, Weaknesses, O2 Missions & Ecosystem modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Eco & Lore" }).click();
    const ecoModal = page.getByTestId("moon-research-survival-modal");
    await expect(ecoModal).toBeVisible();
    await ecoModal.getByRole("button", { name: "Contain", exact: true }).first().click();
    await expect(ecoModal.getByText("Contained ✓")).toBeVisible();
    await ecoModal.getByRole("button", { name: "Weaknesses", exact: true }).click();
    await ecoModal.getByRole("button", { name: "Analyze", exact: true }).first().click();
    await expect(ecoModal.getByText("Logged ✓")).toBeVisible();
    await ecoModal.getByRole("button", { name: "Close Research & Survival" }).click();

    // Verify Phases 076-080 Story Decisions & Crew Campaigns modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Story Ops" }).click();
    const storyModal = page.getByTestId("moon-story-modal");
    await expect(storyModal).toBeVisible();
    await storyModal.getByRole("button", { name: /Prioritize Dr. Mitu/i }).click();
    await storyModal.getByRole("button", { name: "Campaigns", exact: true }).click();
    await storyModal.getByRole("button", { name: "Complete", exact: true }).first().click();
    await expect(storyModal.getByText("Complete ✓")).toBeVisible();
    await storyModal.getByRole("button", { name: "Close Story & Campaigns" }).click();

    // Verify Phases 081-085 LOSH Story, Memory, Hidden Chapters & Mysteries modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "LOSH & Lore" }).click();
    const mysModal = page.getByTestId("moon-mystery-modal");
    await expect(mysModal).toBeVisible();
    await mysModal.getByRole("button", { name: /Continue Wholesome Chapter/i }).click();
    await expect(mysModal.getByText("LOSH Stage 2/3")).toBeVisible();
    await mysModal.getByRole("button", { name: "Mysteries", exact: true }).click();
    await mysModal.getByRole("button", { name: "Log Clue", exact: true }).first().click();
    await expect(mysModal.getByText("Logged ✓")).toBeVisible();
    await mysModal.getByRole("button", { name: "Close Narrative & Mysteries" }).click();

    // Verify Phases 086-090 Secret Ops, Lost Crew, Timed & Multi-Region modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Arcs & Crew" }).click();
    const arcModal = page.getByTestId("moon-ops-arc-modal");
    await expect(arcModal).toBeVisible();
    await arcModal.getByRole("button", { name: "Decrypt", exact: true }).first().click();
    await expect(arcModal.getByText("Decrypted ✓")).toBeVisible();
    await arcModal.getByRole("button", { name: "Multi-Region", exact: true }).click();
    await arcModal.getByRole("button", { name: "Dispatch", exact: true }).first().click();
    await expect(arcModal.getByText("Completed ✓")).toBeVisible();
    await arcModal.getByRole("button", { name: "Close Campaign Arcs" }).click();

    // Verify Phases 091-095 Expedition, Difficulty, Legendary & Trust modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Trust & Exp" }).click();
    const expTrustModal = page.getByTestId("moon-expedition-trust-modal");
    await expect(expTrustModal).toBeVisible();
    await expTrustModal.getByRole("button", { name: "Complete Stage", exact: true }).click();
    await expect(expTrustModal.getByText("Equipment Selection")).toBeVisible();
    await expTrustModal.getByRole("button", { name: "Crew Trust", exact: true }).click();
    await expTrustModal.getByRole("button", { name: "Bond (+10)" }).first().click();
    await expect(expTrustModal.getByText("75/100")).toBeVisible();
    await expTrustModal.getByRole("button", { name: "Close Expedition & Trust" }).click();

    // Verify Phases 096-100 Cinematics, Loadout, Replay Archive & Post-Campaign modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Post-Story" }).click();
    const endgameModal = page.getByTestId("moon-endgame-modal");
    await expect(endgameModal).toBeVisible();
    await endgameModal.getByRole("button", { name: "Play Scene" }).first().click();
    await expect(endgameModal.getByText("Rewatch")).toBeVisible();
    await endgameModal.getByRole("button", { name: "Post-Story", exact: true }).click();
    await endgameModal.getByRole("button", { name: "Embark", exact: true }).first().click();
    await expect(endgameModal.getByText("Complete ✓")).toBeVisible();
    await endgameModal.getByRole("button", { name: "Close Endgame Archive" }).click();

    // Verify Phases 101-105 Character Voices & NPC Voice Library modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Voice Comms" }).click();
    const voiceModal = page.getByTestId("moon-voice-comms-modal");
    await expect(voiceModal).toBeVisible();
    await voiceModal.getByRole("button", { name: "Speak", exact: true }).first().click();
    await expect(voiceModal.getByText("Replay ✓")).toBeVisible();
    await voiceModal.getByRole("button", { name: "Close Voice Comms" }).click();

    // Verify Phases 106-110 Regional Language, Subtitles & Suit Audio modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Subtitles & Lang" }).click();
    const locModal = page.getByTestId("moon-localization-modal");
    await expect(locModal).toBeVisible();
    await expect(locModal.getByText(/English \(EN\) — Only Supported Language/i)).toBeVisible();
    await expect(locModal.getByText("Lang: EN")).toBeVisible();
    await locModal.getByRole("button", { name: "Close Subtitles & Audio" }).click();

    // Verify Phases 111-115 Radio Network & NPC Routines modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Radio & NPC" }).click();
    const radModal = page.getByTestId("moon-radio-routines-modal");
    await expect(radModal).toBeVisible();
    await radModal.getByRole("button", { name: "Play", exact: true }).first().click();
    await expect(radModal.getByText("Played ✓")).toBeVisible();
    await radModal.getByRole("button", { name: "Close Radio & Routines" }).click();

    // Verify Phases 116-120 Companions, Recognition & Friendship modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Companions" }).click();
    const compModal = page.getByTestId("moon-companion-modal");
    await expect(compModal).toBeVisible();
    await compModal.getByRole("button", { name: "Lunar Hero" }).click();
    await expect(compModal.getByText(/Commander Rex!/i)).toBeVisible();
    await compModal.getByRole("button", { name: "Friendship", exact: true }).click();
    await compModal.getByRole("button", { name: "Begin", exact: true }).first().click();
    await expect(compModal.getByText("Bonded ✓")).toBeVisible();
    await compModal.getByRole("button", { name: "Close Companions & Bonds" }).click();

    // Verify Phases 121-125 Alien Audio, Vehicle Voice, AI NPC & Dialogue DB modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "AI & Audio DB" }).click();
    const aiModal = page.getByTestId("moon-ai-assistant-modal");
    await expect(aiModal).toBeVisible();
    await aiModal.getByRole("button", { name: "Emit", exact: true }).first().click();
    await expect(aiModal.getByText("Played ✓")).toBeVisible();
    await aiModal.getByRole("button", { name: "Dialogue DB", exact: true }).click();
    await aiModal.getByRole("button", { name: "Dispatch", exact: true }).first().click();
    await expect(aiModal.getByText("DB Playbacks: 1")).toBeVisible();
    await aiModal.getByRole("button", { name: "Close AI & Dialogue DB" }).click();

    // Verify Phases 126-130 Futuristic Vehicles & Transit modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "EV Fleet" }).click();
    const vehModal = page.getByTestId("moon-vehicles-transit-modal");
    await expect(vehModal).toBeVisible();
    await vehModal.getByRole("button", { name: "Select", exact: true }).first().click();
    await expect(vehModal.getByText("Selected ✓").first()).toBeVisible();
    await vehModal.getByRole("button", { name: "Sports GT", exact: true }).click();
    await vehModal.getByRole("button", { name: /Run Sports GT Sprint/i }).click();
    await expect(vehModal.getByText("1 Done")).toBeVisible();
    await vehModal.getByRole("button", { name: "Close Vehicles & Transit" }).click();

    // Verify Phases 131-135 Emergency, Heavy Mining, Hovercraft & Maglev modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Maglev & Rig" }).click();
    const specVehModal = page.getByTestId("moon-special-vehicles-modal");
    await expect(specVehModal).toBeVisible();
    await specVehModal.getByRole("button", { name: "Dispatch", exact: true }).first().click();
    await expect(specVehModal.getByText("Dispatched ✓")).toBeVisible();
    await specVehModal.getByRole("button", { name: "Mine & Hover", exact: true }).click();
    await specVehModal.getByRole("button", { name: "Excavate", exact: true }).first().click();
    await expect(specVehModal.getByText("Mined: 18t")).toBeVisible();
    await specVehModal.getByRole("button", { name: "Close Special Vehicles" }).click();

    // Verify Phases 136-140 Drones & Spacecraft Fleet modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Drones & Craft" }).click();
    const craftModal = page.getByTestId("moon-spacecraft-modal");
    await expect(craftModal).toBeVisible();
    await craftModal.getByRole("button", { name: "Photography" }).click();
    await expect(craftModal.getByText("Drone: Photography")).toBeVisible();
    await craftModal.getByRole("button", { name: "Interior", exact: true }).click();
    await craftModal.getByRole("button", { name: "Enter", exact: true }).first().click();
    await expect(craftModal.getByText("Inspected ✓")).toBeVisible();
    await craftModal.getByRole("button", { name: "Close Spacecraft Fleet" }).click();

    // Verify Phases 141-145 Interactive Cockpit, Space Nav & Repair modal
    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Cockpit & Nav" }).click();
    const cockpitModal = page.getByTestId("moon-cockpit-flight-modal");
    await expect(cockpitModal).toBeVisible();
    await cockpitModal.getByRole("button", { name: "Fuel & Repair", exact: true }).click();
    await cockpitModal.getByRole("button", { name: "Repair 100%" }).click();
    await expect(cockpitModal.getByText("Hull: 100%")).toBeVisible();
    await cockpitModal.getByRole("button", { name: "Close Cockpit & Flight" }).click();

    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "Garage & Race" }).click();
    const garageModal = page.getByTestId("moon-garage-modal");
    await expect(garageModal).toBeVisible();
    await garageModal.getByRole("button", { name: "Garage", exact: true }).click();
    await garageModal.getByRole("button", { name: /Install/ }).first().click();
    await expect(garageModal.getByText("Installed ✓").first()).toBeVisible();
    await garageModal.getByRole("button", { name: "Space Rescue" }).click();
    await garageModal.getByRole("button", { name: /Evacuate/ }).first().click();
    await expect(garageModal.getByText("Rescued ✓").first()).toBeVisible();
    await garageModal.getByRole("button", { name: "Close Garage & Racing" }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Space HQ", exact: true }).click();
    const hqModal = page.getByTestId("moon-hq-modal");
    await expect(hqModal).toBeVisible();
    await hqModal.getByRole("button", { name: "Expand", exact: true }).first().click();
    await expect(hqModal.getByText("Expanded ✓").nth(1)).toBeVisible();
    await hqModal.getByRole("button", { name: "Refinery", exact: true }).click();
    await hqModal.getByRole("button", { name: "Refine", exact: true }).first().click();
    await hqModal.getByRole("button", { name: "Workshop", exact: true }).click();
    await hqModal.getByRole("button", { name: "Assemble", exact: true }).first().click();
    await expect(hqModal.getByText("Assembled ✓").first()).toBeVisible();
    await hqModal.getByRole("button", { name: "Close Wildarion HQ", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Craft & Tech", exact: true }).click();
    const craftTechModal = page.getByTestId("moon-crafting-tech-modal");
    await expect(craftTechModal).toBeVisible();
    await craftTechModal.getByRole("button", { name: "Harvest", exact: true }).first().click();
    await craftTechModal.getByRole("button", { name: "Tech Tree", exact: true }).click();
    await craftTechModal.getByRole("button", { name: "Research", exact: true }).first().click();
    await expect(craftTechModal.getByText("Researched ✓").first()).toBeVisible();
    await craftTechModal.getByRole("button", { name: "Crafting", exact: true }).click();
    await craftTechModal.getByRole("button", { name: "Craft", exact: true }).first().click();
    await expect(craftTechModal.getByText("Crafted ✓").first()).toBeVisible();
    await craftTechModal.getByRole("button", { name: "Close Crafting & Tech", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Suit & Hab", exact: true }).click();
    const habModal = page.getByTestId("moon-habitat-suit-modal");
    await expect(habModal).toBeVisible();
    await habModal.getByRole("button", { name: "Build", exact: true }).first().click();
    await expect(habModal.getByText("Built ✓").first()).toBeVisible();
    await habModal.getByRole("button", { name: "Habitats", exact: true }).click();
    await habModal.getByRole("button", { name: "Construct", exact: true }).first().click();
    await habModal.getByRole("button", { name: "O2 Grid", exact: true }).click();
    await habModal.getByRole("button", { name: "Distribute O2", exact: true }).first().click();
    await habModal.getByRole("button", { name: "Close Habitat & Suit", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Solar & Bots", exact: true }).click();
    const utilModal = page.getByTestId("moon-utility-colony-modal");
    await expect(utilModal).toBeVisible();
    await utilModal.getByRole("button", { name: "Charge Grid", exact: true }).first().click();
    await utilModal.getByRole("button", { name: "Crops", exact: true }).click();
    await utilModal.getByRole("button", { name: "Harvest Crop", exact: true }).first().click();
    await utilModal.getByRole("button", { name: "Data Lab", exact: true }).click();
    await utilModal.getByRole("button", { name: "Analyze", exact: true }).first().click();
    await expect(utilModal.getByText("Analyzed ✓").first()).toBeVisible();
    await utilModal.getByRole("button", { name: "Close Colony Utilities", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Museum & Sec", exact: true }).click();
    const musModal = page.getByTestId("moon-museum-security-modal");
    await expect(musModal).toBeVisible();
    await musModal.getByRole("button", { name: "Install", exact: true }).first().click();
    await expect(musModal.getByText("Installed ✓").first()).toBeVisible();
    await musModal.getByRole("button", { name: "Security", exact: true }).click();
    await musModal.getByRole("button", { name: "Run Drill", exact: true }).click();
    await expect(musModal.getByText("Perimeter Drill: Verified ✓")).toBeVisible();
    await musModal.getByRole("button", { name: "Museum", exact: true }).click();
    await musModal.getByRole("button", { name: "Record", exact: true }).first().click();
    await musModal.getByRole("button", { name: "Close Museum & Security", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Co-op & Events", exact: true }).click();
    const commModal = page.getByTestId("moon-community-events-modal");
    await expect(commModal).toBeVisible();
    await commModal.getByRole("button", { name: "Deploy Solo", exact: true }).first().click();
    await expect(commModal.getByText("Deployed ✓").first()).toBeVisible();
    await commModal.getByRole("button", { name: "Boss Scale", exact: true }).click();
    await commModal.getByRole("button", { name: "Engage", exact: true }).first().click();
    await commModal.getByRole("button", { name: "Science", exact: true }).click();
    await commModal.getByRole("button", { name: "Run Event", exact: true }).first().click();
    await expect(commModal.getByText("Completed ✓").first()).toBeVisible();
    await commModal.getByRole("button", { name: "Close Community & Science", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Race & Photo", exact: true }).click();
    const photoModal = page.getByTestId("moon-racing-photo-modal");
    await expect(photoModal).toBeVisible();
    await photoModal.getByRole("button", { name: "Run Lap", exact: true }).first().click();
    await photoModal.getByRole("button", { name: "Camera", exact: true }).click();
    await photoModal.getByRole("button", { name: "Capture Photo", exact: true }).click();
    await photoModal.getByRole("button", { name: "Board", exact: true }).click();
    await photoModal.getByRole("button", { name: "Pin", exact: true }).first().click();
    await expect(photoModal.getByText("Pinned ✓").nth(1)).toBeVisible();
    await photoModal.getByRole("button", { name: "Close Racing & Gallery", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Shared & Speed", exact: true }).click();
    const speedModal = page.getByTestId("moon-coop-speedrun-modal");
    await expect(speedModal).toBeVisible();
    await speedModal.getByRole("button", { name: "Log +5", exact: true }).first().click();
    await speedModal.getByRole("button", { name: "Co-op Build", exact: true }).click();
    await speedModal.getByRole("button", { name: "Build Stage", exact: true }).first().click();
    await speedModal.getByRole("button", { name: "Speedrun", exact: true }).click();
    await speedModal.getByRole("button", { name: "Log Run", exact: true }).first().click();
    await speedModal.getByRole("button", { name: "Close Shared Ops & Speedrun", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Profile & Stats", exact: true }).click();
    const profModal = page.getByTestId("moon-profile-stats-modal");
    await expect(profModal).toBeVisible();
    await profModal.getByRole("button", { name: "Complete", exact: true }).first().click();
    await expect(profModal.getByText("Completed ✓").first()).toBeVisible();
    await profModal.getByRole("button", { name: "Badges", exact: true }).click();
    await profModal.getByRole("button", { name: "Unlock", exact: true }).first().click();
    await profModal.getByRole("button", { name: "Stats", exact: true }).click();
    await profModal.getByRole("button", { name: "Log +2.5 km Patrol", exact: true }).click();
    await profModal.getByRole("button", { name: "Close Profile & Stats", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Social & Cal", exact: true }).click();
    const socModal = page.getByTestId("moon-social-calendar-modal");
    await expect(socModal).toBeVisible();
    await socModal.getByRole("button", { name: "private", exact: true }).click();
    await socModal.getByRole("button", { name: "Puzzles", exact: true }).click();
    await socModal.getByRole("button", { name: "Solve Solo", exact: true }).first().click();
    await expect(socModal.getByText("Solved ✓").first()).toBeVisible();
    await socModal.getByRole("button", { name: "Calendar", exact: true }).click();
    await socModal.getByRole("button", { name: "Bookmark", exact: true }).first().click();
    await socModal.getByRole("button", { name: "Close Social & Calendar", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Atmos & Sky", exact: true }).click();
    const atmosModal = page.getByTestId("moon-atmosphere-tech-modal");
    await expect(atmosModal).toBeVisible();
    await atmosModal.getByRole("button", { name: "Apply", exact: true }).first().click();
    await atmosModal.getByRole("button", { name: "Daylight", exact: true }).click();
    await atmosModal.getByRole("button", { name: "Set Sky", exact: true }).first().click();
    await atmosModal.getByRole("button", { name: "Close Atmosphere & Lighting", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Physics & Audio", exact: true }).click();
    const physModal = page.getByTestId("moon-physics-audio-modal");
    await expect(physModal).toBeVisible();
    await physModal.getByRole("button", { name: "Tune", exact: true }).first().click();
    await physModal.getByRole("button", { name: "Water", exact: true }).click();
    await physModal.getByRole("button", { name: "Splash Ripple", exact: true }).click();
    await physModal.getByRole("button", { name: "Close Physics & Audio", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Flora & Shadows", exact: true }).click();
    const envModal = page.getByTestId("moon-env-physics-modal");
    await expect(envModal).toBeVisible();
    await envModal.getByRole("button", { name: "Props", exact: true }).click();
    await envModal.getByRole("button", { name: "Break", exact: true }).first().click();
    await expect(envModal.getByText("Fractured ✓").first()).toBeVisible();
    await envModal.getByRole("button", { name: "Mass", exact: true }).click();
    await envModal.getByRole("button", { name: "Push 90N", exact: true }).first().click();
    await envModal.getByRole("button", { name: "Close Env & Shadows", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Visor & Gauges", exact: true }).click();
    const visorModal = page.getByTestId("moon-visor-cockpit-modal");
    await expect(visorModal).toBeVisible();
    await visorModal.getByRole("button", { name: "Inspect", exact: true }).nth(1).click();
    await visorModal.getByRole("button", { name: "Suit", exact: true }).click();
    await visorModal.getByRole("button", { name: "Repair Suit", exact: true }).click();
    await expect(visorModal.getByText("Intact ✓")).toBeVisible();
    await visorModal.getByRole("button", { name: "Close Visor & Instruments", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Holo & VR", exact: true }).click();
    const holoModal = page.getByTestId("moon-holo-immersion-modal");
    await expect(holoModal).toBeVisible();
    await holoModal.getByRole("button", { name: "Env Clues", exact: true }).click();
    await holoModal.getByRole("button", { name: "Examine", exact: true }).first().click();
    await expect(holoModal.getByText("Logged ✓").first()).toBeVisible();
    await holoModal.getByRole("button", { name: "Templates", exact: true }).click();
    await holoModal.getByRole("button", { name: "Generate Controlled Mission", exact: true }).click();
    await holoModal.getByRole("button", { name: "Close Holo & Immersion", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "36M Journey", exact: true }).click();
    const end36Modal = page.getByTestId("moon-endgame-36-modal");
    await expect(end36Modal).toBeVisible();
    await end36Modal.getByRole("button", { name: "Log Month", exact: true }).first().click();
    await end36Modal.getByRole("button", { name: "36 Ranks", exact: true }).click();
    await end36Modal.getByRole("button", { name: "Promote Rank", exact: true }).click();
    await end36Modal.getByRole("button", { name: "Alien Tech", exact: true }).click();
    await end36Modal.getByRole("button", { name: "Decode", exact: true }).first().click();
    await expect(end36Modal.getByText("Unlocked ✓").first()).toBeVisible();
    await end36Modal.getByRole("button", { name: "Close 36-Month Endgame", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Archive & NG+", exact: true }).click();
    const archModal = page.getByTestId("moon-archive-flagship-modal");
    await expect(archModal).toBeVisible();
    await archModal.getByRole("button", { name: "Translate", exact: true }).first().click();
    await expect(archModal.getByText("Decoded ✓").first()).toBeVisible();
    await archModal.getByRole("button", { name: "Flagship", exact: true }).click();
    await archModal.getByRole("button", { name: "Build Next Stage", exact: true }).click();
    await archModal.getByRole("button", { name: "NG+", exact: true }).click();
    await archModal.getByRole("button", { name: "Veteran", exact: true }).click();
    await archModal.getByRole("button", { name: "Close Archive & Flagship", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Survival & Qtr", exact: true }).click();
    const survExpModal = page.getByTestId("moon-survival-expansions-modal");
    await expect(survExpModal).toBeVisible();
    await survExpModal.getByRole("button", { name: "Enable", exact: true }).click();
    await survExpModal.getByRole("button", { name: "Rotating", exact: true }).click();
    await survExpModal.getByRole("button", { name: "Complete", exact: true }).first().click();
    await expect(survExpModal.getByText("Claimed ✓").first()).toBeVisible();
    await survExpModal.getByRole("button", { name: "Close Survival & Expansions", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Journal & Hall", exact: true }).click();
    const jourModal = page.getByTestId("moon-journal-museum-modal");
    await expect(jourModal).toBeVisible();
    await jourModal.getByRole("button", { name: "Participate", exact: true }).first().click();
    await jourModal.getByRole("button", { name: "Rare Aliens", exact: true }).click();
    await jourModal.getByRole("button", { name: "Scan", exact: true }).first().click();
    await expect(jourModal.getByText("Cataloged ✓").first()).toBeVisible();
    await jourModal.getByRole("button", { name: "Close Journal & Museum", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Mastery & Gate", exact: true }).click();
    const mastModal = page.getByTestId("moon-mastery-universe-modal");
    await expect(mastModal).toBeVisible();
    await mastModal.getByRole("button", { name: "Complete", exact: true }).first().click();
    await expect(mastModal.getByText("Mastered ✓").first()).toBeVisible();
    await mastModal.getByRole("button", { name: "Deep Space", exact: true }).click();
    await mastModal.getByRole("button", { name: "Launch", exact: true }).first().click();
    await expect(mastModal.getByText("Charted ✓").first()).toBeVisible();
    await mastModal.getByRole("button", { name: "Close Mastery & Universe", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Host & Cloud", exact: true }).click();
    const hostModal = page.getByTestId("moon-hosting-ops-modal");
    await expect(hostModal).toBeVisible();
    await hostModal.getByRole("button", { name: "CDN", exact: true }).click();
    await hostModal.getByRole("button", { name: "Invalidate Cache", exact: true }).click();
    await hostModal.getByRole("button", { name: "Backup", exact: true }).click();
    await hostModal.getByRole("button", { name: "Sync (Keep Newer Local)", exact: true }).click();
    await hostModal.getByRole("button", { name: "Close Hosting & Cloud", exact: true }).click();

    await page.getByTestId("hud-menu-toggle-btn").click();
    await page.getByRole("button", { name: "Live Ops 260", exact: true }).click();
    const opsModal = page.getByTestId("moon-liveops-modal");
    await expect(opsModal).toBeVisible();
    await opsModal.getByRole("button", { name: "Apply Migration", exact: true }).click();
    await opsModal.getByRole("button", { name: "MP Sec", exact: true }).click();
    await opsModal.getByRole("button", { name: "Run Audit", exact: true }).click();
    await expect(opsModal.getByText("Audited ✓")).toBeVisible();
    await opsModal.getByRole("button", { name: "Live Ops", exact: true }).click();
    await opsModal.getByRole("button", { name: "Run Drill", exact: true }).click();
    await expect(opsModal.getByText("Verified ✓")).toBeVisible();
    await opsModal.getByRole("button", { name: "Close Live Ops & DR", exact: true }).click();
  });

  test("earth-to-moon campaign scene renders with launch pad and drawers", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/campaign");
    await expect(page.getByText(/WILDARION SPACES/i).first()).toBeVisible();
    await page.getByRole("button", { name: /Enter Wildarion Facility/i }).click();
    await expect(page.locator("canvas").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("orbit chapter renders interactive 3D cockpit, missions, crew trust & mystery", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/orbit");
    await expect(page.getByText(/Chapter 2 • Orbit/i)).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    await page.getByRole("button", { name: /Missions \(6\)/i }).click();
    await expect(page.getByText(/Dynamic Mission Director/i)).toBeVisible();
    await page.getByRole("button", { name: /Crew Trust/i }).click();
    await expect(page.getByText(/Candidate Aarav/i).first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("earth chapter launches luxury Wildarion cinematic intro with real loading gate", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/earth");
    await expect(page.getByText(/WILDARION/i).first()).toBeVisible({ timeout: 6_000 });
    const skipBtn = page.getByRole("button", { name: /Skip Intro/i });
    await expect(skipBtn).toBeVisible({ timeout: 6_000 });
    await skipBtn.click();
    await expect(page.getByText(/MOON PAATI/i).first()).toBeVisible();
    await expect(page.getByText(/REX: EARTH-TO-MOON ADVENTURE/i)).toBeVisible();
    const enterBtn = page.getByRole("button", { name: /ENTER THE EXPEDITION/i });
    await expect(enterBtn).toBeVisible({ timeout: 12_000 });
    expect(errors).toEqual([]);
  });
});
