# Phase 13T — Batch Download Report (Updated)

## Live Summary
- **Total unique curated UIDs:** `1,500 / 1,500` (`15 × 100`, `0` duplicates)
- **Total real GLBs downloaded & verified:** **`836 / 1,500`** (`+236` new in remaining Batch 8, Batch 9, Batch 10 & partial Batch 11!)
- **Valid binary glTF 2.0:** **`836 / 836` (`100%`)**, **`0` invalid**, **`0` duplicate SHA-256 hashes**
- **Total downloaded storage:** **`12,921.28 MB` (`12.62 GB`)** (`30 GiB` free disk remaining)
- **Rate-limited (`HTTP 429`):** **`222`**
- **Other failed:** **`0`**
- **Pending:** **`442`**
- **Embedded animations:** **`76`**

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
| Batch 08 | 100 | **79** | 21 | 0 |
| Batch 09 | 100 | **98** | 2 | 0 |
| Batch 10 | 100 | **95** | 5 | 0 |
| Batch 11 | 100 | **6** | 59 | 35 |
| Batches 12–15 | 400 | **0** | 0 | 400 |
| **TOTAL** | **1,500** | **836** | **222** | **442** |

## Resume Command (after Sketchfab HTTP 429 rate-limit reset or token rotation)
```bash
set -a && source apps/web/.env && set +a
node scripts/sketchfab-batch-downloader.mjs --batch=11 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --batch=12 --concurrency=1
# ... continue through --batch=15, then retry all 222 HTTP 429 entries:
node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
```
