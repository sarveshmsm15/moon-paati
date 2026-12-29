#!/usr/bin/env node
/**
 * MOON PAATI — Sketchfab Download API Resumable Batch Downloader
 * Official API docs: https://sketchfab.com/developers/download-api
 *
 * Usage:
 *   node scripts/sketchfab-batch-downloader.mjs --dry-run
 *   SKETCHFAB_API_TOKEN=xxx node scripts/sketchfab-batch-downloader.mjs --concurrency=2 --limit=50
 *
 * Safety:
 * - Never logs, writes, or commits SKETCHFAB_API_TOKEN.
 * - Refuses to download when free disk space drops below 500 MB.
 * - Uses official /v3/models/{uid}/download endpoint only.
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");
const OUT_DIR = path.join(ROOT, "apps/web/public/models/sketchfab");
const MIN_FREE_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB safety floor (Phase 13R)

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const retryFailed = args.includes("--retry-failed");
const concurrencyArg = args.find((a) => a.startsWith("--concurrency="));
const limitArg = args.find((a) => a.startsWith("--limit="));
const batchArg = args.find((a) => a.startsWith("--batch="));
const concurrency = Math.max(1, Math.min(4, Number(concurrencyArg?.split("=")[1] ?? 2)));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;
const batchNum = batchArg ? Number(batchArg.split("=")[1]) : null;

function getFreeBytes() {
  try {
    const out = execSync("df -k .", { encoding: "utf8" }).trim().split("\n")[1];
    const parts = out.trim().split(/\s+/);
    return Number(parts[3]) * 1024;
  } catch {
    return Infinity;
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function readEnvToken() {
  if (process.env.SKETCHFAB_API_TOKEN) return process.env.SKETCHFAB_API_TOKEN;
  try {
    const envPath = path.join(ROOT, "apps/web/.env");
    if (!fs.existsSync(envPath)) return "";
    const line = fs.readFileSync(envPath, "utf8").split(/\r?\n/).find((l) => l.startsWith("SKETCHFAB_API_TOKEN="));
    if (!line) return "";
    return line.slice("SKETCHFAB_API_TOKEN=".length).trim().replace(/^["']|["']$/g, "");
  } catch {
    return "";
  }
}

async function fetchDownloadUrl(uid, token) {
  const res = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (res.status === 429) {
    const retryAfter = Number(res.headers.get("retry-after") || 0);
    const err = new Error("RATE_LIMITED");
    err.code = 429;
    err.retryAfter = Number.isFinite(retryAfter) ? retryAfter : 0;
    throw err;
  }
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  const data = await res.json();
  return data.glb?.url || data.gltf?.url || null;
}

async function downloadWithRetry(entry, token) {
  const outPath = path.join(OUT_DIR, `${entry.assetId}.glb`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size >= 12) {
      return { ok: true, status: "downloaded", bytes: stat.size, outPath, skippedExisting: true };
    }
  }
  let attempt = 0;
  while (attempt < 2) {
    attempt++;
    try {
      const free = getFreeBytes();
      if (free < MIN_FREE_BYTES) {
        return { ok: false, status: "skipped_low_disk", reason: `Free disk ${(free / 1e6).toFixed(0)}MB < 5GB` };
      }
      const url = await fetchDownloadUrl(entry.sketchfabUid, token);
      if (!url) {
        return { ok: false, status: "failed", reason: "No GLB/glTF download URL returned" };
      }
      const fileRes = await fetch(url);
      if (!fileRes.ok) {
        throw new Error(`ARCHIVE_HTTP_${fileRes.status}`);
      }
      const buf = Buffer.from(await fileRes.arrayBuffer());
      if (buf.length < 12 || buf.readUInt32LE(0) !== 0x46546c67) {
        return { ok: false, status: "failed", reason: "Downloaded payload is not a valid binary GLB" };
      }
      fs.mkdirSync(OUT_DIR, { recursive: true });
      const tmpPath = `${outPath}.tmp`;
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, outPath);
      return { ok: true, status: "downloaded", bytes: buf.length, outPath };
    } catch (err) {
      if (err.code === 429) {
        return { ok: false, status: "failed", reason: "RATE_LIMITED", rateLimited: true, retryAfter: err.retryAfter || 0 };
      }
      if (attempt >= 2) {
        return { ok: false, status: "failed", reason: String(err.message || err) };
      }
      await sleep(1000 * 2 ** attempt);
    }
  }
  return { ok: false, status: "failed", reason: "Exhausted retries" };
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`Manifest not found: ${MANIFEST_PATH}`);
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const entries = Array.isArray(manifest.assets) ? manifest.assets : [];

  const seenUids = new Set();
  const duplicateUids = [];
  for (const e of entries) {
    if (e.sketchfabUid) {
      if (seenUids.has(e.sketchfabUid)) duplicateUids.push(e.sketchfabUid);
      seenUids.add(e.sketchfabUid);
    }
  }

  const freeBytes = getFreeBytes();
  const token = readEnvToken();
  const pending = entries.filter(
    (e) =>
      e.sketchfabUid &&
      (e.downloadStatus === "pending" || (retryFailed && e.downloadStatus === "failed")) &&
      (batchNum === null || e.batchNumber === batchNum)
  ).slice(0, limit);

  console.log(JSON.stringify({
    manifestEntries: entries.length,
    duplicateUids: duplicateUids.length,
    pendingWithUid: pending.length,
    freeDiskMB: Number.isFinite(freeBytes) ? Math.round(freeBytes / 1024 / 1024) : "unknown",
    tokenConfigured: Boolean(token),
    dryRun,
    concurrency,
  }, null, 2));

  if (dryRun) {
    console.log("Dry run complete. No network calls made.");
    return;
  }
  if (!token) {
    console.error("SKETCHFAB_API_TOKEN is not set. Set an authorized token and re-run.");
    process.exit(2);
  }
  if (freeBytes < MIN_FREE_BYTES) {
    console.error(`Free disk space too low (${Math.round(freeBytes / 1024 / 1024)} MB < 5 GB safety floor). Free space first.`);
    process.exit(3);
  }

  let idx = 0;
  let consecutive429 = 0;
  let stoppedForRateLimit = false;
  async function worker() {
    while (idx < pending.length && !stoppedForRateLimit) {
      const current = pending[idx++];
      const res = await downloadWithRetry(current, token);
      current.downloadStatus = res.status;
      if (res.ok) {
        consecutive429 = 0;
        current.extractedBytes = res.bytes;
        delete current.lastError;
      } else {
        current.lastError = res.reason;
        if (res.rateLimited) {
          consecutive429++;
          if (consecutive429 >= 3) {
            stoppedForRateLimit = true;
            console.log(`Paused gracefully after 3 consecutive HTTP 429 rate-limit responses (Retry-After: ${res.retryAfter}s).`);
          }
        } else {
          consecutive429 = 0;
        }
      }
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
      console.log(`[${idx}/${pending.length}] ${current.assetId} -> ${res.status}${res.reason ? ` (${res.reason})` : ""}`);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(stoppedForRateLimit ? "Batch paused due to HTTP 429 rate limit." : "Batch run finished.");
}

main().catch((err) => {
  console.error("Batch downloader failed:", err);
  process.exit(1);
});
