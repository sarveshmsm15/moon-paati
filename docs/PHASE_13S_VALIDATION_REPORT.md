# Phase 13S — Validation Report

## Newly Downloaded Sketchfab GLBs (`apps/web/public/assets/sketchfab/phase13s_downloaded_validation.json`)
- **Total files checked:** **137**
- **Valid binary glTF 2.0:** **137 / 137 (`100%`)**
- **Invalid / corrupted:** **0**
- **Total raw size:** **`2,083.24 MB` (`2.08 GB`)**
- **Files over `5 MB`:** **88** (require Blender/glTF-Transform optimisation before browser deployment)
- **Total embedded animations:** **2**

## Largest Raw Downloads (Require Optimisation Before Bundling)
| File | Raw Size | Meshes | Anims |
|---|---:|---:|---:|
| `sf_industrial_mining_017.glb` | 223.03 MB | 31 | 0 |
| `sf_industrial_mining_003.glb` | 178.96 MB | 122 | 0 |
| `sf_industrial_mining_004.glb` | 106.07 MB | 38 | 0 |
| `sf_research_labs_011.glb` | 87.43 MB | 25 | 0 |
| `sf_geological_rocks_004.glb` | 74.76 MB | 33 | 1 |
| `sf_indian_regional_buildings_007.glb` | 57.31 MB | 24 | 0 |

*Because these raw downloads exceed GitHub's 100 MB/file limit (`2.08 GB` total), `apps/web/public/models/sketchfab/*.glb` is gitignored so they remain safely on local disk for Blender optimisation before promotion.*
