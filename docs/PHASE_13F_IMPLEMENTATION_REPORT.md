# PHASE 13F — INTERACTIVE INDIAN CITY ACTIVITIES & MULTIPLAYER SYNCHRONISATION REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `93cbe7c` (Phase 13E)

---

## 1. Summary
Phase 13F turns the living Chennai world into an interactive, server-authoritative multiplayer Indian city featuring **data-driven tea stalls & T. Nagar Mall food court ordering**, **food court seat occupancy**, **a playable Anna Salai city bus boarding & passenger system**, **authoritative WebSocket world synchronization**, and **persistent solo activity progress (`moonpaati_city_activities_v1`)**.

## 2. Tea Stalls & T. Nagar Mall Food Court (`phase13f.ts`)
- 6 fictional vendors (`CITY_VENDORS`): Adyar Degree Chai Corner, Marina Chaat & Dosa Cart, Dosa Corner, South Indian Meals, Snack House, and Juice Station.
- 20 data-driven fictional products (`CITY_MENU_ITEMS`) with catalog-enforced pricing, prep times, and quantity caps.
- Authoritative lifecycle: `createCityFoodOrder()` (server-computed total, business open/closed check, `requestId` deduplication, queue cap `12`) → `advanceCityOrders()` → `collectCityFoodOrder()` (strict ownership + single-collection protection).
- Shared food court seating (`FOOD_COURT_SEATS`, `claimSeat()`, `releasePlayerSeats()`).

## 3. Playable Anna Salai City Bus Boarding
- Reuses Phase 13E `ANNA_SALAI_BUS_STOPS` and `stepBusRoute()`.
- Enforces stopped-only boarding (`doorsOpen && speed === 0`), 8 passenger seats (`CITY_BUS_SEATS`), valid route destination validation, safe roadside stop exit coordinates, and automatic disconnect cleanup.

## 4. Authoritative Multiplayer Synchronization (`apps/game-server`)
- Attached per-room `CitySyncRuntime` + 1 Hz simulation interval broadcasting compact `city_state` snapshots (clock, weather, wetness, bus state, order queue, seat occupancy, claimed rewards — zero particle data sent).
- Initial `city` snapshot delivered inside `room_joined`.
- Validated client messages: `city_order_create`, `city_order_collect`, `city_seat_claim`, `city_seat_release`, `city_bus_board`, `city_bus_destination`, `city_bus_exit`, `city_activity_claim`.
- Rate limiting, session ownership, `requestId` deduplication, server-computed totals, idempotent rewards, and automatic seat/bus cleanup on disconnect or `leave_room`.

## 5. Persistence & Security
- Solo activity progress saved cleanly to `moonpaati_city_activities_v1` via `migratePersistedCityActivities()` — separate from lunar cooking ingredients, `moonpaati_earth_rex_v1`, `moonpaati_city_sim_v1`, and `schoolFlags`.
- Never trusts client-provided prices, totals, or reward amounts.

## 6. Files Created & Modified
- **Created:** `packages/game-core/src/phase13f.ts`, `packages/game-core/src/phase13f.test.ts`, `apps/game-server/src/citySync.test.ts`, `docs/PHASE_13F_IMPLEMENTATION_REPORT.md`
- **Modified:** `packages/game-core/src/index.ts`, `packages/shared-types/src/index.ts`, `apps/game-server/src/index.ts`, `apps/web/src/app/earth/page.tsx`

## 7. Remaining Limitations & Recommended Phase 13G
- Cross-device server-database persistence for city activities is not yet wired (multiplayer sync is room-scoped in memory; solo persists locally in `moonpaati_city_activities_v1`).
- Connecting the `/earth` browser client directly to the live WebSocket multiplayer lobby can be enabled in a future phase when `NEXT_PUBLIC_GAME_SERVER_URL` is deployed.
