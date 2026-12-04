"""
MOON PAATI — Blender 5.x Procedural PBR Asset Pipeline
Generates smooth-shaded, beveled, Principled-BSDF PBR 3D models and exports
them as optimized GLB files for React Three Fiber + saves .blend sources.

Run headless:
  blender --background --python blender/scripts/export_assets.py
"""
import math
import os
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_GLB = os.path.join(ROOT, "apps", "web", "public", "models")
OUT_BLEND = os.path.join(ROOT, "blender", "source-files")
os.makedirs(OUT_GLB, exist_ok=True)
os.makedirs(OUT_BLEND, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.0, roughness=0.45, emission=None, emission_strength=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def smooth_and_bevel(obj, bevel_width=0.02, segments=2):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    if bevel_width > 0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel_width
        mod.segments = segments


def add_sphere(name, loc, radius, mat, scale=(1, 1, 1), segments=28):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=18, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    smooth_and_bevel(obj, 0)
    return obj


def add_box(name, loc, size, mat, rot=(0, 0, 0), bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    smooth_and_bevel(obj, bevel)
    return obj


def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), bevel=0.015):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    smooth_and_bevel(obj, bevel)
    return obj


def export_glb(filename):
    glb_path = os.path.join(OUT_GLB, filename)
    blend_path = os.path.join(OUT_BLEND, filename.replace(".glb", ".blend"))
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_apply=True,
    )
    print(f"[MOON PAATI BLENDER] Exported {glb_path}")


def build_astronaut():
    clear_scene()
    white = make_mat("SuitWhite", (0.95, 0.93, 0.90), metallic=0.1, roughness=0.35)
    navy = make_mat("SuitNavy", (0.07, 0.11, 0.22), metallic=0.35, roughness=0.4)
    gold = make_mat("SuitGold", (0.88, 0.55, 0.18), metallic=0.8, roughness=0.22)
    visor = make_mat("Visor", (0.92, 0.52, 0.14), metallic=0.95, roughness=0.08, emission=(0.87, 0.52, 0.21), emission_strength=0.25)
    cyan = make_mat("CoreCyan", (0.22, 0.74, 0.97), metallic=0.2, roughness=0.2, emission=(0.22, 0.74, 0.97), emission_strength=2.2)

    # Torso & Navy Belt
    add_box("Torso", (0, 0, 1.06), (0.56, 0.36, 0.68), white, bevel=0.06)
    add_box("Belt", (0, 0, 0.80), (0.59, 0.39, 0.14), navy, bevel=0.03)
    add_box("ChestBadge", (0, 0.19, 1.14), (0.20, 0.04, 0.14), gold, bevel=0.015)

    # Jetpack
    add_box("Jetpack", (0, -0.28, 1.08), (0.46, 0.24, 0.56), navy, bevel=0.05)
    add_cyl("JetCore", (0, -0.41, 1.08), 0.11, 0.05, cyan, rot=(math.pi / 2, 0, 0), bevel=0.01)

    # Helmet & Visor
    add_sphere("Helmet", (0, 0, 1.66), 0.32, white)
    add_sphere("Visor", (0, 0.15, 1.66), 0.24, visor, scale=(1.05, 0.88, 0.9))

    # Limbs
    add_cyl("ArmL", (-0.38, 0, 1.04), 0.10, 0.52, white, rot=(0, 0.12, 0), bevel=0.04)
    add_cyl("ArmR", (0.38, 0, 1.04), 0.10, 0.52, white, rot=(0, -0.12, 0), bevel=0.04)
    add_cyl("LegL", (-0.16, 0, 0.38), 0.12, 0.62, white, bevel=0.04)
    add_cyl("LegR", (0.16, 0, 0.38), 0.12, 0.62, white, bevel=0.04)
    add_box("BootL", (-0.16, 0.04, 0.08), (0.22, 0.32, 0.14), navy, bevel=0.03)
    add_box("BootR", (0.16, 0.04, 0.08), (0.22, 0.32, 0.14), navy, bevel=0.03)

    export_glb("astronaut.glb")


def build_paati():
    clear_scene()
    saree = make_mat("SareeMagenta", (0.62, 0.09, 0.32), roughness=0.55)
    zari = make_mat("ZariGold", (0.94, 0.64, 0.10), metallic=0.75, roughness=0.25)
    apron = make_mat("TechApron", (0.10, 0.15, 0.25), roughness=0.6)
    cyan = make_mat("PotGlow", (0.22, 0.74, 0.97), emission=(0.22, 0.74, 0.97), emission_strength=1.8)
    skin = make_mat("Skin", (0.76, 0.50, 0.28), roughness=0.55)
    hair = make_mat("SilverHair", (0.88, 0.90, 0.94), roughness=0.65)
    red = make_mat("SneakerRed", (0.68, 0.10, 0.12), roughness=0.45)

    # Sneakers
    add_box("ShoeL", (-0.14, 0.05, 0.07), (0.15, 0.26, 0.13), red, bevel=0.03)
    add_box("ShoeR", (0.14, 0.05, 0.07), (0.15, 0.26, 0.13), red, bevel=0.03)

    # Saree & Zari Border
    add_cyl("SareeSkirt", (0, 0, 0.58), 0.36, 0.94, saree, bevel=0.04)
    add_cyl("ZariBorder", (0, 0, 0.16), 0.38, 0.14, zari, bevel=0.02)
    add_cyl("Blouse", (0, 0, 1.20), 0.25, 0.42, saree, bevel=0.04)

    # Tech Apron + Glowing Pot
    add_box("Apron", (0, 0.22, 0.92), (0.38, 0.06, 0.70), apron, bevel=0.02)
    add_cyl("PotIcon", (0, 0.26, 1.05), 0.09, 0.02, cyan, rot=(math.pi / 2, 0, 0), bevel=0.005)

    # Head, Hair Bun, Spectacles, Bindi
    add_sphere("Head", (0, 0, 1.62), 0.23, skin)
    add_sphere("HairTop", (0, -0.02, 1.68), 0.22, hair, scale=(1.02, 1.02, 0.85))
    add_sphere("HairBun", (0, -0.24, 1.68), 0.11, hair)
    add_sphere("Bindi", (0, 0.225, 1.69), 0.022, red)
    add_cyl("GlassL", (-0.08, 0.21, 1.63), 0.05, 0.015, zari, rot=(math.pi / 2, 0, 0), bevel=0.005)
    add_cyl("GlassR", (0.08, 0.21, 1.63), 0.05, 0.015, zari, rot=(math.pi / 2, 0, 0), bevel=0.005)

    # Arms
    add_cyl("ArmL", (-0.30, 0.05, 1.18), 0.07, 0.38, skin, rot=(0.25, 0.25, 0), bevel=0.03)
    add_cyl("ArmR", (0.30, 0.05, 1.18), 0.07, 0.38, skin, rot=(0.25, -0.25, 0), bevel=0.03)

    export_glb("paati.glb")


def build_green_alien():
    clear_scene()
    green = make_mat("AlienGreen", (0.28, 0.50, 0.12), roughness=0.35)
    teal = make_mat("HelmetTeal", (0.06, 0.45, 0.58), metallic=0.3, roughness=0.3)
    boot = make_mat("BootBlue", (0.04, 0.50, 0.78), roughness=0.35)
    eye_w = make_mat("EyeWhite", (0.98, 0.98, 0.98), roughness=0.15)
    eye_b = make_mat("EyePupil", (0.04, 0.05, 0.08), roughness=0.1)
    orange = make_mat("BlasterOrange", (0.95, 0.45, 0.10), roughness=0.3)

    add_sphere("Body", (0, 0, 0.72), 0.42, green, scale=(1.0, 0.95, 1.08))
    add_sphere("Helmet", (0, 0, 0.94), 0.39, teal, scale=(1.02, 1.02, 0.65))
    add_cyl("AntennaL", (-0.38, 0, 0.98), 0.03, 0.26, green, rot=(0, 1.1, 0), bevel=0.01)
    add_cyl("AntennaR", (0.38, 0, 0.98), 0.03, 0.26, green, rot=(0, -1.1, 0), bevel=0.01)
    add_sphere("EyeWhite", (0, 0.36, 0.82), 0.14, eye_w)
    add_sphere("EyePupil", (0, 0.48, 0.82), 0.06, eye_b)
    add_box("Tooth", (0, 0.40, 0.64), (0.08, 0.04, 0.08), eye_w, bevel=0.01)
    add_box("BootL", (-0.18, 0.04, 0.14), (0.20, 0.30, 0.22), boot, bevel=0.05)
    add_box("BootR", (0.18, 0.04, 0.14), (0.20, 0.30, 0.22), boot, bevel=0.05)
    add_cyl("Blaster", (0.46, 0.24, 0.72), 0.07, 0.34, orange, rot=(math.pi / 2, 0, 0), bevel=0.02)

    export_glb("green_alien.glb")


def build_lunar_rover():
    clear_scene()
    chassis = make_mat("RoverWhite", (0.92, 0.93, 0.95), metallic=0.35, roughness=0.35)
    gold = make_mat("RoverGold", (0.87, 0.52, 0.18), metallic=0.75, roughness=0.25)
    tire = make_mat("RoverTire", (0.12, 0.14, 0.18), roughness=0.85)
    glass = make_mat("RoverGlass", (0.15, 0.35, 0.55), metallic=0.8, roughness=0.1)

    add_box("Chassis", (0, 0, 0.52), (1.7, 2.6, 0.55), chassis, bevel=0.08)
    add_box("Cab", (0, 0.35, 0.98), (1.3, 1.2, 0.52), gold, bevel=0.07)
    add_box("Windshield", (0, 0.92, 0.98), (1.1, 0.12, 0.38), glass, bevel=0.02)

    for wx in (-0.95, 0.95):
        for wy in (-0.9, 0.0, 0.9):
            add_cyl(f"Wheel_{wx}_{wy}", (wx, wy, 0.30), 0.30, 0.22, tire, rot=(0, math.pi / 2, 0), bevel=0.03)

    export_glb("lunar_rover.glb")


if __name__ == "__main__":
    build_astronaut()
    build_paati()
    build_green_alien()
    build_lunar_rover()
    print("[MOON PAATI BLENDER] All GLB assets generated successfully.")
