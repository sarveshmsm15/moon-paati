# Phase 13T — Batch Download Report (Updated)

## Live Summary
- **Total unique curated UIDs:** `1,500 / 1,500` (`15 × 100`, `0` duplicates)
- **Total real GLBs downloaded & verified:** **`1,036 / 1,500`** (`+200` new in remaining Batch 11, Batch 12 & partial Batch 13!)
- **Valid binary glTF 2.0:** **`1,036 / 1,036` (`100%`)**, **`0` invalid**, **`0` duplicate SHA-256 hashes**
- **Total raw downloaded storage:** **`16,063.65 MB` (`15.69 GB`)** (`27 GiB` free disk remaining)
- **Promoted live into Git & GitHub Pages (Earth, Moon & Launch):** **`42` compact CC0/CC-BY GLBs (`6.68 MB` total)** inside `apps/web/public/models/promoted/`
- **Rate-limited (`HTTP 429`):** **`251`**
- **Other failed:** **`0`**
- **Pending:** **`213`** (`7` in Batch 5, `6` in Batch 13, `200` in Batches 14–15)
- **Embedded animations:** **`120`**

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
| Batch 11 | 100 | **36** | 64 | 0 |
| Batch 12 | 100 | **94** | 6 | 0 |
| Batch 13 | 100 | **76** | 18 | 6 |
| Batch 14 | 100 | **0** | 0 | 100 |
| Batch 15 | 100 | **0** | 0 | 100 |
| **TOTAL** | **1,500** | **1,036** | **251** | **213** |

## Resume Command (after Sketchfab HTTP 429 reset or token rotation)
```bash
set -a && source apps/web/.env && set +a
node scripts/sketchfab-batch-downloader.mjs --batch=13 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --batch=14 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --batch=15 --concurrency=1
node scripts/sketchfab-batch-downloader.mjs --retry-failed --concurrency=1
```
