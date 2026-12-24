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
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=1.0, radius2=0.32, depth=1.0, location=loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=12, major_radius=1.0, minor_radius=0.22, location=loc)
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


def build_ring_ship():
    clear_scene()
    hull = make_mat("RingHull", (0.88, 0.91, 0.95, 1.0), metallic=0.82, roughness=0.24)
    glow = make_mat("RingGlow", (0.20, 0.85, 1.0, 1.0), emission=(0.20, 0.85, 1.0, 1.0), emission_strength=3.8)
    dark = make_mat("RingDark", (0.14, 0.18, 0.24, 1.0), metallic=0.72, roughness=0.35)

    add_part("cyl", "CoreSpine", (0, 0, 0), (0.36, 0.36, 2.2), rot=(math.pi / 2, 0, 0), mat=hull)
    add_part("sphere", "BridgePod", (0, 0, 2.2), (0.52, 0.42, 0.65), mat=hull)
    add_part("torus", "WarpRing", (0, 0, 0.3), (1.85, 1.85, 0.65), mat=hull)
    add_part("torus", "WarpGlow", (0, 0, 0.3), (1.88, 1.88, 0.18), mat=glow)
    for ang in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
        add_part("cyl", f"Spoke_{ang:.2f}", (math.cos(ang) * 0.9, math.sin(ang) * 0.9, 0.3), (0.08, 0.08, 0.85), rot=(0, 0, ang - math.pi / 2), mat=dark)
    export_glb("original_ring_ship.glb")


def build_mothership():
    clear_scene()
    metal = make_mat("MothershipMetal", (0.42, 0.46, 0.54, 1.0), metallic=0.88, roughness=0.28)
    glow = make_mat("MothershipGlow", (0.15, 1.0, 0.72, 1.0), emission=(0.15, 1.0, 0.72, 1.0), emission_strength=4.0)
    core = make_mat("MothershipCore", (0.95, 0.22, 0.55, 1.0), emission=(0.95, 0.22, 0.55, 1.0), emission_strength=3.2)

    add_part("sphere", "SaucerBody", (0, 0.35, 0), (2.4, 0.55, 2.4), mat=metal)
    add_part("sphere", "TopDome", (0, 0.88, 0), (0.95, 0.52, 0.95), mat=glow)
    add_part("torus", "RimLight", (0, 0.32, 0), (2.32, 2.32, 0.32), rot=(math.pi / 2, 0, 0), mat=glow)
    add_part("cyl", "TractorEmitter", (0, -0.18, 0), (0.72, 0.72, 0.16), mat=core)
    export_glb("original_mothership.glb")


def build_oxygen_manifold():
    clear_scene()
    tank = make_mat("O2Tank", (0.90, 0.93, 0.96, 1.0), metallic=0.72, roughness=0.24)
    pipe = make_mat("O2Pipe", (0.20, 0.78, 1.0, 1.0), metallic=0.85, roughness=0.22)
    valve = make_mat("O2Valve", (0.95, 0.24, 0.20, 1.0), metallic=0.4, roughness=0.4)

    for i, tx in enumerate((-1.1, 0.0, 1.1)):
        add_part("cyl", f"Tank_{i}", (tx, 1.4, 0), (0.42, 0.42, 1.25), mat=tank)
        add_part("sphere", f"TankCap_{i}", (tx, 2.65, 0), (0.42, 0.42, 0.42), mat=pipe)
        add_part("cyl", f"Valve_{i}", (tx, 3.12, 0), (0.12, 0.12, 0.14), mat=valve)
    add_part("cyl", "MainHeader", (0, 1.85, 0.52), (0.10, 0.10, 1.55), rot=(0, 0, math.pi / 2), mat=pipe)
    add_part("cube", "BaseSkid", (0, 0.10, 0), (1.75, 0.12, 0.75), mat=tank)
    export_glb("original_oxygen_manifold.glb")


def build_mars_station():
    clear_scene()
    hull = make_mat("HabHull", (0.92, 0.90, 0.86, 1.0), roughness=0.45)
    trim = make_mat("HabTrim", (0.86, 0.34, 0.14, 1.0), roughness=0.38)
    solar = make_mat("HabSolar", (0.05, 0.18, 0.42, 1.0), metallic=0.82, roughness=0.16)
    win = make_mat("HabWin", (0.35, 0.88, 1.0, 1.0), emission=(0.35, 0.88, 1.0, 1.0), emission_strength=2.2)

    add_part("cyl", "HabCore", (0, 1.5, 0), (1.8, 1.8, 1.5), mat=hull)
    add_part("sphere", "HabRoof", (0, 2.95, 0), (1.8, 0.75, 1.8), mat=hull)
    add_part("torus", "AccentBand", (0, 1.5, 0), (1.84, 1.84, 0.30), rot=(math.pi / 2, 0, 0), mat=trim)
    add_part("cube", "Airlock", (0, 0.85, 2.15), (0.65, 0.85, 0.65), mat=hull)
    add_part("cube", "WindowFront", (0, 1.9, 1.78), (0.62, 0.32, 0.08), mat=win)
    add_part("cube", "SolarWing", (3.2, 1.4, 0), (1.1, 0.06, 1.6), mat=solar)
    export_glb("original_mars_station.glb")


def build_garlic_ginger_basket():
    clear_scene()
    basket = make_mat("BasketWood", (0.58, 0.36, 0.18, 1.0), roughness=0.82)
    garlic = make_mat("GarlicCream", (0.94, 0.90, 0.84, 1.0), roughness=0.58)
    ginger = make_mat("GingerTan", (0.76, 0.56, 0.32, 1.0), roughness=0.72)

    add_part("cyl", "BasketBase", (0, 0.18, 0), (0.58, 0.58, 0.22), mat=basket)
    for gx, gz in [(-0.22, 0.10), (0.05, 0.18), (-0.10, -0.18)]:
        add_part("sphere", f"Garlic_{gx:.2f}", (gx, 0.42, gz), (0.14, 0.12, 0.14), mat=garlic)
    for fx, fz in [(0.24, -0.05), (0.18, 0.16)]:
        add_part("sphere", f"Ginger_{fx:.2f}", (fx, 0.40, fz), (0.18, 0.10, 0.11), rot=(0.2, 0.5, 0.1), mat=ginger)
    export_glb("original_garlic_ginger_basket.glb")


def build_potato_sack():
    clear_scene()
    sack = make_mat("BurlapSack", (0.64, 0.48, 0.28, 1.0), roughness=0.92)
    potato = make_mat("PotatoSkin", (0.70, 0.50, 0.26, 1.0), roughness=0.80)

    add_part("cyl", "SackBody", (0, 0.38, 0), (0.44, 0.44, 0.38), mat=sack)
    add_part("torus", "SackCuff", (0, 0.72, 0), (0.42, 0.42, 0.28), rot=(math.pi / 2, 0, 0), mat=sack)
    for px, py, pz in [(-0.15, 0.76, 0.08), (0.12, 0.78, -0.06), (0.0, 0.84, 0.10)]:
        add_part("sphere", f"Potato_{px:.2f}", (px, py, pz), (0.14, 0.11, 0.18), rot=(0.3, 0.4, 0.1), mat=potato)
    export_glb("original_potato_sack.glb")


def build_sniper_rifle():
    clear_scene()
    body = make_mat("RifleBody", (0.16, 0.18, 0.24, 1.0), metallic=0.82, roughness=0.28)
    accent = make_mat("RifleGlow", (0.18, 0.90, 1.0, 1.0), emission=(0.18, 0.90, 1.0, 1.0), emission_strength=3.6)

    add_part("cube", "Receiver", (0, 0.22, 0), (0.10, 0.14, 0.55), mat=body)
    add_part("cyl", "Barrel", (0, 0.24, 0.95), (0.035, 0.035, 0.52), rot=(math.pi / 2, 0, 0), mat=body)
    add_part("cyl", "Scope", (0, 0.40, 0.08), (0.05, 0.05, 0.28), rot=(math.pi / 2, 0, 0), mat=body)
    add_part("cube", "PlasmaRail", (0, 0.24, 0.58), (0.12, 0.04, 0.32), mat=accent)
    add_part("cube", "Stock", (0, 0.16, -0.68), (0.08, 0.16, 0.24), mat=body)
    export_glb("original_sniper_rifle.glb")


def build_mecha_snail():
    clear_scene()
    shell = make_mat("SnailShell", (0.94, 0.46, 0.14, 1.0), metallic=0.68, roughness=0.26)
    body = make_mat("SnailBody", (0.82, 0.86, 0.92, 1.0), metallic=0.55, roughness=0.30)
    eye = make_mat("SnailEye", (0.20, 0.95, 1.0, 1.0), emission=(0.20, 0.95, 1.0, 1.0), emission_strength=4.0)

    add_part("cube", "HoverBase", (0, 0.16, 0), (0.36, 0.10, 0.62), mat=body)
    add_part("torus", "ShellSpiral", (0, 0.56, -0.10), (0.42, 0.42, 0.68), rot=(0, math.pi / 2, 0), mat=shell)
    add_part("sphere", "Head", (0, 0.32, 0.58), (0.24, 0.20, 0.24), mat=body)
    for s in (-1, 1):
        add_part("cyl", f"Stalk_{s}", (s * 0.12, 0.56, 0.72), (0.03, 0.03, 0.18), mat=body)
        add_part("sphere", f"Eye_{s}", (s * 0.12, 0.76, 0.72), (0.06, 0.06, 0.06), mat=eye)
    export_glb("original_mecha_snail.glb")


if __name__ == "__main__":
    build_ring_ship()
    build_mothership()
    build_oxygen_manifold()
    build_mars_station()
    build_garlic_ginger_basket()
    build_potato_sack()
    build_sniper_rifle()
    build_mecha_snail()
    print("ALL ORIGINAL WORLD PACK 2 MODELS EXPORTED!")
