# Phase 13T — Test Report

| Suite | Command | Result |
|---|---|---|
| 1,500-model validator + SHA-256 | `node scripts/validate-sketchfab-1500.mjs` | **PASS** — `1,500` unique UIDs, `0` duplicate UIDs, `137/137` valid GLBs, `0` duplicate SHA-256 hashes |
| Batch downloader dry-run (all 15 batches) | `node scripts/sketchfab-batch-downloader.mjs --all-batches --concurrency=1 --dry-run` | **PASS** — `1,300` pending, `41,839 MB` free, `tokenConfigured: false` |
| Core unit tests | `npm test --workspace=@moon-paati/game-core` | **PASS — 23/23 files, 95/95 tests** (876ms) — includes `sketchfab1500.test.ts` (15 × 100 = 1,500 unique UIDs) |
| Web typecheck | `npm run typecheck --workspace=@moon-paati/web` | **PASS (exit 0)** |
| Game-server tests | `npm test --workspace=@moon-paati/game-server` | **PASS — 4/4 files, 5/5 tests** (367ms) |
| Production build | `npm run build --workspace=@moon-paati/web` | **PASS — 30/30 static pages** (`/assets`: `3.78 kB` / `196 kB`, `/earth`: `41.3 kB` / `484 kB`) |
| Playwright E2E & visual | `npx playwright test --reporter=list` | **PASS — 11/11 tests** (12.8s) across `390×844`, `844×390`, `768×1024`, and `1440×900` |
