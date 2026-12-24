import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "procedural_moon-like_celestial_body.glb",
        "user_moon.glb",
        target_height=2.0,
        decimate_ratio=0.18,
        max_tex=1024,
    )
