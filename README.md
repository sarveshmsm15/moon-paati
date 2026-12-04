# MOON PAATI

A browser-based 3D multiplayer lunar adventure, cooking, and mini-game experience built with Next.js, React Three Fiber, Three.js, Prisma, and an authoritative WebSocket multiplayer server.

## Structure

- `apps/web` — Next.js frontend, design system, API routes, Prisma database, and React Three Fiber 3D game client
- `apps/game-server` — Authoritative Node.js + WebSocket multiplayer room & state synchronization server
- `packages/shared-types` — Shared TypeScript contracts across web, API, and game server
- `packages/game-core` — Pure game rules: missions, recipes, XP/leveling, room codes, and Thunglish dialogue
- `docs/` — Product, game design, architecture, phase tracking, and QA documentation

## Quick Start

```bash
npm install
cp .env.example apps/web/.env
npm run db:push
npm run dev
```

In a second terminal, start the multiplayer game server:

```bash
npm run dev:server
```
