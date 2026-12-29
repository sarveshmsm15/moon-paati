# PHASE 13N — REX GROUNDING ROOT-CAUSE DIAGNOSIS

## Symptoms
Rex appeared to sink into the ground/road when walking or transitioning between animation states (`Idle` → `Walk` → `Sprint`), and dropped lower on raised sidewalks (`0.15m`).

## Verified Root Causes (3 Compounding Bugs in `RexHumanController`)
1. **React JSX `position` prop wiping out the manual Y offset:**
   `<group ref={wrapperRef} position={[0, isRiding ? 0.45 : 0, 0]}>` re-applied `[0, 0, 0]` on **every** React re-render (`isMoving`, `isSprinting`, `isJumping`, `isCrawling`, `isRiding`), instantly erasing `wrapperRef.current.position.y += 0.04 - minFootY` the moment Rex started walking!
2. **One-shot grounding executed only once (`!groundedRef.current`):**
   Foot/toe bones shift dynamically across `Idle`, `Walk`, and `Crawl` clips; a single frame-0 check could never track supporting-foot contact during movement.
3. **World-space vs. parent-relative calculation:**
   `minFootY` was read in *world* space (`wp.y`) rather than relative to the physics root (`wp.y - parentWorldY`), so initializing on a raised sidewalk or ramp subtracted the sidewalk height permanently.

## Permanent Fix Applied (`EarthWorldScene.tsx`)
- Removed the JSX `position` prop on `wrapperRef` so R3F never resets the live grounding offset.
- Cached `/foot|toe/i` bones once per cloned skeleton (`footBonesRef`) for zero per-frame traversal allocations.
- Updated `useFrame` to compute `localY = wp.y - parentWp.y` after `mixer.update(dt)` and `parent.updateWorldMatrix(true, true)`, smoothing `wrapper.position.y` toward `0.03 - minFootLocalY` (`k = 18`).
- Preserves last grounded offset while `isJumping` (no mid-air snapping) and smoothly lifts to `0.45` while `isRiding`.
- Note: `ec3_lp_man.glb`'s upside-down `Run` clip remains intentionally disabled; upright `Walk` scales playback speed (`1.15` walk, `1.65` sprint, `0.6` jump).
