/**
 * Pure coordinate-conversion & heading utilities for Earth World Minimap & Interactive Atlas.
 * Keeps Chennai local world coordinates, 36-region local coordinates, and India 100x100 SVG
 * coordinates mathematically consistent across zoom, pan, and viewport resizing.
 */

export interface MapPoint {
  x: number;
  y: number;
}

export interface WorldPoint {
  wx: number;
  wz: number;
}

/**
 * Converts a player's 3D Y-rotation (radians, where 0 faces +Z) into CSS degrees
 * for a north-up minimap chevron (0 deg = pointing North / -Z / up on screen).
 * Matches Moon World `Minimap.tsx` convention: `(-rotY * 180) / Math.PI + 180`.
 */
export function computeHeadingDegrees(playerRotY: number): number {
  const deg = ((-playerRotY * 180) / Math.PI + 180) % 360;
  return deg < 0 ? deg + 360 : deg;
}

/**
 * Computes 8-way cardinal direction from delta (dx, dz) where -Z is North and +X is East.
 */
export function getCardinalDirection(dx: number, dz: number): string {
  const angle = Math.atan2(dx, -dz);
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round(((angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
  return dirs[idx];
}

/**
 * Clamps atlas pan coordinates within symmetric world bounds.
 */
export function clampAtlasPan(x: number, y: number, maxRange = 460): MapPoint {
  return {
    x: Math.max(-maxRange, Math.min(maxRange, x)),
    y: Math.max(-maxRange, Math.min(maxRange, y)),
  };
}

/**
 * Projects Earth local world coordinates (wx, wz) -> screen pixels (x, y)
 * for a centered pan/zoom map viewport.
 *
 * Projection: linear orthographic top-down (+X = East/right, +Z = South/down).
 * Base scale: `pxPerMeter = (Math.min(mapW, mapH) / worldSpanMeters) * zoom`.
 */
export function worldToAtlasScreen(
  wx: number,
  wz: number,
  mapW: number,
  mapH: number,
  pan: MapPoint,
  zoom: number,
  worldSpanMeters = 620
): MapPoint {
  const pxPerMeter = (Math.min(mapW, mapH) / worldSpanMeters) * zoom;
  return {
    x: mapW / 2 + (wx - pan.x) * pxPerMeter,
    y: mapH / 2 + (wz - pan.y) * pxPerMeter,
  };
}

/**
 * Inverse projection: screen pixels (sx, sy) -> Earth local world coordinates (wx, wz).
 */
export function atlasScreenToWorld(
  sx: number,
  sy: number,
  mapW: number,
  mapH: number,
  pan: MapPoint,
  zoom: number,
  worldSpanMeters = 620
): WorldPoint {
  const pxPerMeter = (Math.min(mapW, mapH) / worldSpanMeters) * zoom;
  return {
    wx: pan.x + (sx - mapW / 2) / pxPerMeter,
    wz: pan.y + (sy - mapH / 2) / pxPerMeter,
  };
}

/**
 * Projects normalized 0..100 India National Atlas coordinates -> screen pixels
 * inside a pan/zoom container, preserving aspect ratio.
 */
export function indiaNormToScreen(
  normX: number,
  normY: number,
  mapW: number,
  mapH: number,
  panNorm: MapPoint,
  zoom: number
): MapPoint {
  const pxPerUnit = (Math.min(mapW, mapH) / 108) * zoom;
  return {
    x: mapW / 2 + (normX - panNorm.x) * pxPerUnit,
    y: mapH / 2 + (normY - panNorm.y) * pxPerUnit,
  };
}

/**
 * Inverse projection: screen pixels -> normalized 0..100 India National Atlas coordinates.
 */
export function screenToIndiaNorm(
  sx: number,
  sy: number,
  mapW: number,
  mapH: number,
  panNorm: MapPoint,
  zoom: number
): MapPoint {
  const pxPerUnit = (Math.min(mapW, mapH) / 108) * zoom;
  return {
    x: panNorm.x + (sx - mapW / 2) / pxPerUnit,
    y: panNorm.y + (sy - mapH / 2) / pxPerUnit,
  };
}
