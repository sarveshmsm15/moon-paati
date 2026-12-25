import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from optimize_sketchfab_imports import normalize_and_export

if __name__ == "__main__":
    normalize_and_export(
        "user_wooden_house_raw.glb",
        "user_wooden_house.glb",
        target_height=4.2,
        decimate_ratio=0.45,
        max_tex=512,
    )
    normalize_and_export(
        "user_recipe_book_raw.glb",
        "user_recipe_book.glb",
        target_height=0.35,
        decimate_ratio=0.85,
        max_tex=512,
    )
    normalize_and_export(
        "user_bastet_statue_raw.glb",
        "user_bastet_statue.glb",
        target_height=2.2,
        decimate_ratio=0.45,
        max_tex=512,
    )
