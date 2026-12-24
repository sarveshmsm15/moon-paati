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
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=12, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    if kind == "cyl":
        obj.rotation_euler = (rot[0] + math.pi / 2, rot[1], rot[2])
    else:
        obj.rotation_euler = rot
    if smooth and kind in ("sphere", "cyl", "torus"):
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


def build_lunar_car(ox=0.0, export=True):
    if export:
        clear_scene()
    hull = make_mat("CarHull", (0.90, 0.92, 0.95, 1.0), metallic=0.68, roughness=0.26)
    frame = make_mat("CarFrame", (0.14, 0.17, 0.22, 1.0), metallic=0.78, roughness=0.35)
    tire = make_mat("CarTire", (0.10, 0.10, 0.12, 1.0), roughness=0.88)
    gold = make_mat("CarGold", (0.95, 0.72, 0.16, 1.0), metallic=0.88, roughness=0.22)
    glass = make_mat("CarGlass", (0.06, 0.18, 0.34, 1.0), metallic=0.95, roughness=0.06)
    headlight = make_mat("CarLight", (0.35, 0.90, 1.0, 1.0), emission=(0.35, 0.90, 1.0, 1.0), emission_strength=3.8)
    taillight = make_mat("CarTail", (1.0, 0.16, 0.22, 1.0), emission=(1.0, 0.16, 0.22, 1.0), emission_strength=3.4)

    # Chassis & Armored Body
    add_part("cube", "Chassis", (ox, 0.56, 0.0), (0.95, 1.85, 0.22), mat=frame)
    add_part("cube", "LowerBody", (ox, 0.86, 0.05), (0.92, 1.62, 0.26), mat=hull)
    add_part("cube", "GoldTrimL", (ox - 0.94, 0.82, 0.05), (0.03, 1.55, 0.08), mat=gold)
    add_part("cube", "GoldTrimR", (ox + 0.94, 0.82, 0.05), (0.03, 1.55, 0.08), mat=gold)
    # Tinted Futuristic Cockpit Canopy
    add_part("sphere", "Canopy", (ox, 1.24, 0.18), (0.78, 1.15, 0.44), mat=glass)
    # Rear Spoiler & Roof Cargo Rack
    add_part("cube", "RoofRack", (ox, 1.38, -0.75), (0.72, 0.58, 0.08), mat=frame)
    add_part("cube", "Spoiler", (ox, 1.32, -1.78), (0.96, 0.18, 0.05), mat=gold)
    # Headlights & Taillights
    for sx in (-0.62, 0.62):
        add_part("sphere", f"Headlight_{sx}", (ox + sx, 0.86, 1.72), (0.14, 0.09, 0.11), mat=headlight)
        add_part("cube", f"Taillight_{sx}", (ox + sx, 0.88, -1.86), (0.20, 0.04, 0.07), mat=taillight)
    # 4 Wide Ribbed Lunar Tires + Gold Rims
    for sx in (-1.08, 1.08):
        for sz in (-1.18, 1.18):
            add_part("cyl", f"Wheel_{sx}_{sz}", (ox + sx, 0.44, sz), (0.44, 0.44, 0.24), rot=(0, math.radians(90), 0), mat=tire)
            add_part("cyl", f"Rim_{sx}_{sz}", (ox + sx * 1.11, 0.44, sz), (0.24, 0.24, 0.06), rot=(0, math.radians(90), 0), mat=gold)
    # Antenna
    add_part("cyl", "Antenna", (ox + 0.55, 1.72, -1.1), (0.025, 0.025, 0.52), mat=gold)

    if export:
        qa_clean_scene()
        out = os.path.join(MODELS_DIR, "lunar_car.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_yup=False)
        print(f"Exported {out}")


def build_lunar_bike(ox=0.0, export=True):
    if export:
        clear_scene()
    body = make_mat("BikeBody", (0.88, 0.12, 0.36, 1.0), metallic=0.72, roughness=0.20)
    dark = make_mat("BikeDark", (0.12, 0.14, 0.18, 1.0), metallic=0.82, roughness=0.30)
    cyan = make_mat("BikeCyan", (0.18, 0.88, 1.0, 1.0), emission=(0.18, 0.88, 1.0, 1.0), emission_strength=4.0)
    gold = make_mat("BikeGold", (1.0, 0.78, 0.14, 1.0), metallic=0.90, roughness=0.20)

    # Sculpted Aerodynamic Hover Frame
    add_part("sphere", "MainFairing", (ox, 0.82, 0.15), (0.34, 1.12, 0.28), mat=body)
    add_part("cube", "Spine", (ox, 0.68, -0.10), (0.18, 0.98, 0.16), mat=dark)
    add_part("cube", "Seat", (ox, 0.96, -0.35), (0.22, 0.44, 0.09), mat=dark)
    # Handlebars
    add_part("cyl", "HandleBar", (ox, 1.18, 0.58), (0.032, 0.032, 0.44), rot=(0, math.radians(90), 0), mat=gold)
    # Twin Glowing Hover Repulsor Rings (Front & Rear)
    for sz in (-0.98, 0.98):
        add_part("torus", f"HoverRing_{sz}", (ox, 0.42, sz), (0.38, 0.38, 0.055), rot=(math.radians(90), 0, 0), mat=cyan)
    # Rear Ion Thruster Jet + Front Beam
    add_part("cyl", "ThrusterNozzle", (ox, 0.78, -1.08), (0.18, 0.18, 0.20), rot=(math.radians(90), 0, 0), mat=dark)
    add_part("sphere", "ThrusterGlow", (ox, 0.78, -1.26), (0.14, 0.14, 0.14), mat=cyan)
    add_part("sphere", "NoseLight", (ox, 0.84, 1.24), (0.14, 0.10, 0.10), mat=gold)

    if export:
        qa_clean_scene()
        out = os.path.join(MODELS_DIR, "lunar_bike.glb")
        bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_yup=False)
        print(f"Exported {out}")


if __name__ == "__main__":
    build_lunar_car(0.0, export=True)
    build_lunar_bike(0.0, export=True)

    clear_scene()
    build_lunar_car(-3.2, export=False)
    build_lunar_bike(3.2, export=False)
    qa_clean_scene()
    master = os.path.join(SCENES_DIR, "moon_vehicles.blend")
    bpy.ops.wm.save_as_mainfile(filepath=master)
    print(f"Saved master scene {master}")
