# Phase 13P — Headquarters Report

## Wildarion Space Headquarters (District 7: `streamedSet.has("research")`)
Upgraded the outdoor Research Park HQ complex at `[0, 0, -320]` using verified local aerospace assets:
- **Assembly Hangar Backdrop:** `ws_space_hangar.glb` positioned behind the main plaza.
- **Comms & Telemetry Array:** `ws_satellite_dish.glb` paired with `ec2_radar_dish.glb`.
- **Dr. Mitu's Office Console:** `ws_hologram_console.glb` alongside Dr. Mitu (`ec5_dr_mitu_sci.glb`).
- **Gautham's PA Workstation Pad:** Highlighted cyan docking ring where Gautham (`ec2_craftsman.glb`) patrols and coordinates reports.
- **Floodlight Towers:** Twin `ws_floodlight.glb` towers framing the entrance plaza.

## Spacecraft Assembly Hangar (`SpacecraftAssemblyView.tsx`)
Preserves all **7** progressive assembly stages (exact `500` components consumed) and adds:
- Floor safety caution ring around the assembly turntable.
- Side component storage crate rack.
- Engineering diagnostic workstation console.
- Animated robotic assembly arm with welding glow/point-light pulse during active construction.
- Pad status beacon pylons (amber during assembly, green on completion).

## Progress-Aware HQ Conversations (`DR_MITU_GAUTHAM_DIALOGUES`)
Displayed live in the **Gautham (PA)** tab of the Wildarion Expedition modal, shifting automatically across `collecting`, `assembling`, and `complete` states.
