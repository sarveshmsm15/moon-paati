# PHASE 13C — CITY SCHOOL, T. NAGAR MALL, LIVING TRAFFIC & INDIA STATE MAP REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES

---

## 1. Summary
Phase 13C upgrades Chennai with a multi-room **2-floor walkable City School** (including LOSH's persistent first-meeting story sequence in the School Library), a **3-floor walkable T. Nagar Mall**, **intelligent left-hand Indian traffic signals** with smooth vehicle braking, and **36 State/UT interactive SVG border paths** on the India World Map.

## 2. City School (`CitySchoolInteriorScene` + `phase13c.ts`)
- **Ground Floor (`y = 0`):** Main Entrance Lobby, Reception Office, Principal's Office, Main Corridor, Classroom 1 (10-A), Classroom 2 (10-B), Staff Room, School Library.
- **Upper Floor (`y = 3.6m`, reachable via physical East staircase ramp):** Upper-Floor Corridor, Computer Laboratory, Science Laboratory, Classroom 3 (11-A), Indoor Activity Hall.
- **Features:** Teacher desks, blackboards, library bookshelves, `E` key room interactions, indoor AABB wall/furniture collision (`buildSchoolColliders()`), green doorway exit mat restoring Rex's exact outdoor position.

## 3. LOSH First-Meeting Story Progression
- **LOSH never appears at Rex's Adyar Home or starting scene.**
- She waits at the School Library (`SCHOOL_LOSH_MEETING_POS: [-14.2, 0, 1.2]`).
- Approaching her triggers a centered full-screen introduction modal with `OK` and persists `SchoolStoryFlags` (`citySchoolVisited`, `loshFirstMeetingCompleted`, `schoolIntroductionCompleted`) inside `moonpaati_earth_rex_v1` so the first meeting does not repeat.

## 4. T. Nagar Mall (`TNagarMallInteriorScene` + `phase13c.ts`)
- **3 Walkable Floors connected by 2 physical escalator/stair ramps (`getMallFloorY`):**
  - **Ground Floor (`y = 0`):** Kanchipuram Silk & Looms, Anna Electronics Hub, Marina Watch & Accessories, Mall Information Desk.
  - **First Floor (`y = 3.8m`):** Deccan Apparel Gallery, Orbit Arcade & Books (open balcony view).
  - **Second Floor (`y = 7.6m`):** Mylapore Food Court, Filter Coffee Terrace.
- All shop names are fictional (no trademarked logos). Includes indoor AABB collision (`buildMallColliders()`), `E` shop interactions, and green doorway exit mat.

## 5. Intelligent Indian Traffic Signals
- `CHENNAI_TRAFFIC_INTERSECTIONS` defines 4 independent signal-controlled junctions along Anna Salai with staggered offsets.
- 6-phase safe cycle (`NS_GREEN` → `NS_AMBER` → `ALL_RED_1` → `EW_GREEN` → `EW_AMBER` → `ALL_RED_2`): conflicting NS/EW axes **never** receive simultaneous green (`hasConflictingGreen` verified across 60s cycle).
- `computeTrafficVehicleStep` smoothly decelerates vehicles before red/amber stop lines, holds without crossing, maintains queue headway spacing, and accelerates smoothly on green.
- `TrafficSignalPole` renders live animated RED/AMBER/GREEN bulbs in `EarthWorldScene.tsx`.

## 6. India World Map Borders
- `INDIA_STATE_BORDER_PATHS` maps all 36 preserved State & UT IDs (`INDIA_REGIONS_36`) to interactive SVG border paths with highlight states.
- See `docs/PHASE_13C_GEOGRAPHIC_ATTRIBUTION.md` for honest provenance and limitations (generalized visualization paths rather than downloaded Natural Earth shapefiles).

## 7. Files Created & Modified
- **Created:** `packages/game-core/src/phase13c.ts`, `packages/game-core/src/phase13c.test.ts`, `docs/PHASE_13C_GEOGRAPHIC_ATTRIBUTION.md`, `docs/PHASE_13C_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`

## 8. Remaining Limitations & Recommended Phase 13D
- Natural Earth `ne_10m_admin_1_states_provinces` GeoJSON can replace the generalized SVG paths once downloaded locally.
- Mall & School rooms can be enriched with animated shopper/student NPCs and baked GLB furniture props.
- Dynamic `in_railway_station.glb` material-atlas baking remains a future mobile draw-call optimization.
