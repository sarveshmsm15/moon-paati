#!/usr/bin/env node
/**
 * Phase 13M — Genuine Pixel-Difference Visual Regression Engine
 * Uses Playwright (Chrome/Chromium) + already-installed `sharp`.
 *
 * Modes:
 *   node tests/visual/scripts/visual-diff.mjs baseline   -> captures approved reference PNGs + manifest
 *   node tests/visual/scripts/visual-diff.mjs compare    -> captures actual PNGs, writes diff PNGs & report.json
 */

import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const MODE = process.argv[2] === "baseline" ? "baseline" : "compare";
const BASE_URL = process.env.VISUAL_BASE_URL || "http://localhost:3000";
const CHANNEL_THRESHOLD = Number(process.env.VISUAL_CHANNEL_TOL || 20); // 0..255 per channel
const MAX_DIFF_PCT = Number(process.env.VISUAL_MAX_DIFF_PCT || 2.5);

const ROOT = path.resolve("tests/visual");
const BASELINE_DIR = path.join(ROOT, "baselines");
const ACTUAL_DIR = path.join(ROOT, "actual");
const DIFF_DIR = path.join(ROOT, "diffs");
const MANIFEST_PATH = path.join(BASELINE_DIR, "manifest.json");

const VIEWPORTS = [
  { name: "mobile-portrait", width: 390, height: 844 },
  { name: "mobile-landscape", width: 844, height: 390 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

const SCREENS = [
  { id: "home", route: "/" },
  { id: "earth-loading", route: "/earth" },
  { id: "arcade", route: "/arcade" },
];

async function captureAll(outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CI ? undefined : "chrome",
  });
  const entries = [];

  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();

      for (const scr of SCREENS) {
        const fileName = `${scr.id}__${vp.name}.png`;
        const fullPath = path.join(outDir, fileName);
        await page.goto(`${BASE_URL}${scr.route}`, { waitUntil: "domcontentloaded" });
        await page.evaluate(() => document.fonts.ready);
        if (scr.id === "earth-loading") {
          await page.waitForSelector('button:has-text("START EARTH STORY"):not([disabled])', {
            timeout: 8000,
          }).catch(() => {});
        }
        await page.waitForTimeout(350);
        await page.screenshot({ path: fullPath, animations: "disabled", fullPage: false });
        entries.push({
          id: `${scr.id}@${vp.name}`,
          route: scr.route,
          viewport: `${vp.width}x${vp.height}`,
          fileName,
          capturedAt: new Date().toISOString(),
        });
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  return entries;
}

async function diffPng(basePath, actualPath, diffPath) {
  const bImg = await sharp(basePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const aImg = await sharp(actualPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const width = Math.min(bImg.info.width, aImg.info.width);
  const height = Math.min(bImg.info.height, aImg.info.height);
  const totalPixels = width * height;
  const diffBuf = Buffer.alloc(width * height * 4);
  let changedPixels = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const bi = (y * bImg.info.width + x) * 4;
      const ai = (y * aImg.info.width + x) * 4;
      const di = (y * width + x) * 4;
      const dr = Math.abs(bImg.data[bi] - aImg.data[ai]);
      const dg = Math.abs(bImg.data[bi + 1] - aImg.data[ai + 1]);
      const db = Math.abs(bImg.data[bi + 2] - aImg.data[ai + 2]);
      if (dr > CHANNEL_THRESHOLD || dg > CHANNEL_THRESHOLD || db > CHANNEL_THRESHOLD) {
        changedPixels++;
        diffBuf[di] = 255;
        diffBuf[di + 1] = 48;
        diffBuf[di + 2] = 96;
        diffBuf[di + 3] = 255;
      } else {
        // Dimmed grayscale context
        const lum = Math.round((aImg.data[ai] + aImg.data[ai + 1] + aImg.data[ai + 2]) / 6);
        diffBuf[di] = lum;
        diffBuf[di + 1] = lum;
        diffBuf[di + 2] = lum;
        diffBuf[di + 3] = 255;
      }
    }
  }

  await sharp(diffBuf, { raw: { width, height, channels: 4 } }).png().toFile(diffPath);
  const diffPct = Number(((changedPixels / Math.max(1, totalPixels)) * 100).toFixed(3));
  return { totalPixels, changedPixels, diffPct, pass: diffPct <= MAX_DIFF_PCT };
}

if (MODE === "baseline") {
  const entries = await captureAll(BASELINE_DIR);
  const manifest = {
    version: "13m",
    baseUrl: BASE_URL,
    channelThreshold: CHANNEL_THRESHOLD,
    maxDiffPct: MAX_DIFF_PCT,
    approvedAt: new Date().toISOString(),
    screenshots: entries,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf8");
  console.log(`Captured ${entries.length} baseline screenshots -> ${MANIFEST_PATH}`);
  process.exit(0);
}

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error(`Missing baseline manifest: ${MANIFEST_PATH}. Run: npm run visual:baseline`);
  process.exit(1);
}

fs.mkdirSync(DIFF_DIR, { recursive: true });
await captureAll(ACTUAL_DIR);
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
const results = [];
let failed = 0;

for (const entry of manifest.screenshots) {
  const basePath = path.join(BASELINE_DIR, entry.fileName);
  const actualPath = path.join(ACTUAL_DIR, entry.fileName);
  const diffPath = path.join(DIFF_DIR, `diff__${entry.fileName}`);
  const stats = await diffPng(basePath, actualPath, diffPath);
  if (!stats.pass) failed++;
  results.push({ id: entry.id, route: entry.route, viewport: entry.viewport, ...stats });
  console.log(`${stats.pass ? "PASS" : "FAIL"} ${entry.id}: ${stats.diffPct}% changed (${stats.changedPixels}/${stats.totalPixels} px)`);
}

const reportPath = path.join(DIFF_DIR, "report.json");
fs.writeFileSync(
  reportPath,
  JSON.stringify({ timestamp: new Date().toISOString(), maxDiffPct: MAX_DIFF_PCT, failed, results }, null, 2),
  "utf8"
);
console.log(`Visual diff report written to ${reportPath} (failed=${failed})`);
process.exit(failed > 0 ? 1 : 0);
