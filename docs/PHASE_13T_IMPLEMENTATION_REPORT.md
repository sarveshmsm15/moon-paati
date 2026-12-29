# Phase 13T — Implementation Report

## Baseline Verified
- Starting commit: `b2d9673` (Phase 13S) on `main`.
- Existing Sketchfab GLBs preserved: **137** valid GLB 2.0 files (`2,083.24 MB`).
- Free disk space: **`41 GiB`** (`81%` capacity).
- `SKETCHFAB_API_TOKEN`: **Not configured** in this shell (old exposed token was intentionally NOT reused).

## Delivered in Phase 13T
1. **1,500-Model Manifest (`apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json`)**:
   - Preserved all **400** original UIDs and download statuses across **Batches 1–4**.
   - Curated **1,100** additional real, unique, downloadable CC0/CC-BY Sketchfab UIDs via Sketchfab's official public Data API (`scripts/curate-sketchfab-1500.mjs`) across **Batches 5–15**.
   - Verified: **`1,500` total entries, `1,500` unique UIDs, `15` batches × `100` exact UIDs, `0` duplicates**.
2. **Upgraded Resumable Downloader (`scripts/sketchfab-batch-downloader.mjs`)**:
   - Supports `--batch=1..15`, `--all-batches`, `--retry-failed`, `--dry-run`, `--concurrency=1..4` (default `1`).
   - Honours `Retry-After`, stops gracefully on `401/403` or `3` consecutive HTTP `429`s, uses atomic `.part` → rename, skips already-valid GLBs, and enforces the **`5 GB` free-disk safety floor**.
3. **Full Validator & Attribution Generator (`scripts/validate-sketchfab-1500.mjs`)**:
   - Generates `phase13t_downloaded_validation.json`, `phase13t_batch_status.json`, `phase13t_asset_category_summary.json`, and `apps/web/public/models/sketchfab/ATTRIBUTION.md`.
   - Includes **SHA-256 duplicate hash checking** (`0` duplicate hashes across all 137 downloads).
4. **Live `/assets` Gallery (`apps/web/src/app/assets/page.tsx`)**:
   - Reads real JSON directly from `phase13t_batch_status.json` and `phase13t_asset_category_summary.json` with separate counters (`823` bundled GLBs, `1,120` procedural defs, `137 / 1,500` Sketchfab downloaded, `63` HTTP 429, `1,300` pending) and a live **15-batch progress grid**.
5. **Unit Tests (`packages/game-core/src/sketchfab1500.test.ts`)**: Verifies 1,500 unique UIDs, 15 batches × 100, and valid batch status JSON.
