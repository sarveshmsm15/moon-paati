# MOON PAATI — Technical Architecture

## 1. Monorepo Layout
- `apps/web`: Next.js 15 (App Router, TypeScript, Tailwind CSS), React Three Fiber + Three.js 3D client, Zustand client state, TanStack Query server state, Prisma ORM, and REST API routes.
- `apps/game-server`: Authoritative Node.js + `ws` WebSocket multiplayer server handling room creation (`MP-XXXXXX`), membership validation, 20Hz player transform/animation sync, shared world state (oxygen console, greenhouse nodes, kitchen station), chat/emotes with rate limiting, and cooperative mission completion validation.
- `packages/shared-types`: Canonical TypeScript interfaces for players, missions, inventory, recipes, rooms, and WebSocket protocol messages.
- `packages/game-core`: Pure deterministic game logic (XP/level curves, recipe crafting checks, mission state transitions, cryptographically random room code generator, Thunglish dialogue bank).

## 2. Visual & Rendering Architecture
Inspired by the D&D site's high-craft aesthetic:
- **Palette**: Deep Space Navy (`#070B14`), Lunar Charcoal (`#111726`), Warm Ivory (`#F4EFE6`), Moonlight Silver (`#BDD6E6`), Amber Gold (`#DE8435` with `color-dodge` corner filigree), Crimson (`#E40712` dividers).
- **Ornate UI Primitives**: Custom SVG path-draw hover buttons (`ButtonDnd`), `CornerDecoration` with `mix-blend-mode: color-dodge`, `FancyText` calligraphic backdrop, `HeroScrollIndicator`, and fixed 3D/starfield stage behind scrolling sections.
- **3D Engine**: React Three Fiber `<Canvas>` with ACES Filmic tone mapping, soft atmospheric fog, shadow-mapped directional sun + warm kitchen point lights, procedural/low-poly lunar settlement geometry (upgradable to GLB/glTF via `ASSET_STATUS.md`).

## 3. Security & Authority
- Passwords hashed with Node `crypto.scryptSync` + per-user salt.
- HTTP-only signed session cookies (HMAC-SHA256).
- Server-side validation of all inventory mutations, mission rewards, and mini-game scores.
- Rate-limited WebSocket chat/action messages and server-generated `MP-XXXXXX` room codes.
