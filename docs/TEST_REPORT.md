# Test Report — Milestone 1 (Vertical Slice)

- **TypeScript (`npm run typecheck`)**: PASSED across all 4 workspaces (`@moon-paati/shared-types`, `@moon-paati/game-core`, `@moon-paati/game-server`, `@moon-paati/web`).
- **Game Core Unit Tests (`packages/game-core/src/index.test.ts`)**: 3/3 PASSED (XP/level calculation, recipe ingredient validation, `MP-XXXXXX` room code generation & validation).
- **Web Auth Security Unit Tests (`apps/web/src/lib/auth.test.ts`)**: 2/2 PASSED (`scrypt` password hashing/verification, HMAC-SHA256 session token signing/verification & tamper rejection).
- **Multiplayer Integration Test (`apps/game-server/src/index.test.ts`)**: 1/1 PASSED (two independent WebSocket clients create/join `MP-XXXXXX` room, sync 3D position/animation, execute cooperative `repair_oxygen` + `prep_kitchen` + `cook_kitchen`, and receive authoritative `duo_mission_result`).
- **Production Build (`npm run build`)**: PASSED (`tsc` for `game-server` and `next build` for `apps/web` — 22/22 routes built with zero errors).
