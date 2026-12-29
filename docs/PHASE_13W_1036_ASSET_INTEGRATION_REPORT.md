# Phase 13W — 1,036 Asset Integration Report

Exact disk-verified breakdown of all **1,036 / 1,036** downloaded Sketchfab GLBs (`apps/web/public/assets/sketchfab/phase13w_full_1036_runtime_map.json`):

| Environment | Total Mapped | Promoted to GitHub Pages |
|---|---:|---:|
| `earth` | **566** | **37** |
| `moon` | **161** | **23** |
| `hq` | **116** | **12** |
| `interiors` | **98** | **14** |
| `launch` | **95** | **10** |
| **TOTAL** | **1,036** | **96** (`38.88 MB`) |

**Honest Constraint:** GitHub Pages enforces a **1 GB** published site limit and GitHub enforces **100 MB/file**. Shipping all `15.69 GB` of raw unoptimized GLBs inside ordinary Git/GitHub Pages is impossible; `917` mid/large files remain queued for Blender decimation (`blender/scripts/optimize_sketchfab_batch_13w.py`), and `23` files exceed `100 MB` raw and require full rebuilds or external free CDN storage before web deployment.
