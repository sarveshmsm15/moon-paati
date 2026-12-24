import math
import os
import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODELS_DIR = os.path.join(ROOT, "apps/web/public/models")
SCENES_DIR = os.path.join(ROOT, "blender/scenes")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(SCENES_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, metallic=0.0, roughness=0.4, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_part(kind, name, loc, scale=(1, 1, 1), rot=(0, 0, 0), mat=None, smooth=True):
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=1.0, radius2=0.35, depth=1.0, location=loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=14, major_radius=1.0, minor_radius=0.38, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    if kind in ("cyl", "cone"):
        obj.rotation_euler = (rot[0] + math.pi / 2, rot[1], rot[2])
    else:
        obj.rotation_euler = rot
    if smooth and kind in ("sphere", "cyl", "cone", "torus"):
        bpy.ops.object.shade_smooth()
    if mat:
        obj.data.materials.append(mat)
    return obj


def qa_clean_scene():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            ngons = [f for f in bm.faces if len(f.verts) > 4]
            if ngons:
                bmesh.ops.triangulate(bm, faces=ngons)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(obj.data)
            bm.free()
            obj.data.update()


def export_glb(filename):
    qa_clean_scene()
    out_path = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=False,
        export_apply=True,
    )
    print(f"EXPORTED: {out_path} ({os.path.getsize(out_path)} bytes)")


def build_orbit_satellite():
    clear_scene()
    gold = make_mat("SatGoldFoil", (0.94, 0.72, 0.16, 1.0), metallic=0.92, roughness=0.28)
    hull = make_mat("SatHull", (0.85, 0.88, 0.92, 1.0), metallic=0.72, roughness=0.30)
    solar = make_mat("SatSolar", (0.06, 0.18, 0.45, 1.0), metallic=0.85, roughness=0.14)
    beacon = make_mat("SatBeacon", (0.2, 0.9, 1.0, 1.0), emission=(0.2, 0.9, 1.0, 1.0), emission_strength=4.0)

    add_part("cyl", "CoreBus", (0, 0, 0), (0.65, 0.65, 0.75), mat=gold)
    add_part("cyl", "UpperRing", (0, 0.78, 0), (0.58, 0.58, 0.12), mat=hull)
    add_part("cone", "AntennaDish", (0, 1.18, 0), (0.72, 0.72, 0.36), rot=(math.pi, 0, 0), mat=hull)
    add_part("cyl", "DishFeed", (0, 1.42, 0), (0.05, 0.05, 0.32), mat=hull)
    add_part("sphere", "Beacon", (0, 1.62, 0), (0.09, 0.09, 0.09), mat=beacon)
    # Solar wings
    for s in (-1, 1):
        add_part("cyl", f"WingArm_{s}", (s * 0.95, 0.1, 0), (0.06, 0.06, 0.45), rot=(0, 0, math.pi / 2), mat=hull)
        add_part("cube", f"SolarPanel_{s}_1", (s * 1.85, 0.1, 0), (0.85, 0.04, 0.52), mat=solar)
        add_part("cube", f"SolarFrame_{s}_1", (s * 1.85, 0.1, 0), (0.88, 0.03, 0.55), mat=hull)
        add_part("cube", f"SolarPanel_{s}_2", (s * 3.15, 0.1, 0), (0.85, 0.04, 0.52), mat=solar)
    export_glb("original_orbit_satellite.glb")


def build_medhu_vada():
    clear_scene()
    plate = make_mat("SteelPlate", (0.78, 0.80, 0.83, 1.0), metallic=0.88, roughness=0.22)
    vada = make_mat("CrispyVada", (0.72, 0.42, 0.12, 1.0), roughness=0.78)
    chutney = make_mat("CoconutChutney", (0.94, 0.93, 0.84, 1.0), roughness=0.55)
    sambar = make_mat("Sambar", (0.68, 0.28, 0.06, 1.0), roughness=0.30)

    add_part("cyl", "PlateBase", (0, 0.04, 0), (1.05, 1.05, 0.05), mat=plate)
    add_part("torus", "PlateRim", (0, 0.09, 0), (0.98, 0.98, 0.14), rot=(math.pi / 2, 0, 0), mat=plate)
    # 3 golden medhu vadas
    for i, (vx, vz) in enumerate([(-0.32, 0.18), (0.28, 0.26), (-0.02, -0.28)]):
        add_part("torus", f"Vada_{i}", (vx, 0.22, vz), (0.26, 0.26, 0.34), rot=(math.pi / 2, 0, i * 0.4), mat=vada)
    # Chutney & sambar katoris
    add_part("cyl", "ChutneyCup", (0.42, 0.18, -0.28), (0.24, 0.24, 0.16), mat=plate)
    add_part("cyl", "ChutneyFill", (0.42, 0.26, -0.28), (0.21, 0.21, 0.04), mat=chutney)
    add_part("cyl", "SambarCup", (-0.42, 0.18, -0.35), (0.22, 0.22, 0.15), mat=plate)
    add_part("cyl", "SambarFill", (-0.42, 0.25, -0.35), (0.19, 0.19, 0.04), mat=sambar)
    export_glb("original_medhu_vada.glb")


def build_mecha_bot():
    clear_scene()
    shell = make_mat("BotShell", (0.92, 0.94, 0.97, 1.0), metallic=0.45, roughness=0.25)
    trim = make_mat("BotTrim", (0.12, 0.16, 0.22, 1.0), metallic=0.72, roughness=0.32)
    gold = make_mat("BotGold", (0.96, 0.72, 0.14, 1.0), metallic=0.88, roughness=0.22)
    visor = make_mat("BotVisor", (0.12, 0.85, 1.0, 1.0), emission=(0.12, 0.85, 1.0, 1.0), emission_strength=3.6)

    # Treads base
    add_part("cube", "BaseChassis", (0, 0.28, 0), (0.62, 0.18, 0.72), mat=trim)
    for s in (-1, 1):
        add_part("cyl", f"WheelF_{s}", (s * 0.56, 0.22, 0.36), (0.22, 0.22, 0.12), rot=(0, 0, math.pi / 2), mat=trim)
        add_part("cyl", f"WheelR_{s}", (s * 0.56, 0.22, -0.36), (0.22, 0.22, 0.12), rot=(0, 0, math.pi / 2), mat=trim)
    # Torso & head
    add_part("cyl", "Torso", (0, 0.85, 0), (0.50, 0.50, 0.45), mat=shell)
    add_part("torus", "WaistRing", (0, 0.50, 0), (0.44, 0.44, 0.22), rot=(math.pi / 2, 0, 0), mat=gold)
    add_part("sphere", "Head", (0, 1.52, 0), (0.46, 0.38, 0.42), mat=shell)
    add_part("cube", "Visor", (0, 1.52, 0.35), (0.34, 0.14, 0.06), mat=visor)
    add_part("cyl", "Antenna", (0.24, 1.92, 0), (0.03, 0.03, 0.20), mat=gold)
    add_part("sphere", "AntennaTip", (0.24, 2.08, 0), (0.07, 0.07, 0.07), mat=visor)
    # Arms
    for s in (-1, 1):
        add_part("sphere", f"Shoulder_{s}", (s * 0.62, 1.08, 0), (0.16, 0.16, 0.16), mat=gold)
        add_part("cyl", f"Arm_{s}", (s * 0.72, 0.78, 0.12), (0.10, 0.10, 0.28), rot=(0.35, 0, 0), mat=shell)
    export_glb("original_mecha_bot.glb")


def build_alien_flora():
    clear_scene()
    stem = make_mat("FloraStem", (0.12, 0.42, 0.36, 1.0), roughness=0.55)
    glow_cyan = make_mat("FloraCyan", (0.15, 0.95, 0.85, 1.0), emission=(0.15, 0.95, 0.85, 1.0), emission_strength=2.8)
    glow_mag = make_mat("FloraMag", (0.95, 0.22, 0.75, 1.0), emission=(0.95, 0.22, 0.75, 1.0), emission_strength=2.6)
    rock = make_mat("FloraRock", (0.26, 0.28, 0.32, 1.0), roughness=0.88)

    add_part("sphere", "BaseRock", (0, 0.15, 0), (0.72, 0.24, 0.65), mat=rock)
    stalks = [
        (0.0, 0.85, 0.0, 0.06, 0.70, 0.0, 0.0, glow_cyan, 0.24),
        (-0.34, 0.62, 0.18, 0.05, 0.50, 0.25, 0.32, glow_mag, 0.18),
        (0.32, 0.58, -0.22, 0.05, 0.46, -0.22, -0.28, glow_cyan, 0.17),
        (0.18, 0.45, 0.32, 0.04, 0.34, 0.35, -0.18, glow_mag, 0.14),
    ]
    for i, (x, y, z, r, h, rx, rz, gmat, pr) in enumerate(stalks):
        add_part("cyl", f"Stem_{i}", (x, y * 0.5, z), (r, r, h), rot=(rx, 0, rz), mat=stem)
        add_part("sphere", f"Pod_{i}", (x, y + 0.15, z), (pr, pr * 0.78, pr), mat=gmat)
    export_glb("original_alien_flora.glb")


def build_apollo_csm():
    clear_scene()
    hull = make_mat("CSMHull", (0.86, 0.88, 0.90, 1.0), metallic=0.82, roughness=0.26)
    gold = make_mat("CSMGold", (0.95, 0.72, 0.18, 1.0), metallic=0.92, roughness=0.24)
    dark = make_mat("CSMDark", (0.16, 0.18, 0.22, 1.0), metallic=0.78, roughness=0.38)

    add_part("cone", "EngineBell", (0, 0.48, 0), (0.58, 0.58, 0.52), mat=dark)
    add_part("cyl", "ServiceModule", (0, 1.68, 0), (0.86, 0.86, 0.96), mat=hull)
    add_part("cyl", "GoldBand", (0, 2.52, 0), (0.88, 0.88, 0.16), mat=gold)
    add_part("cone", "CommandModule", (0, 3.32, 0), (0.86, 0.86, 0.92), mat=hull)
    add_part("cyl", "DockingProbe", (0, 4.18, 0), (0.14, 0.14, 0.24), mat=gold)
    for s in range(4):
        ang = s * math.pi / 2
        add_part("cube", f"RCS_{s}", (math.cos(ang) * 0.92, 1.95, math.sin(ang) * 0.92), (0.10, 0.18, 0.10), rot=(0, -ang, 0), mat=dark)
    export_glb("original_apollo_csm.glb")


def build_rice_platter():
    clear_scene()
    leaf = make_mat("BananaLeaf", (0.16, 0.54, 0.18, 1.0), roughness=0.38)
    rice = make_mat("SteamedRice", (0.96, 0.95, 0.90, 1.0), roughness=0.72)
    curry = make_mat("DalCurry", (0.86, 0.58, 0.10, 1.0), roughness=0.32)
    poriyal = make_mat("VegPoriyal", (0.28, 0.62, 0.20, 1.0), roughness=0.65)
    steel = make_mat("SteelBowl", (0.80, 0.82, 0.86, 1.0), metallic=0.88, roughness=0.22)

    add_part("cube", "BananaLeafBase", (0, 0.03, 0), (1.15, 0.03, 0.72), mat=leaf)
    add_part("sphere", "RiceMound", (-0.18, 0.12, 0.06), (0.44, 0.22, 0.36), mat=rice)
    add_part("sphere", "CurryTop", (-0.18, 0.28, 0.06), (0.20, 0.06, 0.16), mat=curry)
    add_part("sphere", "PoriyalSide", (0.46, 0.12, 0.18), (0.22, 0.11, 0.18), mat=poriyal)
    add_part("cyl", "SteelCup", (0.52, 0.16, -0.22), (0.20, 0.20, 0.14), mat=steel)
    add_part("cyl", "SteelCupFill", (0.52, 0.24, -0.22), (0.17, 0.17, 0.04), mat=curry)
    export_glb("original_rice_platter.glb")


if __name__ == "__main__":
    build_orbit_satellite()
    build_medhu_vada()
    build_mecha_bot()
    build_alien_flora()
    build_apollo_csm()
    build_rice_platter()
    print("ALL ORIGINAL WORLD PACK MODELS EXPORTED!")
