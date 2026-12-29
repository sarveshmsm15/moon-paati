"""
Phase 13D: Optimize apps/web/public/models/optimized/in_railway_station.glb
Safely consolidates duplicate untextured Principled BSDF materials WITHOUT
dropping any embedded textures or losing face material assignments.
Never overwrites apps/web/public/models/in_railway_station.glb!
Outputs: apps/web/public/models/optimized/in_railway_station_atlas.glb
"""
import os
import json
import bpy

SRC = os.path.abspath("apps/web/public/models/optimized/in_railway_station.glb")
DST = os.path.abspath("apps/web/public/models/optimized/in_railway_station_atlas.glb")
STATS_OUT = os.path.abspath("blender/scripts/railway_station_atlas_stats_13d.json")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()


def gather_stats():
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    used_mats = set()
    slots = 0
    tris = 0
    for m in meshes:
        mesh_data = m.data
        mesh_data.calc_loop_triangles()
        tris += len(mesh_data.loop_triangles)
        for s in m.material_slots:
            slots += 1
            if s.material:
                used_mats.add(s.material.name)
    imgs = [i for i in bpy.data.images if i.size[0] > 0]
    return {
        "meshes": len(meshes),
        "material_slots": slots,
        "unique_materials": len(used_mats),
        "textures": len(imgs),
        "triangles": tris,
    }


def get_mat_signature(mat):
    if not mat or not mat.node_tree:
        return ("none", 0, 0, 0, 1, 0, 1, None)
    bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf:
        return ("other", mat.name)

    bc_in = bsdf.inputs.get("Base Color")
    img_name = None
    if bc_in and bc_in.is_linked:
        # Preserve every textured material cleanly by keying on image name
        for lk in bc_in.links:
            fn = lk.from_node
            if fn.type == "TEX_IMAGE" and fn.image:
                img_name = fn.image.name
                break
        if not img_name:
            return ("linked_other", mat.name)
        return ("textured", img_name)

    col = bc_in.default_value if bc_in else (0.8, 0.8, 0.8, 1.0)
    q = lambda v: round(float(v) * 12) / 12.0
    metal = bsdf.inputs.get("Metallic").default_value if bsdf.inputs.get("Metallic") else 0.0
    rough = bsdf.inputs.get("Roughness").default_value if bsdf.inputs.get("Roughness") else 0.5
    alpha = bsdf.inputs.get("Alpha").default_value if bsdf.inputs.get("Alpha") else 1.0
    return ("flat", q(col[0]), q(col[1]), q(col[2]), q(alpha), round(metal * 4) / 4, round(rough * 4) / 4)


before = gather_stats()
before["file_kb"] = round(os.path.getsize(SRC) / 1024.0, 1)

# Reassign duplicate material slots directly in place (safe for Blender 5.3)
sig_to_mat = {}
for obj in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
    orig_mats = [s.material for s in obj.material_slots]
    orig_poly_indices = [p.material_index for p in obj.data.polygons]

    new_mats = []
    remap = {}
    for old_i, mat in enumerate(orig_mats):
        sig = get_mat_signature(mat)
        if sig not in sig_to_mat:
            sig_to_mat[sig] = mat
        canon = sig_to_mat[sig]
        if canon not in new_mats:
            new_mats.append(canon)
        remap[old_i] = new_mats.index(canon)

    # First replace slots in place, then update polygon indices cleanly
    obj.data.materials.clear()
    for m in new_mats:
        obj.data.materials.append(m)
    for poly, old_idx in zip(obj.data.polygons, orig_poly_indices):
        poly.material_index = remap.get(old_idx, 0)

# Resize large textures to max 512px
for img in bpy.data.images:
    if img.size[0] > 512 or img.size[1] > 512:
        w = min(512, img.size[0])
        h = min(512, img.size[1])
        if w > 0 and h > 0:
            img.scale(w, h)

after = gather_stats()

bpy.ops.export_scene.gltf(
    filepath=DST,
    export_format="GLB",
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=7,
    export_image_format="WEBP",
    export_image_quality=72,
    use_selection=False,
)
after["file_kb"] = round(os.path.getsize(DST) / 1024.0, 1)

result = {"source": SRC, "output": DST, "before": before, "after": after}
with open(STATS_OUT, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2)

print("ATLAS_OPT_RESULT", json.dumps(result))
