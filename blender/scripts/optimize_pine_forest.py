import os
import bpy
from mathutils import Vector

OUT_DIR = os.path.abspath("apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def optimize_pine_forest(out_name, target_dim, max_faces, max_tex):
    in_path = os.path.abspath("blender/sketchfab_imports/pine_forest_unpack/source/ponderosa_stand_sketchfab.glb")
    out_path = os.path.join(OUT_DIR, out_name)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and len(o.data.polygons) > 0]
    print(f"IMPORTED meshes={len(meshes)} polys={sum(len(m.data.polygons) for m in meshes)}", flush=True)

    # Keep hero terrain + hero FlorasynthTree stand + a few boulders/seedlings; drop grass/far LOD/hundreds of dupes
    keep = []
    seedlings_kept = 0
    for m in meshes:
        nl = f"{m.name} {m.parent.name if m.parent else ''}".lower()
        if "terrain" in nl or "cylinder" in nl:
            keep.append(m)
        elif "florasynth" in nl and "_far" not in nl:
            keep.append(m)
        elif "seedling" in nl and seedlings_kept < 14:
            keep.append(m)
            seedlings_kept += 1
        else:
            bpy.data.objects.remove(m, do_unlink=True)

    # If filtering by name dropped too much (e.g. generic glTF node names), fallback to largest meshes
    if not keep:
        raise RuntimeError("No meshes kept!")

    print(f"KEPT meshes={len(keep)} polys={sum(len(m.data.polygons) for m in keep)}", flush=True)

    # First-pass decimate on any individual giant mesh (>40k polys) for crisp silhouettes & tiny output
    for m in keep:
        if m.data.users > 1:
            m.data = m.data.copy()
    bpy.ops.object.select_all(action="DESELECT")
    for m in keep:
        m.select_set(True)
    bpy.context.view_layer.objects.active = keep[0]
    try:
        bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    except Exception:
        pass
    try:
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    except Exception:
        pass
    if len(keep) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = "sf_pine_forest"

    for obj in list(bpy.context.scene.objects):
        if obj != joined:
            bpy.data.objects.remove(obj, do_unlink=True)

    # Collapse decimate down to <= max_faces
    cur_polys = len(joined.data.polygons)
    if cur_polys > max_faces:
        ratio = max(0.01, float(max_faces) / float(cur_polys))
        print(f"DECIMATING sf_pine_forest: {cur_polys} -> ratio {ratio:.4f}", flush=True)
        mod = joined.modifiers.new(name="Dec", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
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
    span = max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs), 0.001)
    scale = target_dim / span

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
        export_jpeg_quality=75,
    )
    print(f"OK {out_name}: polys={len(joined.data.polygons)} size={os.path.getsize(out_path)/1024:.1f} KB", flush=True)


optimize_pine_forest("sf_pine_forest.glb", 42.0, 24000, 384)
