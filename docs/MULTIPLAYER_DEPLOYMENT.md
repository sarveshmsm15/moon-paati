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

## 3. Production Deployment (Railway Ready)
- **Static frontend (`sarveshmsm15.github.io/moon-paati`)** cannot host a WebSocket server directly.
- This repository includes `apps/game-server/Dockerfile` and `railway.json` configured with a `/health` readiness check and persistent store path (`/data/city_activities.json`).
- Steps:
  1. Sign into **Railway** and deploy from this GitHub repository (it will automatically detect `railway.json` + `apps/game-server/Dockerfile`).
  2. Attach a persistent volume mounted at `/data` (so `CITY_STORE_PATH=/data/city_activities.json` survives restarts & redeploys).
  3. Set Railway environment variables:
     - `ALLOWED_ORIGIN=https://sarveshmsm15.github.io`
     - `CITY_STORE_PATH=/data/city_activities.json`
  4. Generate a public Railway domain and verify `https://<domain>/health` returns `{"ok":true,"status":"ready","protocolVersion":"13h"}`.
  5. Add GitHub Actions repository variable `NEXT_PUBLIC_GAME_SERVER_URL=wss://<domain>` (no trailing slash).
  6. Push or re-run `.github/workflows/deploy-pages.yml` so GitHub Pages builds with the live `wss://` endpoint.

## 4. Troubleshooting
- **Status shows `offline`:** `NEXT_PUBLIC_GAME_SERVER_URL` is unset or invalid (must start with `ws://` or `wss://`). Solo mode remains fully playable.
- **Status stuck on `reconnecting`:** Check that the game server is running, reachable over `wss://`, and not blocked by firewall/mixed-content rules.
- **Duplicate order / reward rejected:** Expected server-side idempotency protection.
