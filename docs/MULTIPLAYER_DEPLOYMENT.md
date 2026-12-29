# MOON PAATI — Online Multiplayer Deployment Guide

> **Security Note:** Never commit `.env` files, database passwords, or `AUTH_SECRET` values into Git.

## 1. Required Environment Variables

### Web Client (`apps/web`, build-time public variables)
- `NEXT_PUBLIC_GAME_SERVER_URL` — Public WebSocket URL of the running game server:
  - Local dev: `ws://localhost:4001`
  - Production: `wss://<your-game-server-domain>` (must use `wss://` over HTTPS)
  - Note: Next.js embeds `NEXT_PUBLIC_*` variables at **build time**. Rebuild `apps/web` after changing it.

### Authoritative Game Server (`apps/game-server`)
- `GAME_SERVER_PORT` — Port to listen on (default: `4001`)
- `ALLOWED_ORIGIN` — Allowed browser origin (e.g., `https://sarveshmsm15.github.io`)
- `CITY_STORE_PATH` — Optional durable filesystem path for `CityActivityStore` JSON storage (default: `./.data/city_activities.json`)

## 2. Local Development (Two-Client Testing)
1. Start the authoritative WebSocket server:
   ```bash
   npm run dev --workspace=@moon-paati/game-server
   ```
2. Start the web app with the local endpoint configured:
   ```bash
   NEXT_PUBLIC_GAME_SERVER_URL=ws://localhost:4001 npm run dev --workspace=@moon-paati/web
   ```
3. Open `/earth` in two browser windows:
   - Window 1: click **Multiplayer** → **Connect & Create Room** → copy the `MP-XXXXXX` code.
   - Window 2: click **Multiplayer** → enter the code → click **Join**.

## 3. Production Deployment
- **Static frontend (`sarveshmsm15.github.io/moon-paati`)** cannot host a WebSocket server directly.
- Deploy `apps/game-server` to a persistent Node.js host with TLS/WSS support (e.g., Railway, Fly.io, Render, or a VPS) and mount a persistent volume at `CITY_STORE_PATH`.
- Set `NEXT_PUBLIC_GAME_SERVER_URL=wss://<deployed-host>` in your web build environment (e.g., GitHub Actions repository variables) and rebuild.

## 4. Troubleshooting
- **Status shows `offline`:** `NEXT_PUBLIC_GAME_SERVER_URL` is unset or invalid (must start with `ws://` or `wss://`). Solo mode remains fully playable.
- **Status stuck on `reconnecting`:** Check that the game server is running, reachable over `wss://`, and not blocked by firewall/mixed-content rules.
- **Duplicate order / reward rejected:** Expected server-side idempotency protection.
