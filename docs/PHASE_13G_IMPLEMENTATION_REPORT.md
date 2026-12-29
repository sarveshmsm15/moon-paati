# PHASE 13G — REAL ONLINE MULTIPLAYER BROWSER INTEGRATION & PERSISTENT ONLINE WORLD REPORT
**Project:** MOON PAATI — Rex: Earth-to-Moon Open-World Adventure  
**Developer:** WILDARION TECHNOLOGIES  
**Starting Commit:** `eeb5630` (Phase 13F)

---

## 1. Summary
Phase 13G connects the live `/earth` browser client to the existing authoritative WebSocket server via a reusable `CityMultiplayerClient`, adds **remote player avatars with billboard CanvasTexture nameplates**, attaches the **passenger camera to the shared moving City Bus**, adds **durable server-side activity persistence (`CityActivityStore`)**, and provides an **Online Multiplayer UI panel** while keeping **Solo mode 100% playable offline**.

## 2. Reusable Browser WebSocket Client (`CityMultiplayerClient`)
- File: `apps/web/src/lib/cityMultiplayerClient.ts`
- Reads `NEXT_PUBLIC_GAME_SERVER_URL`, strictly validates `ws://` / `wss://`, and falls back gracefully to `offline` (Solo mode) when unconfigured or unreachable.
- Implements exponential backoff with jitter (`computeReconnectDelayMs`), room create/join/leave, auto-rejoin on reconnect, duplicate-listener prevention (`Set` + unsubscribe closures), and throttled (~15 Hz) movement broadcast.

## 3. Remote Players, Nameplates & Bus Camera Attachment
- File: `apps/web/src/components/earth/EarthWorldScene.tsx`
- Added `RemotePlayerAvatar` & `RemotePlayersGroup`: smooth exponential position interpolation (`lerp`) with reusable lightweight `CanvasTexture` billboard `<sprite>` nameplates showing public display names (zero DOM reflow overhead, zero private account data).
- Extended `CityBusRunner`: accepts authoritative `syncedBus` state from server when in a room (reuses the single existing bus entity) and smoothly attaches the camera to the moving bus when `aboardBus` is true.

## 4. Durable Server-Side Persistence (`CityActivityStore`)
- File: `apps/game-server/src/persistence.ts`
- Atomic write-to-temp + rename JSON file store (`CITY_STORE_PATH`, default `./.data/city_activities.json`) preserving per-player collected orders, consumables, claimed rewards, and bus trip counts across server restarts and cross-device reconnects by `playerId`.
- Enforces strict idempotency (duplicate order & reward claims rejected) and per-player isolation.
- Note: Existing SQLite Prisma schema (`apps/web/prisma/schema.prisma`) remains untouched; `CityActivityStore` is intentionally swappable for Postgres/Prisma in production.

## 5. Online Multiplayer Panel on `/earth`
- File: `apps/web/src/app/earth/page.tsx`
- Added compact **Multiplayer** status pill in `/earth` HUD (`Offline/Solo` vs `Online (N)`).
- Centered panel with connection state, room code display, create/join/leave controls, nearby player list, and live status notifications.
- Existing local save keys (`moonpaati_earth_rex_v1`, `moonpaati_city_sim_v1`, `moonpaati_city_activities_v1`, `schoolFlags`) remain fully preserved.

## 6. Files Created & Modified
- **Created:** `apps/web/src/lib/cityMultiplayerClient.ts`, `apps/game-server/src/persistence.ts`, `apps/game-server/src/persistence.test.ts`, `docs/MULTIPLAYER_DEPLOYMENT.md`, `docs/PHASE_13G_IMPLEMENTATION_REPORT.md`
- **Modified:** `apps/game-server/src/index.ts`, `apps/web/src/components/earth/EarthWorldScene.tsx`, `apps/web/src/app/earth/page.tsx`

## 7. Production Deployment Status (Honest Assessment)
- **Not deployed to a live production WSS host yet:** `sarveshmsm15.github.io/moon-paati` is static GitHub Pages, and no production `NEXT_PUBLIC_GAME_SERVER_URL` is configured in this workspace.
- See `docs/MULTIPLAYER_DEPLOYMENT.md` for exact step-by-step hosting instructions.
