import os
import bpy
from mathutils import Vector

ITEMS = [
    ("blender/sketchfab_imports/vip_city/manor_unpack/Classic_Manor.usdz", "user_classic_manor.glb", 22.0, 12000, 256),
    ("blender/sketchfab_imports/vip_city/mutant_club.usdz", "user_mutant_club.glb", 16.0, 11000, 256),
    ("blender/sketchfab_imports/vip_city/clubhouse_room.usdz", "user_clubhouse.glb", 14.0, 10000, 256),
    ("blender/sketchfab_imports/vip_city/floating_restaurant.usdz", "user_floating_restaurant.glb", 18.0, 12000, 256),
    ("blender/sketchfab_imports/vip_city/mally_market.usdz", "user_mally_market.glb", 16.0, 11000, 256),
]

OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def process_usd(in_rel, out_name, target_dim, max_faces, max_tex):
    in_path = os.path.abspath(in_rel)
    out_path = os.path.join(OUT_DIR, out_name)
    if not os.path.exists(in_path):
        print(f"SKIP missing {in_path}")
        return

    bpy.ops.wm.read_factory_settings(use_empty=True)
    if in_path.lower().endswith((".glb", ".gltf")):
        bpy.ops.import_scene.gltf(filepath=in_path)
    else:
        bpy.ops.wm.usd_import(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        print(f"SKIP no meshes in {in_rel}")
        return

    # Bake out any static armatures so buildings stay rock-solid at their exact coordinates
    for m in meshes:
        for mod in list(m.modifiers):
            if mod.type == "ARMATURE":
                bpy.context.view_layer.objects.active = m
                bpy.ops.object.modifier_apply(modifier=mod.name)
        m.vertex_groups.clear()
        mw = m.matrix_world.copy()
        m.parent = None
        m.matrix_world = mw
    for a in [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]:
        bpy.data.objects.remove(a, do_unlink=True)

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

    w, d, h = max_x - min_x, max_y - min_y, max_z - min_z
    cx, cy, cz = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, min_z
    scale = target_dim / max(w, d, h, 0.001)

    for m in meshes:
        m.location -= Vector((cx, cy, cz))
        m.scale *= scale
        m.location *= scale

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
        export_jpeg_quality=76,
    )
    print(f"OK {out_name}: orig=({w:.1f},{d:.1f},{h:.1f}) final=({w*scale:.1f},{d*scale:.1f},{h*scale:.1f}) polys={sum(len(m.data.polygons) for m in meshes)} size={os.path.getsize(out_path)/1024:.1f} KB")


for item in ITEMS:
    process_usd(*item)

