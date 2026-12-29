# Phase 13W — Asset Optimization Report

## Raw Histogram (`1,036` GLBs — `15.69 GB` Total)
| Size Bucket | Count | Total MB |
|---|---:|---:|
| `<= 0.5 MB` | 59 | 9.2 MB |
| `0.5–1.0 MB` | 34 | 25.6 MB |
| `1–2 MB` | 73 | 112.8 MB |
| `2–5 MB` | 236 | 829.6 MB |
| `5–20 MB` | 456 | 4,569.5 MB |
| `20–100 MB` | 155 | 6,525.0 MB |
| `> 100 MB` | 23 | 3,991.9 MB |

## Real Measured Blender 5.3.0 Optimization (`blender/scripts/optimize_sketchfab_batch_13w.py`)
| Asset | Raw KB | Optimized KB | Reduction | Triangles | Textures Resized |
|---|---:|---:|---:|---:|---:|
| `sf_geological_rocks_029.glb` | 4,091.8 | **1,304.3** | **-68.1%** | 123,904 → 55,756 | 1 (512px) |
| `sf_rare_resources_crystals_013.glb` | 4,061.1 | **1,631.0** | **-59.8%** | 50,381 → 22,670 | 3 (512px) |
| `sf_houses_shops_village_019.glb` | 3,994.6 | **1,221.6** | **-69.4%** | 1,119 → 503 | 3 (512px) |

All original raw files remain untouched in `apps/web/public/models/sketchfab/`.
