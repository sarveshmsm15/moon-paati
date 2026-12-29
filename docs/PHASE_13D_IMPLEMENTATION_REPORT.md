# PHASE 13D — REAL INDIA GEOGRAPHY, LIVING NPCs & 3D ENVIRONMENT UPGRADE REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `71a79ed` (Phase 13C)

---

## 1. Summary
Phase 13D replaces the generalized India map polygons with **verified Natural Earth 10m Admin-1 (CC0) borders** across all 36 State/UT IDs, populates both the **City School** and **T. Nagar Mall** with **animated, density-pooled living NPCs** and **reusable licensed 3D furniture props**, and safely **consolidates `optimized/in_railway_station.glb` materials from 98 → 47 (-52%)** while preserving all 46 embedded textures.

## 2. Verified Natural Earth India Boundaries
- Downloaded `ne_10m_admin_1_states_provinces.geojson` (Public Domain CC0) from `nvkelso/natural-earth-vector`.
- Built reusable converter script: `scripts/geo/convert_natural_earth_india.mjs`.
- Generated compact offline module: `packages/game-core/src/indiaBordersData.ts` (**16.8 KB**, 36/36 regions with SVG paths and projected centroids).
- Wired `INDIA_STATE_BORDER_PATHS` to `INDIA_NE10M_BORDER_PATHS` and aligned clickable pins on `/earth` to `INDIA_NE10M_CENTROIDS`.
- Added visible CC0 attribution in `/earth` India Map header. See `docs/PHASE_13D_GEOGRAPHIC_ATTRIBUTION.md`.

## 3. Living City School NPCs (`SCHOOL_NPCS`)
- Added 10 NPC definitions across Ground Floor & Upper Floor: Security Officer, Receptionist, Librarian, Physics & Computer Lab Teachers, and Students.
- Enforced ≥ 2.5m clearance between every Ground Floor waypoint and LOSH's library meeting point (`SCHOOL_LOSH_MEETING_POS: [-14.2, 0, 1.2]`), verified by unit test.
- `schoolFlags` and LOSH's first-meeting sequence remain completely preserved.

## 4. Living T. Nagar Mall NPCs (`MALL_NPCS`)
- Added 11 NPC definitions across all 3 walkable floors: Ground Floor (info host, security, shoppers, electronics advisor), 1F (apparel browser, arcade host, floor attendant), and 2F Food Court (diners, filter coffee regular, family).
- Added `DensityTier` (`low` | `medium` | `high`) pooling via `filterNpcsByDensity()`: mobile viewports (`< 768px`) automatically use `"low"`, desktop uses `"high"`.

## 5. Reusable 3D Furniture & Props
- Reused lightweight existing local CC0/licensed GLBs (`ks_desk_chair.glb`, `ks_desk_chairarms.glb`, `ks_desk_chairstool.glb`, `ks_desk_computer.glb`, `ks_desk_computercorner.glb`, `ks_desk_computerscreen.glb`, `ec_bench.glb`, `ec3_flower_bed.glb`, `ec4_cafe_table.glb`, `kf2_cup_coffee.glb`, `kf2_cup_tea.glb`, `kv_box.glb`, `kv_box_large.glb`).
- Populated `SCHOOL_FURNITURE_PROPS` (19 props) and `MALL_FURNITURE_PROPS` (17 props) with `buildInteriorPropColliders()` registered into the existing `SpatialColliderGrid`.
- Zero new unattributed external 3D downloads were needed.

## 6. Railway Station Material Consolidation (Blender 5.3)
- Script: `blender/scripts/bake_railway_station_atlas_13d.py`
- Output: `apps/web/public/models/optimized/in_railway_station_atlas.glb`
- Original `apps/web/public/models/in_railway_station.glb` untouched.
- Stats verified directly from raw glTF JSON header:
  - File size: `845.5 KB` → `781.2 KB` (**-7.6%**)
  - Materials / Primitives: `98` → `47` (**-52.0%**)
  - Embedded Textures: `46` → `46` (**100% preserved, zero texture loss**)
  - Triangles: `11,101` → `11,101`

## 7. Files Created & Modified
- **Created:**
  - `scripts/geo/convert_natural_earth_india.mjs`
  - `packages/game-core/src/indiaBordersData.ts`
  - `packages/game-core/src/phase13d.ts`
  - `packages/game-core/src/phase13d.test.ts`
  - `blender/scripts/bake_railway_station_atlas_13d.py`
  - `blender/scripts/railway_station_atlas_stats_13d.json`
  - `apps/web/public/models/optimized/in_railway_station_atlas.glb`
  - `docs/PHASE_13D_GEOGRAPHIC_ATTRIBUTION.md`
  - `docs/PHASE_13D_IMPLEMENTATION_REPORT.md`
- **Modified:**
  - `packages/game-core/src/phase13c.ts`
  - `packages/game-core/src/index.ts`
  - `apps/web/src/components/earth/EarthWorldScene.tsx`
  - `apps/web/src/app/earth/page.tsx`

## 8. Remaining Limitations & Recommendations
- True single-UV texture-atlas baking for the 46 embedded images on `in_railway_station.glb` can further reduce draw calls beyond 47 if needed for ultra-low-end mobile devices.
- Future phases can add dialogue bubbles/quests for City School teachers and T. Nagar Mall shopkeepers.
