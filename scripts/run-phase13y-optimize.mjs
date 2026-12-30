#!/usr/bin/env node
/**
 * MOON PAATI — Phase 13Y Parallel, Resumable GLB Optimizer Runner
 * - Reads apps/web/public/assets/sketchfab/phase13y_asset_audit.json
 * - Optimizes ALL remaining non-promoted GLBs (and checks oversized >100 MB models separately)
 * - Outputs to apps/web/public/models/sketchfab_opt/<assetId>.glb (never touches raw sources!)
 * - Supports --concurrency=N, --only-oversized, --skip-oversized, --limit=N, --retry-failed, --repack-above-kb=N
 * - Validates every output GLB (magic, version 2, JSON parse, meshes > 0, bytes >= 500, SHA-256)
 * - Persists resume-safe apps/web/public/assets/sketchfab/phase13y_optimization_manifest.json
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const AUDIT_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_asset_audit.json");
const OPT_DIR = path.join(ROOT, "apps/web/public/models/sketchfab_opt");
const MANIFEST_OUT = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_optimization_manifest.json");
const BLENDER_SCRIPT = path.join(ROOT, "blender/scripts/optimize_sketchfab_batch_13w.py");

const args = process.argv.slice(2);
const getArg = (name, def) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : def;
};
const CONCURRENCY = Math.max(1, Math.min(8, Number(getArg("concurrency", "4"))));
const LIMIT = Number(getArg("limit", "0"));
const ONLY_OVERSIZED = args.includes("--only-oversized");
const SKIP_OVERSIZED = args.includes("--skip-oversized");
const RETRY_FAILED = args.includes("--retry-failed");
const INCLUDE_PROMOTED = args.includes("--include-promoted");
const TARGET_MAX_KB = Number(getArg("target-max-kb", "650"));

fs.mkdirSync(OPT_DIR, { recursive: true });

const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, "utf8"));
let manifest = { generatedAt: new Date().toISOString(), totalAssets: audit.assets.length, results: {} };
if (fs.existsSync(MANIFEST_OUT)) {
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_OUT, "utf8"));
    if (!manifest.results) manifest.results = {};
  } catch {}
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function validateOutputGlb(filePath) {
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length < 500) return { ok: false, error: `Output too small (${buf.length} bytes)` };
    const magic = buf.readUInt32LE(0);
    const version = buf.readUInt32LE(4);
    const chunkLen = buf.readUInt32LE(12);
    const chunkType = buf.readUInt32LE(16);
    if (magic !== 0x46546c67 || version !== 2 || chunkType !== 0x4e4f534a) {
      return { ok: false, error: "Invalid GLB2 header" };
    }
    const gltf = JSON.parse(buf.subarray(20, 20 + chunkLen).toString("utf8"));
    const meshes = (gltf.meshes || []).length;
    if (meshes === 0) return { ok: false, error: "No meshes in output GLB" };
    return {
      ok: true,
      bytes: buf.length,
      meshes,
      materials: (gltf.materials || []).length,
      textures: (gltf.textures || []).length,
      animations: (gltf.animations || []).length,
      extensionsUsed: gltf.extensionsUsed || [],
    };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
}

function profileFor(asset) {
  const t = asset.semanticType || "misc_prop";
  const hasAnim = (asset.animations || 0) > 0;
  if (t === "spacecraft") {
    return { profile: "hero_spacecraft", maxTris: 5500, maxTex: 512, imgQuality: 68, normalizeDim: 12.0, ground: true, maxKB: 950 };
  }
  if (hasAnim) {
    return { profile: "animated_entity", maxTris: 5000, maxTex: 384, imgQuality: 65, normalizeDim: 0, ground: false, maxKB: 900 };
  }
  if (t === "structure") {
    return { profile: "architecture", maxTris: 3600, maxTex: 384, imgQuality: 64, normalizeDim: 8.5, ground: true, maxKB: 650 };
  }
  if (t === "machinery") {
    return { profile: "machinery", maxTris: 3200, maxTex: 384, imgQuality: 64, normalizeDim: 3.4, ground: true, maxKB: 600 };
  }
  if (t === "vehicle") {
    return { profile: "vehicle", maxTris: 3200, maxTex: 384, imgQuality: 62, normalizeDim: 4.2, ground: true, maxKB: 620 };
  }
  if (t === "flora") {
    return { profile: "flora", maxTris: 1600, maxTex: 256, imgQuality: 60, normalizeDim: 5.5, ground: true, maxKB: 420 };
  }
  if (t === "rock_terrain") {
    return { profile: "rock_terrain", maxTris: 1500, maxTex: 256, imgQuality: 60, normalizeDim: 3.2, ground: true, maxKB: 400 };
  }
  if (t === "mineral_collectible") {
    return { profile: "mineral_collectible", maxTris: 1200, maxTex: 256, imgQuality: 62, normalizeDim: 1.4, ground: true, maxKB: 320 };
  }
  if (t === "furniture") {
    return { profile: "furniture", maxTris: 1400, maxTex: 256, imgQuality: 62, normalizeDim: 1.6, ground: true, maxKB: 360 };
  }
  if (t === "sculpture_or_character") {
    return { profile: "sculpture_or_character", maxTris: 2600, maxTex: 384, imgQuality: 64, normalizeDim: 2.2, ground: true, maxKB: 520 };
  }
  return { profile: "prop", maxTris: 1400, maxTex: 256, imgQuality: 60, normalizeDim: 1.5, ground: true, maxKB: 360 };
}

function runBlender(inPath, outPath, cfg, timeoutMs) {
  return new Promise((resolve) => {
    const bArgs = [
      "--background",
      "--python", BLENDER_SCRIPT,
      "--",
      inPath,
      outPath,
      "--max-tris", String(cfg.maxTris),
      "--max-tex", String(cfg.maxTex),
      "--img-format", cfg.imgFormat || "WEBP",
      "--img-quality", String(cfg.imgQuality),
    ];
    if (cfg.ground) bArgs.push("--ground-pivot");
    if (cfg.normalizeDim > 0) bArgs.push("--normalize-dim", String(cfg.normalizeDim));

    const proc = spawn("blender", bArgs, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill("SIGKILL");
    }, timeoutMs);

    proc.stdout.on("data", (d) => { stdout += d.toString(); });
    proc.stderr.on("data", (d) => { stderr += d.toString(); });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (timedOut) {
        return resolve({ ok: false, error: `Timeout after ${Math.round(timeoutMs / 1000)}s` });
      }
      const optLine = stdout.split("\n").find((l) => l.startsWith("OPT_RESULT:"));
      if (code !== 0 || !optLine) {
        const tail = (stderr || stdout).slice(-320).replace(/\s+/g, " ");
        return resolve({ ok: false, error: `Exit ${code}: ${tail}` });
      }
      try {
        const info = JSON.parse(optLine.slice("OPT_RESULT:".length));
        return resolve({ ok: true, info });
      } catch (err) {
        return resolve({ ok: false, error: `Bad OPT_RESULT JSON: ${err.message}` });
      }
    });
  });
}

async function processAsset(asset) {
  const id = asset.assetId;
  const inPath = path.join(ROOT, asset.rawPath);
  const outPath = path.join(OPT_DIR, `${id}.glb`);
  const tmpPath = path.join(OPT_DIR, `${id}.tmp.glb`);
  const t0 = Date.now();

  if (asset.totalTris === 0 && asset.meshes > 0) {
    return {
      assetId: id,
      status: "skipped_point_cloud",
      reason: "Source GLB contains point-cloud primitives (mode: 0, 0 triangles); incompatible with mesh decimation",
      rawBytes: asset.rawBytes,
      rawMB: asset.rawMB,
      durationMs: Date.now() - t0,
    };
  }
  if (asset.ipFlag) {
    return {
      assetId: id,
      status: "skipped_ip_flag",
      reason: `Flagged for manual IP review (${asset.ipFlag}): "${asset.name}"`,
      rawBytes: asset.rawBytes,
      rawMB: asset.rawMB,
      durationMs: Date.now() - t0,
    };
  }
  if (!fs.existsSync(inPath)) {
    return { assetId: id, status: "failed", reason: "Source raw file missing", durationMs: Date.now() - t0 };
  }

  const prof = profileFor(asset);
  const timeoutMs = asset.rawMB > 100 ? 240000 : asset.rawMB > 40 ? 120000 : 75000;
  if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);

  let pass = await runBlender(inPath, tmpPath, prof, timeoutMs);
  let passUsed = 1;

  // Tight second pass if output still exceeds per-category KB budget (and source is static / big)
  const capKB = Math.min(prof.maxKB, TARGET_MAX_KB > 0 ? Math.max(TARGET_MAX_KB, prof.maxKB) : prof.maxKB);
  if (pass.ok && pass.info.outKB > capKB) {
    const tightTmp = path.join(OPT_DIR, `${id}.tmp2.glb`);
    const tightProf = {
      ...prof,
      maxTris: Math.max(600, Math.round(prof.maxTris * 0.45)),
      maxTex: pass.info.images > 12 ? 128 : 256,
      imgQuality: 50,
    };
    const pass2 = await runBlender(inPath, tightTmp, tightProf, timeoutMs);
    if (pass2.ok && pass2.info.outKB < pass.info.outKB) {
      fs.renameSync(tightTmp, tmpPath);
      pass = pass2;
      passUsed = 2;
    } else if (fs.existsSync(tightTmp)) {
      fs.unlinkSync(tightTmp);
    }
  }

  if (!pass.ok) {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    return {
      assetId: id,
      status: "failed",
      profile: prof.profile,
      rawBytes: asset.rawBytes,
      rawMB: asset.rawMB,
      reason: pass.error,
      durationMs: Date.now() - t0,
    };
  }

  const val = validateOutputGlb(tmpPath);
  if (!val.ok) {
    fs.unlinkSync(tmpPath);
    return {
      assetId: id,
      status: "failed",
      profile: prof.profile,
      rawBytes: asset.rawBytes,
      rawMB: asset.rawMB,
      reason: `Validation failed: ${val.error}`,
      durationMs: Date.now() - t0,
    };
  }

  fs.renameSync(tmpPath, outPath);
  const sha = sha256File(outPath);
  return {
    assetId: id,
    status: "optimized",
    profile: prof.profile,
    passUsed,
    rawBytes: asset.rawBytes,
    rawMB: asset.rawMB,
    outPath: `apps/web/public/models/sketchfab_opt/${id}.glb`,
    runtimeUrl: `/models/sketchfab_opt/${id}.glb`,
    outBytes: val.bytes,
    outKB: Math.round((val.bytes / 1024) * 10) / 10,
    reductionPct: Math.round((1 - val.bytes / Math.max(asset.rawBytes, 1)) * 1000) / 10,
    sha256: sha,
    origTris: pass.info.origTris,
    outTris: pass.info.outTris,
    meshes: val.meshes,
    materials: val.materials,
    textures: val.textures,
    animations: val.animations,
    hasRig: pass.info.hasRig,
    resizedTextures: pass.info.resizedTextures,
    normalized: pass.info.normalized,
    dimsRawBlender: pass.info.dimsRawBlender,
    dimsGltf: pass.info.dimsGltf,
    imgFormat: pass.info.imgFormat,
    extensionsUsed: val.extensionsUsed,
    durationMs: Date.now() - t0,
  };
}

function saveManifest() {
  manifest.generatedAt = new Date().toISOString();
  const vals = Object.values(manifest.results);
  const opt = vals.filter((v) => v.status === "optimized");
  manifest.summary = {
    recorded: vals.length,
    optimized: opt.length,
    failed: vals.filter((v) => v.status === "failed").length,
    skippedPointCloud: vals.filter((v) => v.status === "skipped_point_cloud").length,
    skippedIpFlag: vals.filter((v) => v.status === "skipped_ip_flag").length,
    totalOutMB: Math.round((opt.reduce((s, v) => s + (v.outBytes || 0), 0) / 1048576) * 100) / 100,
    totalInMB: Math.round((opt.reduce((s, v) => s + (v.rawBytes || 0), 0) / 1048576) * 100) / 100,
    avgOutKB: opt.length ? Math.round((opt.reduce((s, v) => s + (v.outKB || 0), 0) / opt.length) * 10) / 10 : 0,
  };
  fs.writeFileSync(MANIFEST_OUT, JSON.stringify(manifest, null, 2));
}

async function main() {
  let queue = audit.assets.filter((a) => {
    if (!INCLUDE_PROMOTED && a.alreadyPromoted) return false;
    if (ONLY_OVERSIZED && !a.oversizedGt100MB) return false;
    if (SKIP_OVERSIZED && a.oversizedGt100MB) return false;
    const prev = manifest.results[a.assetId];
    if (prev) {
      if (prev.status === "optimized") {
        const outFile = path.join(OPT_DIR, `${a.assetId}.glb`);
        if (fs.existsSync(outFile)) return false;
      } else if (prev.status === "skipped_point_cloud" || prev.status === "skipped_ip_flag") {
        return false;
      } else if (prev.status === "failed" && !RETRY_FAILED) {
        return false;
      }
    }
    return true;
  });

  // Sort smallest-first for fast throughput (oversized handled separately or last)
  queue.sort((a, b) => a.rawBytes - b.rawBytes);
  if (LIMIT > 0) queue = queue.slice(0, LIMIT);

  console.log(`Phase 13Y Optimizer starting: queue=${queue.length}, concurrency=${CONCURRENCY}, onlyOversized=${ONLY_OVERSIZED}, skipOversized=${SKIP_OVERSIZED}`);
  if (queue.length === 0) {
    saveManifest();
    console.log("Nothing to process.", manifest.summary);
    return;
  }

  let idx = 0;
  let done = 0;
  const startAll = Date.now();
  const saveEvery = 15;

  async function worker(wid) {
    while (idx < queue.length) {
      const myIdx = idx++;
      const asset = queue[myIdx];
      const res = await processAsset(asset);
      manifest.results[asset.assetId] = res;
      done++;
      const elapsedSec = Math.round((Date.now() - startAll) / 1000);
      if (res.status === "optimized") {
        if (done % 10 === 0 || asset.rawMB > 40 || done === queue.length || queue.length <= 30) {
          console.log(`[${done}/${queue.length} w${wid} ${elapsedSec}s] OK ${asset.assetId}: ${asset.rawMB}MB -> ${res.outKB}KB (-${res.reductionPct}%, p${res.passUsed}, ${res.origTris}->${res.outTris}t)`);
        }
      } else {
        console.log(`[${done}/${queue.length} w${wid} ${elapsedSec}s] ${res.status.toUpperCase()} ${asset.assetId}: ${res.reason}`);
      }
      if (done % saveEvery === 0) saveManifest();
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
  saveManifest();
  console.log("DONE:", JSON.stringify(manifest.summary));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
