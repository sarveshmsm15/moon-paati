# Phase 13S — Download Report

## Authentication & Disk Check
- Sketchfab API authentication (`GET /v3/me`): **`200 OK`** (`account: basic`).
- Free disk space: **`41 GiB`** remaining after Batch 1 & 2 downloads (`44 GiB` start).
- Token hygiene: Token was **never** written to any file, manifest, log, frontend code, or Git commit. **Recommendation:** Rotate/regenerate your Sketchfab API token in account settings since it was pasted in chat.

## Real Batch Download Results
| Status | Count | Notes |
|---|---:|---|
| **Downloaded & Verified GLB 2.0** | **137** | Saved locally in `apps/web/public/models/sketchfab/*.glb` (`2,083.24 MB`) |
| **Failed — HTTP `429` (`RATE_LIMITED`)** | **63** | Temporary Sketchfab API rate limit on `basic` account (0 auth errors, 0 broken UIDs) |
| **Pending (Batches 3 & 4)** | **200** | Cleanly resumable via `--retry-failed` once rate limit resets |
| **Total Curated Manifest** | **400** | All unique CC0 / CC-BY UIDs |

## Resume Command (after Sketchfab rate-limit reset)
```bash
export SKETCHFAB_API_TOKEN="<your-rotated-token>"
node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
```
*(Added `--retry-failed` support to `scripts/sketchfab-batch-downloader.mjs`.)*
