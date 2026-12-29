# Phase 13O — Asset Attribution

## New External Downloads
- **None in Phase 13O.** No new Sketchfab or external 3D models were downloaded during this phase; all 3D characters, vehicles, buildings, and props use the existing verified local GLB library bundled in `apps/web/public/models/` (823 `.glb` files plus 4 in `optimized/`).

## Reused Local Assets in Phase 13O
| Asset Path | Role in Phase 13O | License / Source Record |
|---|---|---|
| `/models/ec5_dr_mitu_sci.glb` | Dr. Mitu (Rex's sister, Spacecraft Programme Director) at Wildarion Research Park | Existing local library (see prior attribution docs) |
| `/models/ec2_craftsman.glb` | Gautham (Personal Assistant to Dr. Mitu) at Wildarion Research Park | Existing local library (see prior attribution docs) |
| `/models/ec5_museum.glb`, `/models/ec3_autumn_house.glb`, `/models/ec4_villa.glb`, `/models/ec5_waterfall.glb`, `/models/ec4_shopping_center.glb`, `/models/ec3_hospital.glb`, `/models/ec2_coffee_shop.glb`, `/models/ec5_clock_tower.glb`, `/models/ec_fountain.glb` | Regional architecture props driven by `REGIONAL_ENVIRONMENT_PROFILES_36` | Existing local library |
| `/models/ec4_maple_tree.glb`, `/models/ec_bamboo.glb`, `/models/ec_palm_tree.glb` | Regional vegetation props | Existing local library |

## Procedural Three.js Geometry Added in Phase 13O
- Animated robotic assembly arm, welding pulse indicator, and pad status beacon pylons inside `SpacecraftAssemblyView.tsx` (100% original procedural Three.js meshes).
- Archetype terrain landmark silhouettes (mountain cones, desert sandstone blocks, tea-hill terraces, coastal water plane) inside `RegionalIndiaScene` (100% original procedural Three.js meshes).
