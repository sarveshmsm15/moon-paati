# Phase 13Q — Facility and NPC Report

## Regional Facilities (`REGIONAL_FACILITIES_36`)
Every region includes a named Wildarion field facility with `researchReport`, `environmentalWarning`, and `equipmentRefillNote`, accessible inline via the **Facility** toggle inside the **36 Regions & Scanner** tab:
- **5 Flagship Detailed Facilities:** Tamil Nadu (`Chennai Coromandel Research & Logistics Hub`), Kerala (`Vembanad Backwater Field Laboratory`), Rajasthan (`Thar Arid Geological Research Station`), Himachal Pradesh (`Beas Alpine Observation & Weather Post`), Assam (`Brahmaputra Valley Environmental Station`).
- **31 Procedural Configured Facilities:** Archetype-matched station kinds across the remaining States and Union Territories.

## Progress-Aware Field Officers (`getFieldOfficerDialogue`)
- **`unstarted` (`0/2`):** Region-specific greeting, facility briefing, and weather/route warning.
- **`partial` (`1/2`):** Acknowledges first verified site and directs Rex to the exact remaining site name, component, and quantity.
- **`complete` (`2/2`):** Confirms Gautham logged the region for Dr. Mitu and directs Rex onward.

## Character Canon Preserved
- **Rex:** Main playable astronaut protagonist.
- **Dr. Mitu:** Rex's sister (`relationshipToRex: "sister"`, strictly non-romantic), Spacecraft Programme Director.
- **Gautham:** Personal Assistant to Dr. Mitu (coordinates schedules, 36-region reports, and assembly briefings).
- **LOSH:** First meeting remains at City School.
