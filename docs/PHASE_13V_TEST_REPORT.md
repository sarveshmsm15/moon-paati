# Phase 13V — Test Report

| Suite | Command | Result |
|---|---|---|
| Core unit tests | `npm test --workspace=@moon-paati/game-core` | **PASS — 23/23 files, 96/96 tests** (890ms) — includes 3 new tests in `gameAssetRegistry.test.ts` |
| Web typecheck | `npm run typecheck --workspace=@moon-paati/web` | **PASS (exit 0)** |
| Game-server tests | `npm test --workspace=@moon-paati/game-server` | **PASS — 4/4 files, 5/5 tests** (367ms) |
| Production build | `npm run build --workspace=@moon-paati/web` | **PASS — 30/30 static pages** (`/assets`: `2.99 kB` / `196 kB`, `/earth`: `40.8 kB` / `488 kB`, `/play`: `121 kB` / `576 kB`, `/campaign`: `10.8 kB` / `204 kB`) |
| Playwright E2E & visual | `npx playwright test --reporter=list` | **PASS — 11/11 tests** (7.1s) across `390×844`, `844×390`, `768×1024`, and `1440×900` |
