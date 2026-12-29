# Phase 13T — Batch Download Report (Updated)

## Live Summary
- **Total unique curated UIDs:** `1,500 / 1,500` (`15 × 100`, `0` duplicates)
- **Total real GLBs downloaded & verified:** **`363 / 1,500`** (`+226` new in Batches 3, 4 & partial Batch 5!)
- **Valid binary glTF 2.0:** **`363 / 363` (`100%`)**, **`0` invalid**, **`0` duplicate SHA-256 hashes**
- **Total downloaded storage:** **`4,946.4 MB` (`4.83 GB`)** (`38 GiB` free disk remaining)
- **Rate-limited (`HTTP 429`):** **`101`**
- **Other failed:** **`0`**
- **Pending:** **`1,036`**

## Breakdown by Batch
| Batch | Target | Downloaded | Rate-Limited (429) | Pending |
|---|---:|---:|---:|---:|
| Batch 01 | 100 | **83** | 17 | 0 |
| Batch 02 | 100 | **54** | 46 | 0 |
| Batch 03 | 100 | **96** | 4 | 0 |
| Batch 04 | 100 | **93** | 7 | 0 |
| Batch 05 | 100 | **37** | 27 | 36 |
| Batches 06–15 | 1,000 | **0** | 0 | 1,000 |
| **TOTAL** | **1,500** | **363** | **101** | **1,036** |

## Resume Command (after Sketchfab rate-limit reset)
```bash
set -a && source apps/web/.env && set +a
node scripts/sketchfab-batch-downloader.mjs --batch=5 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --batch=6 --concurrency=1
# ... continue through --batch=15, then retry HTTP 429 entries:
node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
```
