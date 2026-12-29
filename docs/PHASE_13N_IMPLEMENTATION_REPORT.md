# PHASE 13N — REX GROUNDING FIX, 36-REGION EXPEDITION & 500-COMPONENT SPACECRAFT ASSEMBLY REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `441e33d` (Phase 13M)

---

## 1. Summary
Phase 13N permanently fixes the **P0 Rex sinking-into-the-ground bug** in `RexHumanController`, implements the **36-Region Indian Expedition** (`72` fictional resource sites), builds the exact **500-Component Spacecraft Manifest & Accounting Engine**, adds the **Dr. Mitu Wildarion Space HQ Handover**, and delivers a **live progressive 3D 7-Stage Spacecraft Assembly Hangar** inside `/earth`. Multiplayer remains cleanly gated as **COMING SOON**.

## 2. P0 Rex Grounding Root-Cause Fix
- See full diagnosis in `docs/PHASE_13N_REX_GROUNDING_DIAGNOSIS.md`.
- Removed the JSX `position={[0, isRiding ? 0.45 : 0, 0]}` prop from `wrapperRef` so R3F never resets the live foot-bone offset on React state changes (`Idle` → `Walk` → `Sprint`).
- Switched to continuous **parent-relative** foot-bone contact (`wp.y - parentWp.y`) using cached `/foot|toe/i` bones, smoothing to `0.03m` clearance while preserving airborne height during jumps and riding height on auto-rickshaws.

## 3. 36-Region Indian Expedition & Exact 500-Component Engine (`phase13n.ts`)
- Preserves all **36** `INDIA_REGIONS_36` IDs with **72** fictional resource sites (2 per region).
- Exact 12-category manifest (`sum === 500`), exact regional allocation (`sum === 500`), exact 7-stage consumption (`sum === 500`).
- Strict accounting invariant: `collected === carried + deposited + consumed`.
- Persists cleanly to `moonpaati_expedition_500_v1` via `migratePersistedExpedition()` without touching any earlier save keys.

## 4. Wildarion HQ Handover & Live Progressive 3D Assembly Hangar
- New component: `apps/web/src/components/earth/SpacecraftAssemblyView.tsx` (live rotating Three.js hangar view visibly adding Stage 1 Frame → Stage 2 Hull/Thermal → Stage 3 Propulsion → Stage 4 Solar Arrays → Stage 5 Avionics/Antenna → Stage 6 Life Support → Stage 7 Landing Legs).
- Integrated **500 Parts** HUD pill & 4-tab Expedition modal (**500 Manifest**, **36 Regions & Scanner**, **Dr. Mitu HQ**, **3D Assembly Hangar**) inside `apps/web/src/app/earth/page.tsx`.
- Completing Stage 7 unlocks the direct link to `/campaign`.

## 5. Files Created & Modified
- **Created:** `packages/game-core/src/phase13n.ts`, `packages/game-core/src/phase13n.test.ts`, `apps/web/src/components/earth/SpacecraftAssemblyView.tsx`, `docs/PHASE_13N_REX_GROUNDING_DIAGNOSIS.md`, `docs/PHASE_13N_SPACECRAFT_COMPONENT_MANIFEST.md`, `docs/PHASE_13N_REGIONAL_MISSION_CATALOG.md`, `docs/PHASE_13N_SKETCHFAB_ASSET_REPORT.md`, `docs/PHASE_13N_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`

## 6. Remaining Limitations & Recommended Phase 13O
- No new Sketchfab downloads occurred in this terminal pass (823 existing optimized GLBs preserved).
- Future Phase 13O can add physical 3D resource crate spawns inside each `RegionalIndiaScene`, interactive shape-alignment mini-games inside the hangar, and licensed CC BY regional architecture packs.
