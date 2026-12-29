#!/usr/bin/env node
/**
 * PHASE 13T — Full 1,500-Model Validator, Batch Status, Category Summary & ATTRIBUTION.md Generator
 * Checks binary glTF 2.0 header, chunks, meshes, materials, textures, animations, skins, and SHA-256 duplicates.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");
const DL_DIR = path.join(ROOT, "apps/web/public/models/sketchfab");
const OUT_VAL = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13t_downloaded_validation.json");
const OUT_BATCH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13t_batch_status.json");
const OUT_CAT = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13t_asset_category_summary.json");
const OUT_ATTR = path.join(DL_DIR, "ATTRIBUTION.md");

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const buf = fs.readFileSync(filePath);
  hash.update(buf);
  return hash.digest("hex");
}

function inspectGlb(filePath) {
  const st = fs.statSync(filePath);
  const fd = fs.openSync(filePath, "r");
  try {
    const h = Buffer.alloc(20);
    if (fs.readSync(fd, h, 0, 20, 0) < 20) return { valid: false, reason: "header_too_short", bytes: st.size };
    const magic = h.readUInt32LE(0);
    const ver = h.readUInt32LE(4);
    const totalLen = h.readUInt32LE(8);
    const jsonLen = h.readUInt32LE(12);
    const chunkType = h.readUInt32LE(16);
    if (magic !== 0x46546c67 || ver !== 2 || chunkType !== 0x4e4f534a) {
      return { valid: false, reason: "invalid_glb2_header", bytes: st.size };
    }
    const jb = Buffer.alloc(jsonLen);
    fs.readSync(fd, jb, 0, jsonLen, 20);
    const gltf = JSON.parse(jb.toString("utf8"));
    const meshes = Array.isArray(gltf.meshes) ? gltf.meshes.length : 0;
    const materials = Array.isArray(gltf.materials) ? gltf.materials.length : 0;
    const textures = Array.isArray(gltf.textures) ? gltf.textures.length : 0;
    const animations = Array.isArray(gltf.animations) ? gltf.animations.length : 0;
    const skins = Array.isArray(gltf.skins) ? gltf.skins.length : 0;
    return {
      valid: meshes > 0 && totalLen <= st.size + 4,
      reason: meshes === 0 ? "no_meshes" : null,
      bytes: st.size,
      mb: Number((st.size / 1024 / 1024).toFixed(2)),
      meshes,
      materials,
      textures,
      animations,
      skins,
    };
  } catch (err) {
    return { valid: false, reason: String(err.message || err), bytes: st.size };
  } finally {
    fs.closeSync(fd);
  }
}

function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const assets = Array.isArray(manifest.assets) ? manifest.assets : [];

  const files = fs.existsSync(DL_DIR) ? fs.readdirSync(DL_DIR).filter((f) => f.endsWith(".glb")).sort() : [];
  const fileResults = [];
  const seenHashes = new Map();
  let duplicateHashes = 0;
  let validCount = 0;
  let invalidCount = 0;
  let totalBytes = 0;
  let totalAnims = 0;
  let totalSkins = 0;

  for (const file of files) {
    const p = path.join(DL_DIR, file);
    const info = inspectGlb(p);
    const hash = sha256File(p);
    const isDup = seenHashes.has(hash);
    if (isDup) duplicateHashes++;
    else seenHashes.set(hash, file);
    totalBytes += info.bytes;
    if (info.valid) validCount++;
    else invalidCount++;
    totalAnims += info.animations || 0;
    totalSkins += info.skins || 0;
    fileResults.push({ file, sha256: hash, duplicateHash: isDup, ...info });
  }

  const byFile = new Map(fileResults.map((r) => [r.file, r]));
  const uidSet = new Set();
  let duplicateUids = 0;
  const batches = [];
  for (let b = 1; b <= 15; b++) {
    const list = assets.filter((a) => a.batchNumber === b);
    let downloaded = 0, validated = 0, rateLimited = 0, otherFailed = 0, pending = 0, bytes = 0;
    for (const a of list) {
      if (uidSet.has(a.sketchfabUid)) duplicateUids++;
      uidSet.add(a.sketchfabUid);
      const localFile = `${a.assetId}.glb`;
      const fInfo = byFile.get(localFile);
      if (a.downloadStatus === "downloaded" || fInfo) {
        downloaded++;
        if (fInfo?.valid) {
          validated++;
          bytes += fInfo.bytes;
        }
      } else if (a.downloadStatus === "failed" && a.lastError === "RATE_LIMITED") {
        rateLimited++;
      } else if (a.downloadStatus === "failed") {
        otherFailed++;
      } else {
        pending++;
      }
    }
    batches.push({
      batchNumber: b,
      target: list.length,
      downloaded,
      validated,
      rateLimited,
      otherFailed,
      pending,
      downloadedMB: Number((bytes / 1024 / 1024).toFixed(2)),
    });
  }

  const categoryCounts = {};
  const licenseCounts = {};
  for (const a of assets) {
    categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
    const lic = a.license || "unknown";
    licenseCounts[lic] = (licenseCounts[lic] || 0) + 1;
  }

  const heaviest = [...fileResults].sort((a, b) => b.bytes - a.bytes).slice(0, 10);
  const totals = {
    generatedAt: new Date().toISOString(),
    targetTotal: 1500,
    curatedTotal: assets.length,
    uniqueUidCount: uidSet.size,
    duplicateUids,
    downloadedFiles: files.length,
    validGlbs: validCount,
    invalidGlbs: invalidCount,
    duplicateHashes,
    rateLimited: batches.reduce((s, b) => s + b.rateLimited, 0),
    otherFailed: batches.reduce((s, b) => s + b.otherFailed, 0),
    pending: batches.reduce((s, b) => s + b.pending, 0),
    totalMB: Number((totalBytes / 1024 / 1024).toFixed(2)),
    totalAnimations: totalAnims,
    totalSkins,
    largestModel: heaviest[0] ? { file: heaviest[0].file, mb: heaviest[0].mb } : null,
  };

  fs.writeFileSync(OUT_VAL, JSON.stringify({ summary: totals, heaviest10: heaviest, invalidFiles: fileResults.filter((r) => !r.valid) }, null, 2));
  fs.writeFileSync(OUT_BATCH, JSON.stringify({ generatedAt: totals.generatedAt, totals, batches }, null, 2));
  fs.writeFileSync(OUT_CAT, JSON.stringify({ generatedAt: totals.generatedAt, categoryCounts, licenseCounts }, null, 2));

  // Generate ATTRIBUTION.md for all downloaded assets
  const dlEntries = assets.filter((a) => byFile.has(`${a.assetId}.glb`));
  const lines = [
    "# Downloaded Sketchfab Assets — Attribution Register",
    "",
    `Generated: ${totals.generatedAt} • Downloaded & validated: ${dlEntries.length} models.`,
    "",
    "| Asset ID | Title | Creator | Licence | Source URL |",
    "|---|---|---|---|---|",
    ...dlEntries.map((a) => `| \`${a.assetId}\` | ${String(a.modelName).replace(/\|/g, "/")} | ${a.creator} | ${a.license} | ${a.originalModelUrl} |`),
    "",
  ];
  fs.mkdirSync(DL_DIR, { recursive: true });
  fs.writeFileSync(OUT_ATTR, lines.join("\n"));

  console.log(JSON.stringify(totals, null, 2));
}

main();
