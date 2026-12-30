"use client";

/**
 * PHASE 13Z — Cached Procedural PBR Texture Generators (zero binary download bloat!)
 * Creates tileable CanvasTextures (map + roughnessMap + bumpMap) with proper color spaces.
 */

import * as THREE from "three";

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

const cachedSets = new Map<string, PbrTextureSet>();

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function finalizeTex(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, isSrgb: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

function pseudoNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getAsphaltPbrSet(repeatX = 1, repeatY = 12): PbrTextureSet {
  const key = `asphalt_${repeatX}_${repeatY}`;
  if (cachedSets.has(key)) return cachedSets.get(key)!;
  const sz = 256;
  const rand = pseudoNoise(1337);
  const [cMap, ctxM] = makeCanvas(sz);
  const [cRgh, ctxR] = makeCanvas(sz);
  const [cBmp, ctxB] = makeCanvas(sz);

  ctxM.fillStyle = "#333b48";
  ctxM.fillRect(0, 0, sz, sz);
  ctxR.fillStyle = "#d0d0d0";
  ctxR.fillRect(0, 0, sz, sz);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, sz, sz);

  for (let i = 0; i < 4200; i++) {
    const x = Math.floor(rand() * sz);
    const y = Math.floor(rand() * sz);
    const v = 40 + Math.floor(rand() * 38);
    ctxM.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    ctxM.fillRect(x, y, 2, 2);
    const rv = 175 + Math.floor(rand() * 75);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(x, y, 2, 2);
    const bv = 95 + Math.floor(rand() * 70);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, 2, 2);
  }
  // Subtle tire wear streaks
  ctxM.fillStyle = "rgba(18, 22, 30, 0.24)";
  ctxM.fillRect(58, 0, 26, sz);
  ctxM.fillRect(172, 0, 26, sz);
  ctxR.fillStyle = "rgba(120, 120, 120, 0.28)";
  ctxR.fillRect(58, 0, 26, sz);
  ctxR.fillRect(172, 0, 26, sz);

  const map = finalizeTex(cMap, repeatX, repeatY, true);
  const roughnessMap = finalizeTex(cRgh, repeatX, repeatY, false);
  const bumpMap = finalizeTex(cBmp, repeatX, repeatY, false);
  const set: PbrTextureSet = {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cachedSets.delete(key);
    },
  };
  cachedSets.set(key, set);
  return set;
}

export function getConcretePadPbrSet(repeatX = 4, repeatY = 4): PbrTextureSet {
  const key = `concrete_${repeatX}_${repeatY}`;
  if (cachedSets.has(key)) return cachedSets.get(key)!;
  const sz = 256;
  const rand = pseudoNoise(9001);
  const [cMap, ctxM] = makeCanvas(sz);
  const [cRgh, ctxR] = makeCanvas(sz);
  const [cBmp, ctxB] = makeCanvas(sz);

  ctxM.fillStyle = "#64748b";
  ctxM.fillRect(0, 0, sz, sz);
  ctxR.fillStyle = "#c8c8c8";
  ctxR.fillRect(0, 0, sz, sz);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, sz, sz);

  for (let i = 0; i < 3200; i++) {
    const x = Math.floor(rand() * sz);
    const y = Math.floor(rand() * sz);
    const v = 86 + Math.floor(rand() * 34);
    ctxM.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
    ctxM.fillRect(x, y, 2, 2);
    const bv = 100 + Math.floor(rand() * 55);
    ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxB.fillRect(x, y, 2, 2);
  }
  // Concrete expansion slab joints
  ctxM.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctxM.lineWidth = 3;
  ctxB.strokeStyle = "#303030";
  ctxB.lineWidth = 3;
  for (let g = 0; g <= sz; g += 64) {
    ctxM.beginPath(); ctxM.moveTo(g, 0); ctxM.lineTo(g, sz); ctxM.stroke();
    ctxM.beginPath(); ctxM.moveTo(0, g); ctxM.lineTo(sz, g); ctxM.stroke();
    ctxB.beginPath(); ctxB.moveTo(g, 0); ctxB.lineTo(g, sz); ctxB.stroke();
    ctxB.beginPath(); ctxB.moveTo(0, g); ctxB.lineTo(sz, g); ctxB.stroke();
  }

  const map = finalizeTex(cMap, repeatX, repeatY, true);
  const roughnessMap = finalizeTex(cRgh, repeatX, repeatY, false);
  const bumpMap = finalizeTex(cBmp, repeatX, repeatY, false);
  const set: PbrTextureSet = {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cachedSets.delete(key);
    },
  };
  cachedSets.set(key, set);
  return set;
}

export function getBrushedMetalPbrSet(repeatX = 2, repeatY = 2): PbrTextureSet {
  const key = `metal_${repeatX}_${repeatY}`;
  if (cachedSets.has(key)) return cachedSets.get(key)!;
  const sz = 256;
  const rand = pseudoNoise(4242);
  const [cMap, ctxM] = makeCanvas(sz);
  const [cRgh, ctxR] = makeCanvas(sz);
  const [cBmp, ctxB] = makeCanvas(sz);

  ctxM.fillStyle = "#cbd5e1";
  ctxM.fillRect(0, 0, sz, sz);
  ctxR.fillStyle = "#525252";
  ctxR.fillRect(0, 0, sz, sz);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, sz, sz);

  // Horizontal brushed streaks
  for (let y = 0; y < sz; y += 2) {
    const d = Math.floor((rand() - 0.5) * 28);
    ctxM.fillStyle = `rgb(${200 + d},${208 + d},${218 + d})`;
    ctxM.fillRect(0, y, sz, 1);
    const rv = Math.max(40, Math.min(180, 82 + d * 2));
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(0, y, sz, 1);
  }
  // Panel seam lines & rivets
  ctxM.strokeStyle = "rgba(30, 41, 59, 0.35)";
  ctxM.lineWidth = 2;
  ctxM.strokeRect(2, 2, sz - 4, sz - 4);
  ctxM.beginPath(); ctxM.moveTo(0, sz / 2); ctxM.lineTo(sz, sz / 2); ctxM.stroke();
  ctxB.strokeStyle = "#3c3c3c";
  ctxB.lineWidth = 2;
  ctxB.strokeRect(2, 2, sz - 4, sz - 4);
  ctxB.beginPath(); ctxB.moveTo(0, sz / 2); ctxB.lineTo(sz, sz / 2); ctxB.stroke();

  const map = finalizeTex(cMap, repeatX, repeatY, true);
  const roughnessMap = finalizeTex(cRgh, repeatX, repeatY, false);
  const bumpMap = finalizeTex(cBmp, repeatX, repeatY, false);
  const set: PbrTextureSet = {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cachedSets.delete(key);
    },
  };
  cachedSets.set(key, set);
  return set;
}
