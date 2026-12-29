# PHASE 13C — GEOGRAPHIC ATTRIBUTION & LIMITATIONS

## Status of Natural Earth Dataset
- **Candidate Dataset:** Natural Earth `10m Admin 1 – States, Provinces` (`https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/`), described by Natural Earth as **Public Domain (CC0)**.
- **Download Note:** External Natural Earth shapefile/GeoJSON archives were **not downloaded into this repository** in this automated pass; therefore, `INDIA_STATE_BORDER_PATHS` in `packages/game-core/src/phase13c.ts` contains **generalized cartographic visualization polygons** aligned to the existing `0..100` `INDIA_REGIONS_36` map coordinates rather than raw Natural Earth `ne_10m_admin_1_states_provinces` vertices.

## Coverage & Region Preservation
- All **36 existing State & Union Territory IDs** (28 States + 8 UTs) in `INDIA_REGIONS_36` are preserved without renaming or removal.
- Each region ID maps cleanly to an SVG border path in `INDIA_STATE_BORDER_PATHS` and highlights interactively on selection.

## Cartographic Disclaimer
- The SVG paths rendered in `/earth` are **generalized game-navigation visualizations only** — they are **not** survey-grade, official, or legally authoritative administrative boundaries.
- Do not present them as legal land records. No Google Earth or Google Maps imagery/geometry was scraped or bundled.

## Upgrade Path
- When a verified offline `ne_10m_admin_1_states_provinces.geojson` (Public Domain) file is placed locally in the workspace, a Node/Python conversion script can replace `INDIA_STATE_BORDER_PATHS` directly while preserving the exact 36 region IDs and `viewBox="0 0 100 100"` projection.
