# Phase 13O — Character and Story Report

## Permanent Character Canon
- **Rex** — Main playable astronaut protagonist across the entire Earth-to-Moon adventure. Brother of Dr. Mitu; meets LOSH at City School.
- **Dr. Mitu** — **Rex's sister** (`relationshipToRex: "sister"`, strictly non-romantic, `romanticInterest: false`). Senior Scientist & Spacecraft Programme Director at Wildarion Space Headquarters. Supervises the 500-component collection mission and 7-stage spacecraft assembly.
- **Gautham** — **Personal Assistant to Dr. Mitu** (`designation: "Personal Assistant to Dr. Mitu"`). Located at Wildarion Research Park (`ec2_craftsman.glb`) alongside Dr. Mitu (`ec5_dr_mitu_sci.glb`). Tracks regional reports, inventory totals, Dr. Mitu's status, and upcoming assembly stages via `buildGauthamBriefing()`.

## 7-Chapter Connected Story Arc (`PHASE13O_STORY_CHAPTERS`)
1. **The Call from Wildarion** (Dr. Mitu) — Rex receives an urgent briefing call from his sister.
2. **The 500-Component Mission** (Dr. Mitu) — Overview of the 500 verified parts required across 36 Indian States/UTs.
3. **Gautham's Briefing** (Gautham) — Introduction to field officers, manifest tracking, and schedule.
4. **The Indian Expedition** (Rex) — Exploring all 36 regional environments to scan and recover components.
5. **Return to Headquarters** (Gautham) — Handing over recovered shipments into HQ Storage.
6. **Spacecraft Assembly** (Dr. Mitu) — Supervising all 7 progressive assembly stages in the hangar.
7. **Final Inspection** (Dr. Mitu) — Final approval and rollout to `/campaign`.

## Component-Specific Collection Methods (`COLLECTION_METHODS_12`)
Every resource site card in the **36 Regions & Scanner** tab displays the tailored engineering recovery method for its component category (e.g., clean-room pack for `carbon_panels`, ESD diagnostic scan for `guidance_circuits`, optical alignment for `nav_sensors`).
