# Technical Decisions Log

## TD-001: npm workspaces over pnpm
- **Context**: Phase 01 environment inspection showed `node v22.19.0` and `npm 10.9.3` installed; `pnpm` and `yarn` are not installed.
- **Decision**: Use `npm` workspaces (`apps/*`, `packages/*`) for zero-install friction.

## TD-002: SQLite for local dev/testing, PostgreSQL-compatible Prisma schema for production
- **Context**: `docker` is not installed and PostgreSQL is not running on port 5432 in the local environment.
- **Decision**: Configure Prisma with SQLite (`file:./dev.db`) for deterministic local development and automated integration testing, while keeping models normalized for PostgreSQL deployment.

## TD-003: Procedural Three.js / R3F 3D geometry as tracked Phase 30–40 baseline
- **Context**: `blender` CLI is not installed on this machine.
- **Decision**: Build clean, expressive, animated 3D meshes (Astronaut with helmet/visor/jetpack, Paati with saree/bun/glasses, Lunar Kitchen Dome, Greenhouse Dome, Research Station, Craters) directly in React Three Fiber, and track each asset in `docs/ASSET_STATUS.md` for future `.glb` replacement.

## TD-004: Authoritative Node.js + `ws` Game Server
- **Context**: Need low-latency 2-player synchronization, room codes, shared world objects, and server-validated cooperative missions.
- **Decision**: Build `apps/game-server` with `ws` and `packages/game-core` so all room codes, player presence, chat rate-limits, and duo mission completions are authoritative on the server.
