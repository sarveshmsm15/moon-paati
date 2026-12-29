# Phase 13Q-ASSET — Failed & Blocked Downloads Log

## Batch Status
- **Attempted network downloads:** `0` (stopped before network calls by dry-run / safety checks).
- **Failure / Blocker 1 — Missing Authentication:** `SKETCHFAB_API_TOKEN` environment variable is unset. Set an authorized Sketchfab API token before running downloads.
- **Failure / Blocker 2 — Low Host Disk Space:** Free disk space is **`1.0 GiB` (100% capacity)**. `scripts/sketchfab-batch-downloader.mjs` enforces a `500 MB` free-space safety floor. Free at least 10 GB before running a 250–300 model batch.

## Recovery Command (once unblocked)
```bash
node scripts/sketchfab-batch-downloader.mjs --dry-run
SKETCHFAB_API_TOKEN=<your_token> node scripts/sketchfab-batch-downloader.mjs --concurrency=2
node scripts/sketchfab-asset-validator.mjs
```
