import os
import bpy
from mathutils import Vector

ITEMS = [
    ("low_poly_delivery_electric_scooter.glb", "sf_delivery_scooter.glb", 2.1, 4000, 512),
    ("delivery_bot_by_glowbox.glb", "sf_delivery_bot.glb", 1.35, 7000, 512),
    ("futuristic_delivery_drone.glb", "sf_delivery_drone.glb", 2.2, 6500, 512),
]

IN_DIR = os.path.abspath("blender/sketchfab_imports")
OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def process_item(in_name, out_name, target_dim, max_faces, max_tex):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and len(o.data.polygons) > 0]
    total_polys = sum(len(m.data.polygons) for m in meshes)
    print(f"PRE {out_name}: meshes={len(meshes)} polys={total_polys}", flush=True)

    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        if m.data.users > 1:
            m.data = m.data.copy()
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    try:
        bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    except Exception:
        pass
    try:
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    except Exception:
        pass
    if len(meshes) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = out_name.replace(".glb", "")

    for obj in list(bpy.context.scene.objects):
        if obj != joined:
            bpy.data.objects.remove(obj, do_unlink=True)

    cur_polys = len(joined.data.polygons)
    if cur_polys > max_faces:
        ratio = max(0.15, float(max_faces) / float(cur_polys))
        mod = joined.modifiers.new(name="Dec", type="DECIMATE")
        mod.ratio = ratio
        bpy.context.view_layer.objects.active = joined
        bpy.ops.object.modifier_apply(modifier=mod.name)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    em = joined.evaluated_get(depsgraph)
    xs, ys, zs = [], [], []
    for c in em.bound_box:
        wc = joined.matrix_world @ Vector(c)
        xs.append(wc.x); ys.append(wc.y); zs.append(wc.z)
    cx, cy, cz = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5, min(zs)
    scale = target_dim / max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs), 0.001)
    joined.location = (-cx * scale, -cy * scale, -cz * scale)
    joined.scale = (scale, scale, scale)
    bpy.ops.object.select_all(action="DESELECT")
    joined.select_set(True)
    bpy.context.view_layer.objects.active = joined
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    for img in list(bpy.data.images):
        try:
            if img.users == 0:
                bpy.data.images.remove(img)
                continue
            iw, ih = img.size
            if iw > 0 and ih > 0 and max(iw, ih) > max_tex:
                if iw >= ih:
                    nw, nh = max_tex, max(1, int(max_tex * ih / iw))
                else:
                    nh, nw = max_tex, max(1, int(max_tex * iw / ih))
                img.scale(nw, nh)
            if img.packed_file is None and img.has_data:
                img.pack()
        except Exception as exc:
            print(f"WARN img {img.name}: {exc}", flush=True)

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_image_format="JPEG",
        export_jpeg_quality=78,
    )
    print(f"OK {out_name}: polys={len(joined.data.polygons)} size={os.path.getsize(out_path)/1024:.1f} KB", flush=True)


for item in ITEMS:
    process_item(*item)
