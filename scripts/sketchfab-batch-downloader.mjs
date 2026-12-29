#!/usr/bin/env node
/**
 * MOON PAATI — Sketchfab Download API Resumable Batch Downloader (Phase 13T)
 * Supports 15 batches × 100 models (1,500 unique CC0/CC-BY UIDs).
 *
 * Usage:
 *   node scripts/sketchfab-batch-downloader.mjs --batch=1 --concurrency=1 --dry-run
 *   node scripts/sketchfab-batch-downloader.mjs --all-batches --concurrency=1 --dry-run
 *   SKETCHFAB_API_TOKEN=xxx node scripts/sketchfab-batch-downloader.mjs --batch=5 --concurrency=1
 *   SKETCHFAB_API_TOKEN=xxx node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
 *
 * Safety:
 * - Never logs, writes, or commits SKETCHFAB_API_TOKEN.
 * - Atomic temp-file writes (.part -> rename).
 * - Honours Retry-After on HTTP 429 and pauses cleanly after 3 consecutive 429s.
 * - Refuses to download when free disk space drops below 5 GB.
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");
const OUT_DIR = path.join(ROOT, "apps/web/public/models/sketchfab");
const MIN_FREE_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB safety floor

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const retryFailed = args.includes("--retry-failed");
const allBatches = args.includes("--all-batches");
const concurrencyArg = args.find((a) => a.startsWith("--concurrency="));
const limitArg = args.find((a) => a.startsWith("--limit="));
const batchArg = args.find((a) => a.startsWith("--batch="));
const concurrency = Math.max(1, Math.min(4, Number(concurrencyArg?.split("=")[1] ?? 1)));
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

function isValidLocalGlb(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const fd = fs.openSync(filePath, "r");
  try {
    const h = Buffer.alloc(12);
    if (fs.readSync(fd, h, 0, 12, 0) < 12) return false;
    return h.readUInt32LE(0) === 0x46546c67 && h.readUInt32LE(4) === 2;
  } catch {
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

async function fetchDownloadUrl(uid, token) {
  const res = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (res.status === 401 || res.status === 403) {
    const err = new Error(`AUTH_${res.status}`);
    err.fatal = true;
    throw err;
  }
  if (res.status === 429) {
    const retryAfter = Number(res.headers.get("retry-after") || 0);
    const err = new Error("RATE_LIMITED");
    err.code = 429;
    err.retryAfterSec = Number.isFinite(retryAfter) ? retryAfter : 0;
    throw err;
  }
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  const data = await res.json();
  return data.glb?.url || data.gltf?.url || null;
}

async function downloadWithRetry(entry, token) {
  const finalPath = path.join(OUT_DIR, `${entry.assetId}.glb`);
  if (isValidLocalGlb(finalPath)) {
    return { ok: true, status: "downloaded", bytes: fs.statSync(finalPath).size, skippedExisting: true };
  }

  let attempt = 0;
  while (attempt < 2) {
    attempt++;
    try {
      const free = getFreeBytes();
      if (free < MIN_FREE_BYTES) {
        return { ok: false, status: "skipped_low_disk", reason: `Free disk ${(free / 1e6).toFixed(0)}MB < 5GB`, fatal: true };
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
      if (buf.length < 12 || buf.readUInt32LE(0) !== 0x46546c67 || buf.readUInt32LE(4) !== 2) {
        return { ok: false, status: "failed", reason: "Payload is not a valid binary glTF 2.0 GLB" };
      }
      fs.mkdirSync(OUT_DIR, { recursive: true });
      const tmpPath = `${finalPath}.part`;
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, finalPath);
      return { ok: true, status: "downloaded", bytes: buf.length };
    } catch (err) {
      if (err.fatal) {
        return { ok: false, status: "failed", reason: err.message, fatal: true };
      }
      if (err.code === 429) {
        const waitMs = err.retryAfterSec > 0 ? Math.min(err.retryAfterSec * 1000, 15000) : 2000 * attempt;
        if (attempt >= 2) {
          return { ok: false, status: "failed", reason: "RATE_LIMITED", rateLimited: true };
        }
        await sleep(waitMs + Math.floor(Math.random() * 500));
        continue;
      }
      if (attempt >= 2) {
        return { ok: false, status: "failed", reason: String(err.message || err) };
      }
      await sleep(1000 * 2 ** attempt + Math.floor(Math.random() * 400));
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
  let duplicateUids = 0;
  for (const e of entries) {
    if (e.sketchfabUid) {
      if (seenUids.has(e.sketchfabUid)) duplicateUids++;
      seenUids.add(e.sketchfabUid);
    }
  }

  const freeBytes = getFreeBytes();
  const token = process.env.SKETCHFAB_API_TOKEN || "";
  const pending = entries.filter(
    (e) =>
      e.sketchfabUid &&
      (e.downloadStatus === "pending" || (retryFailed && e.downloadStatus === "failed")) &&
      (allBatches || batchNum === null || e.batchNumber === batchNum)
  ).slice(0, limit);

  console.log(JSON.stringify({
    manifestEntries: entries.length,
    uniqueUids: seenUids.size,
    duplicateUids,
    selectedBatch: allBatches ? "ALL (1-15)" : batchNum ?? "ALL_PENDING",
    selectedCount: pending.length,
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
    console.error("SKETCHFAB_API_TOKEN is not set. Configure a rotated token locally and re-run.");
    process.exit(2);
  }
  if (freeBytes < MIN_FREE_BYTES) {
    console.error(`Free disk space too low (${Math.round(freeBytes / 1024 / 1024)} MB < 5 GB safety floor).`);
    process.exit(3);
  }

  let idx = 0;
  let consecutive429 = 0;
  let stopEarly = false;

  async function worker() {
    while (idx < pending.length && !stopEarly) {
      const current = pending[idx++];
      const res = await downloadWithRetry(current, token);
      current.downloadStatus = res.status;
      current.retryCount = (current.retryCount || 0) + (res.skippedExisting ? 0 : 1);
      if (res.ok) {
        consecutive429 = 0;
        current.extractedBytes = res.bytes;
        current.localFile = `${current.assetId}.glb`;
        delete current.lastError;
      } else {
        current.lastError = res.reason;
        if (res.rateLimited) {
          consecutive429++;
          if (consecutive429 >= 3) {
            console.error("Stopping gracefully after 3 consecutive HTTP 429 rate-limit responses.");
            stopEarly = true;
          }
        }
        if (res.fatal) {
          console.error(`Stopping gracefully due to fatal error: ${res.reason}`);
          stopEarly = true;
        }
      }
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
      console.log(`[${idx}/${pending.length}] ${current.assetId} -> ${res.status}${res.skippedExisting ? " (cached)" : ""}`);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(stopEarly ? "Paused safely. Resume later with --retry-failed." : "Batch run finished.");
}

main().catch((err) => {
  console.error("Batch downloader failed:", err);
  process.exit(1);
});
