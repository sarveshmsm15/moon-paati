import math
import os
import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODELS_DIR = os.path.join(ROOT, "apps/web/public/models")
os.makedirs(MODELS_DIR, exist_ok=True)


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
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=1.0, radius2=0.58, depth=1.0, location=loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=12, major_radius=1.0, minor_radius=0.18, location=loc)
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


def build_dosa_bot():
    """Original MOON PAATI Dosa-Serving Helper Robot ('DOSA-BOT')."""
    clear_scene()
    indigo = make_mat("BotIndigo", (0.18, 0.22, 0.42, 1.0), metallic=0.68, roughness=0.28)
    steel = make_mat("BotSteel", (0.58, 0.62, 0.68, 1.0), metallic=0.84, roughness=0.24)
    gold = make_mat("BotGold", (0.95, 0.72, 0.16, 1.0), metallic=0.90, roughness=0.20)
    hat_white = make_mat("BotHat", (0.95, 0.94, 0.90, 1.0), roughness=0.72)
    screen = make_mat("BotScreen", (0.08, 0.28, 0.34, 1.0), roughness=0.14, emission=(0.10, 0.48, 0.54, 1.0), emission_strength=0.9)
    eye_glow = make_mat("BotEye", (0.28, 0.96, 1.0, 1.0), emission=(0.28, 0.96, 1.0, 1.0), emission_strength=3.6)
    dark = make_mat("BotHose", (0.14, 0.16, 0.20, 1.0), metallic=0.55, roughness=0.42)
    glove = make_mat("BotGlove", (0.96, 0.95, 0.92, 1.0), roughness=0.48)
    plate = make_mat("DosaPlate", (0.86, 0.88, 0.92, 1.0), metallic=0.88, roughness=0.18)
    dosa = make_mat("GoldenDosa", (0.86, 0.56, 0.18, 1.0), roughness=0.52)
    chutney = make_mat("CoconutChutney", (0.96, 0.95, 0.88, 1.0), roughness=0.55)

    # Rounded egg-like body & upper steel dome
    add_part("sphere", "LowerPod", (0, 0.92, 0), (0.62, 0.56, 0.56), mat=indigo)
    add_part("cone", "UpperTorso", (0, 1.48, 0), (0.58, 0.52, 0.62), mat=steel)
    add_part("torus", "WaistGold", (0, 1.16, 0), (0.60, 0.60, 0.20), rot=(math.pi / 2, 0, 0), mat=gold)
    # Chef toque hat
    add_part("cyl", "HatBand", (0, 1.92, 0), (0.29, 0.29, 0.18), mat=hat_white)
    add_part("sphere", "HatPuff", (0, 2.24, 0), (0.34, 0.26, 0.34), mat=hat_white)
    # Recessed face screen + cute glowing pill eyes
    add_part("cube", "FaceFrame", (0, 1.48, 0.41), (0.30, 0.17, 0.08), rot=(-0.18, 0, 0), mat=steel)
    add_part("cube", "FaceScreen", (0, 1.48, 0.44), (0.25, 0.13, 0.05), rot=(-0.18, 0, 0), mat=screen)
    add_part("sphere", "EyeL", (-0.09, 1.49, 0.47), (0.032, 0.052, 0.025), mat=eye_glow)
    add_part("sphere", "EyeR", (0.09, 1.49, 0.47), (0.032, 0.052, 0.025), mat=eye_glow)
    # Brass chest rivets
    for s in (-1, 1):
        add_part("cyl", f"ChestBolt_{s}", (s * 0.26, 1.24, 0.49), (0.065, 0.065, 0.04), rot=(math.pi / 2, 0, 0), mat=gold)
    # Curved segmented hose arms & white gloves holding a dosa plate forward
    for s in (-1, 1):
        add_part("cyl", f"Shoulder_{s}", (s * 0.56, 1.34, 0), (0.14, 0.14, 0.10), rot=(0, 0, math.pi / 2), mat=indigo)
        add_part("cyl", f"UpperArm_{s}", (s * 0.78, 1.22, 0.12), (0.075, 0.075, 0.24), rot=(0.45, 0, -s * 0.55), mat=dark)
        add_part("sphere", f"Elbow_{s}", (s * 0.88, 1.06, 0.26), (0.09, 0.09, 0.09), mat=indigo)
        add_part("cyl", f"ForeArm_{s}", (s * 0.62, 1.02, 0.48), (0.07, 0.07, 0.28), rot=(math.pi / 2, 0, s * 0.92), mat=dark)
        add_part("sphere", f"Hand_{s}", (s * 0.34, 1.00, 0.62), (0.13, 0.10, 0.12), mat=glove)
    # Steel plate + crispy golden lunar dosa + chutney bowl
    add_part("cyl", "ServePlate", (0, 1.02, 0.68), (0.36, 0.36, 0.03), mat=plate)
    add_part("cone", "DosaCone", (-0.06, 1.12, 0.68), (0.16, 0.12, 0.22), rot=(0.3, 0, 0.8), mat=dosa)
    add_part("cyl", "ChutneyCup", (0.18, 1.08, 0.68), (0.09, 0.09, 0.06), mat=plate)
    add_part("cyl", "ChutneyFill", (0.18, 1.11, 0.68), (0.075, 0.075, 0.02), mat=chutney)
    # Legs & heavy riveted boots
    for s in (-1, 1):
        add_part("cyl", f"Leg_{s}", (s * 0.26, 0.48, 0), (0.075, 0.075, 0.24), mat=dark)
        add_part("cyl", f"BootTop_{s}", (s * 0.26, 0.26, 0.02), (0.19, 0.19, 0.16), mat=steel)
        add_part("cyl", f"BootSole_{s}", (s * 0.26, 0.08, 0.02), (0.22, 0.22, 0.08), mat=indigo)
        add_part("torus", f"BootRim_{s}", (s * 0.26, 0.14, 0.02), (0.21, 0.21, 0.14), rot=(math.pi / 2, 0, 0), mat=gold)
    export_glb("original_breakfast_bot.glb")


def build_paati_hq():
    """Upgraded original stylized MOON PAATI head chef character."""
    clear_scene()
    skin = make_mat("PaatiSkin", (0.78, 0.54, 0.40, 1.0), roughness=0.58)
    hair = make_mat("PaatiHair", (0.90, 0.90, 0.92, 1.0), roughness=0.75)
    jasmine = make_mat("PaatiJasmine", (0.98, 0.98, 0.94, 1.0), roughness=0.6)
    saree = make_mat("PaatiSaree", (0.64, 0.08, 0.34, 1.0), roughness=0.56)
    zari = make_mat("PaatiZari", (0.96, 0.74, 0.16, 1.0), metallic=0.86, roughness=0.22)
    apron = make_mat("PaatiApron", (0.12, 0.18, 0.32, 1.0), roughness=0.68)
    glass = make_mat("PaatiGoldGlass", (0.95, 0.78, 0.28, 1.0), metallic=0.92, roughness=0.18)
    bindi = make_mat("PaatiBindi", (0.88, 0.08, 0.12, 1.0), roughness=0.4)
    shoe = make_mat("PaatiShoe", (0.34, 0.12, 0.12, 1.0), roughness=0.62)

    # Saree skirt + gold zari border
    add_part("cyl", "SareeSkirt", (0, 0.56, 0), (0.42, 0.44, 0.52), mat=saree)
    add_part("torus", "SareeZariBottom", (0, 0.09, 0), (0.43, 0.43, 0.26), rot=(math.pi / 2, 0, 0), mat=zari)
    # Torso & protective lunar chef apron
    add_part("sphere", "Torso", (0, 1.12, 0), (0.38, 0.34, 0.30), mat=saree)
    add_part("cube", "ApronFront", (0, 0.76, 0.31), (0.32, 0.52, 0.08), mat=apron)
    add_part("torus", "ApronStrap", (0, 1.38, 0.06), (0.18, 0.18, 0.14), rot=(0.6, 0, 0), mat=apron)
    # Shoes
    for s in (-1, 1):
        add_part("sphere", f"Shoe_{s}", (s * 0.18, 0.07, 0.14), (0.11, 0.07, 0.18), mat=shoe)
    # Expressive arms with gold bangles
    for s in (-1, 1):
        add_part("cyl", f"UpperArm_{s}", (s * 0.42, 1.16, 0.04), (0.09, 0.09, 0.20), rot=(0.25, 0, -s * 0.35), mat=saree)
        add_part("cyl", f"ForeArm_{s}", (s * 0.36, 0.96, 0.24), (0.075, 0.075, 0.18), rot=(1.2, 0, s * 0.55), mat=skin)
        add_part("torus", f"Bangle_{s}", (s * 0.28, 0.95, 0.32), (0.075, 0.075, 0.18), rot=(1.2, 0, s * 0.55), mat=zari)
        add_part("sphere", f"Hand_{s}", (s * 0.20, 0.94, 0.36), (0.075, 0.065, 0.08), mat=skin)
    # Head, warm cheeks, bindi, wire glasses, silver hair bun & jasmine garland
    add_part("sphere", "Head", (0, 1.66, 0), (0.28, 0.29, 0.27), mat=skin)
    add_part("sphere", "Nose", (0, 1.63, 0.26), (0.048, 0.042, 0.055), mat=skin)
    add_part("sphere", "Bindi", (0, 1.73, 0.26), (0.025, 0.025, 0.015), mat=bindi)
    for s in (-1, 1):
        add_part("torus", f"GlassRim_{s}", (s * 0.095, 1.68, 0.25), (0.068, 0.068, 0.09), mat=glass)
    add_part("sphere", "HairCap", (0, 1.78, -0.05), (0.29, 0.24, 0.26), mat=hair)
    add_part("sphere", "HairBun", (0, 1.92, -0.18), (0.16, 0.16, 0.15), mat=hair)
    add_part("torus", "JasmineRing", (0, 1.90, -0.16), (0.17, 0.17, 0.18), rot=(0.4, 0, 0), mat=jasmine)
    export_glb("original_paati_hq.glb")


if __name__ == "__main__":
    build_dosa_bot()
    build_paati_hq()
    print("EXPORTED DOSA-BOT & PAATI HQ!")
