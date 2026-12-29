# Phase 13R — Test Report

| Suite | Command | Result |
|---|---|---|
| Batch downloader dry-run | `node scripts/sketchfab-batch-downloader.mjs --batch=1 --dry-run` | **PASS** — `manifestEntries: 400`, `duplicateUids: 0`, `pendingWithUid: 100`, `freeDiskMB: 44608`, `tokenConfigured: false` |
| Core unit tests | `npm test --workspace=@moon-paati/game-core` | **PASS — 22/22 files, 93/93 tests** (1.37s) — includes 2 new tests in `proceduralThreeAssets.test.ts` (1,120 unique defs) |
| Web typecheck | `npm run typecheck --workspace=@moon-paati/web` | **PASS (exit 0)** |
| Game-server tests | `npm test --workspace=@moon-paati/game-server` | **PASS — 4/4 files, 5/5 tests** (522ms) |
| Production build | `npm run build --workspace=@moon-paati/web` | **PASS — 30/30 static pages** (`/assets`: `2.86 kB` / `195 kB`, `/earth`: `41.3 kB` / `484 kB`) |
| Playwright E2E & visual | `npx playwright test --reporter=list` | **PASS — 11/11 tests** (21.2s) across `390×844`, `844×390`, `768×1024`, and `1440×900` |
