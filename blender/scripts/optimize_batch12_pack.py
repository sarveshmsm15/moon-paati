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
    decimate_threshold=1500,
    quality=74,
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

    roots = [o for o in bpy.data.objects if o.parent is None]
    if keep_animations and armatures:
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

    if decimate_ratio < 0.99:
        for m in meshes:
            if any(mod.type == "ARMATURE" for mod in m.modifiers):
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
        export_image_quality=quality,
    )
    kb = os.path.getsize(out_path) / 1024
    print(
        f"OK {out_name}: {kb:.0f} KB | polys {tris_before}->{tris_after} | "
        f"dims(XYZ)={final_dims[0]:.2f}x{final_dims[1]:.2f}x{final_dims[2]:.2f} | "
        f"actions={len(actions)} {actions[:3]}"
    )


if __name__ == "__main__":
    optimize_glb("sci-fi_shuttle.glb", "sf_space_shuttle.glb", target_height=5.2, decimate_ratio=0.35, max_tex=512, keep_animations=False, image_format="JPEG")
    optimize_glb("cute_bunny.glb", "sf_pet_rabbit.glb", target_height=0.88, decimate_ratio=0.45, max_tex=384, keep_animations=False, image_format="JPEG")
    optimize_glb("fox.glb", "sf_pet_fox.glb", target_height=0.95, decimate_ratio=1.0, max_tex=384, keep_animations=True, image_format="AUTO")
    optimize_glb("soccer_goal.glb", "sf_soccer_goal.glb", target_height=3.6, decimate_ratio=0.28, max_tex=384, keep_animations=False, image_format="AUTO")
    optimize_glb("bullet_roller_coaster_cart.glb", "sf_coaster_car.glb", target_height=1.7, decimate_ratio=0.12, max_tex=384, keep_animations=False, image_format="JPEG", decimate_threshold=800)
    optimize_glb("treasure_chest.glb", "sf_treasure_chest.glb", target_height=1.25, decimate_ratio=1.0, max_tex=512, keep_animations=True, image_format="JPEG")
    optimize_glb("bed_01.glb", "sf_bed.glb", target_height=1.25, decimate_ratio=0.25, max_tex=384, keep_animations=False, image_format="JPEG")
    optimize_glb("modern_pyramid_end_table.glb", "sf_table.glb", target_height=0.78, decimate_ratio=1.0, max_tex=384, keep_animations=False, image_format="JPEG")
    optimize_glb("coconut_palm.glb", "sf_palm_tree.glb", target_height=9.2, decimate_ratio=0.85, max_tex=512, keep_animations=False, image_format="AUTO")
    optimize_glb("inflatable_pool_float.glb", "sf_pool_float.glb", target_height=0.95, decimate_ratio=0.18, max_tex=384, keep_animations=True, image_format="JPEG", decimate_threshold=800)
    optimize_glb("arcade_cabinet.glb", "sf_arcade_cabinet.glb", target_height=2.3, decimate_ratio=1.0, max_tex=512, keep_animations=False, image_format="JPEG")
    optimize_glb("hover_board.glb", "sf_hoverboard.glb", target_height=0.32, decimate_ratio=0.65, max_tex=384, keep_animations=True, image_format="JPEG")
