import json
import os
import bpy
from mathutils import Vector

ASSETS = [
    ("auto_rickshaw.glb", "in_auto_rickshaw.glb", 1.85),
    ("south_indian_temple_-_modular_kit.glb", "in_temple.glb", 10.5),
    ("indian_street_food_cart.glb", "in_food_cart.glb", 2.4),
    ("bus_stop_2.glb", "in_bus_stop.glb", 3.0),
    ("indian_house_old.glb", "in_house_old.glb", 6.5),
    ("big_banyan_tree_3d_model_free.glb", "in_banyan_tree.glb", 9.0),
    ("indian_train.glb", "in_train.glb", 4.2),
    ("psx-stylized_indian_railway_station_game-ready.glb", "in_railway_station.glb", 7.5),
    ("low_poly_palm_tree.glb", "in_palm_tree.glb", 7.5),
    ("chai_corner.glb", "in_chai_corner.glb", 3.2),
]

DL_DIR = os.path.expanduser("~/Downloads")
OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def world_bounds(objs):
    mins = [float("inf"), float("inf"), float("inf")]
    maxs = [float("-inf"), float("-inf"), float("-inf")]
    for obj in objs:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            for i in range(3):
                mins[i] = min(mins[i], wc[i])
                maxs[i] = max(maxs[i], wc[i])
    return mins, maxs


for src_name, dst_name, target_h in ASSETS:
    src = os.path.join(DL_DIR, src_name)
    dst = os.path.join(OUT_DIR, dst_name)
    if not os.path.exists(src):
        print(f"SKIP missing {src}")
        continue

    clear_scene()
    bpy.ops.import_scene.gltf(filepath=src)
    bpy.context.view_layer.update()

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        print(f"SKIP no meshes in {src_name}")
        continue

    mins, maxs = world_bounds(meshes)
    h = max(0.01, maxs[2] - mins[2])
    scale_factor = target_h / h

    root = bpy.data.objects.new("IndiaNormRoot", None)
    bpy.context.scene.collection.objects.link(root)
    for o in list(bpy.context.scene.objects):
        if o != root and o.parent is None:
            o.parent = root

    root.scale = (scale_factor, scale_factor, scale_factor)
    bpy.context.view_layer.update()

    mins, maxs = world_bounds(meshes)
    cx = (mins[0] + maxs[0]) * 0.5
    cy = (mins[1] + maxs[1]) * 0.5
    root.location = (-cx, -cy, -mins[2])
    bpy.context.view_layer.update()

    for img in bpy.data.images:
        if img.size[0] > 512 or img.size[1] > 512:
            w = min(512, img.size[0])
            h_img = min(512, img.size[1])
            if w > 0 and h_img > 0:
                img.scale(w, h_img)

    bpy.ops.export_scene.gltf(
        filepath=dst,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_image_format="WEBP",
        export_image_quality=75,
        use_selection=False,
    )
    in_mb = os.path.getsize(src) / (1024 * 1024)
    out_mb = os.path.getsize(dst) / (1024 * 1024)
    print(f"OK {dst_name}: {in_mb:.2f}MB -> {out_mb:.2f}MB")
