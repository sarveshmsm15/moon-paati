# MOON PAATI — Product Requirements Document (PRD)

## 1. Product Overview
**MOON PAATI** is a browser-based 3D multiplayer adventure, exploration, and cooking game set in a futuristic lunar research settlement where an extraordinary Indian grandmother ("Paati") runs a traditional kitchen.

## 2. Target Audience
- Casual browser gamers seeking warm, humorous, accessible 3D gameplay
- Friends/duos looking for quick room-code cooperative sessions
- Players who enjoy cozy exploration, cooking loops, and bite-sized mini-games

## 3. Core User Journeys
1. **Discovery & Entry**: Player visits the cinematic landing page, views game features/modes, and clicks **Play Now**.
2. **Authentication**: Player registers or logs in (with persistent session, display name, and astronaut customization).
3. **Mode Selection**: Player chooses **Solo Adventure**, **Duo Co-op** (create/join `MP-XXXXXX` room), or **Mini-Game Arcade**.
4. **3D Lunar Gameplay**: Player explores the lunar settlement (Paati's Kitchen, Hydroponic Greenhouse, Research Station, Lunar Crater), talks to Paati (with original Thunglish + English dialogue), collects ingredients, cooks recipes, and completes missions.
5. **Progression & Persistence**: XP, levels, inventory, recipes cooked, and achievements persist in the backend database and survive logout/reconnect.

## 4. Prioritization (MVP Vertical Slice vs. Full Roadmap)
- **Vertical Slice (Milestone 1)**:
  - Monorepo, database, auth, player profile & customization
  - Cinematic D&D-inspired UI shell, design system, animated landing page
  - Playable 3D lunar settlement (Kitchen, Greenhouse, Crater, Research Console)
  - Controllable 3D Astronaut + Paati NPC + Thunglish dialogue
  - Full mission loop (talk -> collect ingredients -> cook recipe -> server-validated reward)
  - Real-time Duo Co-op WebSocket room (`MP-XXXXXX`) with synchronized player movement & cooperative interaction
  - Playable mini-game(s) connected to the reward system
  - Automated unit + API/multiplayer integration tests
- **Post-Vertical Slice**:
  - Additional mini-games, daily/weekly missions, leaderboards, friends/moderation UI, Blender-authored custom GLB character/prop upgrades.
