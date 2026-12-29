# Phase 13R — Procedural Three.js Report

## 1,120 Unique Procedural Asset Definitions (`packages/game-core/src/proceduralThreeAssets.ts`)
| Domain | Unique Variants | Geometry Recipes |
|---|---:|---|
| `buildings_structures` | **220** | `house_block`, `shop_front`, `shed_industrial`, `lab_module`, `tower_beacon` |
| `rocks_geology` | **200** | `boulder_layered`, `cliff_slab`, `ore_outcrop` |
| `trees_vegetation` | **220** | `tree_canopy`, `pine_cone`, `palm_crown`, `bush_cluster`, `crop_row` |
| `street_infrastructure` | **180** | `street_lamp`, `barrier_block`, `utility_pole`, `bench_slat`, `sign_board`, `water_tank` |
| `minerals_resources` | **140** | `crystal_cluster`, `ore_outcrop`, `crate_stack` |
| `space_research_equipment` | **160** | `dish_parabolic`, `console_frame`, `robotic_arm`, `cargo_pod`, `solar_array`, `tower_beacon` |
| **TOTAL** | **1,120** | Every ID unique (`proc_*_001..N`), parameterized dimensions/colors/PBR/LOD/collision |

## Live In-World Renderer
- `apps/web/src/components/earth/ProceduralRegionalProps.tsx` mounted inside `RegionalIndiaScene` (`EarthWorldScene.tsx`), rendering archetype-matched rock outcrops, road-shoulder street lamps, and softly rotating emissive mineral crystal clusters beside the two resource depot compounds.
