import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "sci-fi_space_station.glb",
        "sketchfab_space_station.glb",
        target_height=7.5,
        decimate_ratio=0.06,
        max_tex=512,
    )
    normalize_and_export(
        "rice_with_vegetables.glb",
        "sketchfab_rice_vegetables.glb",
        target_height=0.55,
        decimate_ratio=0.05,
        max_tex=512,
    )
    normalize_and_export(
        "alien_plants_kit.glb",
        "sketchfab_alien_plants.glb",
        target_height=2.2,
        decimate_ratio=0.06,
        max_tex=512,
    )
    normalize_and_export(
        "astronaut_in_modern_space_suit.glb",
        "sketchfab_modern_astronaut.glb",
        target_height=1.82,
        decimate_ratio=0.08,
        max_tex=512,
    )
    normalize_and_export(
        "vegetable_stand.glb",
        "sketchfab_vegetable_stand.glb",
        target_height=2.4,
        decimate_ratio=0.06,
        max_tex=512,
    )
