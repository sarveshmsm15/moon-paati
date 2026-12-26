import os
import bpy
from mathutils import Vector

IN_DIR = os.path.abspath("blender/sketchfab_imports")
OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)

ITEMS = [
    ("ferris_wheel.glb", "sf_ferris_wheel.glb", 22.0, 12000, 384, True),
    ("stylized_cat_low-poly.glb", "sf_pet_cat.glb", 0.95, 4000, 512, True),
    ("sofa.glb", "sf_sofa.glb", 2.2, 6000, 512, False),
]


def process_item(in_name, out_name, target_dim, max_faces, max_tex, keep_anim):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and len(o.data.polygons) > 0]
    actions = [a.name for a in bpy.data.actions]
    total_polys = sum(len(m.data.polygons) for m in meshes)
    print(f"PRE {out_name}: meshes={len(meshes)} polys={total_polys} actions={actions}", flush=True)

    if not keep_anim and len(meshes) > 1:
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
        bpy.ops.object.join()
        meshes = [bpy.context.view_layer.objects.active]
        for obj in list(bpy.context.scene.objects):
            if obj != meshes[0]:
                bpy.data.objects.remove(obj, do_unlink=True)

    if total_polys > max_faces:
        ratio = max(0.22, float(max_faces) / float(total_polys))
        for m in meshes:
            if len(m.data.polygons) > 250 and not m.data.shape_keys:
                mod = m.modifiers.new(name="Dec", type="DECIMATE")
                mod.ratio = ratio
                bpy.context.view_layer.objects.active = m
                if any(md.type == "ARMATURE" for md in m.modifiers):
                    while m.modifiers.find(mod.name) > 0:
                        bpy.ops.object.modifier_move_up(modifier=mod.name)
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except Exception:
                    if mod.name in m.modifiers:
                        m.modifiers.remove(mod)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    xs, ys, zs = [], [], []
    for m in meshes:
        em = m.evaluated_get(depsgraph)
        for c in em.bound_box:
            wc = m.matrix_world @ Vector(c)
            xs.append(wc.x); ys.append(wc.y); zs.append(wc.z)
    cx, cy, cz = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5, min(zs)
    scale = target_dim / max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs), 0.001)

    roots = [o for o in bpy.context.scene.objects if o.parent is None]
    norm_root = bpy.data.objects.new("NormalizedRoot", None)
    bpy.context.scene.collection.objects.link(norm_root)
    for r in roots:
        r.parent = norm_root
    shift_root = bpy.data.objects.new("ShiftRoot", None)
    bpy.context.scene.collection.objects.link(shift_root)
    norm_root.parent = shift_root
    norm_root.location = (-cx, -cy, -cz)
    shift_root.scale = (scale, scale, scale)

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
        export_animations=keep_anim,
        export_image_format="JPEG",
        export_jpeg_quality=78,
    )
    print(f"OK {out_name}: polys={sum(len(m.data.polygons) for m in meshes)} actions={actions} size={os.path.getsize(out_path)/1024:.1f} KB", flush=True)


for item in ITEMS:
    process_item(*item)
