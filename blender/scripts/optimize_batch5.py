import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "steamed_dumplings_in_steamer_with_chili_oil.glb",
        "sketchfab_dumplings.glb",
        target_height=0.55,
        decimate_ratio=0.5,
        max_tex=512,
    )
