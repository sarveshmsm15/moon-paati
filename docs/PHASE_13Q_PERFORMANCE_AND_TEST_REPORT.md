# Phase 13Q — Performance and Test Report

## Optimization & Streaming Notes
- `ExtractionMinigameModal` is dynamically imported (`next/dynamic` with `ssr: false`) so initial `/earth` bundle stays lightweight.
- `RegionalWildlifeGroup` uses 2–4 lightweight un-textured primitive meshes per region (no extra GLB fetches, no extra draw-call explosion).
- `buildRegionalColliders(regionId)` is memoized once per region switch via `useMemo` inside `SpatialColliderGrid`.
- Existing region-based streaming and adaptive quality profiles remain untouched.

## Automated Verification Results
- `npm test --workspace=@moon-paati/game-core`: **PASS — 20/20 files, 89/89 tests** (771ms) — includes 5 new tests in `phase13q.test.ts`.
- `npm run typecheck --workspace=@moon-paati/web`: **PASS (exit 0)**.
- `npm test --workspace=@moon-paati/game-server`: **PASS — 4/4 files, 5/5 tests** (484ms).
- `npm run build --workspace=@moon-paati/web`: **PASS — 29/29 static pages** (`/earth`: `40.3 kB`, First Load JS `481 kB`).
- `npx playwright test --reporter=list`: **PASS — 11/11 tests** (8.3s) across `390×844`, `844×390`, `768×1024`, and `1440×900`.
- Physical mobile device testing: **Not yet verified on physical hardware.**

## Type Fixes Caught & Resolved During Verification
- Updated `buildRegionalColliders()` in `packages/game-core/src/phase13q.ts` to match `EarthColliderDef` (`districtId`, `category: "solid"`, `shape: "aabb"`).
- Instantiated `SpatialColliderGrid(24)` and called `.register(c)` in `RegionalIndiaScene` (`EarthWorldScene.tsx`).
