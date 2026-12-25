import math
import os
import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODELS_DIR = os.path.join(ROOT, "apps/web/public/models")
os.makedirs(MODELS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, metallic=0.0, roughness=0.4, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_part(kind, name, loc, scale=(1, 1, 1), rot=(0, 0, 0), mat=None, smooth=True):
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    elif kind == "ico":
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=22, location=loc)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(vertices=22, radius1=1.0, radius2=0.18, depth=1.0, location=loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=12, major_radius=1.0, minor_radius=0.16, location=loc)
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


def build_asteroid():
    clear_scene()
    rock = make_mat("AstRock", (0.20, 0.22, 0.26, 1.0), metallic=0.28, roughness=0.86)
    ore = make_mat("AstGoldOre", (0.96, 0.72, 0.16, 1.0), metallic=0.9, roughness=0.25, emission=(0.8, 0.5, 0.05, 1.0), emission_strength=0.9)

    add_part("ico", "CoreBody", (0, 0, 0), (1.3, 1.65, 1.15), mat=rock, smooth=False)
    for (x, y, z, sx, sy, sz) in [
        (0.65, 0.55, 0.45, 0.55, 0.48, 0.52),
        (-0.72, -0.35, 0.48, 0.58, 0.62, 0.46),
        (0.25, -0.78, -0.52, 0.52, 0.45, 0.58),
    ]:
        add_part("ico", f"Chunk_{x:.2f}", (x, y, z), (sx, sy, sz), mat=rock, smooth=False)
    for (x, y, z, r) in [(0.75, 0.85, 0.2, 0.24), (-0.68, 0.12, 0.72, 0.22), (0.1, -0.82, 0.55, 0.20)]:
        add_part("ico", f"Ore_{x:.2f}", (x, y, z), (r, r, r), mat=ore, smooth=False)
    export_glb("original_asteroid.glb")


def build_rocket_gantry():
    clear_scene()
    pad = make_mat("LaunchPad", (0.24, 0.26, 0.30, 1.0), roughness=0.78)
    steel = make_mat("GantrySteel", (0.55, 0.58, 0.64, 1.0), metallic=0.78, roughness=0.32)
    rocket = make_mat("RocketWhite", (0.94, 0.95, 0.97, 1.0), metallic=0.25, roughness=0.30)
    trim = make_mat("RocketTrim", (0.12, 0.14, 0.18, 1.0), metallic=0.6, roughness=0.38)
    nose = make_mat("RocketNose", (0.90, 0.18, 0.28, 1.0), roughness=0.32)

    add_part("cube", "LaunchDeck", (0, 0.25, 0), (2.8, 0.25, 2.8), mat=pad)
    # Main rocket + twin solid boosters
    add_part("cyl", "CoreStage", (0, 3.8, 0), (0.55, 0.55, 3.2), mat=rocket)
    add_part("cyl", "BandDark", (0, 5.2, 0), (0.57, 0.57, 0.45), mat=trim)
    add_part("cone", "PayloadFairing", (0, 7.6, 0), (0.56, 0.56, 1.2), mat=nose)
    for s in (-1, 1):
        add_part("cyl", f"Booster_{s}", (s * 0.88, 2.5, 0), (0.28, 0.28, 2.0), mat=rocket)
        add_part("cone", f"BoosterNose_{s}", (s * 0.88, 4.7, 0), (0.28, 0.28, 0.45), mat=trim)
    # Lattice gantry tower
    for (tx, tz) in [(-1.85, -0.75), (-1.85, 0.75), (-2.65, -0.75), (-2.65, 0.75)]:
        add_part("cyl", f"TowerCol_{tx}_{tz}", (tx, 4.4, tz), (0.07, 0.07, 4.2), mat=steel)
    for y in (2.0, 4.0, 6.0, 8.0):
        add_part("cube", f"GantryDeck_{y}", (-2.25, y, 0), (0.48, 0.08, 0.82), mat=steel)
    add_part("cube", "CrewArm", (-1.1, 6.2, 0), (0.75, 0.12, 0.18), mat=steel)
    export_glb("original_rocket_gantry.glb")


def build_space_diner():
    clear_scene()
    pad = make_mat("DinerPad", (0.34, 0.36, 0.44, 1.0), metallic=0.55, roughness=0.4)
    hull = make_mat("DinerHull", (0.74, 0.72, 0.82, 1.0), metallic=0.35, roughness=0.28)
    purple = make_mat("DinerPurple", (0.42, 0.32, 0.65, 1.0), metallic=0.45, roughness=0.34)
    win = make_mat("DinerGlow", (1.0, 0.68, 0.28, 1.0), emission=(1.0, 0.62, 0.22, 1.0), emission_strength=2.2)

    add_part("cyl", "Deck", (0, 0.12, 0), (3.4, 3.4, 0.12), mat=pad)
    add_part("torus", "DeckRim", (0, 0.24, 0), (3.35, 3.35, 0.14), rot=(math.pi / 2, 0, 0), mat=purple)
    add_part("sphere", "PodBody", (0, 1.65, 0), (2.2, 1.25, 1.55), mat=hull)
    add_part("cube", "CounterWindow", (0, 1.55, 1.48), (1.35, 0.42, 0.10), mat=win)
    add_part("cube", "Awning", (0, 2.08, 1.85), (1.5, 0.06, 0.42), mat=hull)
    add_part("cube", "ServeLedge", (0, 1.05, 1.82), (1.45, 0.05, 0.35), mat=purple)
    add_part("cube", "EntryRamp", (1.95, 0.32, 1.45), (0.55, 0.18, 1.15), rot=(0.2, 0.5, 0), mat=purple)
    add_part("cone", "RoofDish", (-0.6, 3.25, -0.2), (0.45, 0.45, 0.25), rot=(math.pi * 0.8, 0, 0), mat=hull)
    export_glb("original_space_diner.glb")


def build_cyber_kitchen():
    clear_scene()
    steel = make_mat("KitSteel", (0.14, 0.16, 0.20, 1.0), metallic=0.82, roughness=0.28)
    counter = make_mat("KitCounter", (0.24, 0.26, 0.30, 1.0), roughness=0.4)
    led = make_mat("KitLED", (0.78, 0.94, 1.0, 1.0), emission=(0.78, 0.94, 1.0, 1.0), emission_strength=3.2)
    panel = make_mat("KitHolo", (0.20, 0.82, 1.0, 1.0), emission=(0.20, 0.82, 1.0, 1.0), emission_strength=2.4)

    # Tall sci-fi cryo-fridge unit
    add_part("cube", "FridgeBody", (-1.45, 1.45, 0), (0.62, 1.45, 0.55), mat=steel)
    add_part("cube", "FridgeWindow", (-1.45, 1.35, 0.56), (0.42, 0.82, 0.04), mat=led)
    add_part("cube", "HoloPad", (-0.98, 1.42, 0.56), (0.10, 0.14, 0.03), mat=panel)
    # Counter & upper illuminated cabinets
    add_part("cube", "BaseCabinet", (0.45, 0.52, 0), (1.25, 0.52, 0.52), mat=steel)
    add_part("cube", "CounterTop", (0.45, 1.06, 0.04), (1.30, 0.05, 0.58), mat=counter)
    add_part("cube", "UpperCab1", (0.05, 2.25, -0.15), (0.58, 0.42, 0.35), mat=steel)
    add_part("cube", "UpperCab2", (1.25, 2.25, -0.15), (0.58, 0.42, 0.35), mat=steel)
    add_part("cube", "UnderGlow", (0.45, 1.80, 0.12), (1.15, 0.04, 0.06), mat=led)
    export_glb("original_cyber_kitchen.glb")


def build_art_gallery():
    clear_scene()
    floor = make_mat("GalFloor", (0.94, 0.95, 0.97, 1.0), roughness=0.14, metallic=0.12)
    halo = make_mat("GalHalo", (0.90, 0.96, 1.0, 1.0), emission=(0.90, 0.96, 1.0, 1.0), emission_strength=2.8)
    art1 = make_mat("ArtGold", (0.96, 0.68, 0.16, 1.0), emission=(0.7, 0.45, 0.1, 1.0), emission_strength=0.8)
    art2 = make_mat("ArtCyan", (0.18, 0.78, 0.96, 1.0), emission=(0.12, 0.55, 0.8, 1.0), emission_strength=0.8)

    add_part("cyl", "GalleryDeck", (0, 0.10, 0), (3.2, 3.2, 0.10), mat=floor)
    add_part("cyl", "CenterPillar", (0, 1.55, 0), (0.52, 0.52, 1.45), mat=floor)
    add_part("torus", "PillarHalo", (0, 2.75, 0), (0.72, 0.72, 0.16), rot=(math.pi / 2, 0, 0), mat=halo)
    for i, ang in enumerate((0, math.pi / 2, math.pi, 3 * math.pi / 2)):
        px = math.cos(ang) * 0.62
        pz = math.sin(ang) * 0.62
        add_part("cube", f"ArtFrame_{i}", (px, 1.55, pz), (0.42, 0.48, 0.04), rot=(0, -ang + math.pi / 2, 0), mat=art1 if i % 2 == 0 else art2)
    export_glb("original_art_gallery.glb")


def build_biome_orb():
    clear_scene()
    glass = make_mat("OrbGlass", (0.65, 0.88, 1.0, 1.0), roughness=0.08, alpha=0.26)
    water = make_mat("OrbWater", (0.12, 0.74, 0.86, 1.0), roughness=0.14, emission=(0.06, 0.42, 0.54, 1.0), emission_strength=0.6)
    grass = make_mat("OrbGrass", (0.20, 0.66, 0.24, 1.0), roughness=0.72)
    bark = make_mat("OrbBark", (0.42, 0.24, 0.12, 1.0), roughness=0.85)
    fire = make_mat("OrbFire", (1.0, 0.48, 0.10, 1.0), emission=(1.0, 0.42, 0.08, 1.0), emission_strength=3.6)

    add_part("sphere", "OuterDome", (0, 0, 0), (1.45, 1.45, 1.45), mat=glass)
    add_part("cyl", "OceanDisc", (0, -0.25, 0), (1.28, 1.28, 0.18), mat=water)
    add_part("sphere", "Island", (0.22, -0.08, -0.15), (0.85, 0.24, 0.72), mat=grass)
    add_part("cyl", "TreeTrunk", (0.45, 0.42, -0.22), (0.07, 0.07, 0.38), mat=bark)
    add_part("sphere", "TreeCrown", (0.45, 0.82, -0.22), (0.34, 0.30, 0.34), mat=grass)
    add_part("cone", "Campfire", (-0.12, 0.22, 0.12), (0.12, 0.12, 0.18), mat=fire)
    export_glb("original_biome_orb.glb")


if __name__ == "__main__":
    build_asteroid()
    build_rocket_gantry()
    build_space_diner()
    build_cyber_kitchen()
    build_art_gallery()
    build_biome_orb()
    print("ALL ORIGINAL WORLD PACK 4 MODELS EXPORTED!")
