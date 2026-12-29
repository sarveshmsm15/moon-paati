# Phase 13V — Asset Performance Report

- **Central Quality Budgets (`packages/game-core/src/gameAssetRegistry.ts`):**
  - `low`: 120 draw calls / 128 MB texture / 6 promoted active
  - `medium`: 240 draw calls / 256 MB texture / 12 promoted active
  - `high`: 420 draw calls / 512 MB texture / 24 promoted active
  - `ultra`: 650 draw calls / 768 MB texture / 42 promoted active
- **Environment Streaming Budgets:** `earth` (28), `moon` (32), `launch` (18), `hq` (22), `interiors` (16).
- **Zero bulk loading:** All 1,036 raw GLBs stay gitignored locally; only 42 compact promoted GLBs (`6.68 MB` total) are bundled for GitHub Pages.
