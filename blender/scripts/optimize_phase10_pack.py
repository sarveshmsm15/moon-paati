import os
import bpy
import mathutils

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
IN_DIR = os.path.join(ROOT, "blender/sketchfab_imports")
OUT_DIR = os.path.join(ROOT, "apps/web/public/models")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def bbox_world(meshes):
    xs, ys, zs = [], [], []
    for m in meshes:
        for v in m.bound_box:
            wv = m.matrix_world @ mathutils.Vector(v)
            xs.append(wv.x)
            ys.append(wv.y)
            zs.append(wv.z)
    if not xs:
        return (0, 0, 0), (0, 0, 0), (0, 0, 0)
    return (min(xs), min(ys), min(zs)), (max(xs), max(ys), max(zs)), (max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))


def optimize_glb(
    in_name,
    out_name,
    target_height=2.0,
    decimate_ratio=0.5,
    max_tex=512,
    keep_animations=False,
    image_format="JPEG",
    decimate_threshold=3000,
):
    in_path = os.path.join(IN_DIR, in_name)
    out_path = os.path.join(OUT_DIR, out_name)
    if not os.path.exists(in_path):
        print(f"ERROR missing {in_path}")
        return

    clear_scene()
    bpy.ops.import_scene.gltf(filepath=in_path)
    bpy.context.view_layer.update()

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    armatures = [o for o in bpy.data.objects if o.type == "ARMATURE"]
    tris_before = sum(len(m.data.polygons) for m in meshes)

    bmin, bmax, dims = bbox_world(meshes)
    height = max(dims[2], 0.001)
    cx = (bmin[0] + bmax[0]) / 2.0
    cy = (bmin[1] + bmax[1]) / 2.0
    min_z = bmin[2]
    scale_factor = target_height / height

    # Wrap all roots under a single clean transform empty so animations stay intact
    roots = [o for o in bpy.data.objects if o.parent is None]
    if keep_animations and armatures:
        # Scale & ground roots directly (preserves local bone transforms)
        for r in roots:
            r.location.x = (r.location.x - cx) * scale_factor
            r.location.y = (r.location.y - cy) * scale_factor
            r.location.z = (r.location.z - min_z) * scale_factor
            r.scale *= scale_factor
    else:
        for r in roots:
            r.location.x -= cx
            r.location.y -= cy
            r.location.z -= min_z
            r.location *= scale_factor
            r.scale *= scale_factor

    bpy.context.view_layer.update()

    # Decimate high-poly non-skinned meshes safely
    if decimate_ratio < 0.99:
        for m in meshes:
            has_armature = any(mod.type == "ARMATURE" for mod in m.modifiers)
            if has_armature:
                continue
            if len(m.data.polygons) > decimate_threshold:
                mod = m.modifiers.new(name="WebDecimate", type="DECIMATE")
                mod.ratio = decimate_ratio
                bpy.context.view_layer.objects.active = m
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except Exception as e:
                    print(f"Decimate skipped on {m.name}: {e}")

    tris_after = sum(len(m.data.polygons) for m in meshes)

    # Downscale embedded textures
    for img in bpy.data.images:
        try:
            if img.size[0] > max_tex or img.size[1] > max_tex:
                ratio = min(max_tex / img.size[0], max_tex / img.size[1])
                nw = max(16, int(img.size[0] * ratio))
                nh = max(16, int(img.size[1] * ratio))
                img.scale(nw, nh)
                img.pack()
        except Exception as e:
            print(f"Tex scale skipped on {img.name}: {e}")

    bpy.context.view_layer.update()
    _, _, final_dims = bbox_world(meshes)
    actions = [a.name for a in bpy.data.actions]

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_animations=keep_animations,
        export_image_format=image_format,
        export_image_quality=78,
    )
    kb = os.path.getsize(out_path) / 1024
    print(
        f"OK {out_name}: {kb:.0f} KB | polys {tris_before}->{tris_after} | "
        f"dims(XYZ)={final_dims[0]:.2f}x{final_dims[1]:.2f}x{final_dims[2]:.2f} | "
        f"actions={actions}"
    )


if __name__ == "__main__":
    optimize_glb(
        "sky_cab.glb",
        "sf_flying_taxi.glb",
        target_height=1.9,
        decimate_ratio=0.18,
        max_tex=512,
        keep_animations=False,
        image_format="JPEG",
        decimate_threshold=1500,
    )
    optimize_glb(
        "aveeng.glb",
        "sf_metro_train.glb",
        target_height=2.8,
        decimate_ratio=0.85,
        max_tex=512,
        keep_animations=False,
        image_format="JPEG",
    )
    optimize_glb(
        "dog_puppy.glb",
        "sf_pet_dog.glb",
        target_height=0.95,
        decimate_ratio=1.0,
        max_tex=512,
        keep_animations=True,
        image_format="AUTO",
    )
    optimize_glb(
        "wip_cgma_merry-go-round_carousel.glb",
        "sf_carousel.glb",
        target_height=8.2,
        decimate_ratio=0.20,
        max_tex=512,
        keep_animations=True,
        image_format="AUTO",
        decimate_threshold=1500,
    )
    optimize_glb(
        "dj_controller.glb",
        "sf_dj_booth.glb",
        target_height=0.55,
        decimate_ratio=0.85,
        max_tex=512,
        keep_animations=False,
        image_format="JPEG",
    )
    optimize_glb(
        "basketball_hoop.glb",
        "sf_basketball_hoop.glb",
        target_height=4.8,
        decimate_ratio=1.0,
        max_tex=512,
        keep_animations=False,
        image_format="AUTO",
    )

