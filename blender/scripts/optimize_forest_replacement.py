import os
import bpy
from mathutils import Vector

OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def optimize_foliage_scene(out_name, target_dim, max_faces, max_tex):
    out_path = os.path.join(OUT_DIR, out_name)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and len(o.data.polygons) > 0]
    if not meshes:
        raise RuntimeError(f"No meshes in {out_name}")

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

    # Preserve foliage silhouettes: gentle decimate if huge
    cur_polys = len(joined.data.polygons)
    if cur_polys > max_faces:
        ratio = max(0.08, float(max_faces) / float(cur_polys))
        print(f"DECIMATING {out_name}: {cur_polys} -> ratio {ratio:.4f}", flush=True)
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
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    w, d, h = max_x - min_x, max_y - min_y, max_z - min_z
    cx, cy, cz = (min_x + max_x) * 0.5, (min_y + max_y) * 0.5, min_z
    scale = target_dim / max(w, d, h, 0.001)

    joined.location = (-cx * scale, -cy * scale, -cz * scale)
    joined.scale = (scale, scale, scale)
    bpy.ops.object.select_all(action="DESELECT")
    joined.select_set(True)
    bpy.context.view_layer.objects.active = joined
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Downscale images while keeping alpha transparency intact on leaf cards!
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

    # Ensure alpha-linked foliage materials use CLIP/MASK instead of opaque black cards
    for mat in bpy.data.materials:
        if mat.node_tree:
            bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf and bsdf.inputs["Alpha"].is_linked:
                if hasattr(mat, "surface_render_method"):
                    mat.surface_render_method = "DITHERED"
                mat.use_backface_culling = False

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_image_format="AUTO",
        export_jpeg_quality=76,
    )
    print(f"OK {out_name}: polys={len(joined.data.polygons)} size={os.path.getsize(out_path)/1024:.1f} KB", flush=True)


# 1. Tree_GN.usdz -> sf_tree_gn.glb (hero realistic vine-draped tree)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.usd_import(filepath=os.path.abspath("blender/sketchfab_imports/Tree_GN.usdz"))
optimize_foliage_scene("sf_tree_gn.glb", 9.0, 12000, 384)

# 2. pine-forest-at-sunset.zip -> source/ponderosa_stand_sketchfab.glb -> sf_pine_forest.glb
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(
    filepath=os.path.abspath("blender/sketchfab_imports/pine_forest_unpack/source/ponderosa_stand_sketchfab.glb")
)
optimize_foliage_scene("sf_pine_forest.glb", 42.0, 26000, 384)
