# Phase 13V — GitHub Deployment Report

- Raw multi-GB downloads (`apps/web/public/models/sketchfab/*.glb`, `15.69 GB`) remain excluded via `.gitignore`.
- Promoted production assets (`apps/web/public/models/promoted/*.glb`, `42` files, `6.68 MB` total) are tracked in Git and served directly by GitHub Pages.
- Zero `.env` files, tokens, or credentials committed.
- Target branch: `origin/main` (auto-deploys to `https://sarveshmsm15.github.io/moon-paati/`).
