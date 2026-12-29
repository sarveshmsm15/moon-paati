#!/usr/bin/env node
/**
 * MOON PAATI — Binary GLB Structure Validator
 * Validates every .glb in apps/web/public/models/ (magic bytes, version, JSON chunk,
 * mesh/material/texture/animation counts, and size budget).
 *
 * Usage: node scripts/sketchfab-asset-validator.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "apps/web/public/models");
const OUT_JSON = path.join(ROOT, "apps/web/public/assets/sketchfab/local_glb_validation.json");

function validateGlb(filePath) {
  const stat = fs.statSync(filePath);
  const fd = fs.openSync(filePath, "r");
  try {
    const header = Buffer.alloc(20);
    const bytesRead = fs.readSync(fd, header, 0, 20, 0);
    if (bytesRead < 20) {
      return { valid: false, reason: "File too small (< 20 bytes)", bytes: stat.size };
    }
    const magic = header.readUInt32LE(0);
    const version = header.readUInt32LE(4);
    const totalLength = header.readUInt32LE(8);
    const chunkLength = header.readUInt32LE(12);
    const chunkType = header.readUInt32LE(16);

    if (magic !== 0x46546c67) {
      return { valid: false, reason: "Invalid glTF magic bytes", bytes: stat.size };
    }
    if (version !== 2) {
      return { valid: false, reason: `Unsupported glTF version ${version}`, bytes: stat.size };
    }
    if (chunkType !== 0x4e4f534a) {
      return { valid: false, reason: "First chunk is not JSON", bytes: stat.size };
    }

    const jsonBuf = Buffer.alloc(chunkLength);
    fs.readSync(fd, jsonBuf, 0, chunkLength, 20);
    const gltf = JSON.parse(jsonBuf.toString("utf8"));

    const meshes = Array.isArray(gltf.meshes) ? gltf.meshes.length : 0;
    const materials = Array.isArray(gltf.materials) ? gltf.materials.length : 0;
    const textures = Array.isArray(gltf.textures) ? gltf.textures.length : 0;
    const animations = Array.isArray(gltf.animations) ? gltf.animations.length : 0;

    return {
      valid: meshes > 0 && totalLength <= stat.size + 4,
      reason: meshes === 0 ? "No meshes present" : null,
      bytes: stat.size,
      meshes,
      materials,
      textures,
      animations,
      sizeTier: stat.size > 5 * 1024 * 1024 ? "heavy" : stat.size > 2 * 1024 * 1024 ? "warn" : "ok",
    };
  } catch (err) {
    return { valid: false, reason: String(err.message || err), bytes: stat.size };
  } finally {
    fs.closeSync(fd);
  }
}

function main() {
  const files = fs.readdirSync(MODELS_DIR).filter((f) => f.endsWith(".glb")).sort();
  const results = [];
  let validCount = 0;
  let invalidCount = 0;
  let heavyCount = 0;
  let warnCount = 0;
  let totalBytes = 0;
  let totalAnimations = 0;

  for (const file of files) {
    const info = validateGlb(path.join(MODELS_DIR, file));
    results.push({ file, ...info });
    totalBytes += info.bytes;
    if (info.valid) validCount++;
    else invalidCount++;
    if (info.sizeTier === "heavy") heavyCount++;
    if (info.sizeTier === "warn") warnCount++;
    totalAnimations += info.animations ?? 0;
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    totalFiles: files.length,
    validCount,
    invalidCount,
    warnOver2MB: warnCount,
    heavyOver5MB: heavyCount,
    totalBytes,
    totalMB: Number((totalBytes / 1024 / 1024).toFixed(2)),
    totalAnimations,
    invalidFiles: results.filter((r) => !r.valid),
    heaviestFiles: [...results].sort((a, b) => b.bytes - a.bytes).slice(0, 10),
  };

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify({ summary, files: results }, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

main();
