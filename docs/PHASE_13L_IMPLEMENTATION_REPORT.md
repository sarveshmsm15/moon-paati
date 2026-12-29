# PHASE 13L — VISUAL REGRESSION TESTING, CAMERA COLLISION & CAMERA SETTINGS REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `3661092` (Phase 13K)

---

## 1. Summary
Phase 13L adds **physical third-person camera collision** reusing `SpatialColliderGrid`, a **premium live-preview Camera Settings Drawer** persisted to `moonpaati_camera_prefs_v1`, and a **4-viewport Playwright visual/overflow regression suite** (`390×844`, `844×390`, `768×1024`, `1440×900`). Multiplayer remains cleanly gated as **COMING SOON**.

## 2. Camera Collision Solver (`phase13l.ts`)
- `resolveCameraCollision()` runs a zero-allocation segment-vs-AABB slab intersection directly against nearby static solids in `SpatialColliderGrid`.
- Excludes dynamic passing vehicles to avoid violent camera snapping.
- Applies `safetyMargin = 0.45m` and `minDistance = 2.2m` so the camera never penetrates walls or enters Rex's body.
- Uses asymmetric damping (`15` pulling in against walls, `getSmoothingRate()` gliding back out).
- Automatically bypassed while `aboardBus` is true so the Phase 13G bus passenger camera stays untouched.

## 3. Extended Camera Settings Drawer (`apps/web/src/app/earth/page.tsx`)
- Persists cleanly to existing `moonpaati_camera_prefs_v1` via `migrateExtendedCameraPrefs()`.
- Controls: **Sensitivity** (`0.4–2.0×`), **Distance** (`5.5–14.0m`), **Height** (`2.4–6.5m`), **Smoothing** (`low | normal | high`), **Follow Mode** (`standard | soft`), **Invert Y / Invert X**, **Collision ON/OFF**, and **Reset Camera Defaults**.
- Responsive bottom sheet on mobile (safe-area aware) and compact floating panel on desktop.

## 4. Multi-Viewport Playwright Regression Suite (`tests/visual.spec.ts`)
- Tests `390×844`, `844×390`, `768×1024`, and `1440×900` against `/` and `/earth` for horizontal overflow and zero runtime page errors.
- See `docs/PHASE_13L_VISUAL_QA_REPORT.md` for honest visual QA scope.

## 5. Files Created & Modified
- **Created:** `packages/game-core/src/phase13l.ts`, `packages/game-core/src/phase13l.test.ts`, `tests/visual.spec.ts`, `docs/PHASE_13L_VISUAL_QA_REPORT.md`, `docs/PHASE_13L_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`
