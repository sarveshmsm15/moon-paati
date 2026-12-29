import os
import bpy

TARGETS = [
    ("in_railway_station.glb", 0.65),
    ("in_bus_stop.glb", 0.8),
    ("in_banyan_tree.glb", 0.38),
]

SRC_DIR = os.path.abspath("apps/web/public/models")
OUT_DIR = os.path.abspath("apps/web/public/models/optimized")
os.makedirs(OUT_DIR, exist_ok=True)


def mesh_stats():
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    mats = set()
    for m in meshes:
        for slot in m.material_slots:
            if slot.material:
                mats.add(slot.material.name)
    return len(meshes), len(mats)


for fname, decimate_ratio in TARGETS:
    src = os.path.join(SRC_DIR, fname)
    dst = os.path.join(OUT_DIR, fname)
    if not os.path.exists(src):
        print(f"SKIP missing {src}")
        continue

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    bpy.context.view_layer.update()

    before_meshes, before_mats = mesh_stats()

    # Non-destructive decimation on heavy static meshes + join into single object per asset where safe
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for obj in meshes:
        if len(obj.data.polygons) > 400 and decimate_ratio < 0.99:
            mod = obj.modifiers.new(name="OptDecimate", type="DECIMATE")
            mod.ratio = decimate_ratio
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.modifier_apply(modifier=mod.name)

    if len(meshes) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in meshes:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.join()

    # Resize any remaining large textures to max 512px
    for img in bpy.data.images:
        if img.size[0] > 512 or img.size[1] > 512:
            w = min(512, img.size[0])
            h = min(512, img.size[1])
            if w > 0 and h > 0:
                img.scale(w, h)

    after_meshes, after_mats = mesh_stats()

    bpy.ops.export_scene.gltf(
        filepath=dst,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_image_format="WEBP",
        export_image_quality=72,
        use_selection=False,
    )
    in_kb = os.path.getsize(src) / 1024
    out_kb = os.path.getsize(dst) / 1024
    print(f"OPT {fname}: {in_kb:.1f}KB -> {out_kb:.1f}KB | meshes {before_meshes}->{after_meshes} | mats {before_mats}->{after_mats}")
