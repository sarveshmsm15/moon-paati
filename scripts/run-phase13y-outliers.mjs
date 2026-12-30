#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const AUDIT_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_asset_audit.json");
const MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_optimization_manifest.json");
const OPT_DIR = path.join(ROOT, "apps/web/public/models/sketchfab_opt");
const SCRIPT = path.join(ROOT, "blender/scripts/optimize_outlier_13y.py");

const THRESHOLD_KB = 1200;
const CONCURRENCY = 3;

const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, "utf8"));
const auditById = new Map(audit.assets.map((a) => [a.assetId, a]));
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));

function validateGlb(fp) {
  try {
    const b = fs.readFileSync(fp);
    if (b.length < 500) return null;
    if (b.readUInt32LE(0) !== 0x46546c67 || b.readUInt32LE(4) !== 2) return null;
    const jl = b.readUInt32LE(12);
    const g = JSON.parse(b.subarray(20, 20 + jl).toString("utf8"));
    if (!(g.meshes || []).length) return null;
    return { bytes: b.length, meshes: g.meshes.length, materials: (g.materials || []).length, textures: (g.textures || []).length, animations: (g.animations || []).length, extensionsUsed: g.extensionsUsed || [] };
  } catch { return null; }
}

function sha256(fp) {
  return crypto.createHash("sha256").update(fs.readFileSync(fp)).digest("hex");
}

function normDimFor(type) {
  return { spacecraft: 12, structure: 8.5, flora: 5.5, vehicle: 4.2, machinery: 3.4, rock_terrain: 3.2, sculpture_or_character: 2.2, furniture: 1.6, prop: 1.5, mineral_collectible: 1.4, misc_prop: 1.5 }[type] || 2.5;
}

const queue = Object.values(manifest.results)
  .filter((r) => r.status === "optimized" && r.outKB > THRESHOLD_KB)
  .sort((a, b) => b.outBytes - a.outBytes);

console.log(`Outlier tightening pass: ${queue.length} models > ${THRESHOLD_KB} KB (current sum: ${(queue.reduce((s, x) => s + x.outBytes, 0) / 1048576).toFixed(2)} MB)`);

let idx = 0, done = 0, savedBytes = 0, improved = 0;

function runOne(item) {
  return new Promise((resolve) => {
    const a = auditById.get(item.assetId);
    const inPath = path.join(ROOT, a.rawPath);
    const outPath = path.join(OPT_DIR, `${item.assetId}.glb`);
    const tmpPath = path.join(OPT_DIR, `${item.assetId}.tight.glb`);
    const tris = item.assetId === "sf_t_space_statio_0743" || a.semanticType === "spacecraft" ? 4500 : 2800;
    const nd = normDimFor(a.semanticType);
    const proc = spawn("blender", [
      "--background", "--python", SCRIPT, "--", inPath, tmpPath, String(tris), "256", String(nd), "52"
    ], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    const timeoutMs = a.rawMB > 200 ? 300000 : a.rawMB > 100 ? 180000 : 90000;
    let killed = false;
    const tm = setTimeout(() => { killed = true; proc.kill("SIGKILL"); }, timeoutMs);
    proc.stdout.on("data", (d) => (out += d.toString()));
    proc.on("close", (code) => {
      clearTimeout(tm);
      if (killed || code !== 0 || !fs.existsSync(tmpPath)) {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        return resolve({ ok: false });
      }
      const val = validateGlb(tmpPath);
      const line = out.split("\n").find((l) => l.startsWith("OPT_RESULT:"));
      let info = null;
      try { info = line ? JSON.parse(line.slice("OPT_RESULT:".length)) : null; } catch {}
      if (val && val.bytes < item.outBytes) {
        const diff = item.outBytes - val.bytes;
        fs.renameSync(tmpPath, outPath);
        item.outBytes = val.bytes;
        item.outKB = Math.round((val.bytes / 1024) * 10) / 10;
        item.reductionPct = Math.round((1 - val.bytes / Math.max(a.rawBytes, 1)) * 1000) / 10;
        item.sha256 = sha256(outPath);
        item.meshes = val.meshes;
        item.materials = val.materials;
        item.textures = val.textures;
        item.animations = val.animations;
        item.extensionsUsed = val.extensionsUsed;
        if (info) { item.outTris = info.outTris; if (info.dimsGltf) item.dimsGltf = info.dimsGltf; }
        item.passUsed = 3;
        savedBytes += diff;
        improved++;
        return resolve({ ok: true, diff, newKB: item.outKB, tris: item.outTris });
      }
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      resolve({ ok: false });
    });
  });
}

async function worker() {
  while (idx < queue.length) {
    const it = queue[idx++];
    const prevKB = it.outKB;
    const r = await runOne(it);
    done++;
    if (r.ok) {
      if (prevKB > 3000 || done % 10 === 0 || done === queue.length) {
        console.log(`[${done}/${queue.length}] TIGHT ${it.assetId}: ${prevKB}KB -> ${r.newKB}KB (${r.tris}t)`);
      }
    } else if (prevKB > 4000) {
      console.log(`[${done}/${queue.length}] KEPT ${it.assetId}: ${prevKB}KB`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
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
manifest.generatedAt = new Date().toISOString();
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
console.log(`OUTLIERS DONE: improved=${improved}/${queue.length}, savedMB=${(savedBytes / 1048576).toFixed(2)}`);
console.log("NEW SUMMARY:", JSON.stringify(manifest.summary));
