# PHASE 13E — LIVING INDIAN CITY & DYNAMIC OPEN-WORLD SIMULATION REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `8d79e72` (Phase 13D)

---

## 1. Summary
Phase 13E transforms Chennai on `/earth` into a dynamic, living Indian city with a continuous **day/night cycle**, **offline Chennai-inspired weather & wet-road simulation**, **scheduled outdoor pedestrians with signal-safe crossings**, an active **Anna Salai city bus route**, **time-based Indian businesses**, **procedural WebAudio environmental ambience**, **optional dynamic missions**, **persistent simulation state (`moonpaati_city_sim_v1`)**, and a **developer-only simulation debug panel**.

## 2. World Clock & Day/Night Lighting
- Implemented in `packages/game-core/src/phase13e.ts` (`WorldClockState`, `stepWorldClock`, `computeDayNightLighting`).
- Default 480s (8 real min) full day-night cycle with configurable `timeScale`, `paused`, and optional `realTimeMode`.
- Smoothly interpolates sky color, fog near/far/color, sun/moon arc, directional & hemisphere light intensity, star opacity, and automatic streetlight activation (`>= 18:15` or `< 6:15` or heavy rain).

## 3. Weather, Wet Roads & Puddles (Offline)
- 7 Chennai-inspired presets (`clear`, `partly_cloudy`, `overcast`, `light_rain`, `moderate_rain`, `heavy_rain`, `thunderstorm`) with zero external API dependencies.
- Smooth 12s transitions, rising `roadWetness` during rain, gradual drying after rain, realistic non-mirror road roughness (`0.86 → 0.28`), and curated outdoor-only `CHENNAI_RAIN_PUDDLES`.
- Single `THREE.Points` rain particle system scaled by `EffectQuality` (`low: 260`, `medium: 560`, `high: 1000`), automatically defaulting to `low` on mobile (`< 768px`).
- Thunderstorm lightning flashes synchronized with procedural low-pass thunder audio.

## 4. Living Pedestrians & Signal-Safe Crossings
- `OUTDOOR_PEDESTRIANS` integrated with district streaming (`streamedSet`) and `EffectQuality`.
- `getScheduleDensityMultiplier()` adjusts population by time of day (school, mall, residential, bus stop, street) and rainfall.
- `canPedestrianCrossSafely()` reuses Phase 13C `getTrafficSignalState()` so pedestrians wait safely on curbs during opposing green phases.

## 5. Traffic Density & Active City Bus Route
- Reuses Phase 13C `computeTrafficVehicleStep` and `CHENNAI_TRAFFIC_INTERSECTIONS`.
- Added `getTrafficDensityMultiplier()` for rush-hour vs. late-night traffic cadence.
- Added `CityBusRunner` (`ec2_city_bus.glb`) running along `ANNA_SALAI_BUS_STOPS` (Adyar Bus Stop, School Junction Stop, Mylapore Square Stop, Research Park Gate) with smooth stop dwell times and dynamic collider registration.

## 6. Active Indian Businesses & Shops
- `CHENNAI_BUSINESSES` defines 10 fictional Chennai & T. Nagar Mall businesses (chai corner, grocery, 24h pharmacy, evening food stall, silk looms, electronics, apparel, arcade, food court, supermarket).
- `getBusinessState()` computes live `isOpen`, `lightsOn`, `workerActive`, `customerFactor`, and `statusLabel`. Live open-shop count displayed in `/earth` HUD.

## 7. Procedural WebAudio Environmental Ambience
- `apps/web/src/lib/cityAmbience.ts` — zero external copyrighted audio files.
- Respects browser autoplay rules (unlocks on first user gesture).
- Dynamic low-pass traffic bed, bandpass rain hiss (muffled indoors), low-pass thunder burst, zone routing (`resolveAmbienceZone`), persistent `AudioPreferences`, and quick mute toggle in HUD.

## 8. Dynamic Optional Missions
- `DYNAMIC_CITY_MISSIONS` (time, weather, traffic, and location conditions) evaluated via `evaluateMissionEligibility()`.
- Never blocks Rex's main story or LOSH's first-meeting sequence.

## 9. Persistence & Developer Debug Panel
- Saved cleanly to `moonpaati_city_sim_v1` with `migratePersistedCitySim()` (no transient particle states saved; `moonpaati_earth_rex_v1` and `schoolFlags` untouched).
- Developer-only Simulation Debug Panel enabled strictly via `?debug=1` or dev-mode `F9` (hidden in normal gameplay).

## 10. Files Created & Modified
- **Created:** `packages/game-core/src/phase13e.ts`, `packages/game-core/src/phase13e.test.ts`, `apps/web/src/lib/cityAmbience.ts`, `docs/PHASE_13E_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`

## 11. Remaining Limitations & Recommended Phase 13F
- Multiplayer WebSocket clock/weather sync is not yet wired (solo simulation runs locally per client).
- Audio currently uses procedural WebAudio synthesis; licensed regional street ambience recordings can be layered later.
- Recommended Phase 13F: interactive tea-stall/food-court ordering modal, dynamic bus boarding interaction, and multiplayer city-clock broadcast.
