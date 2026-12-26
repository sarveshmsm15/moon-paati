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
    quality=68,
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
        scale_factor = target_max_dim / max(dims[0], dims[1], dims[2], 0.001)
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
    # 10 Brand-New Far Frontier Cities & Mega-Landmarks
    optimize_glb("parthenon_-_acropolis_athens_greece.glb", "sf_city_acropolis.glb", target_max_dim=78.0, decimate_ratio=0.05, max_tex=256)
    optimize_glb("steampunk_house.glb", "sf_city_steampunk.glb", target_max_dim=46.0, decimate_ratio=0.65, max_tex=256)
    optimize_glb("cloud_station.glb", "sf_city_sky_island.glb", target_max_dim=64.0, decimate_ratio=0.75, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("mayan_pyramid.glb", "sf_city_pyramid.glb", target_max_dim=72.0, decimate_ratio=1.0, max_tex=256)
    optimize_glb("harbour_beacon_and_rescue_vessel_ver.2.0.glb", "sf_city_cargo_port.glb", target_max_dim=76.0, decimate_ratio=0.04, max_tex=256)
    optimize_glb("monocrystalline_sun_panels_set_3d_model.glb", "sf_city_solar_farm.glb", target_max_dim=48.0, decimate_ratio=1.0, max_tex=256)
    optimize_glb("little_house_game_ready.glb", "sf_city_windmill.glb", target_max_dim=48.0, decimate_ratio=0.85, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("glass_dome.glb", "sf_city_biodome.glb", target_max_dim=62.0, decimate_ratio=0.38, max_tex=256)
    optimize_glb("st_andrews_cathedral.glb", "sf_city_cathedral.glb", target_max_dim=78.0, decimate_ratio=0.08, max_tex=256)
    optimize_glb("asian_shop_pack_free_gameready.glb", "sf_city_neon_market.glb", target_max_dim=66.0, decimate_ratio=0.45, max_tex=256)

    # 10 Unique Roadside Journey Landmarks (placed along highways between cities!)
    optimize_glb("obelisk_of_xulazar.glb", "sf_road_obelisk.glb", target_height=22.0, decimate_ratio=0.35, max_tex=256, keep_animations=True, image_format="JPEG")
    optimize_glb("satellite_dish.glb", "sf_road_radar_dish.glb", target_height=19.0, decimate_ratio=0.55, max_tex=256)
    optimize_glb("stylized_stone_bridge.glb", "sf_road_bridge.glb", target_max_dim=32.0, decimate_ratio=0.22, max_tex=256)
    optimize_glb("crashed_ufo.glb", "sf_road_wreck.glb", target_max_dim=26.0, decimate_ratio=0.20, max_tex=256)
    optimize_glb("glowing_mushroom.glb", "sf_road_giant_shroom.glb", target_height=9.5, decimate_ratio=1.0, max_tex=256)
    optimize_glb("aztec_statue.glb", "sf_road_colossus.glb", target_height=24.0, decimate_ratio=0.65, max_tex=256)
    optimize_glb("medieval_tent.glb", "sf_road_camp.glb", target_max_dim=14.0, decimate_ratio=0.16, max_tex=256)
    optimize_glb("sci-fi_biofuel_station.glb", "sf_road_fuel_bay.glb", target_max_dim=28.0, decimate_ratio=0.32, max_tex=256)
    optimize_glb("cactus_collection_-_desert_mine.glb", "sf_road_canyon_arch.glb", target_max_dim=14.0, decimate_ratio=1.0, max_tex=256)
    optimize_glb("sci-fi_beaconway_point_marker_free_model.glb", "sf_road_pylon.glb", target_height=12.0, decimate_ratio=0.55, max_tex=256)
