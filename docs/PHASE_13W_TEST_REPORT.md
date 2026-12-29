# Phase 13W — Test Report

| Suite | Command | Result |
|---|---|---|
| Core unit tests | `npm test --workspace=@moon-paati/game-core` | **PASS — 24/24 files, 101/101 tests** (796ms) — includes 5 new tests in `phase13w.test.ts` |
| Web typecheck | `npm run typecheck --workspace=@moon-paati/web` | **PASS (exit 0)** |
| Game-server tests | `npm test --workspace=@moon-paati/game-server` | **PASS — 4/4 files, 5/5 tests** (377ms) |
| Web unit tests | `npm test --workspace=@moon-paati/web` | **PASS — 1/1 file, 2/2 tests** (326ms) |
| Production build | `npm run build --workspace=@moon-paati/web` | **PASS — 30/30 static pages** (`/assets`: `3.05 kB`, `/earth`: `40.8 kB`, `/play`: `121 kB`, `/campaign`: `10.8 kB`) |
| Playwright E2E & visual | `npx playwright test --reporter=list` | **PASS — 11/11 tests** (7.3s) across `390×844`, `844×390`, `768×1024`, and `1440×900` |

## Real Bugs Caught & Fixed by Phase 13W Tests
- Reused `SpatialColliderGrid.queryNearby()` + `overlapsCollider()` directly inside `validateRouteClearance()` (zero duplicate collision logic).
- Caught a **real** collision in `city_to_hq`: waypoint `central_hub` at `[0, -120]` overlapped the Mylapore Love Fountain roundabout collider; routed cleanly around the roundabout to `[9, -120]`.
