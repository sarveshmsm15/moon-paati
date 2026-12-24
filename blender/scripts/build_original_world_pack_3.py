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
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=18, radius1=1.0, radius2=0.12, depth=1.0, location=loc)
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


def build_parking_bay():
    clear_scene()
    asphalt = make_mat("ParkAsphalt", (0.10, 0.12, 0.16, 1.0), roughness=0.88)
    stripe = make_mat("ParkYellow", (0.98, 0.80, 0.12, 1.0), emission=(0.98, 0.80, 0.12, 1.0), emission_strength=1.4)
    steel = make_mat("ParkSteel", (0.72, 0.76, 0.82, 1.0), metallic=0.8, roughness=0.28)
    light = make_mat("ParkLight", (0.28, 0.90, 1.0, 1.0), emission=(0.28, 0.90, 1.0, 1.0), emission_strength=3.6)

    add_part("cube", "Pad", (0, 0.05, 0), (3.6, 0.05, 2.4), mat=asphalt)
    for x in (-2.4, 0.0, 2.4):
        add_part("cube", f"Stripe_{x:.1f}", (x, 0.11, 0), (0.08, 0.02, 2.1), mat=stripe)
    for x in (-3.3, 3.3):
        add_part("cyl", f"Post_{x:.1f}", (x, 1.4, -2.1), (0.10, 0.10, 1.4), mat=steel)
    add_part("cube", "ArchTop", (0, 2.85, -2.1), (3.45, 0.14, 0.22), mat=steel)
    add_part("cube", "ArchGlow", (0, 2.74, -2.0), (3.2, 0.06, 0.08), mat=light)
    export_glb("original_parking_bay.glb")


def build_city_road():
    clear_scene()
    road = make_mat("RoadDeck", (0.12, 0.14, 0.18, 1.0), roughness=0.86)
    curb = make_mat("RoadCurb", (0.62, 0.66, 0.72, 1.0), roughness=0.5)
    dash = make_mat("RoadDash", (0.98, 0.82, 0.14, 1.0), emission=(0.98, 0.82, 0.14, 1.0), emission_strength=1.2)

    add_part("cube", "RoadSlab", (0, 0.05, 0), (4.5, 0.05, 2.2), mat=road)
    add_part("cube", "CurbN", (0, 0.14, -2.15), (4.5, 0.12, 0.16), mat=curb)
    add_part("cube", "CurbS", (0, 0.14, 2.15), (4.5, 0.12, 0.16), mat=curb)
    for x in (-3.0, -1.0, 1.0, 3.0):
        add_part("cube", f"Dash_{x:.1f}", (x, 0.11, 0), (0.55, 0.015, 0.09), mat=dash)
    export_glb("original_city_road.glb")


def build_lunar_tree():
    clear_scene()
    bark = make_mat("TreeBark", (0.36, 0.22, 0.12, 1.0), roughness=0.88)
    leaf1 = make_mat("TreeLeaf1", (0.10, 0.56, 0.26, 1.0), roughness=0.62)
    leaf2 = make_mat("TreeLeaf2", (0.14, 0.68, 0.34, 1.0), roughness=0.58)
    planter = make_mat("TreePlanter", (0.28, 0.32, 0.38, 1.0), roughness=0.5)

    add_part("cyl", "Planter", (0, 0.22, 0), (0.72, 0.72, 0.22), mat=planter)
    add_part("cyl", "Trunk", (0, 1.05, 0), (0.14, 0.14, 0.85), mat=bark)
    add_part("cone", "Canopy1", (0, 1.85, 0), (1.05, 1.05, 1.0), mat=leaf1)
    add_part("cone", "Canopy2", (0, 2.55, 0), (0.82, 0.82, 0.90), mat=leaf2)
    add_part("cone", "Canopy3", (0, 3.15, 0), (0.54, 0.54, 0.75), mat=leaf1)
    export_glb("original_lunar_tree.glb")


def build_earth_globe():
    clear_scene()
    ocean = make_mat("EarthOcean", (0.06, 0.36, 0.88, 1.0), roughness=0.35, emission=(0.04, 0.22, 0.55, 1.0), emission_strength=0.6)
    land = make_mat("EarthLand", (0.14, 0.62, 0.26, 1.0), roughness=0.68)
    cloud = make_mat("EarthCloud", (0.94, 0.96, 1.0, 1.0), roughness=0.8, emission=(0.75, 0.85, 1.0, 1.0), emission_strength=0.45)

    add_part("sphere", "EarthBody", (0, 0, 0), (2.2, 2.2, 2.2), mat=ocean)
    for (x, y, z, sx, sy, sz) in [
        (1.4, 0.5, 1.1, 0.75, 0.6, 0.55),
        (-1.2, 0.9, 1.0, 0.82, 0.5, 0.65),
        (0.2, -0.8, 1.65, 0.70, 0.55, 0.45),
        (-0.8, 0.2, -1.65, 0.90, 0.65, 0.48),
    ]:
        add_part("sphere", f"Land_{x:.1f}", (x, y, z), (sx, sy, sz), mat=land)
    add_part("torus", "CloudRing", (0, 0.25, 0), (2.32, 2.32, 0.14), rot=(0.4, 0.2, 0.1), mat=cloud)
    export_glb("original_earth_globe.glb")


if __name__ == "__main__":
    build_parking_bay()
    build_city_road()
    build_lunar_tree()
    build_earth_globe()
    print("ALL ORIGINAL WORLD PACK 3 MODELS EXPORTED!")
