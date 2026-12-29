# Phase 13R — Sketchfab 400 Asset Report

## Acquisition & Curation Counts
All **400** entries in `apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json` were fetched directly from Sketchfab's official public Data API (`https://api.sketchfab.com/v3/search?downloadable=true&licenses=cc0|by`).

| Category | Curated / Target | Batch |
|---|---:|---|
| `indian_regional_buildings` | 45 / 45 | 1 |
| `houses_shops_village` | 30 / 30 | 1 |
| `research_labs` | 20 / 20 | 1 |
| `industrial_mining` | 30 / 30 | 1–2 |
| `geological_rocks` | 30 / 30 | 2 |
| `trees_vegetation` | 45 / 45 | 2 |
| `indian_props` | 30 / 30 | 2–3 |
| `vehicles` | 25 / 25 | 3 |
| `wildlife_birds` | 25 / 25 | 3 |
| `spacecraft_astronaut` | 25 / 25 | 3–4 |
| `scientific_instruments` | 20 / 20 | 4 |
| `furniture_interiors` | 20 / 20 | 4 |
| `bridges_roads_infra` | 15 / 15 | 4 |
| `rare_resources_crystals` | 20 / 20 | 4 |
| `exploration_misc` | 20 / 20 | 4 |
| **TOTAL** | **400 / 400** | **1–4** |

## Download Status
- **Downloaded & extracted:** **`0 / 400`** — `SKETCHFAB_API_TOKEN` is not configured in the shell environment or `apps/web/.env`.
- **Disk space verified:** **`44 GiB` free** (`5 GB` safety floor enforced by downloader).

## Execute the 4 Batches Once Token Is Exported
```bash
export SKETCHFAB_API_TOKEN=<your_token>
node scripts/sketchfab-batch-downloader.mjs --batch=1 --concurrency=2
node scripts/sketchfab-batch-downloader.mjs --batch=2 --concurrency=2
node scripts/sketchfab-batch-downloader.mjs --batch=3 --concurrency=2
node scripts/sketchfab-batch-downloader.mjs --batch=4 --concurrency=2
node scripts/sketchfab-asset-validator.mjs
```
