#!/usr/bin/env node
/**
 * Converts Natural Earth 10m Admin-1 States & Provinces GeoJSON (Public Domain CC0)
 * into simplified, offline-ready SVG paths mapped to viewBox="0 0 100 100"
 * while preserving all 36 existing INDIA_REGIONS_36 IDs.
 *
 * Usage:
 *   node scripts/geo/convert_natural_earth_india.mjs <path-to-ne_10m_admin_1.geojson> [out.ts]
 */

import fs from "node:fs";
import path from "node:path";

const ISO_TO_REGION_ID = {
  "IN-AP": "ap",
  "IN-AR": "ar",
  "IN-AS": "as",
  "IN-BR": "br",
  "IN-CT": "cg",
  "IN-GA": "ga",
  "IN-GJ": "gj",
  "IN-HR": "hr",
  "IN-HP": "hp",
  "IN-JH": "jh",
  "IN-KA": "ka",
  "IN-KL": "kl",
  "IN-MP": "mp",
  "IN-MH": "mh",
  "IN-MN": "mn",
  "IN-ML": "ml",
  "IN-MZ": "mz",
  "IN-NL": "nl",
  "IN-OR": "od",
  "IN-PB": "pb",
  "IN-RJ": "rj",
  "IN-SK": "sk",
  "IN-TN": "tn",
  "IN-TG": "tg",
  "IN-TR": "tr",
  "IN-UP": "up",
  "IN-UT": "uk",
  "IN-WB": "wb",
  "IN-AN": "an",
  "IN-CH": "ch",
  "IN-DH": "dn",
  "IN-DL": "dl",
  "IN-JK": "jk",
  "IN-LA": "la",
  "IN-LD": "ld",
  "IN-PY": "py",
};

function perpDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplifyDP(pts, tol) {
  if (pts.length <= 3) return pts;
  let maxDist = 0;
  let idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpDist(pts[i], pts[0], pts[pts.length - 1]);
    if (d > maxDist) {
      maxDist = d;
      idx = i;
    }
  }
  if (maxDist > tol) {
    const left = simplifyDP(pts.slice(0, idx + 1), tol);
    const right = simplifyDP(pts.slice(idx), tol);
    return left.slice(0, -1).concat(right);
  }
  return [pts[0], pts[pts.length - 1]];
}

const inputPath = process.argv[2];
const outPath = process.argv[3] || path.resolve("packages/game-core/src/indiaBordersData.ts");

if (!inputPath || !fs.existsSync(inputPath)) {
  console.error("Usage: node scripts/geo/convert_natural_earth_india.mjs <geojson-path> [out-ts]");
  process.exit(1);
}

const gj = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const features = gj.features.filter(
  (f) => f.properties && (f.properties.iso_a2 === "IN" || f.properties.adm0_a3 === "IND")
);

// Compute geographic bounding box across all India features
let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
for (const f of features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    for (const ring of poly) {
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    }
  }
}

const pad = 4;
const spanLon = maxLon - minLon;
const spanLat = maxLat - minLat;
const scale = (100 - pad * 2) / Math.max(spanLon, spanLat);
const offsetX = pad + ((100 - pad * 2) - spanLon * scale) / 2;
const offsetY = pad + ((100 - pad * 2) - spanLat * scale) / 2;

const project = (lon, lat) => [
  offsetX + (lon - minLon) * scale,
  offsetY + (maxLat - lat) * scale,
];

const fmt = (n) => Number(n.toFixed(1));

const paths = {};
const centroids = {};

for (const f of features) {
  const code = f.properties.iso_3166_2;
  const id = ISO_TO_REGION_ID[code];
  if (!id) {
    console.warn(`Skipping unmapped ISO code: ${code} (${f.properties.name})`);
    continue;
  }

  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const dParts = [];
  let sumX = 0, sumY = 0, count = 0;

  for (const poly of polys) {
    // Only outer ring (index 0) for crisp compact SVG rendering
    const ring = poly[0];
    if (!ring || ring.length < 3) continue;
    const projected = ring.map(([lon, lat]) => project(lon, lat));
    // Simplify with tolerance in 0..100 SVG space; preserve tiny UTs (CH, DL, PY, DN, LD)
    const tol = id === "ch" || id === "dl" || id === "py" || id === "dn" || id === "ga" || id === "ld" ? 0.05 : 0.32;
    let simp = simplifyDP(projected, tol);
    if (simp.length < 3) simp = projected;
    if (simp.length < 3) continue;
    // Skip tiny speck islets that are < 0.45px wide to keep bundle compact (preserve at least 1 polygon)
    let xs = simp.map((p) => p[0]);
    let ys = simp.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    if (dParts.length > 0 && w < 0.45 && h < 0.45) continue;

    const cmds = simp.map((p, idx) => `${idx === 0 ? "M" : "L"}${fmt(p[0])} ${fmt(p[1])}`);
    dParts.push(cmds.join(" ") + " Z");

    // Accumulate centroid on the first retained ring
    if (dParts.length === 1) {
      for (const p of simp) {
        sumX += p[0];
        sumY += p[1];
        count++;
      }
    }
  }

  if (dParts.length === 0) {
    console.warn(`Empty polygon skipped for ${id}`);
    continue;
  }
  paths[id] = dParts.join(" ");
  if (count > 0) {
    centroids[id] = [fmt(sumX / count), fmt(sumY / count)];
  }
}

const ids = Object.keys(paths).sort();
const lines = [
  "/**",
  " * NATURAL EARTH 10m ADMIN-1 INDIA STATE & UNION TERRITORY BOUNDARIES",
  " * Source: Natural Earth (ne_10m_admin_1_states_provinces.geojson), Public Domain (CC0).",
  " * Projected linearly (equirectangular fit with uniform aspect ratio) into viewBox=\"0 0 100 100\".",
  " * Generated by: scripts/geo/convert_natural_earth_india.mjs",
  " * Preserves all 36 INDIA_REGIONS_36 IDs.",
  ` * Bounds: lon [${minLon.toFixed(3)}, ${maxLon.toFixed(3)}], lat [${minLat.toFixed(3)}, ${maxLat.toFixed(3)}]`,
  " * Disclaimer: For game visualization and navigation only; not legally authoritative land boundaries.",
  " */",
  "",
  "export const INDIA_NE10M_BORDER_PATHS: Record<string, string> = {",
  ...ids.map((id) => `  ${id}: "${paths[id]}",`),
  "};",
  "",
  "export const INDIA_NE10M_CENTROIDS: Record<string, [number, number]> = {",
  ...ids.map((id) => `  ${id}: [${centroids[id][0]}, ${centroids[id][1]}],`),
  "};",
  "",
  "export const INDIA_BORDER_PROVENANCE = {",
  '  dataset: "Natural Earth 10m Admin 1 - States, Provinces",',
  '  license: "Public Domain (CC0)",',
  '  sourceUrl: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/",',
  `  regionCount: ${ids.length},`,
  '  viewBox: "0 0 100 100",',
  "} as const;",
  "",
];

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Wrote ${ids.length} regions to ${outPath} (${kb} KB)`);
