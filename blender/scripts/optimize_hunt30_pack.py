import os
import sys
import bpy
from mathutils import Vector

SRC_DIR = os.path.expanduser("~/Downloads")
OUT_DIR = "/Users/Sarvesh/Desktop/PATI GAME/apps/web/public/models"
os.makedirs(OUT_DIR, exist_ok=True)

ASSETS = [
    # (source filename, output filename, target_height_meters)
    ("Spider by Quaternius - yRYJiAJyiM.glb", "pp_spider.glb", 2.4),
    ("Snake by Quaternius - x9x0viZs8V.glb", "pp_alien_worm.glb", 5.5),
    ("Demon by Quaternius - Mo2ky6vkf8.glb", "pp_rock_titan.glb", 5.0),
    ("Alien by Poly by Google - 6FrJ3_CzH8S.glb", "pp_alien_scout.glb", 2.6),
    ("Alien Flower by Meli M - 9MQX_x7kaJ_.glb", "pp_thorn_beast.glb", 3.4),
    ("Drone by NateGazzard - DNbUoMtG3H.glb", "pp_sky_stalker.glb", 2.2),
    ("Crystal by Quaternius - nBlnK8G6xw.glb", "pp_crystal.glb", 3.0),
    ("Jewel by Zsky - velVo80s1D.glb", "pp_jewel.glb", 1.8),
    ("Chest by Quaternius - O72u4Drp8k.glb", "pp_chest.glb", 1.6),
    ("Crown by Quaternius - i0PZVuVlYv.glb", "pp_crown.glb", 1.2),
    ("Coin by Quaternius - 7IrL01B97W.glb", "pp_coin.glb", 1.2),
    ("Asteroid by Poly by Google - enaIlQWET9a.glb", "pp_meteorite.glb", 2.8),
    ("Carrot by Kenney - 59muuwqSsq.glb", "pp_carrot.glb", 1.1),
    ("Tomato by Zoe XR - dy99IaeE9lq.glb", "pp_tomato.glb", 0.9),
    ("Pumpkin by Quaternius - bvLvqnU1jX.glb", "pp_pumpkin.glb", 1.3),
    ("Corn by Poly by Google - 5PEyOwPaKlg.glb", "pp_corn.glb", 1.5),
    ("Potato by Poly by Google - 2zXFdq69HNj.glb", "pp_potato.glb", 0.8),
    ("Apple Green by Quaternius - 3VXWnjDOEw.glb", "pp_apple.glb", 0.9),
    ("Mushroom by Quaternius - db1tjMhmiA.glb", "pp_mushroom.glb", 1.4),
    ("Crops by Quaternius - Ro6K0Yg7mx.glb", "pp_crops.glb", 2.2),
    ("Flowers by Quaternius - NBUxHir6FJ.glb", "pp_flowers.glb", 1.6),
    ("Stalactites & gems by QuestionMark - 8M4vy4qjdtK.glb", "pp_stalactites.glb", 6.5),
    ("Temple by Quaternius - v36uJiErXS.glb", "pp_temple.glb", 10.5),
    ("Geodesic Dome by Quaternius - T7Ge6maWq4.glb", "pp_geodesic_dome.glb", 11.0),
    ("Greenhouse by J-Toastie - exys3emjr1.glb", "pp_greenhouse.glb", 5.5),
    ("Pickaxe Gold by Quaternius - yz8Ko0rRdC.glb", "pp_pickaxe.glb", 1.5),
    ("Scifi AR by Quaternius - MJmAjTeT9h.glb", "pp_blaster.glb", 1.4),
    ("Roof Radar by Quaternius - V7XQDxF8JC.glb", "pp_radar.glb", 3.6),
    ("Shield Celtic Golden by Quaternius - neNWPt8WAx.glb", "pp_shield.glb", 1.5),
    ("Safe by Poly by Google - 4nGzqEUog7O.glb", "pp_vault_safe.glb", 3.2),
]

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def world_bbox():
    xs, ys, zs = [], [], []
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            xs.append(wc.x)
            ys.append(wc.y)
            zs.append(wc.z)
    if not xs:
        return None
    return (min(xs), max(xs), min(ys), max(ys), min(zs), max(zs))

def cap_textures(max_size=512):
    for img in bpy.data.images:
        if img.size[0] > max_size or img.size[1] > max_size:
            ratio = min(max_size / img.size[0], max_size / img.size[1])
            nw = max(16, int(img.size[0] * ratio))
            nh = max(16, int(img.size[1] * ratio))
            try:
                img.scale(nw, nh)
            except Exception:
                pass

ok = 0
skipped = 0
for src_name, out_name, target_h in ASSETS:
    src_path = os.path.join(SRC_DIR, src_name)
    out_path = os.path.join(OUT_DIR, out_name)
    if not os.path.exists(src_path):
        print(f"[SKIP] Missing: {src_name}")
        skipped += 1
        continue
    reset_scene()
    bpy.ops.import_scene.gltf(filepath=src_path)
    bpy.context.view_layer.update()
    bbox = world_bbox()
    if bbox is None:
        print(f"[SKIP] No mesh: {src_name}")
        skipped += 1
        continue
    min_x, max_x, min_y, max_y, min_z, max_z = bbox
    height = max(0.001, max_z - min_z)
    scale = target_h / height
    cx = (min_x + max_x) * 0.5
    cy = (min_y + max_y) * 0.5

    root_objs = [o for o in bpy.context.scene.objects if o.parent is None]
    wrapper = bpy.data.objects.new(out_name.replace(".glb", ""), None)
    bpy.context.scene.collection.objects.link(wrapper)
    for o in root_objs:
        o.parent = wrapper
    wrapper.scale = (scale, scale, scale)
    wrapper.location = (-cx * scale, -cy * scale, -min_z * scale)
    bpy.context.view_layer.update()
    cap_textures(512)

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    size_kb = os.path.getsize(out_path) / 1024
    print(f"[OK] {out_name} ({size_kb:.1f} KB)")
    ok += 1

print(f"\nDONE: {ok} optimized, {skipped} skipped.")
