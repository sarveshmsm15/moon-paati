import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export("radio_tower.glb", "sketchfab_radio_tower.glb", target_height=9.5, decimate_ratio=0.85, max_tex=512)
    normalize_and_export("sci-fi_box.glb", "sketchfab_scifi_box.glb", target_height=1.1, decimate_ratio=0.95, max_tex=512)
    normalize_and_export("luminaris_starship.glb", "sketchfab_starship.glb", target_height=3.6, decimate_ratio=0.85, max_tex=512)
    normalize_and_export("solar_panel_low_poly.glb", "sketchfab_solar_panel.glb", target_height=2.2, decimate_ratio=1.0, max_tex=512)
    normalize_and_export("glowing_mushrooms.glb", "sketchfab_mushrooms.glb", target_height=1.4, decimate_ratio=0.75, max_tex=512)
    normalize_and_export("cloud_tea.glb", "sketchfab_cloud_tea.glb", target_height=0.65, decimate_ratio=0.10, max_tex=512)
    normalize_and_export("buster_drone.glb", "sketchfab_buster_drone.glb", target_height=1.6, decimate_ratio=0.45, max_tex=512)
    normalize_and_export("sci-fi_portal_gateway.glb", "sketchfab_portal_gateway.glb", target_height=4.8, decimate_ratio=0.75, max_tex=512)
