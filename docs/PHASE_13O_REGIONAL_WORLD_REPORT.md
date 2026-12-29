# Phase 13O — Regional World Report

## Overview
Phase 13O replaces the previous 3-way regional fallback (`desert` / `himalaya` / `backwater` / generic green) in `RegionalIndiaScene` with `REGIONAL_ENVIRONMENT_PROFILES_36` covering all **36** Indian States and Union Territories (`INDIA_REGIONS_36`).

## Ten Terrain Archetypes
| Archetype | Example Regions | Sky / Fog / Ground / Accent | Visual Landmarks |
|---|---|---|---|
| `coastal` | GA, PY, AP, OD, DN | `#38bdf8` / `#bae6fd` / `#d6b87c` / `#0284c7` | Coastal water plane, palm trees |
| `mountain` | HP, JK, UK, AR, NL | `#60a5fa` / `#dbeafe` / `#4b6b52` / `#64748b` | Twin ridge cones, maple vegetation |
| `desert` | RJ, GJ | `#fbbf24` / `#fde68a` / `#d4a373` / `#b45309` | Sandstone outcrop blocks, warm sky |
| `backwater` | KL | `#22d3ee` / `#cffafe` / `#2e6f40` / `#0369a1` | Water channel, waterfall prop, lush green |
| `tea_hills` | AS, ML, MN, MZ | `#7dd3fc` / `#e0f2fe` / `#3a7d44` / `#14532d` | Rolling terraced hill cylinders |
| `high_altitude` | LA, SK | `#3b82f6` / `#bfdbfe` / `#9c8f7d` / `#e2e8f0` | Cold-desert peaks & rocky ground |
| `plateau` | KA, TG, MP, CG, JH | `#67e8f9` / `#cbd5e1` / `#7c6a56` / `#475569` | Granite plateau palette |
| `river_plains` | WB, BR, UP, PB, HR, TR | `#7dd3fc` / `#e2e8f0` / `#4d7c47` / `#0284c7` | Fertile plains palette |
| `island` | AN, LD | `#06b6d4` / `#a5f3fc` / `#e5c88e` / `#0ea5e9` | Coral beach & turquoise lagoon |
| `urban_heritage` | TN, DL, CH, MH | `#60a5fa` / `#dbeafe` / `#576574` / `#f59e0b` | Avenue stone & heritage accents |

## Limitations
- Regional 3D scenes continue to share a lightweight modular road-crossroads layout for fast loading and mobile performance; dedicated handcrafted city blocks per non-Chennai state remain future work.
