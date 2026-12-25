import os
import bpy
from mathutils import Vector

ITEMS = [
    ("low_poly_kitchen_assets_-_the_sims_4_style.glb", "sf_paati_kitchen.glb", "max_dim", 6.2, 12000, 512),
    ("indian_thali__free.glb", "sf_dish_thali.glb", "max_dim", 0.92, 7000, 512),
    ("idli_south_indian_food.glb", "sf_dish_idli.glb", "max_dim", 0.82, 7000, 512),
    ("biryani.glb", "sf_dish_biryani.glb", "max_dim", 0.9, 7000, 512),
]

IN_DIR = os.path.abspath("blender/sketchfab_imports")
OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def process_item(in_name, out_name, mode, target_val, max_faces, max_tex):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_polys = sum(len(m.data.polygons) for m in meshes)
    if total_polys > max_faces:
        ratio = max(0.06, float(max_faces) / float(total_polys))
        for m in meshes:
            if len(m.data.polygons) > 250:
                mod = m.modifiers.new(name="Dec", type="DECIMATE")
                mod.ratio = ratio
                bpy.context.view_layer.objects.active = m
                bpy.ops.object.modifier_apply(modifier=mod.name)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    min_x = min_y = min_z = 1e18
    max_x = max_y = max_z = -1e18
    for m in meshes:
        em = m.evaluated_get(depsgraph)
        for c in em.bound_box:
            wc = m.matrix_world @ Vector(c)
            min_x = min(min_x, wc.x); max_x = max(max_x, wc.x)
            min_y = min(min_y, wc.y); max_y = max(max_y, wc.y)
            min_z = min(min_z, wc.z); max_z = max(max_z, wc.z)

    w = max_x - min_x
    d = max_y - min_y
    h = max_z - min_z
    cx = (min_x + max_x) * 0.5
    cy = (min_y + max_y) * 0.5
    cz = min_z
    scale = target_val / max(w, d, h, 0.001)

    roots = [o for o in bpy.context.scene.objects if o.parent is None]
    root = bpy.data.objects.new("NormalizedRoot", None)
    bpy.context.scene.collection.objects.link(root)
    for r in roots:
        r.parent = root
    shift_empty = bpy.data.objects.new("ShiftRoot", None)
    bpy.context.scene.collection.objects.link(shift_empty)
    root.parent = shift_empty
    root.location = (-cx, -cy, -cz)
    shift_empty.scale = (scale, scale, scale)

    for img in bpy.data.images:
        iw, ih = img.size
        if max(iw, ih) > max_tex:
            if iw >= ih:
                nw, nh = max_tex, max(1, int(max_tex * ih / iw))
            else:
                nh, nw = max_tex, max(1, int(max_tex * iw / ih))
            img.scale(nw, nh)
        if img.packed_file is None and img.has_data:
            img.pack()

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_image_format="JPEG",
        export_jpeg_quality=80,
    )
    print(f"OK {in_name} -> {out_name}: orig=({w:.2f},{d:.2f},{h:.2f}) final_h={h*scale:.2f}m polys={sum(len(m.data.polygons) for m in meshes)} size={os.path.getsize(out_path)/1024:.1f} KB")


for item in ITEMS:
    process_item(*item)
