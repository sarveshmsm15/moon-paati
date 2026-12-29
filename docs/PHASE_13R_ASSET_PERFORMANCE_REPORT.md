# Phase 13R — Asset Performance Report

- **No bulk loading:** Neither the 400 curated Sketchfab models nor all 1,120 procedural variants are loaded simultaneously at startup.
- **Minimal draw-call overhead:** `ProceduralRegionalProps` adds lightweight region-scoped primitive groups (rock outcrops, 6 street lamps, 4 crystal clusters) with zero extra network fetches or texture allocations.
- **Disk safety floor:** `scripts/sketchfab-batch-downloader.mjs` enforces a **`5 GB`** free-disk safety floor (`44 GiB` verified available).
- **Existing local GLB footprint:** `345.5 MB` across `823` validated GLB 2.0 files (`4` heavy files over `5 MB` remain tracked in `local_glb_validation.json`).
