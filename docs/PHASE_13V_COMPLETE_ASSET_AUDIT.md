# Phase 13V — Complete Asset Audit

Verified directly from disk at commit `d1fbb3c`:
- **Existing bundled GLBs (`apps/web/public/models/*.glb`):** **823** (`345.5 MB`, `124` animations, `0` invalid)
- **Original procedural Three.js definitions (`proceduralThreeAssets.ts`):** **1,120**
- **Curated Sketchfab CC0/CC-BY UIDs:** **1,500** (`15 × 100`, `0` duplicates)
- **Downloaded & validated raw Sketchfab GLBs (`apps/web/public/models/sketchfab/*.glb`):** **1,036** (`15.69 GB` local, `0` invalid, `0` duplicate SHA-256, `120` animations)
- **Promoted compact GLBs deployed to Git & GitHub Pages (`apps/web/public/models/promoted/*.glb`):** **42** (`6.68 MB` summed, `7.5 MB` on disk)

## 100% Accounting of All 1,036 Downloaded Sketchfab GLBs (`phase13v_asset_ledger.json`)
| Classification | Count | Reason |
|---|---:|---|
| `integrated_in_environment` | **42** | Promoted live into `/models/promoted/` and mounted via `PromotedSketchfabCluster` |
| `interactive_gameplay_object` | **16** | Compact `<= 1.2 MB` collectible/resource pool asset |
| `mission_or_spawn_pool` | **20** | Compact `<= 1.2 MB` entity/spawn pool asset |
| `reusable_decorative` | **27** | Compact `<= 1.2 MB` environmental prop ready for placement |
| `reserved_pending_optimization` | **908** | Raw `> 1.2 MB` GLBs queued for Blender decimation/texture bake |
| `rejected` | **23** | Oversized raw `> 100 MB` files unsuitable for browser delivery |
| **TOTAL** | **1,036** | **0 unaccounted** |
