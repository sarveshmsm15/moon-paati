#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "apps/web/public/models/sketchfab");
const PROMOTED_DIR = path.join(ROOT, "apps/web/public/models/promoted");
const MANIFEST_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json");
const PROMOTED_JSON_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/promoted_assets.json");
const OUT_PATH = path.join(ROOT, "apps/web/public/assets/sketchfab/phase13y_asset_audit.json");

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
const manifestList = Array.isArray(manifest) ? manifest : (manifest.models || manifest.assets || manifest.entries || []);
const manifestById = new Map();
for (const m of manifestList) {
  const id = m.assetId || m.id || (m.localFile ? path.basename(m.localFile, ".glb") : "");
  if (id) manifestById.set(id, m);
}

const promotedJson = JSON.parse(fs.readFileSync(PROMOTED_JSON_PATH, "utf8"));
const p13w = JSON.parse(fs.readFileSync(path.join(ROOT, "apps/web/public/assets/sketchfab/phase13w_full_1036_runtime_map.json"), "utf8"));
const p13wById = new Map((p13w.assets || []).map(a => [a.assetId, a]));
const promotedById = new Map();
for (const p of promotedJson.promoted || []) {
  promotedById.set(p.assetId, p);
}

function readPngOrJpegDims(buf, mime) {
  try {
    if (mime === "image/png" && buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
    if (mime === "image/jpeg" && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        if (marker === 0xd8 || marker === 0xd9) { i += 2; continue; }
        const len = buf.readUInt16BE(i + 2);
        if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        }
        i += 2 + len;
      }
    }
    if (mime === "image/webp" && buf.length >= 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8X") {
        return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
      }
      if (chunk === "VP8 " && buf.length >= 30) {
        return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      }
      if (chunk === "VP8L" && buf.length >= 25) {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
      }
    }
  } catch {}
  return null;
}

function parseGlb(filePath) {
  const fd = fs.openSync(filePath, "r");
  const stat = fs.fstatSync(fd);
  const bytes = stat.size;
  try {
    if (bytes < 20) return { valid: false, error: "File < 20 bytes", bytes };
    const hdr = Buffer.alloc(20);
    fs.readSync(fd, hdr, 0, 20, 0);
    const magic = hdr.readUInt32LE(0);
    const version = hdr.readUInt32LE(4);
    const totalLen = hdr.readUInt32LE(8);
    const chunkLen = hdr.readUInt32LE(12);
    const chunkType = hdr.readUInt32LE(16);
    if (magic !== 0x46546c67) return { valid: false, error: "Invalid GLB magic", bytes };
    if (version !== 2) return { valid: false, error: `Unsupported GLB version ${version}`, bytes };
    if (chunkType !== 0x4e4f534a) return { valid: false, error: "First chunk not JSON", bytes };
    if (20 + chunkLen > bytes) return { valid: false, error: "Truncated JSON chunk", bytes };
    const jsonBuf = Buffer.alloc(chunkLen);
    fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
    const gltf = JSON.parse(jsonBuf.toString("utf8"));

    let binOffset = 20 + chunkLen;
    let binLen = 0;
    if (binOffset + 8 <= bytes) {
      const bHdr = Buffer.alloc(8);
      fs.readSync(fd, bHdr, 0, 8, binOffset);
      if (bHdr.readUInt32LE(4) === 0x004e4942) {
        binLen = bHdr.readUInt32LE(0);
        binOffset += 8;
      }
    }

    const meshes = gltf.meshes || [];
    const accessors = gltf.accessors || [];
    const bufferViews = gltf.bufferViews || [];
    let primitives = 0;
    let totalTris = 0;
    let totalVerts = 0;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    for (const m of meshes) {
      for (const p of m.primitives || []) {
        primitives++;
        const posIdx = p.attributes?.POSITION;
        const posAcc = posIdx !== undefined ? accessors[posIdx] : null;
        if (posAcc) {
          totalVerts += posAcc.count || 0;
          if (Array.isArray(posAcc.min) && Array.isArray(posAcc.max)) {
            minX = Math.min(minX, posAcc.min[0]); minY = Math.min(minY, posAcc.min[1]); minZ = Math.min(minZ, posAcc.min[2]);
            maxX = Math.max(maxX, posAcc.max[0]); maxY = Math.max(maxY, posAcc.max[1]); maxZ = Math.max(maxZ, posAcc.max[2]);
          }
        }
        const mode = p.mode ?? 4;
        if (mode === 4) {
          if (p.indices !== undefined && accessors[p.indices]) {
            totalTris += Math.floor((accessors[p.indices].count || 0) / 3);
          } else if (posAcc) {
            totalTris += Math.floor((posAcc.count || 0) / 3);
          }
        }
      }
    }

    let totalImageBytes = 0;
    let maxTexDim = 0;
    const imageMimes = {};
    for (const img of gltf.images || []) {
      const mime = img.mimeType || "unknown";
      imageMimes[mime] = (imageMimes[mime] || 0) + 1;
      if (img.bufferView !== undefined && bufferViews[img.bufferView]) {
        const bv = bufferViews[img.bufferView];
        const bOff = binOffset + (bv.byteOffset || 0);
        const bLen = bv.byteLength || 0;
        totalImageBytes += bLen;
        if (bLen > 0 && bOff + Math.min(bLen, 4096) <= bytes && binLen > 0) {
          const probeLen = Math.min(bLen, mime === "image/jpeg" ? 65536 : 64);
          const buf = Buffer.alloc(probeLen);
          fs.readSync(fd, buf, 0, probeLen, bOff);
          const dims = readPngOrJpegDims(buf, mime);
          if (dims) maxTexDim = Math.max(maxTexDim, dims.w, dims.h);
        }
      }
    }

    const geomBytes = Math.max(0, binLen - totalImageBytes);
    const hasBbox = Number.isFinite(minX) && Number.isFinite(maxX);
    return {
      valid: true,
      bytes,
      version,
      lengthMatches: totalLen === bytes,
      meshes: meshes.length,
      primitives,
      materials: (gltf.materials || []).length,
      textures: (gltf.textures || []).length,
      images: (gltf.images || []).length,
      animations: (gltf.animations || []).length,
      skins: (gltf.skins || []).length,
      nodes: (gltf.nodes || []).length,
      totalVerts,
      totalTris,
      imageBytes: totalImageBytes,
      geomBytes,
      maxTexDim,
      imageMimes,
      extensionsUsed: gltf.extensionsUsed || [],
      extensionsRequired: gltf.extensionsRequired || [],
      bboxMin: hasBbox ? [round3(minX), round3(minY), round3(minZ)] : null,
      bboxMax: hasBbox ? [round3(maxX), round3(maxY), round3(maxZ)] : null,
      dims: hasBbox ? [round3(maxX - minX), round3(maxY - minY), round3(maxZ - minZ)] : null,
      center: hasBbox ? [round3((minX + maxX) / 2), round3((minY + maxY) / 2), round3((minZ + maxZ) / 2)] : null,
    };
  } catch (err) {
    return { valid: false, error: String(err.message || err), bytes };
  } finally {
    fs.closeSync(fd);
  }
}

function round3(n) { return Math.round(n * 1000) / 1000; }

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.alloc(1024 * 1024);
  try {
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(n === buf.length ? buf : buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

function inferEnv(category, name) {
  const s = `${category} ${name}`.toLowerCase();
  if (/moon|lunar|crater|mineral|ore|crystal|gem|emerald|gold|diamond|asteroid|meteor/.test(s)) return "moon";
  if (/rocket|launch|pad|thruster|missile|spacecraft|spaceship|shuttle|satellite|capsule|booster|rover/.test(s)) return "launch";
  if (/hq|radar|antenna|console|control|server|lab|research|microscope|turbine|generator|solar|panel|machinery|industrial|robot|drone|mech|sci.?fi|futuristic|hologram/.test(s)) return "hq";
  if (/interior|furniture|chair|table|desk|bed|sofa|lamp|school|classroom|book|board|shelf|cabinet|kitchen|stove|fridge|computer|laptop|monitor|door|window|pot|cup|mug|plate|food/.test(s)) return "interiors";
  return "earth";
}

function inferSemanticType(category, name) {
  const s = `${category} ${name}`.toLowerCase();
  if (/tree|palm|pine|oak|bush|grass|fern|plant|flower|leaf|bamboo|forest|cactus|ivy|flora/.test(s)) return "flora";
  if (/rock|boulder|stone|cliff|mountain|terrain|pebble|gravel|crater/.test(s)) return "rock_terrain";
  if (/crystal|emerald|ruby|diamond|gold|ore|mineral|gem|coin|bar/.test(s)) return "mineral_collectible";
  if (/car|bus|truck|van|taxi|bike|bicycle|scooter|motorcycle|auto|rickshaw|train|tram|boat|ship|plane|heli|rover|vehicle/.test(s)) return "vehicle";
  if (/rocket|shuttle|capsule|spaceship|spacecraft|satellite|lander|module|booster/.test(s)) return "spacecraft";
  if (/building|house|home|temple|sikhara|tower|fort|palace|school|hospital|shop|market|mall|bridge|gate|arch|wall|fence|hut|villa|apartment|station|shed|barn|warehouse|hangar|statue|monument/.test(s)) return "structure";
  if (/chair|table|desk|bed|sofa|couch|shelf|cabinet|stool|bench|lamp|light|lantern|clock|mirror|rug|carpet|door|window|computer|laptop|tv|monitor|keyboard|book/.test(s)) return "furniture";
  if (/console|panel|radar|dish|antenna|turbine|generator|engine|pump|tank|pipe|crane|machinery|machine|robot|drone|mech|server|battery|solar|lab|microscope/.test(s)) return "machinery";
  if (/sword|axe|hammer|wrench|drill|shovel|pickaxe|tool|crate|box|barrel|drum|bag|backpack|box|sign|post|cone|barrier|pot|vase|basket|bucket/.test(s)) return "prop";
  if (/head|bust|statue|figure|deva|buddha|king|sculpture|relief|idol|character|human|man|woman|boy|girl|astronaut|soldier|npc|animal|dog|cat|bird|cow|horse|deer|elephant|fish/.test(s)) return "sculpture_or_character";
  return "misc_prop";
}

function checkThirdPartyIpFlag(name) {
  const s = (name || "").toLowerCase();
  if (/\b(sonic|chaos emerald|mario|nintendo|pokemon|pikachu|naruto|dragon ?ball|goku|batman|spider-?man|iron ?man|avengers|star ?wars|darth vader|halo|minecraft|fortnite|zelda|disney|mickey|pixar|marvel|harry potter|hogwarts|transformers|optimus|gundam|lego|fortnite|roblox|gta|cyberpunk 2077|call of duty)\b/.test(s)) {
    return "possible_third_party_ip_reference";
  }
  return null;
}

const files = fs.readdirSync(RAW_DIR).filter((f) => f.endsWith(".glb")).sort();
const seenSha = new Map();
const records = [];
let validCount = 0, invalidCount = 0, dupCount = 0, totalRawBytes = 0;
let gt100mb = 0, promotedCount = 0, texHeavyCount = 0, geomHeavyCount = 0, animCount = 0;
const envCounts = {}, typeCounts = {}, licCounts = {}, extCounts = {};

for (let i = 0; i < files.length; i++) {
  const file = files[i];
  const assetId = path.basename(file, ".glb");
  const fullPath = path.join(RAW_DIR, file);
  const meta = manifestById.get(assetId) || {};
  const prom = promotedById.get(assetId);
  const parsed = parseGlb(fullPath);
  const sha = sha256File(fullPath);
  const dupOf = seenSha.has(sha) ? seenSha.get(sha) : null;
  if (!dupOf) seenSha.set(sha, assetId);
  else dupCount++;

  totalRawBytes += parsed.bytes;
  if (parsed.valid) validCount++; else invalidCount++;
  if (parsed.bytes > 100 * 1024 * 1024) gt100mb++;
  if (parsed.animations > 0) animCount++;
  if (parsed.valid && parsed.imageBytes > parsed.geomBytes * 1.5) texHeavyCount++;
  if (parsed.valid && parsed.geomBytes >= parsed.imageBytes * 1.5) geomHeavyCount++;

  for (const ex of parsed.extensionsRequired || []) extCounts[ex] = (extCounts[ex] || 0) + 1;

  const category = meta.category || assetId.split("_").slice(1, -1).join("_");
  const name = meta.modelName || meta.name || assetId;
  const license = (meta.license || "unknown").toLowerCase();
  const env = prom?.zone || p13wById.get(assetId)?.environment || inferEnv(category, name);
  const semanticType = inferSemanticType(category, name);
  const ipFlag = checkThirdPartyIpFlag(name);

  envCounts[env] = (envCounts[env] || 0) + 1;
  typeCounts[semanticType] = (typeCounts[semanticType] || 0) + 1;
  licCounts[license] = (licCounts[license] || 0) + 1;

  let promotedBytes = null;
  let promotedExists = false;
  if (prom) {
    promotedCount++;
    const pf = path.join(ROOT, "apps/web/public", prom.glbPath.replace(/^\//, ""));
    if (fs.existsSync(pf)) {
      promotedExists = true;
      promotedBytes = fs.statSync(pf).size;
    }
  }

  records.push({
    assetId,
    uid: meta.sketchfabUid || meta.uid || null,
    name,
    filename: file,
    rawPath: `apps/web/public/models/sketchfab/${file}`,
    rawBytes: parsed.bytes,
    rawMB: round3(parsed.bytes / 1048576),
    sha256: sha,
    duplicateOf: dupOf,
    glbValid: parsed.valid,
    glbError: parsed.error || null,
    glbVersion: parsed.version || null,
    license,
    licenseVerified: license === "cc0" || license === "by" || license === "cc-by" || license === "cc-by-4.0" || license === "cc-by-sa",
    creator: meta.creator || null,
    sourceUrl: meta.originalModelUrl || meta.sourceUrl || (meta.sketchfabUid ? `https://sketchfab.com/3d-models/${meta.sketchfabUid}` : null),
    attribution: meta.attribution || null,
    batchNumber: meta.batchNumber ?? null,
    queryUsed: meta.queryUsed || null,
    intendedLocation: meta.intendedLocation || null,
    category,
    semanticType,
    ipFlag,
    environment: env,
    meshes: parsed.meshes ?? 0,
    primitives: parsed.primitives ?? 0,
    materials: parsed.materials ?? 0,
    textures: parsed.textures ?? 0,
    images: parsed.images ?? 0,
    animations: parsed.animations ?? 0,
    skins: parsed.skins ?? 0,
    nodes: parsed.nodes ?? 0,
    totalVerts: parsed.totalVerts ?? 0,
    totalTris: parsed.totalTris ?? 0,
    imageBytes: parsed.imageBytes ?? 0,
    geomBytes: parsed.geomBytes ?? 0,
    imageRatioPct: parsed.bytes > 0 ? Math.round(((parsed.imageBytes || 0) / parsed.bytes) * 100) : 0,
    maxTexDim: parsed.maxTexDim ?? 0,
    imageMimes: parsed.imageMimes || {},
    extensionsUsed: parsed.extensionsUsed || [],
    extensionsRequired: parsed.extensionsRequired || [],
    bboxMin: parsed.bboxMin || null,
    bboxMax: parsed.bboxMax || null,
    dims: parsed.dims || null,
    center: parsed.center || null,
    oversizedGt100MB: parsed.bytes > 100 * 1024 * 1024,
    alreadyPromoted: Boolean(prom && promotedExists),
    promotedPath: prom?.glbPath || null,
    promotedBytes,
    phase13wOptimizationStatus: p13wById.get(assetId)?.optimizationStatus || null,
    phase13wPoolId: p13wById.get(assetId)?.poolId || null,
  });
}

// Compute size percentiles
const sizesMB = records.map((r) => r.rawMB).sort((a, b) => a - b);
const p = (q) => sizesMB[Math.min(sizesMB.length - 1, Math.floor(sizesMB.length * q))];
const out = {
  generatedAt: new Date().toISOString(),
  totals: {
    sourceGlbsDiscovered: files.length,
    validGlbs: validCount,
    invalidGlbs: invalidCount,
    duplicateSha256: dupCount,
    alreadyPromoted: promotedCount,
    remainingToOptimize: files.length - promotedCount,
    oversizedGt100MB: gt100mb,
    withAnimations: animCount,
    textureDominated: texHeavyCount,
    geometryDominated: geomHeavyCount,
    ipFlagged: records.filter((r) => r.ipFlag).length,
    rawTotalGB: round3(totalRawBytes / (1024 ** 3)),
    sizePercentilesMB: { p10: p(0.1), p25: p(0.25), p50: p(0.5), p75: p(0.75), p90: p(0.9), max: sizesMB[sizesMB.length - 1] },
    requiredExtensions: extCounts,
    byLicense: licCounts,
    byEnvironment: envCounts,
    bySemanticType: typeCounts,
  },
  assets: records,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.totals, null, 2));
console.log("Wrote:", OUT_PATH);
console.log("IP flagged:", records.filter((r) => r.ipFlag).map((r) => `${r.assetId}: ${r.name}`));
console.log("Oversized >100MB:", records.filter((r) => r.oversizedGt100MB).map((r) => `${r.assetId}: ${r.rawMB}MB (img=${Math.round(r.imageBytes/1048576)}MB, geom=${Math.round(r.geomBytes/1048576)}MB, tris=${r.totalTris}, maxTex=${r.maxTexDim})`));
