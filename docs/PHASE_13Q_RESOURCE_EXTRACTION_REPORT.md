# Phase 13Q — Resource Extraction Report

## Architecture
- **12 Extraction Methods (`EXTRACTION_METHODS_12`)**: Geological Scanning, Surface Mining, Rock Breaking, Metal Detection, Crystal Extraction, Fossil Excavation, Underground Exploration, Equipment-Based Collection, Laboratory Sample Collection, Salvage Recovery, Environmental Surveying, and Rare-Material Recovery.
- **72/72 Resource Sites Mapped (`RESOURCE_SITE_EXTRACTION_MAP`)**: Every existing `ResourceSiteDef` in `REGIONAL_EXPEDITIONS_36` maps deterministically to a method, minigame kind, target frequency band, and target count.
- **4 Reusable Minigames (`ExtractionMinigameModal.tsx`)**:
  1. `scanner_alignment` — Slider frequency lock into target ±7 Hz band (3 attempts).
  2. `signal_detection` — Survey beacon triangulation tap grid.
  3. `precision_fracture` — Node-by-node surface seam/clamp targeting.
  4. `calibration_sequence` — Ordered 4-step diagnostic checklist (3 attempts).

## Accounting & Integrity Guarantees
- Failed or cancelled extractions return `{ ok: false, awarded: undefined }` and grant **0** components.
- Passed extractions delegate to `collectResourceSite()` (`phase13n.ts`) enforcing:
  - Duplicate collection blocking.
  - Exact **500-unit** manifest sum across all 72 sites.
  - `collected = carried + deposited + consumed`.
  - Clean persistence & reload migration via `migratePersistedExpedition()`.
