# Known Issues & Blockers

- **KI-001**: `blender` is not installed in the local environment; 3D characters and settlement props use procedural Three.js/R3F geometry until `.glb` assets are imported.
- **KI-002**: `docker` and a running PostgreSQL daemon are not present locally; local persistence uses Prisma + SQLite (`dev.db`).
- **KI-003 (BLOCKER)**: Local disk `/System/Volumes/Data` has only 131Mi free (`100%` capacity), causing `npm install` to fail with `ENOSPC: no space left on device` while unpacking `next` and `typescript`. Typechecking, unit/integration tests, and `prisma db push` cannot run until disk space is freed.
