/**
 * PHASE 13B — CHENNAI SPATIAL COLLISION, SIDEWALK ELEVATION & DISTRICT STREAMING
 * Pure TypeScript, zero-DOM-dependency core for EarthWorldScene & tests.
 */

export type ColliderCategory = "solid" | "walkable" | "interactable" | "decorative" | "dynamic";

export interface EarthColliderDef {
  id: string;
  districtId: string;
  category: ColliderCategory;
  shape: "aabb" | "circle";
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  radius?: number;
  centerX?: number;
  centerZ?: number;
  height: number;
  label?: string;
}

export class SpatialColliderGrid {
  private readonly cellSize: number;
  private readonly cells = new Map<string, Set<string>>();
  private readonly colliders = new Map<string, EarthColliderDef>();

  constructor(cellSize = 24) {
    this.cellSize = cellSize;
  }

  private keysForBounds(minX: number, maxX: number, minZ: number, maxZ: number): string[] {
    const x0 = Math.floor(minX / this.cellSize);
    const x1 = Math.floor(maxX / this.cellSize);
    const z0 = Math.floor(minZ / this.cellSize);
    const z1 = Math.floor(maxZ / this.cellSize);
    const out: string[] = [];
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        out.push(`${x},${z}`);
      }
    }
    return out;
  }

  register(col: EarthColliderDef): void {
    if (this.colliders.has(col.id)) {
      this.unregister(col.id);
    }
    this.colliders.set(col.id, col);
    for (const key of this.keysForBounds(col.minX, col.maxX, col.minZ, col.maxZ)) {
      let bucket = this.cells.get(key);
      if (!bucket) {
        bucket = new Set();
        this.cells.set(key, bucket);
      }
      bucket.add(col.id);
    }
  }

  unregister(id: string): void {
    const existing = this.colliders.get(id);
    if (!existing) return;
    for (const key of this.keysForBounds(existing.minX, existing.maxX, existing.minZ, existing.maxZ)) {
      const bucket = this.cells.get(key);
      if (bucket) {
        bucket.delete(id);
        if (bucket.size === 0) this.cells.delete(key);
      }
    }
    this.colliders.delete(id);
  }

  unregisterDistrict(districtId: string): number {
    let removed = 0;
    for (const [id, col] of Array.from(this.colliders.entries())) {
      if (col.districtId === districtId) {
        this.unregister(id);
        removed++;
      }
    }
    return removed;
  }

  updateDynamic(col: EarthColliderDef): void {
    this.register(col);
  }

  queryNearby(x: number, z: number, pad = 4): EarthColliderDef[] {
    const seen = new Set<string>();
    const results: EarthColliderDef[] = [];
    for (const key of this.keysForBounds(x - pad, x + pad, z - pad, z + pad)) {
      const bucket = this.cells.get(key);
      if (!bucket) continue;
      for (const id of bucket) {
        if (seen.has(id)) continue;
        seen.add(id);
        const c = this.colliders.get(id);
        if (c) results.push(c);
      }
    }
    return results;
  }

  getAll(): EarthColliderDef[] {
    return Array.from(this.colliders.values());
  }

  get size(): number {
    return this.colliders.size;
  }
}

export function overlapsCollider(x: number, z: number, radius: number, col: EarthColliderDef): boolean {
  if (col.category === "walkable" || col.category === "decorative") return false;
  if (col.shape === "circle" && col.radius !== undefined && col.centerX !== undefined && col.centerZ !== undefined) {
    return Math.hypot(x - col.centerX, z - col.centerZ) < radius + col.radius;
  }
  return x + radius > col.minX && x - radius < col.maxX && z + radius > col.minZ && z - radius < col.maxZ;
}

/**
 * Axis-separated AABB & circle sliding collision resolution.
 * Resolves X first, then Z, so Rex slides smoothly along walls and never snags on corners.
 */
export function resolveAxisSeparatedCollision(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  playerRadius: number,
  grid: SpatialColliderGrid
): { x: number; z: number; collidedX: boolean; collidedZ: boolean } {
  const nearby = grid.queryNearby((prevX + nextX) * 0.5, (prevZ + nextZ) * 0.5, Math.max(6, Math.abs(nextX - prevX) + Math.abs(nextZ - prevZ) + 4));

  let resolvedX = nextX;
  let collidedX = false;
  for (const col of nearby) {
    if (overlapsCollider(resolvedX, prevZ, playerRadius, col)) {
      resolvedX = prevX;
      collidedX = true;
      break;
    }
  }

  let resolvedZ = nextZ;
  let collidedZ = false;
  for (const col of nearby) {
    if (overlapsCollider(resolvedX, resolvedZ, playerRadius, col)) {
      resolvedZ = prevZ;
      collidedZ = true;
      break;
    }
  }

  return { x: resolvedX, z: resolvedZ, collidedX, collidedZ };
}

export interface SidewalkZoneDef {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  elevation: number; // 0.15m raised curb
}

export const CHENNAI_SIDEWALK_ZONES: SidewalkZoneDef[] = [
  // Anna Salai (16m carriageway -> sidewalks at x = -10.5..-8.0 and x = 8.0..10.5)
  { id: "sw_anna_w", minX: -10.5, maxX: -8.0, minZ: -460, maxZ: 165, elevation: 0.15 },
  { id: "sw_anna_e", minX: 8.0, maxX: 10.5, minZ: -460, maxZ: 165, elevation: 0.15 },
  // School & T. Nagar Road (9m carriageway -> sidewalks at z = -66.8..-64.5 and z = -55.5..-53.2)
  { id: "sw_school_n", minX: -240, maxX: 200, minZ: -66.8, maxZ: -64.5, elevation: 0.15 },
  { id: "sw_school_s", minX: -240, maxX: 200, minZ: -55.5, maxZ: -53.2, elevation: 0.15 },
  // Adyar 5.5m Residential Lane (x = 13.25..18.75 -> sidewalks 1.2m wide at x = 12.05..13.25 and 18.75..19.95)
  { id: "sw_adyar_w", minX: 12.05, maxX: 13.25, minZ: 82, maxZ: 124, elevation: 0.15 },
  { id: "sw_adyar_e", minX: 18.75, maxX: 19.95, minZ: 82, maxZ: 124, elevation: 0.15 },
];

export function getSidewalkElevation(x: number, z: number): number {
  for (const sw of CHENNAI_SIDEWALK_ZONES) {
    if (x >= sw.minX && x <= sw.maxX && z >= sw.minZ && z <= sw.maxZ) {
      return sw.elevation;
    }
  }
  return 0;
}

export interface ChennaiDistrictBounds {
  id: string;
  name: string;
  centerX: number;
  centerZ: number;
}

export const CHENNAI_STREAM_DISTRICTS: ChennaiDistrictBounds[] = [
  { id: "adyar", name: "Adyar Residential", centerX: 0, centerZ: 85 },
  { id: "school", name: "City School Campus", centerX: -105, centerZ: -52 },
  { id: "mylapore", name: "Mylapore & Fountain", centerX: 0, centerZ: -120 },
  { id: "tnagar", name: "T. Nagar Bazaar", centerX: 136, centerZ: -58 },
  { id: "egmore", name: "Egmore Civic & Hospital", centerX: -132, centerZ: -180 },
  { id: "central", name: "Chennai Central & Metro", centerX: 140, centerZ: -180 },
  { id: "research", name: "Wildarion Research Park", centerX: 0, centerZ: -330 },
  { id: "spaceport", name: "Wildarion Spaceport", centerX: 0, centerZ: -430 },
];

/**
 * Hysteresis-based district streaming:
 * - Loads districts within `loadRadius` (215m)
 * - Unloads districts beyond `unloadRadius` (275m)
 * - Never unloads the district containing Rex or `activeMissionDistrictId`.
 */
export function computeStreamedDistricts(
  playerX: number,
  playerZ: number,
  currentlyLoaded: string[],
  activeMissionDistrictId?: string,
  loadRadius = 215,
  unloadRadius = 275
): string[] {
  const currentSet = new Set(currentlyLoaded);
  let nearestId = CHENNAI_STREAM_DISTRICTS[0].id;
  let nearestDist = Infinity;

  for (const d of CHENNAI_STREAM_DISTRICTS) {
    const dist = Math.hypot(playerX - d.centerX, playerZ - d.centerZ);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearestId = d.id;
    }
  }

  const next = new Set<string>();
  for (const d of CHENNAI_STREAM_DISTRICTS) {
    const dist = Math.hypot(playerX - d.centerX, playerZ - d.centerZ);
    const mustKeep = d.id === nearestId || d.id === activeMissionDistrictId;
    if (mustKeep || dist <= loadRadius || (currentSet.has(d.id) && dist <= unloadRadius)) {
      next.add(d.id);
    }
  }
  return Array.from(next);
}

function boxCol(
  id: string,
  districtId: string,
  cx: number,
  cz: number,
  halfW: number,
  halfD: number,
  height = 6,
  category: ColliderCategory = "solid",
  label?: string
): EarthColliderDef {
  return {
    id,
    districtId,
    category,
    shape: "aabb",
    minX: cx - halfW,
    maxX: cx + halfW,
    minZ: cz - halfD,
    maxZ: cz + halfD,
    height,
    label,
  };
}

function circleCol(
  id: string,
  districtId: string,
  cx: number,
  cz: number,
  radius: number,
  height = 4,
  category: ColliderCategory = "solid",
  label?: string
): EarthColliderDef {
  return {
    id,
    districtId,
    category,
    shape: "circle",
    minX: cx - radius,
    maxX: cx + radius,
    minZ: cz - radius,
    maxZ: cz + radius,
    centerX: cx,
    centerZ: cz,
    radius,
    height,
    label,
  };
}

export const CHENNAI_STATIC_COLLIDERS: EarthColliderDef[] = [
  // Adyar Residential
  boxCol("col_adyar_villa", "adyar", 26, 110, 6.2, 5.4, 7, "solid", "Rex's Adyar Home"),
  boxCol("col_adyar_wall_n", "adyar", 29, 102, 5.0, 0.4, 1.8, "solid", "Adyar Compound Wall"),
  boxCol("col_adyar_old_house", "adyar", -32, 108, 4.8, 4.8, 6.5, "solid", "Adyar House"),
  boxCol("col_adyar_chai", "adyar", -18, 56, 2.2, 2.0, 3.2, "interactable", "Chai Corner"),
  boxCol("col_adyar_coffee", "adyar", -28, 40, 4.2, 3.5, 4.5, "solid", "Cafe"),
  boxCol("col_adyar_apts", "adyar", 28, 42, 6.5, 5.5, 11, "solid", "Adyar Apartments"),
  boxCol("col_adyar_tesla", "adyar", 17.35, 95, 1.15, 2.35, 1.5, "solid", "Parked Car"),
  // City School
  boxCol("col_school_bldg", "school", -118, -34, 9.5, 7.5, 7.5, "solid", "Chennai City School"),
  boxCol("col_school_wall_s", "school", -124, -44, 6.0, 0.4, 1.8, "solid", "School Compound Wall"),
  circleCol("col_school_banyan", "school", -68, -32, 2.2, 9, "solid", "Banyan Tree"),
  boxCol("col_school_busstop", "school", -90, -50, 2.0, 1.2, 3.0, "solid", "Bus Stop"),
  // Mylapore & Fountain
  circleCol("col_mylapore_fountain", "mylapore", 0, -120, 4.2, 5, "solid", "Love Fountain"),
  boxCol("col_mylapore_temple", "mylapore", -28, -122, 6.5, 6.5, 10.5, "solid", "Mylapore Temple"),
  boxCol("col_mylapore_house", "mylapore", 28, -135, 4.8, 4.8, 6.5, "solid", "Heritage House"),
  circleCol("col_mylapore_banyan", "mylapore", 26, -102, 2.2, 9, "solid", "Banyan Tree"),
  // T. Nagar Bazaar
  boxCol("col_tnagar_mall", "tnagar", 156, -32, 8.5, 7.5, 8.0, "solid", "T. Nagar Mall"),
  boxCol("col_tnagar_fastfood", "tnagar", 156, -88, 4.5, 4.0, 5.0, "solid", "Fast Food"),
  boxCol("col_tnagar_foodcart", "tnagar", 114, -52, 1.8, 1.2, 2.4, "interactable", "Food Cart"),
  // Egmore Hospital & Civic
  boxCol("col_egmore_hospital", "egmore", -158, -150, 8.5, 7.5, 8.5, "solid", "Egmore Hospital"),
  boxCol("col_egmore_fire", "egmore", -158, -212, 7.0, 6.0, 7.0, "solid", "Fire Station"),
  boxCol("col_egmore_museum", "egmore", -100, -210, 7.0, 6.0, 7.0, "solid", "Museum"),
  boxCol("col_egmore_clock", "egmore", -104, -150, 3.0, 3.0, 12.0, "solid", "Clock Tower"),
  // Chennai Central Station & Metro
  boxCol("col_central_station", "central", 156, -182, 8.5, 6.5, 7.5, "solid", "Chennai Central"),
  boxCol("col_central_train", "central", 172, -182, 2.5, 11.0, 4.2, "solid", "Indian Train"),
  // Wildarion Research & Spaceport
  boxCol("col_res_pillar_l", "research", 0 - 6, -320, 0.9, 0.9, 9.0, "solid", "Research Gate"),
  boxCol("col_res_pillar_r", "research", 6, -320, 0.9, 0.9, 9.0, "solid", "Research Gate"),
  circleCol("col_sp_pad", "spaceport", 0, -430, 6.0, 14.0, "solid", "Launch Pad"),
];
