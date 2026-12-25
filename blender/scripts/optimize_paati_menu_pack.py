import os
import bpy
from mathutils import Vector

ITEMS = [
    ("butter_chicken_set.glb", "sf_dish_butter_chicken.glb", 0.85, 5500, 512),
    ("samosa_scans_with_iphone12_pro_trnio.glb", "sf_dish_samosa.glb", 0.72, 5500, 512),
    ("gulab_jamun.glb", "sf_dish_gulab_jamun.glb", 0.72, 5500, 512),
    ("palak_paneer.glb", "sf_dish_palak_paneer.glb", 0.78, 5500, 512),
    ("indian_thali.glb", "sf_dish_dal_thali.glb", 0.88, 5500, 512),
    ("indian_curry.glb", "sf_dish_curry.glb", 0.76, 5500, 512),
    ("chapati.glb", "sf_dish_chapati.glb", 0.7, 5000, 512),
    ("naan.glb", "sf_dish_naan.glb", 0.72, 5000, 512),
]

IN_DIR = os.path.abspath("blender/sketchfab_imports")
OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def process_item(in_name, out_name, target_dim, max_faces, max_tex):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_polys = sum(len(m.data.polygons) for m in meshes)
    if total_polys > max_faces:
        ratio = max(0.03, float(max_faces) / float(total_polys))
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

    w, d, h = max_x - min_x, max_y - min_y, max_z - min_z
    cx, cy, cz = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, min_z
    scale = target_dim / max(w, d, h, 0.001)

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
        export_jpeg_quality=78,
    )
    print(f"OK {in_name} -> {out_name}: orig_polys={total_polys} final_polys={sum(len(m.data.polygons) for m in meshes)} size={os.path.getsize(out_path)/1024:.1f} KB")


for item in ITEMS:
    process_item(*item)
