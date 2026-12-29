# PHASE 13D — GEOGRAPHIC ATTRIBUTION & DATA PIPELINE

## Source Dataset
- **Dataset:** Natural Earth `10m Admin 1 – States, Provinces` (`ne_10m_admin_1_states_provinces.geojson`)
- **Publisher:** Natural Earth (`https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/`)
- **Mirror Used:** `nvkelso/natural-earth-vector` GitHub repository (raw GeoJSON)
- **License:** Public Domain (CC0)
- **Coverage:** All **36 Indian States & Union Territories** (28 States + 8 UTs), mapped 1:1 to the preserved `INDIA_REGIONS_36` IDs.

## ISO 3166-2 → Preserved Region ID Mapping
Four ISO 3166-2 codes were mapped to preserve existing `INDIA_REGIONS_36` IDs without renaming:
- `IN-UT` → `uk` (Uttarakhand)
- `IN-OR` → `od` (Odisha)
- `IN-DH` → `dn` (Dadra and Nagar Haveli and Daman and Diu)
- `IN-CT` → `cg` (Chhattisgarh)

All other 32 codes match identically in lowercase.

## Conversion Pipeline
- Script: `scripts/geo/convert_natural_earth_india.mjs`
- Projection: Uniform equirectangular fit into SVG `viewBox="0 0 100 100"` (lon `[68.143, 97.362]`, lat `[6.746, 35.495]`).
- Simplification: Douglas-Peucker (`tol = 0.32` for states, `0.05` for small UTs: `ch`, `dl`, `py`, `dn`, `ga`, `ld`).
- Output: `packages/game-core/src/indiaBordersData.ts` (**16.8 KB**, offline-ready, zero runtime fetch).
- Raw 40.7 MB global GeoJSON was deleted immediately after conversion.

## Disclaimer
The SVG borders rendered in `/earth` are simplified offline **game navigation visualizations** derived from Natural Earth Public Domain data. They are **not** survey-grade or legally authoritative administrative boundaries. No Google Earth or Google Maps imagery/geometry was scraped or bundled.
