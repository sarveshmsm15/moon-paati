# Phase 13R — Attribution and Licence Report

- All **400** newly curated Sketchfab manifest entries were filtered to **`cc0`** and **`by`** (CC BY) via Sketchfab's official public Data API (`https://api.sketchfab.com/v3/search`).
- Every entry in `apps/web/public/assets/sketchfab/sketchfab_asset_manifest.json` records `modelName`, `sketchfabUid`, `originalModelUrl`, `creator`, `license`, and pre-formatted `attribution` string.
- No CC BY-NC, CC BY-ND, editorial-only, or paid assets were added.
- Existing **823** local GLB files remain tracked in `apps/web/public/assets/asset-attributions.json`.
- Zero API tokens or credentials are stored in source, manifest, logs, or docs.
