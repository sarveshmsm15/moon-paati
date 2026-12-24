import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "free_city_road_layout_mockup.glb",
        "sketchfab_city_road.glb",
        target_height=0.95,
        decimate_ratio=0.75,
        max_tex=512,
    )
    normalize_and_export(
        "trees.glb",
        "sketchfab_trees.glb",
        target_height=3.2,
        decimate_ratio=0.65,
        max_tex=512,
    )
