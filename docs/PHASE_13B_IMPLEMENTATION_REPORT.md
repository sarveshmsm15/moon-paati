# PHASE 13B — CHENNAI PHYSICAL REALISM, COLLISION & PERFORMANCE IMPLEMENTATION REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES

---

## 1. Phase 13A Audit Findings Addressed
- Added axis-separated AABB & circle sliding collision (`SpatialColliderGrid` + `resolveAxisSeparatedCollision`) so Rex cannot walk through houses, compound walls, vehicles, or trees.
- Replaced flat ground-level road edges with `0.15m` raised sidewalks (`CHENNAI_SIDEWALK_ZONES`), a `5.5m` Adyar residential lane, and intersection traffic signals.
- Non-destructively optimized `in_railway_station.glb`, `in_bus_stop.glb`, and `in_banyan_tree.glb` in Blender 5.3 into `apps/web/public/models/optimized/` while keeping originals untouched.
- Implemented hysteresis-based Chennai district streaming (`computeStreamedDistricts`) with automatic collider unregistration when districts unload.
- Added a reusable walkable 3D building interior (`WalkableInteriorScene`) with indoor wall collision, exit doorway mat, and outdoor position restoration.

## 2. Building Collision Architecture & Spatial Optimisation
- **File:** `packages/game-core/src/earthCollision.ts`
- **Spatial Hash:** `SpatialColliderGrid(cellSize = 24)` buckets colliders by 24m × 24m grid cells, deduplicates registration by `id`, supports `unregisterDistrict(districtId)`, `updateDynamic(collider)`, and `queryNearby(x, z, pad)` so per-frame checks only test nearby obstacles.
- **Axis-Separated Sliding:** `resolveAxisSeparatedCollision` tests `nextX` at `prevZ`, then `nextZ` at `resolvedX`, allowing smooth wall sliding without corner snagging.
- **Debug Visualisation:** Press `B` or click `Colliders (B)` on `/earth` to render wireframe AABB/dynamic collider boxes.

## 3. Sidewalk & Adyar Residential Road Implementation
- **Raised Sidewalks (`0.15m`):** `CHENNAI_SIDEWALK_ZONES` defines `2.5m` sidewalks along Anna Salai (`16m` carriageway), `2.3m` sidewalks along School & T. Nagar Road (`9m` carriageway), and `1.2m` sidewalks along the **5.5m wide Adyar Residential Lane** (`x = 13.25..18.75`, `z = 82..124`).
- **Step-Up Physics:** `getSidewalkElevation(x, z)` returns `0.15m` on sidewalks and `0m` on carriageways/grass so Rex steps smoothly onto and off kerbs.
- **Traffic Signals:** Placed signal poles with red/green indicators at Anna Salai × South Ring (`[-10.5, 68]`) and Anna Salai × School Road (`[10.5, -53]`).

## 4. Asset Optimisation Results (Blender 5.3, Non-Destructive)
Originals remain untouched in `apps/web/public/models/`; optimized versions are saved in `apps/web/public/models/optimized/`:

| Asset | Original Size | Optimized Size | Meshes Before → After | Materials |
| :--- | :---: | :---: | :---: | :---: |
| `in_railway_station.glb` | `873.4 KB` | `845.5 KB` | `106 → 1` | `98 → 98` (merged to 1 mesh) |
| `in_bus_stop.glb` | `661.1 KB` | `616.1 KB` | `62 → 1` | `18 → 18` (merged to 1 mesh) |
| `in_banyan_tree.glb` | `7643.5 KB` | `2888.6 KB` | `4008 → 1` | `4 → 4` (`-62.2%` size) |

## 5. District Streaming Behaviour
- `computeStreamedDistricts` loads districts within `215m` of Rex and unloads districts beyond `275m` (60m hysteresis), while always retaining Rex's nearest district and the active story district (`adyar`, `school`, or `research`).
- Unloaded districts automatically unregister their colliders from `SpatialColliderGrid` and unmount their React Three Fiber subtrees.

## 6. Walkable Building Interior Implementation
- `WalkableInteriorScene` in `EarthWorldScene.tsx` renders a `14m × 12m` walkable indoor room with enclosed wall & desk AABB colliders, interior lighting, an interactive desk, and a green doorway exit mat (`[0, 0, 4.9]`).
- `earth/page.tsx` saves Rex's outdoor coordinates (`savedOutdoorPos`) before entering and restores him cleanly on exit.

## 7. Files Created and Modified
- **Created:** `packages/game-core/src/earthCollision.ts`, `packages/game-core/src/earthCollision.test.ts`, `blender/scripts/optimize_india_heavy_13b.py`, `apps/web/public/models/optimized/in_railway_station.glb`, `apps/web/public/models/optimized/in_bus_stop.glb`, `apps/web/public/models/optimized/in_banyan_tree.glb`, `docs/PHASE_13B_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`

## 8. Remaining Limitations & Recommended Phase 13C Work
- **Material Atlas Baking:** `in_railway_station.glb` merged from `106` meshes to `1` mesh, but still retains `98` material slots; texture-atlas baking can collapse those `98` draw calls to `1–4` in a future pass.
- **Traffic Signal Stopping:** `MovingTrafficCar` updates dynamic colliders so Rex collides with vehicles, but cars do not yet pause at red traffic signals.
- **Recommended Phase 13C:** Multi-room walkable interiors for **City School** (with LOSH inside) and **T. Nagar Mall**, traffic-signal AI stops, and Natural Earth `CC0` state border SVG paths.
