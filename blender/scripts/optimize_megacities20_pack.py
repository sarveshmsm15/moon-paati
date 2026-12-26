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
    target_height=10.0,
    decimate_ratio=0.35,
    max_tex=256,
    keep_animations=False,
    image_format="JPEG",
    decimate_threshold=800,
    quality=70,
    target_max_dim=None,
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
    cx = (bmin[0] + bmax[0]) / 2.0
    cy = (bmin[1] + bmax[1]) / 2.0
    min_z = bmin[2]
    if target_max_dim is not None:
        ref = max(dims[0], dims[1], dims[2], 0.001)
        scale_factor = target_max_dim / ref
    else:
        scale_factor = target_height / max(dims[2], 0.001)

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
        f"dims(XYZ)={final_dims[0]:.1f}x{final_dims[1]:.1f}x{final_dims[2]:.1f} | "
        f"actions={len(actions)} {actions[:2]}"
    )


if __name__ == "__main__":
    # 8 Brand-New Outer-Ring Cities & Major Landmarks
    optimize_glb("sci-fi_buildings_pack_low-poly_game_ready.glb", "sf_city_neo_tokyo.glb", target_max_dim=78.0, decimate_ratio=0.45, max_tex=256)
    optimize_glb("desert_ruins.glb", "sf_city_citadel.glb", target_max_dim=68.0, decimate_ratio=0.65, max_tex=256)
    optimize_glb("medieval_castle.glb", "sf_city_castle.glb", target_max_dim=74.0, decimate_ratio=0.25, max_tex=256)
    optimize_glb("sci_fi_spaceport.glb", "sf_city_spaceport.glb", target_max_dim=62.0, decimate_ratio=1.0, max_tex=384)
    optimize_glb("sci-_fi__future_building_2_simple_dome.glb", "sf_city_stadium.glb", target_max_dim=68.0, decimate_ratio=0.32, max_tex=256)
    optimize_glb("ssc_mining_outpost.glb", "sf_city_mining.glb", target_max_dim=72.0, decimate_ratio=0.22, max_tex=256)
    optimize_glb("life_lighthouse.glb", "sf_city_lighthouse.glb", target_max_dim=58.0, decimate_ratio=0.24, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("whimsical_arctic_station.glb", "sf_city_arctic.glb", target_max_dim=58.0, decimate_ratio=0.30, max_tex=256, keep_animations=True, image_format="JPEG")

    # 12 Vehicles, Creatures & City Props
    optimize_glb("future_car.glb", "sf_supercar.glb", target_max_dim=4.8, decimate_ratio=0.14, max_tex=256)
    optimize_glb("mech_tl-22.glb", "sf_giant_mech.glb", target_height=11.5, decimate_ratio=0.14, max_tex=256)
    optimize_glb("portal_gate_sci-fi.glb", "sf_scifi_arch.glb", target_height=10.5, decimate_ratio=0.38, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("h-iia_-_sc04-aii_-_rocket.glb", "sf_rocket.glb", target_height=28.0, decimate_ratio=0.07, max_tex=256)
    optimize_glb("animated_wind_turbine.glb", "sf_wind_turbine.glb", target_height=19.0, decimate_ratio=0.85, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("heavy_vtol_gunship.glb", "sf_vtol_heli.glb", target_max_dim=11.0, decimate_ratio=0.28, max_tex=256)
    optimize_glb("phoenix_bird.glb", "sf_dragon.glb", target_max_dim=10.0, decimate_ratio=1.0, max_tex=256, keep_animations=True, image_format="AUTO")
    optimize_glb("japanese_vending_machine.glb", "sf_vending_machine.glb", target_height=2.4, decimate_ratio=0.12, max_tex=256)
    optimize_glb("neon_signs_billboard_japanese_vaporwave_shibuya.glb", "sf_holo_sign.glb", target_height=6.2, decimate_ratio=0.38, max_tex=384, image_format="AUTO")
    optimize_glb("low-poly_lamp_post.glb", "sf_lantern_post.glb", target_height=4.8, decimate_ratio=1.0, max_tex=256)
    optimize_glb("fountain.glb", "sf_plaza_fountain.glb", target_max_dim=9.0, decimate_ratio=0.85, max_tex=256)
    optimize_glb("crystal_cluster_free.glb", "sf_crystal_monolith.glb", target_height=7.5, decimate_ratio=0.28, max_tex=256)
