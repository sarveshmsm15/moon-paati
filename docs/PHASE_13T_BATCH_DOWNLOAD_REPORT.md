# Phase 13T — Batch Download Report

Generated from `apps/web/public/assets/sketchfab/phase13t_batch_status.json`:
- **Batches 01–02:** Previously executed in Phase 13S → **`137` downloaded & validated**, **`63` HTTP 429 (`RATE_LIMITED`)**.
- **Batches 03–15:** Newly populated / preserved at **`100` unique UIDs each** (`1,300` pending).
- **New network downloads executed in Phase 13T:** **`0`** (waiting for a newly rotated `SKETCHFAB_API_TOKEN` configured locally — old exposed token was NOT reused).

## Resume Command (with rotated token configured locally)
```bash
export SKETCHFAB_API_TOKEN="<your-rotated-token>"
node scripts/sketchfab-batch-downloader.mjs --batch=1 --retry-failed --concurrency=1
# Continue sequentially through --batch=15
node scripts/validate-sketchfab-1500.mjs
```
