# Phase 13P — NPC and Character Report

## Permanent Character Canon (Preserved)
- **Rex** — Single playable astronaut protagonist across Earth, Orbit, and Moon. Continuous parent-relative grounding in `RexHumanController` preserved unchanged.
- **Dr. Mitu** — **Rex's sister** (`relationshipToRex: "sister"`, strictly non-romantic, `romanticInterest: false`), Senior Scientist & Spacecraft Programme Director.
- **Gautham** — **Personal Assistant to Dr. Mitu** (`designation: "Personal Assistant to Dr. Mitu"`). Never replaces Dr. Mitu; manages schedules, 36-region inventory reports, and assembly briefings.
- **LOSH** — First appearance remains at City School, chronology unchanged.

## 36 Regional Field Officers
Every region in `REGIONAL_WORLD_CATALOG_36` spawns a patrolling regional field officer NPC in `RegionalIndiaScene` using `cfg.npcProfile`:
- **36 unique greetings** referencing the exact state/UT name and capital sector.
- Region-specific `facilityNote` referencing the local biome and exact quota.
- Region-specific `challengeNote` referencing local weather and highway/rail corridor.
- Completion dialogue synced with `REGIONAL_EXPEDITIONS_36`.

## Gautham's Daily Office Schedule (`GAUTHAM_OFFICE_SCHEDULE`)
- `06:00–09:59` — **Gautham's PA Workstation**: Reviewing overnight component reports.
- `10:00–12:59` — **Dr. Mitu's Office**: Synchronising meeting schedule & blueprint updates.
- `13:00–15:59` — **Material Inventory Room**: Cross-checking 500-unit quota counts.
- `16:00–18:59` — **Spacecraft Assembly Hangar**: Coordinating robotic arm clearance.
- `19:00–23:59` — **Regional Expedition Control**: Logging daily dispatch summaries.
