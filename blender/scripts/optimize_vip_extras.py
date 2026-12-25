import os
import bpy
from mathutils import Vector

ITEMS = [
    ("sci-fi_jet_concept.glb", "sf_vip_aeroplane.glb", 11.0, 5000, 512),
    ("blaster_concept.glb", "sf_hand_blaster.glb", 0.65, 6000, 256),
    ("crate_of_pears_game_ready__4k_pbr.glb", "sf_pear_crate.glb", 1.55, 5000, 512),
    ("tandoori_prawn.glb", "sf_dish_tandoori_prawn.glb", 0.85, 5500, 512),
    ("mango.glb", "sf_fruit_mango.glb", 0.55, 3000, 256),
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
        ratio = max(0.08, float(max_faces) / float(total_polys))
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
    shift = bpy.data.objects.new("ShiftRoot", None)
    bpy.context.scene.collection.objects.link(shift)
    root.parent = shift
    root.location = (-cx, -cy, -cz)
    shift.scale = (scale, scale, scale)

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
    print(f"OK {out_name}: polys={sum(len(m.data.polygons) for m in meshes)} size={os.path.getsize(out_path)/1024:.1f} KB")


for item in ITEMS:
    process_item(*item)

