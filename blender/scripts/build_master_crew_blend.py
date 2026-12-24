import math
import os
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODELS_DIR = os.path.join(ROOT, "apps/web/public/models")
OUT_BLEND = os.path.join(ROOT, "blender/scenes/moon_crew.blend")
os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)

CREW_LINEUP = [
    ("botanist.glb", "Kavya", -5.0),
    ("chef.glb", "Mani", -3.0),
    ("astronaut.glb", "Astronaut", -1.0),
    ("paati.glb", "Paati", 1.0),
    ("commander.glb", "Vikram", 3.0),
    ("scientist.glb", "Meera", 5.0),
]

bpy.ops.wm.read_factory_settings(use_empty=True)

for filename, label, x_offset in CREW_LINEUP:
    path = os.path.join(MODELS_DIR, filename)
    if not os.path.exists(path):
        print(f"Skipping missing {path}")
        continue
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    added = [o for o in bpy.data.objects if o not in before]
    col = bpy.data.collections.new(label)
    bpy.context.scene.collection.children.link(col)
    for o in added:
        for old_col in list(o.users_collection):
            old_col.objects.unlink(o)
        col.objects.link(o)
        if o.parent is None:
            o.location.x += x_offset

bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print(f"Saved master crew lineup scene: {OUT_BLEND}")
