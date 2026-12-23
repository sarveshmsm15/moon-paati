# MOON PAATI — Security, Legal & Engineering Checklist

**Company:** [Wildarion Technologies](https://wildariontechnologies.win/)

## A. Legal, Privacy & Accessibility (1–10)
1. **Privacy Policy:** Live at `/privacy` (`apps/web/src/app/privacy/page.tsx`).
2. **Terms & Conditions:** Live at `/terms` (`apps/web/src/app/terms/page.tsx`).
3. **Cookie Policy:** Live at `/cookies` (`apps/web/src/app/cookies/page.tsx`).
4. **Refund Policy:** Live at `/refund` (`apps/web/src/app/refund/page.tsx`) — notes game is currently free-to-play.
5. **Cookie + Form Consent:** Implemented via `CookieConsentBanner.tsx` (Essential Only / Accept All / Clear, persisted in `localStorage`).
6. **What User Data Is Collected:** Disclosed explicitly in `/privacy`.
7. **Third-Party Embeds:** Google Fonts & GitHub Pages hosting documented in `/privacy` and `/cookies`.
8. **Alt Text & Colour Contrast:** High-contrast legal pages, footer, and consent banner (`#212121` on `#F9F9ED` and `#FFD400` on `#212121`).
9. **Keyboard-Accessible Clear Button:** Footer `Clear Cookie Consent` button and banner dismiss button include `aria-label` and `focus-visible` outlines.
10. **Copyrighted Images & Applicable Local Laws:** Addressed in `/terms` and `/privacy` under Wildarion Technologies IP & notice policy.

## B. Engineering & Production Readiness (1–20)
1. **Authentication:** Implemented (`scrypt` password hashing + HMAC-signed HTTP-only `mp_session` cookie in `apps/web/src/lib/auth.ts`).
2. **Authorization:** API routes validate authenticated session user before modifying inventory/scores/missions.
3. **Input Validation:** Zod validation across backend auth and game routes.
4. **Database Transactions:** Prisma ORM operations (requires managed PostgreSQL/SQLite transaction wrappers when scaling writes in production).
5. **API Rate Limiting:** Recommended at reverse proxy/CDN edge (e.g., Cloudflare/Upstash Redis) before public multi-user API launch.
6. **Error Handling:** `SceneErrorBoundary` protects WebGL `/play` rendering; API routes return structured JSON errors.
7. **Automated Testing:** Vitest unit tests (`apps/web`, `packages/game-core`), WebSocket integration test (`apps/game-server`), and Playwright E2E suite (`tests/e2e.spec.ts`).
8. **Secret Management:** Secrets read via `.env` environment variables (never committed to git).
9. **Dependency Scanning:** Run `npm audit` / GitHub Dependabot on CI.
10. **Database Migrations:** Prisma schema (`prisma/schema.prisma`) managed via Prisma CLI (`db:push` / `migrate deploy` in production).
11. **Deployment Pipelines:** Automated GitHub Actions deployment to GitHub Pages on push to `main`.
12. **Application Monitoring:** Recommended to add Sentry/OpenTelemetry when deploying the live Node backend & WebSocket server.
13. **Request Logging:** Recommended structured logging (`pino`) on hosted API/WebSocket servers.
14. **Performance Testing:** Instanced boulders (`InstancedMesh`), optimized JPEG textures, and Next.js static prerendering.
15. **Accessibility:** Semantic `<main>`, `<article>`, `<nav>`, `role="dialog"`, `aria-label`, and visible keyboard focus outlines.
16. **Mobile Responsiveness:** Responsive layouts across phone, laptop, and desktop plus mobile-only landscape mode lock on `/play`.
17. **Backup & Recovery:** Enable automated snapshots on the production database provider.
18. **Rollback Strategy:** Git commit history (`git revert` / GitHub Actions re-deploy of prior tag).
19. **Code Review:** Recommended branch protection & PR reviews on `main`.
20. **Security Testing:** Run `npm audit`, CSP headers at CDN edge, and periodic OWASP checks before public launch of paid/multiplayer features.
