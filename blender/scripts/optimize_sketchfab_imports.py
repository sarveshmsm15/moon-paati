import os
import bpy
import mathutils

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
IN_DIR = os.path.join(ROOT, "blender/sketchfab_imports")
OUT_DIR = os.path.join(ROOT, "apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def normalize_and_export(in_name, out_name, target_height=1.82, decimate_ratio=0.4, max_tex=512):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)
    if not os.path.exists(in_path):
        print(f"Missing {in_path}")
        return

    clear_scene()
    bpy.ops.import_scene.gltf(filepath=in_path)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    # Compute world bounding box
    xs, ys, zs = [], [], []
    for m in meshes:
        for v in m.bound_box:
            wv = m.matrix_world @ mathutils.Vector(v)
            xs.append(wv.x)
            ys.append(wv.y)
            zs.append(wv.z)

    height = max(zs) - min(zs)
    cx = (min(xs) + max(xs)) / 2
    cy = (min(ys) + max(ys)) / 2
    min_z = min(zs)
    scale_factor = target_height / max(height, 0.001)

    # Move & scale root objects cleanly
    roots = [o for o in bpy.data.objects if o.parent is None]
    for r in roots:
        r.location.x -= cx
        r.location.y -= cy
        r.location.z -= min_z
        r.location *= scale_factor
        r.scale *= scale_factor

    bpy.context.view_layer.update()

    # Decimate high-poly meshes safely for fast web/mobile rendering
    if decimate_ratio < 0.99:
        for m in meshes:
            if len(m.data.polygons) > 3000:
                mod = m.modifiers.new(name="WebDecimate", type="DECIMATE")
                mod.ratio = decimate_ratio
                bpy.context.view_layer.objects.active = m
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except Exception as e:
                    print(f"Decimate skipped on {m.name}: {e}")

    # Downscale embedded textures so GLB stays compact & loads instantaneously
    for img in bpy.data.images:
        if img.size[0] > max_tex or img.size[1] > max_tex:
            ratio = min(max_tex / img.size[0], max_tex / img.size[1])
            nw = max(16, int(img.size[0] * ratio))
            nh = max(16, int(img.size[1] * ratio))
            img.scale(nw, nh)
            img.pack()

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_image_quality=78,
    )
    print(f"Exported optimized {out_path} ({os.path.getsize(out_path) / 1024:.0f} KB)")


if __name__ == "__main__":
    normalize_and_export("astronaut_javidavi.glb", "astronaut_hq.glb", target_height=1.82, decimate_ratio=0.35, max_tex=512)
    normalize_and_export("xeno_raven.glb", "xeno_raven.glb", target_height=1.9, decimate_ratio=0.65, max_tex=512)
