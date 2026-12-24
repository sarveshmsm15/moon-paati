import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "roast_chicken.glb",
        "sketchfab_roast_chicken.glb",
        target_height=0.48,
        decimate_ratio=0.45,
        max_tex=512,
    )
    normalize_and_export(
        "space_foliage.glb",
        "sketchfab_space_foliage.glb",
        target_height=2.4,
        decimate_ratio=0.06,
        max_tex=512,
    )
