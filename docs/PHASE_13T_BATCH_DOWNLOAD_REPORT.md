# Phase 13T — Batch Download Report (Updated)

## Live Summary
- **Total unique curated UIDs:** `1,500 / 1,500` (`15 × 100`, `0` duplicates)
- **Total real GLBs downloaded & verified:** **`600 / 1,500`** (`+237` new in Batches 6, 7 & partial Batch 8!)
- **Valid binary glTF 2.0:** **`600 / 600` (`100%`)**, **`0` invalid**, **`0` duplicate SHA-256 hashes**
- **Total downloaded storage:** **`8,538.61 MB` (`8.34 GB`)** (`34 GiB` free disk remaining)
- **Rate-limited (`HTTP 429`):** **`156`**
- **Other failed:** **`0`**
- **Pending:** **`744`**

## Breakdown by Batch
| Batch | Target | Downloaded | Rate-Limited (429) | Pending |
|---|---:|---:|---:|---:|
| Batch 01 | 100 | **83** | 17 | 0 |
| Batch 02 | 100 | **54** | 46 | 0 |
| Batch 03 | 100 | **96** | 4 | 0 |
| Batch 04 | 100 | **93** | 7 | 0 |
| Batch 05 | 100 | **37** | 56 | 7 |
| Batch 06 | 100 | **97** | 3 | 0 |
| Batch 07 | 100 | **98** | 2 | 0 |
| Batch 08 | 100 | **42** | 21 | 37 |
| Batches 09–15 | 700 | **0** | 0 | 700 |
| **TOTAL** | **1,500** | **600** | **156** | **744** |

## Resume Command (after Sketchfab HTTP 429 rate-limit reset)
```bash
set -a && source apps/web/.env && set +a
node scripts/sketchfab-batch-downloader.mjs --batch=8 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --batch=9 --concurrency=1
# ... continue through --batch=15, then retry all 156 HTTP 429 entries:
node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
```
