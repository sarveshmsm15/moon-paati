# Phase 13W — Performance Report

- Total promoted production GLB size: **`38.88 MB`** (`96` files — keeping total GitHub Pages footprint comfortably under GitHub's `1 GB` limit).
- Each `<PromotedSketchfabCluster>` caps concurrent mounts (`limit: 4..8`), preventing bulk memory spikes.
- `dt` clamped to `<= 0.05s` inside `stepVerticalPhysics()` for deterministic physics on low-FPS mobile devices.
