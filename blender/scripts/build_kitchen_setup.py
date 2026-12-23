import math
import os
import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
OUT_GLB = os.path.join(ROOT, "apps/web/public/models/kitchen_setup.glb")
OUT_BLEND = os.path.join(ROOT, "blender/scenes/paati_kitchen.blend")
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, metallic=0.0, roughness=0.45, emission=None, emission_strength=0.0):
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
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=12, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=24, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    if kind in ("cyl", "cone"):
        obj.rotation_euler = (rot[0] + math.pi / 2, rot[1], rot[2])
    else:
        obj.rotation_euler = rot
    if smooth and kind in ("sphere", "cyl", "torus", "cone"):
        bpy.ops.object.shade_smooth()
    if mat:
        obj.data.materials.append(mat)
    return obj


def build_kitchen():
    clear_scene()

    steel = make_mat("Steel", (0.82, 0.85, 0.89, 1.0), metallic=0.88, roughness=0.22)
    steel_dark = make_mat("SteelDark", (0.28, 0.31, 0.36, 1.0), metallic=0.78, roughness=0.35)
    granite = make_mat("GraniteTop", (0.14, 0.16, 0.19, 1.0), metallic=0.15, roughness=0.25)
    copper = make_mat("CopperHood", (0.78, 0.42, 0.22, 1.0), metallic=0.9, roughness=0.24)
    brass = make_mat("BrassDavara", (0.90, 0.72, 0.24, 1.0), metallic=0.92, roughness=0.20)
    cast_iron = make_mat("CastIron", (0.12, 0.12, 0.14, 1.0), metallic=0.65, roughness=0.55)
    dosa_gold = make_mat("DosaGold", (0.92, 0.64, 0.20, 1.0), roughness=0.55)
    wood_warm = make_mat("WoodWarm", (0.48, 0.28, 0.14, 1.0), roughness=0.55)
    flame_amber = make_mat("FlameAmber", (1.0, 0.56, 0.12, 1.0), emission=(1.0, 0.56, 0.12, 1.0), emission_strength=3.5)
    flame_blue = make_mat("FlameBlue", (0.18, 0.72, 1.0, 1.0), emission=(0.18, 0.72, 1.0, 1.0), emission_strength=3.2)
    bulb_warm = make_mat("BulbWarm", (1.0, 0.90, 0.62, 1.0), emission=(1.0, 0.90, 0.62, 1.0), emission_strength=4.0)

    # 1. Modular Stainless Kitchen Counter + Dark Granite Countertop
    add_part("cube", "CounterBase", (0.0, 0.44, 0.0), (1.35, 0.48, 0.42), mat=steel_dark)
    add_part("cube", "CounterTop", (0.0, 0.90, 0.0), (1.42, 0.54, 0.045), mat=granite)
    add_part("cube", "CounterLed", (0.0, 0.84, 0.485), (1.32, 0.015, 0.018), mat=flame_amber)

    # Recessed cabinet doors & chrome handles
    for dx in (-0.82, 0.0, 0.82):
        add_part("cube", f"Door_{dx}", (dx, 0.43, 0.485), (0.36, 0.015, 0.32), mat=steel)
        add_part("cyl", f"Handle_{dx}", (dx, 0.68, 0.51), (0.012, 0.012, 0.11), rot=(0, 0, math.radians(90)), mat=brass)

    # 2. Commercial Cast-Iron Dual Burner Dosa Tava Stove
    add_part("cube", "StoveBase", (-0.35, 0.97, 0.02), (0.62, 0.38, 0.04), mat=steel)
    # Left Main Dosa Tava + Glowing Burner Ring + Golden Crispy Dosa
    add_part("torus", "BurnerL", (-0.58, 1.02, 0.02), (0.20, 0.20, 0.022), rot=(math.radians(90), 0, 0), mat=flame_amber)
    add_part("cyl", "DosaTava", (-0.58, 1.06, 0.02), (0.31, 0.31, 0.022), mat=cast_iron)
    add_part("cyl", "GoldenDosa", (-0.58, 1.09, 0.02), (0.25, 0.25, 0.012), mat=dosa_gold)
    # Right Simmer Burner + Blue Flame + Sambar Pot
    add_part("torus", "BurnerR", (0.0, 1.02, 0.02), (0.14, 0.14, 0.018), rot=(math.radians(90), 0, 0), mat=flame_blue)
    add_part("cyl", "SambarPot", (0.0, 1.15, 0.02), (0.15, 0.15, 0.11), mat=brass)
    add_part("torus", "PotRim", (0.0, 1.26, 0.02), (0.16, 0.16, 0.015), rot=(math.radians(90), 0, 0), mat=brass)

    # Stove control knobs
    for kx in (-0.75, -0.50, -0.20, 0.05):
        add_part("cyl", f"Knob_{kx}", (kx, 0.96, 0.415), (0.03, 0.03, 0.025), rot=(math.radians(90), 0, 0), mat=cast_iron)

    # 3. Brass Filter-Coffee Davara, Steel Tiffin Plates & Masala Dabba
    add_part("cyl", "CoffeeDavara", (0.78, 0.97, 0.16), (0.08, 0.08, 0.035), mat=brass)
    add_part("cyl", "CoffeeTumbler", (0.78, 1.04, 0.16), (0.055, 0.055, 0.055), mat=brass)
    for pi in range(3):
        add_part("cyl", f"Plate_{pi}", (1.06, 0.96 + pi * 0.026, -0.10), (0.14, 0.14, 0.012), mat=steel)
    add_part("cyl", "MasalaDabba", (0.62, 0.99, -0.14), (0.15, 0.15, 0.05), mat=steel)

    # 4. Back Spice Rack Shelf & Colorful Spice Jars
    add_part("cube", "BackPanel", (0.0, 1.48, -0.46), (1.36, 0.03, 0.56), mat=steel_dark)
    add_part("cube", "SpiceShelf", (0.0, 1.56, -0.34), (1.28, 0.14, 0.022), mat=wood_warm)
    jar_colors = [
        ("Turmeric", (0.95, 0.78, 0.12, 1.0)),
        ("Chili", (0.88, 0.16, 0.12, 1.0)),
        ("Coriander", (0.22, 0.68, 0.28, 1.0)),
        ("Mustard", (0.28, 0.18, 0.14, 1.0)),
        ("Salt", (0.95, 0.96, 0.98, 1.0)),
        ("Oil", (0.92, 0.70, 0.18, 1.0)),
    ]
    for idx, (jname, jcol) in enumerate(jar_colors):
        jx = -0.92 + idx * 0.36
        jm = make_mat(f"Jar_{jname}", jcol, roughness=0.3)
        add_part("cyl", f"SpiceJar_{jname}", (jx, 1.67, -0.34), (0.065, 0.065, 0.09), mat=jm)
        add_part("cyl", f"SpiceLid_{jname}", (jx, 1.77, -0.34), (0.068, 0.068, 0.02), mat=copper)

    # 5. Overhead Copper Extractor Hood + Brushed Support Rods + Warm Pendants
    add_part("cube", "ExtractorHood", (-0.30, 2.38, -0.02), (0.92, 0.42, 0.14), mat=copper)
    add_part("cyl", "ChimneyDuct", (-0.30, 2.95, -0.08), (0.18, 0.18, 0.44), mat=steel)
    for sx in (-1.15, 0.55):
        add_part("cyl", f"HoodRod_{sx}", (sx, 2.15, -0.36), (0.025, 0.025, 0.65), mat=steel)
    for bx in (-0.75, 0.15):
        add_part("sphere", f"PendantBulb_{bx}", (bx, 2.22, 0.08), (0.06, 0.06, 0.06), mat=bulb_warm)

    # 6. Small Lunar Diner Stool & Round Brass Side Table
    for sx in (-0.85, 0.55):
        add_part("cyl", f"StoolPost_{sx}", (sx, 0.32, 1.15), (0.04, 0.04, 0.30), mat=steel)
        add_part("cyl", f"StoolBase_{sx}", (sx, 0.03, 1.15), (0.22, 0.22, 0.025), mat=steel_dark)
        add_part("cyl", f"StoolSeat_{sx}", (sx, 0.63, 1.15), (0.22, 0.22, 0.045), mat=wood_warm)

    # Apply all transforms (scale=[1,1,1]), eliminate n-gons, unify outward normals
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

    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_apply=True,
        export_yup=False,
    )
    print(f"Saved {OUT_BLEND} and exported {OUT_GLB}")


if __name__ == "__main__":
    build_kitchen()
