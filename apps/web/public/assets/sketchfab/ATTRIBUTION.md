# Sketchfab Asset Attribution & Licensing Policy

All previously bundled models in `apps/web/public/models/` (823 verified `.glb` files) are tracked in:
- `apps/web/public/assets/asset-attributions.json`
- `apps/web/public/assets/asset-manifest.json`
- `apps/web/public/assets/sketchfab/local_glb_validation.json`

## New Batch Acquisitions in Phase 13Q-ASSET
- **0 new Sketchfab models downloaded** during this run due to:
  1. `SKETCHFAB_API_TOKEN` not configured in environment.
  2. Host disk free space at **1.0 GiB (100% capacity)** — safety floor enforced by `scripts/sketchfab-batch-downloader.mjs`.

## Licensing Policy for Future Batch Downloads
- Preferred: **CC0** and **CC BY 4.0** (with creator attribution preserved here and in `asset-attributions.json`).
- Excluded without explicit review/approval: **CC BY-NC**, **CC BY-ND**, Editorial-only, paid/restricted assets.
