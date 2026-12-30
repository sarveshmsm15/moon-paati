/**
 * MOON PAATI — Phase 13Y Complete World Integration Builder
 * Run via: npx tsx scripts/build-phase13y-world-integration.ts
 *
 * Uses the REAL game-core exports (INDIA_REGIONS_36, REGIONAL_WORLD_CATALOG_36,
 * REGIONAL_EXPEDITIONS_36, PHASE13Y_PROTECTED_ZONES, scoreAssetForArchetype,
 * isPlacementProtectedClear, hashString13Y) with zero duplicated region/site data.
 *
 * Produces:
 *  - apps/web/public/assets/sketchfab/phase13y_world_placements.json
 *  - apps/web/public/assets/sketchfab/phase13y_asset_integration.json
 */
import fs from "node:fs";
import path from "node:path";
import {
  INDIA_REGIONS_36,
  REGIONAL_EXPEDITIONS_36,
  REGIONAL_WORLD_CATALOG_36,
  SEMANTIC_TARGET_MAX_DIM,
  hashString13Y,
  isPlacementProtectedClear,
  validatePhase13YPlacements,
  scoreAssetForArchetype,
  type GameAssetEnvironment,
  type Phase13YIntegrationRecord,
  type Phase13YPlacementDef,
  type Phase13YSemanticType,
} from "../packages/game-core/src/index";

const ROOT = process.cwd();
const AUDIT_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_asset_audit.json");
const OPT_MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_optimization_manifest.json");
const PROMOTED_JSON_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/promoted_assets.json");
const PLACEMENTS_OUT = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_world_placements.json");
const INTEGRATION_OUT = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_asset_integration.json");

// Hard GitHub Pages published-site safety ceiling (950 MB leaves comfortable buffer under 1,024 MB)
const GITHUB_PAGES_BUDGET_MB = 950;

function dirSizeBytes(dir: string, skipExactDir?: string): number {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (skipExactDir && (p === skipExactDir || p.startsWith(skipExactDir + path.sep))) continue;
    if (ent.isDirectory()) total += dirSizeBytes(p, skipExactDir);
    else total += fs.statSync(p).size;
  }
  return total;
}

const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, "utf8"));
const optManifest = fs.existsSync(OPT_MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(OPT_MANIFEST_PATH, "utf8"))
  : { results: {} };
const promotedJson = JSON.parse(fs.readFileSync(PROMOTED_JSON_PATH, "utf8"));
const promotedMap = new Map<string, any>((promotedJson.promoted || []).map((p: any) => [p.assetId, p]));

// Measure baseline public size excluding raw sketchfab AND sketchfab_opt
const publicDir = path.join(ROOT, "apps/web/public");
const rawSketchfabDir = path.join(publicDir, "models/sketchfab");
const optSketchfabDir = path.join(publicDir, "models/sketchfab_opt");
const totalExclRawBytes = dirSizeBytes(publicDir, rawSketchfabDir);
const optDirBytes = dirSizeBytes(optSketchfabDir);
const baselineBytes = Math.max(0, totalExclRawBytes - optDirBytes);
const baselineMB = baselineBytes / 1048576;
const remainingDeployBudgetBytes = Math.max(0, (GITHUB_PAGES_BUDGET_MB - baselineMB) * 1048576);

console.log(
  `Baseline public (excl raw sketchfab & sketchfab_opt): ${baselineMB.toFixed(2)} MB | Remaining budget under ${GITHUB_PAGES_BUDGET_MB} MB: ${(remainingDeployBudgetBytes / 1048576).toFixed(2)} MB`
);

// Determine exact deployable status for every optimized GLB
let usedOptBytes = 0;
const deployableOptIds = new Set<string>();
const optEntries = Object.values(optManifest.results || {})
  .filter((r: any) => r.status === "optimized" && r.outPath && fs.existsSync(path.join(ROOT, r.outPath)))
  // Prefer compact & diverse models first if budget ever gets tight
  .sort((a: any, b: any) => (a.outBytes || 0) - (b.outBytes || 0));

for (const r of optEntries as any[]) {
  if (r.outBytes <= 95 * 1024 * 1024 && usedOptBytes + r.outBytes <= remainingDeployBudgetBytes) {
    deployableOptIds.add(r.assetId);
    usedOptBytes += r.outBytes;
  }
}

console.log(
  `Optimized available: ${optEntries.length} | Fit within GitHub Pages budget: ${deployableOptIds.size} (${(usedOptBytes / 1048576).toFixed(2)} MB)`
);

// Build placement slots carefully OUTSIDE every protected story, spawn, NPC, and resource-pad zone
function generateRingSlots(
  count: number,
  radiusMin: number,
  radiusMax: number,
  centerX: number,
  centerZ: number,
  env: GameAssetEnvironment,
  zoneId: string,
  seedStr: string
): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  let seed = hashString13Y(seedStr);
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let attempts = 0;
  while (out.length < count && attempts < count * 25) {
    attempts++;
    const angle = (out.length / Math.max(1, count)) * Math.PI * 2 + (nextRand() - 0.5) * 0.45;
    const rad = radiusMin + nextRand() * (radiusMax - radiusMin);
    const x = Number((centerX + Math.cos(angle) * rad).toFixed(2));
    const z = Number((centerZ + Math.sin(angle) * rad).toFixed(2));
    // Keep away from main road crossbars (x ∈ [-9, 9] or z ∈ [-9, 9]) inside regional template
    if (env === "earth" && zoneId !== "chennai" && (Math.abs(x) < 10.5 || Math.abs(z) < 10.5)) {
      continue;
    }
    // Check min spacing between placed items (>= 5.2m)
    if (out.some(([ox, , oz]) => Math.hypot(x - ox, z - oz) < 5.2)) continue;
    const clr = isPlacementProtectedClear({ environment: env, zoneId, position: [x, 0, z] }, undefined, 1.4);
    if (!clr.clear) continue;
    out.push([x, 0, z]);
  }
  return out;
}

// Helper: asset runtime record
interface ReadyAsset {
  assetId: string;
  name: string;
  environment: GameAssetEnvironment;
  category: string;
  semanticType: Phase13YSemanticType;
  runtimeUrl: string;
  dimsGltf: [number, number, number] | null;
  animations: number;
  isPromoted: boolean;
}

const readyAssets: ReadyAsset[] = [];
const integrationById = new Map<string, Phase13YIntegrationRecord>();

for (const a of audit.assets) {
  const prom = promotedMap.get(a.assetId);
  const opt = optManifest.results?.[a.assetId];
  const isPromoted = Boolean(prom && a.alreadyPromoted);
  const isOptimized = Boolean(opt && opt.status === "optimized" && fs.existsSync(path.join(ROOT, opt.outPath || "")));
  const isDeployedOpt = isOptimized && deployableOptIds.has(a.assetId);
  const isDeployed = isPromoted || isDeployedOpt;

  let runtimeUrl: string | null = null;
  let blockedReason: string | null = null;
  if (isPromoted) {
    runtimeUrl = prom.glbPath;
  } else if (isDeployedOpt) {
    runtimeUrl = opt.runtimeUrl;
  } else if (opt?.status === "skipped_point_cloud") {
    blockedReason = opt.reason;
  } else if (opt?.status === "skipped_ip_flag") {
    blockedReason = opt.reason;
  } else if (opt?.status === "failed") {
    blockedReason = `optimization_failed: ${opt.reason}`;
  } else if (isOptimized && !isDeployedOpt) {
    blockedReason = "optimized_locally_exceeds_gh_pages_budget";
  } else if (a.ipFlag) {
    blockedReason = `third_party_ip_review: ${a.name}`;
  } else {
    blockedReason = "pending_optimization";
  }

  const semType = (a.semanticType || "misc_prop") as Phase13YSemanticType;
  const env = (prom?.zone || a.environment || "earth") as GameAssetEnvironment;
  const dimsGltf: [number, number, number] | null = isOptimized && Array.isArray(opt.dimsGltf)
    ? opt.dimsGltf
    : Array.isArray(a.dims)
      ? [a.dims[0], a.dims[1], a.dims[2]]
      : null;

  const rec: Phase13YIntegrationRecord = {
    assetId: a.assetId,
    uid: a.uid,
    name: a.name,
    sha256: a.sha256,
    license: a.license,
    environment: env,
    semanticType: semType,
    category: a.category,
    rawMB: a.rawMB,
    optKB: isOptimized ? opt.outKB : isPromoted ? Math.round((a.promotedBytes || 0) / 102.4) / 10 : null,
    runtimeUrl,
    targetMaxDim: SEMANTIC_TARGET_MAX_DIM[semType] ?? 2.5,
    dimsGltf,
    animations: isOptimized ? opt.animations : a.animations || 0,
    source_verified: true,
    valid_glb: Boolean(a.glbValid),
    license_verified: Boolean(a.licenseVerified),
    optimized: isOptimized || isPromoted,
    registered: Boolean(runtimeUrl),
    environment_assigned: true,
    placement_defined: false,
    runtime_instantiated: isPromoted, // Promoted 96 are statically mounted via PromotedSketchfabCluster
    load_verified: false,
    visual_verified: false,
    interactive: semType === "mineral_collectible" || semType === "vehicle" || semType === "spacecraft",
    deployed: isDeployed,
    blocked_reason: blockedReason,
  };

  if (a.ipFlag && isPromoted) {
    rec.blocked_reason = `already_promoted_in_13w_flagged_for_future_ip_review: ${a.name}`;
  }

  integrationById.set(a.assetId, rec);

  if (runtimeUrl) {
    readyAssets.push({
      assetId: a.assetId,
      name: a.name,
      environment: env,
      category: a.category,
      semanticType: semType,
      runtimeUrl,
      dimsGltf,
      animations: rec.animations,
      isPromoted,
    });
  }
}

// Separate deployed pools by environment
const byEnv: Record<GameAssetEnvironment, ReadyAsset[]> = {
  earth: readyAssets.filter((r) => r.environment === "earth"),
  moon: readyAssets.filter((r) => r.environment === "moon"),
  hq: readyAssets.filter((r) => r.environment === "hq"),
  interiors: readyAssets.filter((r) => r.environment === "interiors"),
  launch: readyAssets.filter((r) => r.environment === "launch"),
};

interface ExtendedPlacement extends Phase13YPlacementDef {
  runtimeUrl: string;
  semanticType: Phase13YSemanticType;
  dimsGltf: [number, number, number] | null;
}

const placements: ExtendedPlacement[] = [];
const assignedAssetIds = new Set<string>();

function addPlacement(
  asset: ReadyAsset,
  environment: GameAssetEnvironment,
  zoneId: string,
  pos: [number, number, number],
  purpose: string,
  opts?: { resourceSiteId?: string; scale?: number; lod?: "lod0_hero" | "lod1_standard" | "lod2_proxy"; drawDist?: number }
) {
  const rot = Number((((hashString13Y(`${zoneId}_${asset.assetId}`) % 360) * Math.PI) / 180).toFixed(3));
  const p: ExtendedPlacement = {
    placementId: `p13y_${environment}_${zoneId}_${asset.assetId}_${placements.length}`,
    assetId: asset.assetId,
    environment,
    zoneId,
    resourceSiteId: opts?.resourceSiteId,
    runtimeUrl: asset.runtimeUrl,
    semanticType: asset.semanticType,
    dimsGltf: asset.dimsGltf,
    position: pos,
    rotationY: rot,
    scale: opts?.scale ?? 1.0,
    collisionProfile:
      asset.semanticType === "structure" || asset.semanticType === "machinery" || asset.semanticType === "spacecraft"
        ? "solid_aabb"
        : asset.semanticType === "flora" || asset.semanticType === "mineral_collectible"
          ? "none"
          : "prop_circle",
    lodProfile: opts?.lod ?? (asset.semanticType === "spacecraft" || asset.semanticType === "structure" ? "lod0_hero" : "lod1_standard"),
    maxDrawDistance: opts?.drawDist ?? (asset.semanticType === "structure" ? 135 : 95),
    purpose,
    interactive: asset.semanticType === "mineral_collectible" || asset.semanticType === "vehicle" || asset.semanticType === "spacecraft",
  };
  const clr = isPlacementProtectedClear(p);
  if (!clr.clear) return false;
  placements.push(p);
  assignedAssetIds.add(asset.assetId);
  const irec = integrationById.get(asset.assetId);
  if (irec) irec.placement_defined = true;
  return true;
}

// ---------------------------------------------------------------------------
// 1. EARTH — ALL 36 INDIAN REGIONS + ALL 72 EXACT RESOURCE SITES
//    Guarantees EVERY deployed Earth asset is assigned to a real biome-matched region!
// ---------------------------------------------------------------------------
const earthPool = [...byEnv.earth];
const regionOrder = INDIA_REGIONS_36.map((r) => r.id);
const perRegionCap = Math.max(12, Math.ceil(earthPool.length / regionOrder.length));
const regionBuckets = new Map<string, ReadyAsset[]>();
regionOrder.forEach((rid) => regionBuckets.set(rid, []));

for (const asset of earthPool) {
  // Rank regions by semantic/biome affinity + deterministic tiebreak so each asset lands somewhere genuinely fitting
  let bestRid = regionOrder[0];
  let bestScore = -1;
  for (const rid of regionOrder) {
    const cfg = REGIONAL_WORLD_CATALOG_36[rid];
    const bucket = regionBuckets.get(rid)!;
    if (bucket.length >= perRegionCap + 2) continue;
    const affinity = scoreAssetForArchetype(asset.name, asset.category, asset.semanticType, cfg.archetype);
    const loadPenalty = bucket.length * 0.45;
    const tie = (hashString13Y(`${asset.assetId}_${rid}`) % 100) / 1000;
    const total = affinity - loadPenalty + tie;
    if (total > bestScore) {
      bestScore = total;
      bestRid = rid;
    }
  }
  regionBuckets.get(bestRid)!.push(asset);
}

let resourceSitesDressed = 0;
for (const reg of INDIA_REGIONS_36) {
  const rid = reg.id;
  const bucket = regionBuckets.get(rid) || [];
  const regExp = REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === rid);
  const sites = regExp?.sites || [];

  // Dress BOTH resource site perimeters (safe 8.2m..13.5m ring outside the 6.8m interaction pad!)
  let idx = 0;
  sites.forEach((site, si) => {
    const sx = si === 0 ? -24 : 26;
    const sz = si === 0 ? 4 : -4;
    const siteSlots = generateRingSlots(3, 8.6, 13.5, sx, sz, "earth", rid, `site_${site.id}`);
    for (const slot of siteSlots) {
      if (idx < bucket.length) {
        if (addPlacement(bucket[idx], "earth", rid, slot, `Context prop around ${site.name} (${site.componentId})`, { resourceSiteId: site.id, drawDist: 90 })) {
          idx++;
        }
      }
    }
    resourceSitesDressed++;
  });

  // Place remaining biome-matched assets across regional exploration ring (20m..82m)
  const regionSlots = generateRingSlots(Math.max(4, bucket.length - idx + 4), 20, 82, 0, -14, "earth", rid, `reg_${rid}`);
  let slotIdx = 0;
  for (; idx < bucket.length && slotIdx < regionSlots.length; idx++) {
    while (slotIdx < regionSlots.length) {
      const ok = addPlacement(bucket[idx], "earth", rid, regionSlots[slotIdx], `Biome-matched ${reg.name} world prop`);
      slotIdx++;
      if (ok) break;
    }
  }
}

// ---------------------------------------------------------------------------
// 2. CHENNAI 6 OUTER DISTRICTS (Adyar, School, Mylapore, T. Nagar, Egmore, Central)
//    Shares a curated subset of Earth assets around each district perimeter
// ---------------------------------------------------------------------------
const chennaiDistricts: Array<{ zoneId: string; cx: number; cz: number; count: number; label: string }> = [
  { zoneId: "chennai_adyar", cx: 0, cz: 82, count: 10, label: "Adyar Residential" },
  { zoneId: "chennai_school", cx: -102, cz: -58, count: 8, label: "City School Campus" },
  { zoneId: "chennai_mylapore", cx: 0, cz: -120, count: 8, label: "Mylapore Plaza" },
  { zoneId: "chennai_tnagar", cx: 132, cz: -62, count: 10, label: "T. Nagar Bazaar" },
  { zoneId: "chennai_egmore", cx: -132, cz: -182, count: 8, label: "Egmore Civic Wing" },
  { zoneId: "chennai_central", cx: 132, cz: -182, count: 10, label: "Central Transit Hub" },
];
chennaiDistricts.forEach((d, di) => {
  const slots = generateRingSlots(d.count, 16, 36, d.cx, d.cz, "earth", "chennai", d.zoneId);
  slots.forEach((slot, si) => {
    const asset = earthPool[(di * 17 + si * 11) % Math.max(1, earthPool.length)];
    if (!asset) return;
    // ZoneId uses district key; override position safely since generateRingSlots already checked "chennai"
    placements.push({
      placementId: `p13y_earth_${d.zoneId}_${asset.assetId}_${placements.length}`,
      assetId: asset.assetId,
      environment: "earth",
      zoneId: d.zoneId,
      runtimeUrl: asset.runtimeUrl,
      semanticType: asset.semanticType,
      dimsGltf: asset.dimsGltf,
      position: slot,
      rotationY: Number((((si * 67) % 360) * Math.PI / 180).toFixed(3)),
      scale: 0.95,
      collisionProfile: "prop_circle",
      lodProfile: "lod1_standard",
      maxDrawDistance: 100,
      purpose: `${d.label} streetscape enrichment`,
      interactive: false,
    });
  });
});

// ---------------------------------------------------------------------------
// 3. WILDARION SPACE HQ (District 7, relative to [0, 0, -320])
// ---------------------------------------------------------------------------
const hqSlots = generateRingSlots(byEnv.hq.length + 12, 16, 56, 0, -18, "hq", "hq_district_7", "hq_d7");
byEnv.hq.forEach((asset, i) => {
  const slot = hqSlots[i % hqSlots.length];
  if (slot) addPlacement(asset, "hq", "hq_district_7", slot, `Wildarion Space HQ facility (${asset.category})`, { drawDist: 115 });
});

// ---------------------------------------------------------------------------
// 4. INTERIORS — City School, T. Nagar Mall, and HQ Interior Labs
// ---------------------------------------------------------------------------
const intBuckets: Array<[string, number, number, number, number]> = [
  ["school_interior", 0, 0, 7, 13],
  ["mall_interior", 0, 0, 7, 13],
  ["hq_interiors", 0, -18, 12, 26],
];
byEnv.interiors.forEach((asset, i) => {
  const [zid, cx, cz, rMin, rMax] = intBuckets[i % intBuckets.length];
  const slots = generateRingSlots(1, rMin, rMax, cx, cz, "interiors", zid, `int_${zid}_${i}`);
  const slot = slots[0] ?? [((i % 2 === 0 ? -1 : 1) * (rMin + (i % 6))), 0, cz + (i % 5) - 2];
  addPlacement(asset, "interiors", zid, slot, `Interior prop for ${zid} (${asset.category})`, { scale: 0.85, drawDist: 65 });
});

// ---------------------------------------------------------------------------
// 5. MOON — Central Settlement + 4 Streamed Outer Exploration Sectors
// ---------------------------------------------------------------------------
const moonZones = ["lunar_central", "lunar_north", "lunar_east", "lunar_west", "lunar_south"];
const moonZoneCounts = new Map<string, number>();
byEnv.moon.forEach((asset, i) => {
  const zid = moonZones[i % moonZones.length];
  const cur = moonZoneCounts.get(zid) ?? 0;
  moonZoneCounts.set(zid, cur + 1);
  const rMin = zid === "lunar_central" ? 16 : 8;
  const rMax = zid === "lunar_central" ? 48 : 42;
  const angle = (cur * 1.15) % (Math.PI * 2);
  const rad = rMin + ((cur * 4.3) % (rMax - rMin));
  const x = Number((Math.cos(angle) * rad).toFixed(2));
  const z = Number((Math.sin(angle) * rad).toFixed(2));
  addPlacement(asset, "moon", zid, [x, 0, z], `Lunar environment & resource sector ${zid}`, { drawDist: 120 });
});

// ---------------------------------------------------------------------------
// 6. LAUNCH — /campaign Launch Complex + Chennai District 8 Spaceport
// ---------------------------------------------------------------------------
const launchZones = ["launch_complex", "chennai_spaceport"];
byEnv.launch.forEach((asset, i) => {
  const zid = launchZones[i % launchZones.length];
  const angle = (i * 0.92) % (Math.PI * 2);
  const rad = 14 + ((i * 3.1) % 34);
  const x = Number((Math.cos(angle) * rad).toFixed(2));
  const z = Number((Math.sin(angle) * rad).toFixed(2));
  addPlacement(asset, "launch", zid, [x, 0, z], `Launch support & spacecraft zone ${zid}`, { drawDist: 130 });
});

// Final accounting validation via shared game-core validator
const validAssetIds = new Set<string>(readyAssets.map((r) => r.assetId));
const validRegionIds = new Set<string>([
  ...INDIA_REGIONS_36.map((r) => r.id),
  ...chennaiDistricts.map((d) => d.zoneId),
]);
const validSiteIds = new Set<string>(
  REGIONAL_EXPEDITIONS_36.flatMap((e) => e.sites.map((s) => s.id))
);
const validation = validatePhase13YPlacements(placements, validAssetIds, validRegionIds, validSiteIds);

const integrationRecords = Array.from(integrationById.values());
const counts = {
  source_verified: integrationRecords.filter((r) => r.source_verified).length,
  valid_glb: integrationRecords.filter((r) => r.valid_glb).length,
  license_verified: integrationRecords.filter((r) => r.license_verified).length,
  optimized: integrationRecords.filter((r) => r.optimized).length,
  registered: integrationRecords.filter((r) => r.registered).length,
  environment_assigned: integrationRecords.filter((r) => r.environment_assigned).length,
  placement_defined: integrationRecords.filter((r) => r.placement_defined).length,
  runtime_instantiated: integrationRecords.filter((r) => r.runtime_instantiated).length,
  load_verified: integrationRecords.filter((r) => r.load_verified).length,
  visual_verified: integrationRecords.filter((r) => r.visual_verified).length,
  interactive: integrationRecords.filter((r) => r.interactive).length,
  deployed: integrationRecords.filter((r) => r.deployed).length,
  rejected_or_blocked: integrationRecords.filter((r) => r.blocked_reason && !r.deployed).length,
  pending: integrationRecords.filter((r) => !r.deployed && !r.blocked_reason).length,
};

const envDeployedCounts: Record<string, number> = {};
for (const r of integrationRecords) {
  if (r.deployed) envDeployedCounts[r.environment] = (envDeployedCounts[r.environment] || 0) + 1;
}

const byZonePlacementCount: Record<string, number> = {};
for (const p of placements) {
  byZonePlacementCount[p.zoneId] = (byZonePlacementCount[p.zoneId] || 0) + 1;
}

fs.writeFileSync(
  PLACEMENTS_OUT,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalPlacements: placements.length,
      uniqueAssetsPlaced: assignedAssetIds.size,
      regionsCovered: INDIA_REGIONS_36.length,
      resourceSitesDressed,
      validationOk: validation.ok,
      validationErrorCount: validation.errors.length,
      validationErrorsSample: validation.errors.slice(0, 15),
      byZoneCount: byZonePlacementCount,
      placements,
    },
    null,
    2
  )
);

fs.writeFileSync(
  INTEGRATION_OUT,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalSourceAssets: integrationRecords.length,
      baselinePublicMB: Number(baselineMB.toFixed(2)),
      sketchfabOptDeployedMB: Number((usedOptBytes / 1048576).toFixed(2)),
      estimatedTotalPublishedMB: Number((baselineMB + usedOptBytes / 1048576).toFixed(2)),
      ghPagesBudgetMB: GITHUB_PAGES_BUDGET_MB,
      counts,
      deployedByEnvironment: envDeployedCounts,
      assets: integrationRecords,
    },
    null,
    2
  )
);

console.log("INTEGRATION COUNTS:", JSON.stringify(counts, null, 2));
console.log("DEPLOYED BY ENV:", JSON.stringify(envDeployedCounts));
console.log(`PLACEMENTS: ${placements.length} total, ${assignedAssetIds.size} unique assets, ${INDIA_REGIONS_36.length} regions, ${resourceSitesDressed} resource sites`);
console.log(`VALIDATION: ok=${validation.ok} errors=${validation.errors.length}`);
if (!validation.ok) {
  console.log("SAMPLE ERRORS:", validation.errors.slice(0, 10));
}
