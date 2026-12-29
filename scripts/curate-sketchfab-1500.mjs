#!/usr/bin/env node
/**
 * PHASE 13T — Curate 1,100 additional unique CC0 / CC-BY downloadable Sketchfab UIDs
 * while preserving ALL 400 original Phase 13R/13S manifest entries (Batches 1–4).
 * Total target: EXACTLY 1,500 unique UIDs across 15 batches of 100.
 */

import fs from "node:fs";
import path from "node:path";

const MANIFEST_PATH = path.join(process.cwd(), "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");

const NEW_CATEGORIES = [
  { key: "indian_architecture_buildings", queries: ["indian temple", "taj mahal", "palace india", "jaipur", "indian gate", "stupa", "mosque dome", "fort wall"] },
  { key: "residential_houses_apartments", queries: ["apartment building", "modern house", "cottage house", "brick house", "townhouse", "wooden cabin"] },
  { key: "roads_bridges_street_infra", queries: ["bridge", "traffic light", "bus stop", "streetlight", "road sign", "fire hydrant", "bench park"] },
  { key: "trees_plants_crops_veg", queries: ["oak tree", "birch tree", "fern plant", "corn crop", "wheat", "bamboo", "sunflower", "grass tuft"] },
  { key: "rocks_mountains_cliffs", queries: ["mountain", "cliff", "granite rock", "cave rock", "volcanic rock", "canyon", "stone arch"] },
  { key: "moon_lunar_terrain_craters", queries: ["moon surface", "lunar crater", "moon rock", "asteroid", "meteorite", "mars rock"] },
  { key: "minerals_ores_crystals", queries: ["quartz crystal", "emerald", "ruby crystal", "mineral specimen", "copper ore", "iron ore", "geode"] },
  { key: "gold_diamonds_collectibles", queries: ["gold bar", "gold coin", "diamond", "treasure chest", "gemstone", "crown gold"] },
  { key: "spacecraft_rockets_parts", queries: ["apollo lunar", "rocket booster", "space shuttle", "space probe", "mars rover", "saturn v"] },
  { key: "space_stations_research", queries: ["orbital station", "habitat dome", "lunar base", "radar tower", "observatory dome", "solar farm"] },
  { key: "astronauts_space_equipment", queries: ["space helmet", "oxygen tank", "spacesuit", "jetpack", "eva tool", "lunar flag"] },
  { key: "alien_creatures_extraterrestrial", queries: ["alien creature", "alien plant", "sci fi monster", "alien egg", "space creature", "alien bug"] },
  { key: "animals_wildlife", queries: ["tiger", "cow", "dog low poly", "cat low poly", "horse", "owl", "eagle", "fox", "rabbit", "frog"] },
  { key: "vehicles_transport", queries: ["tractor", "scooter", "bicycle", "train locomotive", "helicopter", "ambulance", "fire truck", "van"] },
  { key: "industrial_machinery", queries: ["conveyor belt", "generator", "forklift", "oil barrel", "industrial pipe", "factory machine", "turbine"] },
  { key: "labs_scientific_medical", queries: ["centrifuge", "beaker", "flask chemistry", "hospital bed", "server rack", "oscilloscope", "stethoscope"] },
  { key: "furniture_interior_props", queries: ["bookshelf", "wooden table", "sofa", "bed wooden", "wardrobe", "kitchen counter", "cabinet"] },
  { key: "food_fruit_vegetables", queries: ["mango", "banana", "apple", "tomato", "onion", "potato", "coconut", "carrot", "rice bowl", "bread"] },
  { key: "tools_adventure_equipment", queries: ["wrench", "hammer", "pickaxe", "shovel", "compass", "backpack", "flashlight", "binoculars"] },
  { key: "environmental_misc_props", queries: ["wooden fence", "barrel wood", "rope coil", "tent camp", "signpost", "mailbox", "trash bin", "bucket"] },
];

async function searchModels(q, license, cursor = null) {
  const cur = cursor ? `&cursor=${encodeURIComponent(cursor)}` : "";
  const url = `https://api.sketchfab.com/v3/search?type=models&downloadable=true&licenses=${license}&q=${encodeURIComponent(q)}&count=24${cur}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return { results: [], next: null };
    const data = await res.json();
    return { results: Array.isArray(data.results) ? data.results : [], next: data.cursors?.next || null };
  } catch {
    return { results: [], next: null };
  }
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const existing = Array.isArray(manifest.assets) ? manifest.assets : [];

  // Re-index existing 400 strictly into batches 1..4 (100 each) while preserving downloadStatus!
  const preserved = existing.slice(0, 400).map((e, i) => ({
    ...e,
    batchNumber: Math.floor(i / 100) + 1,
  }));
  const seenUids = new Set(preserved.map((e) => e.sketchfabUid).filter(Boolean));
  const newAssets = [];
  const TARGET_NEW = 1100;
  let seq = 1;

  console.log(`Preserved ${preserved.length} existing entries (${seenUids.size} unique UIDs). Curating ${TARGET_NEW} more...`);

  // Pass 1: round-robin across all 20 categories (CC0 first, then CC-BY)
  for (const license of ["cc0", "by"]) {
    if (newAssets.length >= TARGET_NEW) break;
    for (let qi = 0; qi < 10 && newAssets.length < TARGET_NEW; qi++) {
      for (const cat of NEW_CATEGORIES) {
        if (newAssets.length >= TARGET_NEW) break;
        const q = cat.queries[qi % cat.queries.length];
        if (qi >= cat.queries.length) continue;
        const { results } = await searchModels(q, license);
        let picked = 0;
        for (const m of results) {
          if (newAssets.length >= TARGET_NEW || picked >= 12) break;
          if (!m.uid || seenUids.has(m.uid)) continue;
          seenUids.add(m.uid);
          const overallIndex = preserved.length + newAssets.length;
          const batchNumber = Math.floor(overallIndex / 100) + 1;
          const slug = m.license?.slug || license;
          const viewerUrl = m.viewerUrl || `https://sketchfab.com/3d-models/${m.uid}`;
          const name = String(m.name || "Untitled").slice(0, 90);
          const creator = m.user?.username || "unknown";
          newAssets.push({
            assetId: `sf_t_${cat.key.slice(0, 12)}_${String(seq++).padStart(4, "0")}`,
            modelName: name,
            sketchfabUid: m.uid,
            originalModelUrl: viewerUrl,
            creator,
            license: slug,
            licenseUrl: m.license?.url || (slug === "cc0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : "https://creativecommons.org/licenses/by/4.0/"),
            attribution: `"${name}" by ${creator} (${slug}) — ${viewerUrl}`,
            category: cat.key,
            intendedLocation: cat.key.replace(/_/g, " "),
            queryUsed: q,
            downloadStatus: "pending",
            optimisationStatus: "pending",
            integrationStatus: "pending",
            batchNumber,
          });
          picked++;
        }
      }
      console.log(`Progress [${license} q${qi}]: ${preserved.length + newAssets.length} / 1500`);
    }
  }

  // Fallback sweep if still under 1500
  const fallbackQueries = ["low poly nature", "sci fi prop", "game prop", "indian", "village", "space", "rock", "plant", "tool", "animal"];
  for (const q of fallbackQueries) {
    if (newAssets.length >= TARGET_NEW) break;
    const { results } = await searchModels(q, "by");
    for (const m of results) {
      if (newAssets.length >= TARGET_NEW) break;
      if (!m.uid || seenUids.has(m.uid)) continue;
      seenUids.add(m.uid);
      const overallIndex = preserved.length + newAssets.length;
      const batchNumber = Math.floor(overallIndex / 100) + 1;
      const slug = m.license?.slug || "by";
      const viewerUrl = m.viewerUrl || `https://sketchfab.com/3d-models/${m.uid}`;
      const name = String(m.name || "Untitled").slice(0, 90);
      const creator = m.user?.username || "unknown";
      newAssets.push({
        assetId: `sf_t_misc_${String(seq++).padStart(4, "0")}`,
        modelName: name,
        sketchfabUid: m.uid,
        originalModelUrl: viewerUrl,
        creator,
        license: slug,
        licenseUrl: m.license?.url || "https://creativecommons.org/licenses/by/4.0/",
        attribution: `"${name}" by ${creator} (${slug}) — ${viewerUrl}`,
        category: "environmental_misc_props",
        intendedLocation: "world props",
        queryUsed: q,
        downloadStatus: "pending",
        optimisationStatus: "pending",
        integrationStatus: "pending",
        batchNumber,
      });
    }
  }

  const allAssets = [...preserved, ...newAssets].slice(0, 1500).map((e, i) => ({
    ...e,
    batchNumber: Math.floor(i / 100) + 1,
  }));

  const uniqueCheck = new Set(allAssets.map((a) => a.sketchfabUid));
  const countsByBatch = {};
  const countsByCategory = {};
  for (const a of allAssets) {
    countsByBatch[a.batchNumber] = (countsByBatch[a.batchNumber] || 0) + 1;
    countsByCategory[a.category] = (countsByCategory[a.category] || 0) + 1;
  }

  const updated = {
    schemaVersion: 3,
    generatedAt: new Date().toISOString(),
    project: "MOON PAATI — Rex: Earth-to-Moon Open-World Adventure (Phase 13T)",
    targetTotal: 1500,
    totalBatches: 15,
    batchSize: 100,
    curatedTotal: allAssets.length,
    uniqueUidCount: uniqueCheck.size,
    countsByBatch,
    countsByCategory,
    localLibrarySummary: manifest.localLibrarySummary || {
      totalGlbFiles: 823,
      validGlbFiles: 823,
      invalidGlbFiles: 0,
      totalMB: 345.5,
      totalAnimations: 124,
    },
    assets: allAssets,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(updated, null, 2));
  console.log(`\nDONE! Curated ${allAssets.length} entries (${uniqueCheck.size} unique UIDs) across ${Object.keys(countsByBatch).length} batches.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
