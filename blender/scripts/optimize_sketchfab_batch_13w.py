#!/usr/bin/env python3
"""
MOON PAATI — Phase 13W Reusable Blender 5.3 GLB Optimizer
Usage:
  blender --background --python blender/scripts/optimize_sketchfab_batch_13w.py -- <input.glb> <output.glb> [ratio] [max_tex]
Preserves UVs, materials, PBR maps, and animations; never modifies <input.glb>.
"""
import os
import sys
import json
import bpy

argv = sys.argv
if "--" in argv:
    argv = argv[argv.index("--") + 1:]
else:
    argv = []

if len(argv) < 2:
    print("Usage: -- <input.glb> <output.glb> [decimate_ratio] [max_tex_dim]")
    sys.exit(2)

in_path = os.path.abspath(argv[0])
out_path = os.path.abspath(argv[1])
ratio = float(argv[2]) if len(argv) >= 3 else 0.45
max_tex = int(argv[3]) if len(argv) >= 4 else 1024

in_bytes = os.path.getsize(in_path)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=in_path)

orig_tris = 0
dec_tris = 0
mesh_count = 0

for obj in bpy.context.scene.objects:
    if obj.type == "MESH" and obj.data:
        mesh_count += 1
        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        orig_tris += tris
        if tris > 500:
            mod = obj.modifiers.new(name="Decimate13W", type="DECIMATE")
            mod.ratio = ratio
            bpy.context.view_layer.objects.active = obj
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                obj.modifiers.remove(mod)
        dec_tris += sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)

resized_textures = 0
for img in bpy.data.images:
    w, h = img.size[0], img.size[1]
    if w > max_tex or h > max_tex:
        scale = max_tex / float(max(w, h))
        img.scale(max(1, int(w * scale)), max(1, int(h * scale)))
        resized_textures += 1

os.makedirs(os.path.dirname(out_path), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format="GLB",
    export_apply=False,
    export_texcoords=True,
    export_normals=True,
    export_materials="EXPORT",
    export_animations=True,
)
out_bytes = os.path.getsize(out_path)
print("OPT_RESULT:" + json.dumps({
    "in": os.path.basename(in_path),
    "out": os.path.basename(out_path),
    "inKB": round(in_bytes / 1024, 1),
    "outKB": round(out_bytes / 1024, 1),
    "reductionPct": round((1 - out_bytes / max(in_bytes, 1)) * 100, 1),
    "meshes": mesh_count,
    "origTris": orig_tris,
    "outTris": dec_tris,
    "resizedTextures": resized_textures,
}))
