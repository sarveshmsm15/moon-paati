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
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, location=loc)
    elif kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "torus":
        bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=14, location=loc)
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


def export_store(filename):
    qa_clean_scene()
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=False,
    )
    print(f"Exported {path}")


def add_common_deck_and_antenna(accent_rgba, ox=0.0):
    deck = make_mat("DeckTitanium", (0.20, 0.23, 0.28, 1.0), metallic=0.72, roughness=0.35)
    trim = make_mat("TrimGlow", accent_rgba, emission=accent_rgba, emission_strength=3.0)
    metal = make_mat("MastMetal", (0.62, 0.66, 0.72, 1.0), metallic=0.88, roughness=0.22)
    red_beacon = make_mat("BeaconRed", (1.0, 0.16, 0.16, 1.0), emission=(1.0, 0.16, 0.16, 1.0), emission_strength=4.5)

    add_part("cube", "BaseDeck", (ox, 0.08, 0.0), (2.75, 2.05, 0.09), mat=deck)
    add_part("cube", "FrontStepLight", (ox, 0.08, 2.06), (2.6, 0.04, 0.03), mat=trim)
    add_part("cyl", "AntennaMast", (ox - 1.7, 4.35, -0.7), (0.045, 0.045, 0.95), mat=metal)
    add_part("sphere", "AntennaBeacon", (ox - 1.7, 5.32, -0.7), (0.08, 0.08, 0.08), mat=red_beacon)
    return deck, trim, metal


def build_moonbrew(ox=0.0, export=True):
    if export:
        clear_scene()
    amber = (1.0, 0.66, 0.16, 1.0)
    deck, trim, metal = add_common_deck_and_antenna(amber, ox)
    hull = make_mat("BrewHull", (0.34, 0.36, 0.40, 1.0), metallic=0.75, roughness=0.28)
    warm_int = make_mat("BrewInterior", (0.98, 0.80, 0.48, 1.0), emission=(0.98, 0.74, 0.36, 1.0), emission_strength=1.1)
    coffee_brown = make_mat("BrewCounter", (0.28, 0.19, 0.13, 1.0), roughness=0.42)
    glass_dark = make_mat("BrewGlass", (0.08, 0.10, 0.14, 1.0), metallic=0.6, roughness=0.08)

    # Rounded cylindrical cafe pavilion + domed roof + glowing amber rings
    add_part("cyl", "CafeBody", (ox, 1.75, -0.25), (2.15, 1.45, 1.55), mat=hull)
    add_part("cyl", "CafeRoof", (ox, 3.40, -0.10), (2.35, 1.65, 0.24), mat=hull)
    add_part("sphere", "CafeDome", (ox, 3.55, -0.20), (1.75, 1.25, 0.55), mat=metal)
    add_part("torus", "RoofGlowRing", (ox, 3.42, -0.10), (2.38, 1.68, 0.055), rot=(math.radians(90), 0, 0), mat=trim)

    # Warm backlit storefront window & espresso bar
    add_part("cube", "StoreWindow", (ox, 1.95, 1.15), (1.85, 0.08, 0.95), mat=glass_dark)
    add_part("cube", "InteriorGlow", (ox, 1.95, 0.98), (1.70, 0.10, 0.85), mat=warm_int)
    add_part("cube", "BarCounter", (ox, 0.65, 1.35), (2.10, 0.42, 0.52), mat=coffee_brown)
    add_part("cube", "BarGlow", (ox, 0.65, 1.78), (2.05, 0.03, 0.04), mat=trim)
    # Espresso machine & brass urns on counter
    add_part("cube", "EspressoMachine", (ox - 0.55, 1.42, 1.22), (0.35, 0.24, 0.26), mat=metal)
    add_part("cyl", "FilterUrn", (ox + 0.45, 1.40, 1.22), (0.14, 0.14, 0.22), mat=trim)
    if export:
        export_store("store_moonbrew.glb")


def build_orbittech(ox=0.0, export=True):
    if export:
        clear_scene()
    cyan = (0.18, 0.78, 1.0, 1.0)
    deck, trim, metal = add_common_deck_and_antenna(cyan, ox)
    hull = make_mat("TechHull", (0.14, 0.18, 0.26, 1.0), metallic=0.84, roughness=0.24)
    screen = make_mat("TechScreen", (0.10, 0.55, 0.98, 1.0), emission=(0.12, 0.65, 1.0, 1.0), emission_strength=1.9)

    add_part("cube", "TechShell", (ox, 1.75, -0.25), (2.25, 1.25, 1.62), mat=hull)
    add_part("cube", "TechCanopy", (ox, 3.48, 0.05), (2.42, 1.52, 0.18), mat=metal)
    add_part("cube", "CanopyLed", (ox, 3.38, 1.58), (2.40, 0.05, 0.06), mat=trim)
    # Side vertical cyan light pillars
    for sx in (-2.28, 2.28):
        add_part("cube", f"PillarLed_{sx}", (ox + sx, 1.75, 1.02), (0.06, 0.08, 1.55), mat=trim)
    # Glowing display screens & counter
    for sx in (-1.0, 0.0, 1.0):
        add_part("cube", f"Display_{sx}", (ox + sx, 2.05, 1.04), (0.42, 0.04, 0.52), mat=screen)
    add_part("cube", "TechCounter", (ox, 0.62, 1.32), (2.15, 0.40, 0.48), mat=hull)
    add_part("cube", "CounterStrip", (ox, 0.64, 1.73), (2.10, 0.03, 0.04), mat=trim)
    # Rooftop dish
    add_part("sphere", "RadarDish", (ox + 1.15, 4.10, -0.35), (0.48, 0.16, 0.48), rot=(math.radians(35), 0, 0), mat=metal)
    if export:
        export_store("store_orbittech.glb")


def build_lunarpharma(ox=0.0, export=True):
    if export:
        clear_scene()
    mint = (0.12, 0.92, 0.64, 1.0)
    deck, trim, metal = add_common_deck_and_antenna(mint, ox)
    hull = make_mat("PharmaHull", (0.86, 0.90, 0.94, 1.0), metallic=0.25, roughness=0.32)
    shelf_glow = make_mat("PharmaShelf", (0.68, 0.98, 0.88, 1.0), emission=(0.18, 0.92, 0.64, 1.0), emission_strength=1.1)

    add_part("cube", "PharmaBase", (ox, 1.48, -0.22), (2.15, 1.25, 1.35), mat=hull)
    add_part("sphere", "PharmaDome", (ox, 2.82, -0.22), (2.18, 1.38, 1.10), mat=hull)
    add_part("torus", "DomeRing", (ox, 2.82, -0.22), (2.22, 1.42, 0.055), rot=(math.radians(90), 0, 0), mat=trim)
    # Glowing emerald medical cross sign
    add_part("cube", "CrossV", (ox - 1.35, 3.35, 1.05), (0.11, 0.06, 0.34), mat=trim)
    add_part("cube", "CrossH", (ox - 1.35, 3.35, 1.05), (0.34, 0.06, 0.11), mat=trim)
    # Lit apothecary shelving bay & desk
    add_part("cube", "ApothecaryBack", (ox, 1.80, 1.05), (1.75, 0.08, 0.82), mat=shelf_glow)
    add_part("cube", "PharmaCounter", (ox, 0.62, 1.28), (2.05, 0.38, 0.48), mat=deck)
    add_part("cube", "PharmaLed", (ox, 0.62, 1.68), (2.02, 0.03, 0.04), mat=trim)
    if export:
        export_store("store_lunarpharma.glb")


def build_lunarmart(ox=0.0, export=True):
    if export:
        clear_scene()
    gold = (1.0, 0.82, 0.12, 1.0)
    deck, trim, metal = add_common_deck_and_antenna(gold, ox)
    hull = make_mat("MartHull", (0.20, 0.24, 0.32, 1.0), metallic=0.68, roughness=0.30)
    fridge = make_mat("MartFridge", (0.32, 0.72, 1.0, 1.0), emission=(0.24, 0.64, 1.0, 1.0), emission_strength=1.5)
    shelf_warm = make_mat("MartShelf", (1.0, 0.78, 0.32, 1.0), emission=(0.95, 0.68, 0.18, 1.0), emission_strength=1.2)

    add_part("cube", "MartBody", (ox, 1.72, -0.25), (2.40, 1.30, 1.56), mat=hull)
    add_part("cube", "MartRoof", (ox, 3.38, 0.08), (2.56, 1.62, 0.24), mat=metal)
    # Angled glowing yellow storefront arch
    add_part("cube", "ArchTop", (ox, 3.24, 1.72), (2.48, 0.06, 0.06), mat=trim)
    for sx in (-2.42, 2.42):
        add_part("cube", f"ArchSide_{sx}", (ox + sx, 1.68, 1.68), (0.06, 0.06, 1.56), mat=trim)
    # Snack shelving + chilled blue drink fridge
    add_part("cube", "SnackBay", (ox - 0.55, 1.85, 1.08), (1.15, 0.08, 0.78), mat=shelf_warm)
    add_part("cube", "DrinkFridge", (ox + 1.25, 1.55, 1.08), (0.58, 0.10, 1.10), mat=fridge)
    add_part("cube", "MartCounter", (ox, 0.62, 1.35), (2.25, 0.42, 0.48), mat=hull)
    add_part("cube", "MartCounterLed", (ox, 0.62, 1.78), (2.20, 0.03, 0.04), mat=trim)
    if export:
        export_store("store_lunarmart.glb")


if __name__ == "__main__":
    # Export individual GLBs for Three.js /play world
    build_moonbrew(0.0, export=True)
    build_orbittech(0.0, export=True)
    build_lunarpharma(0.0, export=True)
    build_lunarmart(0.0, export=True)

    # Save combined master .blend scene so user can open all 4 stores in Blender 5.3.0
    clear_scene()
    build_moonbrew(-9.5, export=False)
    build_orbittech(-3.2, export=False)
    build_lunarpharma(3.2, export=False)
    build_lunarmart(9.5, export=False)
    qa_clean_scene()
    master_path = os.path.join(SCENES_DIR, "moon_stores.blend")
    bpy.ops.wm.save_as_mainfile(filepath=master_path)
    print(f"Saved master scene {master_path}")
