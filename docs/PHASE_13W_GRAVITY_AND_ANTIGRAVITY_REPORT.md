# Phase 13W — Gravity and Anti-Gravity Report

Implemented unified `packages/game-core/src/phase13wPhysics.ts` replacing inconsistent hardcoded vertical math:
- **`earth`:** `9.81 m/s²` (`gameGravity: 15.6`, `jumpVelocity: 5.8`) — wired into Chennai & all 36 `RegionalIndiaScene` worlds.
- **`interior`:** `9.81 m/s²` (`gameGravity: 15.6`, `jumpVelocity: 4.8`).
- **`moon`:** **`1.62 m/s²`** (`gameGravity: 3.9`, `jumpVelocity: 4.45`) — wired into `LunarSettlementScene.tsx` (replaces old `8.0 * dt` which was ~5× too heavy!).
- **`space_zero_g`:** `0.0 m/s²` damped microgravity thrust/braking.
- **`anti_gravity`:** Controlled hover thrust with energy drain/recharge (`0..100`) — wired into lunar drone flight (`activeVehicle === "drone"`).
- **`resolvePhysicsTransition(from, to, state)`:** Safe velocity clamping & transition notices across Earth ↔ Space ↔ Moon.
