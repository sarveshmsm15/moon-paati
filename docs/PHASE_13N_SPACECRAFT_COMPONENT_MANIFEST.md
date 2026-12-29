# PHASE 13N — EXACT 500-COMPONENT SPACECRAFT MANIFEST

> **Arithmetic Note (Transparent Correction):** The original draft table (`80+50+55+40+45+40+35+30+35+25+25+15`) summed to **475** (25 units short of 500). Five categories (`carbon_panels`, `solar_modules`, `nav_sensors`, `life_support_filters`, `comms_antennas`) were adjusted by **+5 each** so the manifest, all 36 regional quotas, and all 7 assembly stages sum to **EXACTLY 500**.

| Component ID | Component Name | Required Qty | Assembly Stage |
|---|---|---:|---|
| `alloy_plates` | Structural Alloy Plates | 80 | Stage 1 — Primary Structural Frame |
| `titanium_fasteners` | Titanium Fasteners | 50 | Stage 1 — Primary Structural Frame |
| `al_li_frames` | Aluminium-Lithium Frame Segments | 55 | Stage 1 — Primary Structural Frame |
| `carbon_panels` | Carbon-Composite Panels | 45 | Stage 2 — Outer Hull & Thermal Shield |
| `thermal_tiles` | Thermal Shield Tiles | 35 | Stage 2 — Outer Hull & Thermal Shield |
| `copper_cables` | Copper Power Cable Coils | 45 | Stage 3 (20) & Stage 4 (25) |
| `solar_modules` | Solar Cell Modules | 45 | Stage 4 — Power System & Solar Arrays |
| `guidance_circuits` | Guidance Circuit Modules | 35 | Stage 5 — Guidance, Sensors & Comms |
| `nav_sensors` | Navigation Sensor Units | 35 | Stage 5 — Guidance, Sensors & Comms |
| `comms_antennas` | Communication Antenna Modules | 20 | Stage 5 — Guidance, Sensors & Comms |
| `life_support_filters` | Life-Support Filter Cartridges | 30 | Stage 6 — Crew Life Support |
| `landing_gear` | Landing Gear Assemblies | 25 | Stage 7 — Landing System |
| **TOTAL** | **12 Fictional Categories** | **500** | **7 Progressive Stages (500)** |

## Accounting Invariant (Unit-Tested)
`totalCollected === sum(carried) + sum(deposited) + sum(consumed)`
Verified across all **72 regional sites → Dr. Mitu HQ deposit → 7 assembly stages** in `packages/game-core/src/phase13n.test.ts`.
