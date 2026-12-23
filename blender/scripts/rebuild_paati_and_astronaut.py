import math
import os
import bpy
import bmesh

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../apps/web/public/models")
)
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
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


def add_part(kind, name, loc, scale=(1, 1, 1), rot=(0, 0, 0), mat=None, smooth=True, **kwargs):
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc, **kwargs)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, location=loc, **kwargs)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc, **kwargs)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=12, location=loc, **kwargs)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=20, location=loc, **kwargs)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    # Export uses export_yup=False so Three.js receives (X, Y=up, Z=depth).
    # Blender cylinders/cones default to pointing along Z, so offset X rotation by +90°
    # to make rot=(0,0,0) stand upright along Y (and rot=(90°,0,0) point forward along Z).
    if kind in ("cyl", "cone"):
        obj.rotation_euler = (rot[0] + math.pi / 2, rot[1], rot[2])
    else:
        obj.rotation_euler = rot
    if smooth and kind in ("sphere", "cyl", "torus", "cone"):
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
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=False,
    )
    print(f"Exported {path}")


def build_paati():
    clear_scene()
    skin, _ = build_human_base(
        "Paati",
        skin_rgba=(0.79, 0.54, 0.39, 1.0),
        top_rgba=(0.56, 0.08, 0.25, 1.0),    # Rich Maroon Silk Saree blouse/top
        pants_rgba=(0.52, 0.07, 0.24, 1.0),  # Maroon Silk Saree lower drape
        boot_rgba=(0.38, 0.12, 0.18, 1.0),   # Maroon lunar sneakers
        hair_rgba=(0.82, 0.84, 0.88, 1.0),   # Silver-grey hair
        shoulder_w=0.19,
        hip_w=0.185,
        chest_d=0.145,
        glasses=True,
    )
    gold = make_mat("PaatiGold", (0.88, 0.70, 0.20, 1.0), metallic=0.82, roughness=0.25)
    apron_navy = make_mat("PaatiApron", (0.12, 0.16, 0.26, 1.0), roughness=0.52)
    pot_glow = make_mat("PaatiPotGlow", (0.35, 0.82, 1.0, 1.0), emission=(0.35, 0.82, 1.0, 1.0), emission_strength=1.8)
    bindi_red = make_mat("PaatiBindi", (0.82, 0.10, 0.14, 1.0), roughness=0.35)

    # Full draped silk saree skirt + gold zari border
    add_part("cyl", "SareeSkirt", (0, 0.46, 0), (0.23, 0.19, 0.40), mat=make_mat("PaatiSaree", (0.54, 0.07, 0.24, 1.0), roughness=0.45))
    add_part("torus", "SareeGoldBorder", (0, 0.11, 0), (0.225, 0.19, 0.024), rot=(math.radians(90), 0, 0), mat=gold)
    add_part("cube", "SareePallu", (-0.08, 1.18, 0.12), (0.09, 0.03, 0.24), rot=(0, 0, math.radians(-28)), mat=gold)

    # Dark navy cooking-pot apron + glowing pot emblem
    add_part("cube", "ApronFront", (0, 0.86, 0.145), (0.15, 0.03, 0.30), mat=apron_navy)
    add_part("cube", "ApronPotIcon", (0, 0.99, 0.175), (0.055, 0.008, 0.04), mat=pot_glow)

    # Silver hair bun at back + red bindi on forehead + gold bangles
    add_part("sphere", "HairBun", (0, 1.56, -0.14), (0.085, 0.085, 0.08), mat=make_mat("PaatiBun", (0.82, 0.84, 0.88, 1.0), roughness=0.55))
    add_part("sphere", "Bindi", (0, 1.62, 0.128), (0.012, 0.012, 0.008), mat=bindi_red)
    for sx in (-1, 1):
        add_part("torus", f"Bangle_{sx}", (sx * 0.27, 0.81, 0.12), (0.045, 0.045, 0.01), rot=(math.radians(60), 0, 0), mat=gold)

    export_glb("paati.glb")


def build_astronaut():
    clear_scene()

    # Iconic Apollo 11 A7L Moonwalker Palette (matched to user's reference photo)
    suit_white = make_mat("EvaWhite", (0.93, 0.93, 0.91, 1.0), roughness=0.58)
    suit_dust = make_mat("EvaDust", (0.64, 0.62, 0.59, 1.0), roughness=0.86)
    boot_grey = make_mat("EvaBoot", (0.34, 0.33, 0.32, 1.0), roughness=0.88)
    glove_grey = make_mat("EvaGlove", (0.48, 0.46, 0.44, 1.0), roughness=0.68)
    visor_gold = make_mat("EvaVisorGold", (0.86, 0.70, 0.30, 1.0), metallic=1.0, roughness=0.05)
    ring_red = make_mat("EvaPortRed", (0.78, 0.14, 0.14, 1.0), metallic=0.45, roughness=0.32)
    ring_blue = make_mat("EvaPortBlue", (0.14, 0.36, 0.78, 1.0), metallic=0.45, roughness=0.32)
    strap_brown = make_mat("EvaStrap", (0.32, 0.22, 0.15, 1.0), roughness=0.65)
    plss_white = make_mat("PlssWhite", (0.90, 0.90, 0.89, 1.0), metallic=0.08, roughness=0.46)
    tech_dark = make_mat("TechDark", (0.16, 0.17, 0.20, 1.0), metallic=0.55, roughness=0.35)
    flag_red = make_mat("FlagRed", (0.75, 0.16, 0.18, 1.0), roughness=0.5)
    flag_blue = make_mat("FlagBlue", (0.12, 0.22, 0.48, 1.0), roughness=0.5)

    # Humanized Stance: Heavy Lunar-Dusted Boots, Calves, Knees & Thighs
    for idx, sx in enumerate((-0.145, 0.145)):
        yaw = -0.08 if idx == 0 else 0.08
        # Ribbed charcoal lunar overshoe + dusty toe cap
        add_part("sphere", f"BootSole_{sx}", (sx, 0.055, 0.05), (0.085, 0.14, 0.055), rot=(0, yaw, 0), mat=boot_grey)
        add_part("cyl", f"BootCuff_{sx}", (sx, 0.14, 0.0), (0.082, 0.085, 0.08), mat=suit_dust)
        # Dusty lower leg & articulated knee
        add_part("cyl", f"Calf_{sx}", (sx, 0.35, 0.0), (0.095, 0.098, 0.18), mat=suit_dust)
        add_part("sphere", f"Knee_{sx}", (sx, 0.53, 0.025), (0.098, 0.095, 0.088), mat=suit_dust)
        add_part("torus", f"KneePad_{sx}", (sx, 0.53, 0.02), (0.095, 0.095, 0.018), rot=(math.radians(90), 0, 0), mat=suit_white)
        # Upper thigh with subtle cargo pocket bulge
        add_part("cyl", f"Thigh_{sx}", (sx, 0.72, 0.0), (0.112, 0.112, 0.18), mat=suit_white)
        if idx == 1:
            add_part("cube", "CargoPocketR", (0.24, 0.70, 0.01), (0.032, 0.08, 0.11), mat=suit_white)

    # Pelvis, Waist Belt & Pressurized Humanized Torso
    add_part("sphere", "Pelvis", (0, 0.89, 0), (0.22, 0.15, 0.14), mat=suit_white)
    add_part("cyl", "WaistBelt", (0, 0.96, 0), (0.215, 0.152, 0.028), mat=strap_brown)
    add_part("cyl", "TorsoLower", (0, 1.07, 0), (0.22, 0.155, 0.12), mat=suit_white)
    add_part("cyl", "TorsoUpper", (0, 1.24, 0), (0.245, 0.17, 0.14), mat=suit_white)
    add_part("sphere", "ShoulderDeck", (0, 1.36, 0), (0.26, 0.17, 0.095), mat=suit_white)

    # Apollo A7L Chest Control Unit (OPS / RCU) + Red & Blue Umbilical Connectors
    add_part("cube", "ChestRCU", (0, 1.22, 0.185), (0.11, 0.065, 0.095), mat=plss_white)
    add_part("cube", "ChestRCUPanel", (0, 1.23, 0.252), (0.075, 0.012, 0.045), mat=tech_dark)
    add_part("cube", "ChestStrapL", (-0.095, 1.18, 0.165), (0.018, 0.016, 0.16), rot=(0, math.radians(-14), 0), mat=strap_brown)
    add_part("cube", "ChestStrapR", (0.095, 1.18, 0.165), (0.018, 0.016, 0.16), rot=(0, math.radians(14), 0), mat=strap_brown)
    # Iconic red & blue oxygen/water connectors on lower chest
    add_part("cyl", "PortRedL", (-0.065, 1.05, 0.165), (0.024, 0.024, 0.028), rot=(math.radians(90), 0, 0), mat=ring_red)
    add_part("cyl", "PortBlueL", (-0.065, 1.12, 0.168), (0.022, 0.022, 0.026), rot=(math.radians(90), 0, 0), mat=ring_blue)
    add_part("cyl", "PortRedR", (0.065, 1.05, 0.165), (0.024, 0.024, 0.028), rot=(math.radians(90), 0, 0), mat=ring_red)
    add_part("cyl", "PortBlueR", (0.065, 1.12, 0.168), (0.022, 0.022, 0.026), rot=(math.radians(90), 0, 0), mat=ring_blue)

    # Natural Articulated Arms, Flag Patch, Wrist Disconnect Rings & Grey Insulated Gloves
    for sx in (-1, 1):
        add_part("sphere", f"Shoulder_{sx}", (sx * 0.27, 1.34, 0), (0.092, 0.09, 0.09), mat=suit_white)
        add_part("cyl", f"UpperArm_{sx}", (sx * 0.30, 1.18, 0.02), (0.072, 0.074, 0.14), rot=(math.radians(-10), 0, math.radians(sx * 12)), mat=suit_white)
        add_part("sphere", f"Elbow_{sx}", (sx * 0.32, 1.05, 0.05), (0.068, 0.068, 0.068), mat=suit_dust)
        add_part("cyl", f"ForeArm_{sx}", (sx * 0.31, 0.94, 0.14), (0.062, 0.064, 0.125), rot=(math.radians(-38), 0, math.radians(-sx * 8)), mat=suit_white)
        # Red (left) / Blue (right) wrist disconnect rings
        add_part("torus", f"WristRing_{sx}", (sx * 0.30, 0.87, 0.22), (0.054, 0.054, 0.012), rot=(math.radians(52), 0, 0), mat=ring_red if sx == 1 else ring_blue)
        add_part("sphere", f"Glove_{sx}", (sx * 0.30, 0.83, 0.26), (0.056, 0.068, 0.052), mat=glove_grey)
    # Shoulder flag patch on left arm
    add_part("cube", "ShoulderFlag", (-0.34, 1.27, 0.02), (0.01, 0.048, 0.032), mat=flag_red)
    add_part("cube", "ShoulderFlagBlue", (-0.345, 1.28, 0.004), (0.01, 0.02, 0.016), mat=flag_blue)
    # Right-wrist watch strap
    add_part("torus", "WristWatch", (0.305, 0.89, 0.195), (0.058, 0.058, 0.009), rot=(math.radians(52), 0, 0), mat=tech_dark)

    # Thick White Apollo Helmet Shell + Black Gasket + Reflective GOLD Bubble Visor
    add_part("torus", "NeckRing", (0, 1.42, 0), (0.148, 0.148, 0.024), rot=(math.radians(90), 0, 0), mat=ring_blue)
    add_part("sphere", "HelmetShell", (0, 1.59, -0.015), (0.205, 0.205, 0.205), mat=suit_white)
    add_part("torus", "VisorBezel", (0, 1.59, 0.088), (0.168, 0.165, 0.018), mat=tech_dark)
    add_part("sphere", "HelmetVisorGold", (0, 1.59, 0.068), (0.172, 0.155, 0.158), mat=visor_gold)

    # Compact Tall Apollo PLSS Life-Support Backpack (hugs back cleanly, no bulky wings)
    add_part("cube", "PlssMain", (0, 1.34, -0.22), (0.22, 0.115, 0.34), mat=plss_white)
    add_part("cube", "PlssTopCap", (0, 1.70, -0.21), (0.19, 0.095, 0.045), mat=suit_dust)
    add_part("cube", "PlssSideTrim", (0, 1.34, -0.335), (0.18, 0.018, 0.24), mat=tech_dark)

    # Sleek Tactical Pulse Blaster in Right Hand
    gun_metal = make_mat("GunMetal", (0.14, 0.16, 0.20, 1.0), metallic=0.88, roughness=0.22)
    gun_glow = make_mat("GunGlow", (0.12, 0.85, 1.0, 1.0), emission=(0.12, 0.85, 1.0, 1.0), emission_strength=2.2)
    add_part("cube", "BlasterBody", (0.31, 0.85, 0.42), (0.036, 0.052, 0.19), mat=gun_metal)
    add_part("cyl", "BlasterBarrel", (0.31, 0.87, 0.64), (0.014, 0.014, 0.16), rot=(math.radians(90), 0, 0), mat=gun_metal)
    add_part("cube", "BlasterCoil", (0.31, 0.89, 0.46), (0.018, 0.014, 0.11), mat=gun_glow)
    add_part("cube", "BlasterSight", (0.31, 0.92, 0.38), (0.02, 0.02, 0.045), mat=tech_dark)

    export_glb("astronaut.glb")


def build_human_base(
    prefix,
    skin_rgba,
    top_rgba,
    pants_rgba,
    boot_rgba,
    hair_rgba,
    shoulder_w=0.20,
    hip_w=0.14,
    chest_d=0.13,
    beard=False,
    ponytail=False,
    glasses=False,
):
    skin = make_mat(f"{prefix}Skin", skin_rgba, roughness=0.48)
    top = make_mat(f"{prefix}Top", top_rgba, roughness=0.52)
    pants = make_mat(f"{prefix}Pants", pants_rgba, roughness=0.58)
    boots = make_mat(f"{prefix}Boots", boot_rgba, roughness=0.38)
    hair = make_mat(f"{prefix}Hair", hair_rgba, roughness=0.45)
    sclera = make_mat(f"{prefix}Sclera", (0.97, 0.97, 0.98, 1.0), roughness=0.2)
    iris = make_mat(f"{prefix}Iris", (0.09, 0.07, 0.06, 1.0), roughness=0.15)
    lip = make_mat(f"{prefix}Lip", (0.62, 0.34, 0.32, 1.0), roughness=0.42)
    belt_mat = make_mat(f"{prefix}Belt", (0.12, 0.12, 0.14, 1.0), metallic=0.35, roughness=0.35)

    # Articulated Boots, Calves, Knees, Thighs (natural 1.72m human stance)
    for sx in (-0.105, 0.105):
        add_part("sphere", f"{prefix}BootSole_{sx}", (sx, 0.045, 0.045), (0.062, 0.115, 0.045), mat=boots)
        add_part("cyl", f"{prefix}Ankle_{sx}", (sx, 0.11, 0.0), (0.052, 0.052, 0.07), mat=boots)
        add_part("cyl", f"{prefix}Calf_{sx}", (sx, 0.32, 0.0), (0.062, 0.064, 0.17), mat=pants)
        add_part("sphere", f"{prefix}Knee_{sx}", (sx, 0.50, 0.01), (0.064, 0.064, 0.064), mat=pants)
        add_part("cyl", f"{prefix}Thigh_{sx}", (sx, 0.69, 0.0), (0.076, 0.078, 0.17), mat=pants)

    # Pelvis, Belt & Sculpted Torso
    add_part("sphere", f"{prefix}Pelvis", (0, 0.86, 0), (hip_w, 0.11, 0.11), mat=pants)
    add_part("cyl", f"{prefix}Belt", (0, 0.92, 0), (hip_w * 0.96, 0.105, 0.028), mat=belt_mat)
    add_part("cyl", f"{prefix}Waist", (0, 1.02, 0), (hip_w * 0.95, 0.105, 0.10), mat=top)
    add_part("cyl", f"{prefix}Chest", (0, 1.22, 0), (shoulder_w, chest_d, 0.15), mat=top)
    add_part("sphere", f"{prefix}ChestCap", (0, 1.33, 0), (shoulder_w * 0.98, chest_d * 0.92, 0.09), mat=top)

    # Articulated Shoulders, Upper Arms, Forearms & Hands
    for sx in (-1, 1):
        ax = sx * (shoulder_w + 0.03)
        add_part("sphere", f"{prefix}Shoulder_{sx}", (ax, 1.34, 0), (0.068, 0.068, 0.068), mat=top)
        add_part("cyl", f"{prefix}UpperArm_{sx}", (ax + sx * 0.03, 1.18, 0.01), (0.052, 0.052, 0.14), rot=(math.radians(-8), 0, math.radians(sx * 10)), mat=top)
        add_part("sphere", f"{prefix}Elbow_{sx}", (ax + sx * 0.055, 1.04, 0.03), (0.048, 0.048, 0.048), mat=top)
        add_part("cyl", f"{prefix}ForeArm_{sx}", (ax + sx * 0.06, 0.90, 0.08), (0.044, 0.044, 0.13), rot=(math.radians(-26), 0, math.radians(-sx * 4)), mat=top)
        add_part("sphere", f"{prefix}Hand_{sx}", (ax + sx * 0.05, 0.77, 0.14), (0.038, 0.048, 0.032), mat=skin)

    # Neck & Realistic Human Head + Facial Features
    add_part("cyl", f"{prefix}Neck", (0, 1.43, 0), (0.056, 0.058, 0.065), mat=skin)
    add_part("sphere", f"{prefix}Head", (0, 1.57, 0.01), (0.105, 0.115, 0.128), mat=skin)
    add_part("sphere", f"{prefix}Jaw", (0, 1.50, 0.035), (0.082, 0.088, 0.065), mat=skin)
    add_part("sphere", f"{prefix}Nose", (0, 1.56, 0.125), (0.018, 0.025, 0.024), mat=skin)
    for ex in (-0.102, 0.102):
        add_part("sphere", f"{prefix}Ear_{ex}", (ex, 1.56, 0.0), (0.016, 0.026, 0.034), mat=skin)
    for ex in (-0.042, 0.042):
        add_part("sphere", f"{prefix}EyeW_{ex}", (ex, 1.59, 0.106), (0.020, 0.012, 0.014), mat=sclera)
        add_part("sphere", f"{prefix}EyeI_{ex}", (ex, 1.59, 0.117), (0.010, 0.008, 0.010), mat=iris)
        add_part("cube", f"{prefix}Brow_{ex}", (ex, 1.618, 0.109), (0.024, 0.006, 0.005), mat=hair)
    add_part("sphere", f"{prefix}Lips", (0, 1.515, 0.112), (0.028, 0.012, 0.010), mat=lip)

    # Natural Hair
    add_part("sphere", f"{prefix}HairCap", (0, 1.61, -0.01), (0.112, 0.122, 0.112), mat=hair)
    add_part("sphere", f"{prefix}HairBack", (0, 1.56, -0.06), (0.106, 0.09, 0.105), mat=hair)
    if ponytail:
        add_part("sphere", f"{prefix}Ponytail", (0, 1.48, -0.145), (0.055, 0.055, 0.11), rot=(math.radians(22), 0, 0), mat=hair)
    if beard:
        add_part("sphere", f"{prefix}Mustache", (0, 1.532, 0.115), (0.034, 0.012, 0.010), mat=hair)
    if glasses:
        frame = make_mat(f"{prefix}GlassFrame", (0.14, 0.14, 0.18, 1.0), metallic=0.7, roughness=0.2)
        for gx in (-0.042, 0.042):
            add_part("torus", f"{prefix}Glass_{gx}", (gx, 1.59, 0.124), (0.028, 0.022, 0.005), rot=(math.radians(90), 0, 0), mat=frame)
        add_part("cube", f"{prefix}GlassBridge", (0, 1.592, 0.125), (0.015, 0.004, 0.004), mat=frame)

    return skin, top


def build_chef_mani():
    clear_scene()
    _, coat = build_human_base(
        "Mani",
        skin_rgba=(0.76, 0.52, 0.37, 1.0),
        top_rgba=(0.96, 0.97, 0.99, 1.0),
        pants_rgba=(0.14, 0.17, 0.24, 1.0),
        boot_rgba=(0.15, 0.15, 0.18, 1.0),
        hair_rgba=(0.08, 0.07, 0.08, 1.0),
        shoulder_w=0.21,
        beard=True,
    )
    apron = make_mat("ManiApron", (0.48, 0.22, 0.11, 1.0), roughness=0.52)
    add_part("cube", "ApronFront", (0, 0.96, 0.115), (0.14, 0.025, 0.24), mat=apron)
    add_part("cyl", "ChefHatBase", (0, 1.71, 0), (0.11, 0.11, 0.065), mat=coat)
    add_part("sphere", "ChefHatTop", (0, 1.79, 0), (0.135, 0.135, 0.075), mat=coat)
    export_glb("chef.glb")


def build_botanist_kavya():
    clear_scene()
    build_human_base(
        "Kavya",
        skin_rgba=(0.82, 0.59, 0.43, 1.0),
        top_rgba=(0.38, 0.50, 0.19, 1.0),    # Olive-green hydroponics jumpsuit
        pants_rgba=(0.32, 0.42, 0.16, 1.0),
        boot_rgba=(0.24, 0.28, 0.16, 1.0),
        hair_rgba=(0.10, 0.08, 0.07, 1.0),
        shoulder_w=0.17,
        hip_w=0.145,
        chest_d=0.11,
        ponytail=True,
        glasses=False,
    )
    pot = make_mat("KavyaPot", (0.28, 0.20, 0.14, 1.0), roughness=0.7)
    leaf = make_mat("KavyaLeaf", (0.18, 0.78, 0.28, 1.0), roughness=0.4)
    add_part("cyl", "PlantPot", (-0.28, 0.88, 0.16), (0.05, 0.04, 0.05), mat=pot)
    add_part("sphere", "PlantLeafL", (-0.31, 0.97, 0.16), (0.04, 0.015, 0.025), rot=(0, 0, math.radians(30)), mat=leaf)
    add_part("sphere", "PlantLeafR", (-0.25, 0.97, 0.16), (0.04, 0.015, 0.025), rot=(0, 0, math.radians(-30)), mat=leaf)
    trim = make_mat("KavyaTrim", (0.10, 0.88, 0.60, 1.0), emission=(0.05, 0.5, 0.35, 1.0), emission_strength=0.4, roughness=0.3)
    tablet = make_mat("KavyaTablet", (0.10, 0.14, 0.22, 1.0), metallic=0.5, roughness=0.2)
    add_part("cube", "BioBadge", (0.09, 1.24, 0.115), (0.035, 0.008, 0.028), mat=trim)
    add_part("cube", "Tablet", (0.0, 0.83, 0.21), (0.10, 0.012, 0.075), rot=(math.radians(-22), 0, 0), mat=tablet)
    export_glb("botanist.glb")


def build_commander_vikram():
    clear_scene()
    build_human_base(
        "Vikram",
        skin_rgba=(0.70, 0.47, 0.33, 1.0),
        top_rgba=(0.13, 0.24, 0.46, 1.0),
        pants_rgba=(0.10, 0.15, 0.28, 1.0),
        boot_rgba=(0.14, 0.14, 0.18, 1.0),
        hair_rgba=(0.12, 0.12, 0.14, 1.0),
        shoulder_w=0.22,
        beard=True,
    )
    gold = make_mat("VikramGold", (0.95, 0.74, 0.18, 1.0), metallic=0.75, roughness=0.25)
    add_part("cube", "EpauletL", (-0.17, 1.37, 0), (0.055, 0.035, 0.012), mat=gold)
    add_part("cube", "EpauletR", (0.17, 1.37, 0), (0.055, 0.035, 0.012), mat=gold)
    add_part("cube", "CommBadge", (0.09, 1.25, 0.13), (0.038, 0.008, 0.022), mat=gold)
    export_glb("commander.glb")


def build_scientist_meera():
    clear_scene()
    build_human_base(
        "Meera",
        skin_rgba=(0.80, 0.56, 0.40, 1.0),
        top_rgba=(0.94, 0.96, 0.99, 1.0),
        pants_rgba=(0.20, 0.22, 0.28, 1.0),
        boot_rgba=(0.18, 0.20, 0.24, 1.0),
        hair_rgba=(0.09, 0.07, 0.07, 1.0),
        shoulder_w=0.17,
        hip_w=0.14,
        chest_d=0.11,
        ponytail=True,
        glasses=True,
    )
    cyan = make_mat("MeeraCyan", (0.22, 0.74, 0.97, 1.0), emission=(0.1, 0.5, 0.8, 1.0), emission_strength=0.4)
    add_part("cube", "ResearchBadge", (-0.08, 1.24, 0.112), (0.034, 0.008, 0.024), mat=cyan)
    export_glb("scientist.glb")


if __name__ == "__main__":
    build_paati()
    build_astronaut()
    build_chef_mani()
    build_botanist_kavya()
    build_commander_vikram()
    build_scientist_meera()
