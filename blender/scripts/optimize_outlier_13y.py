#!/usr/bin/env python3
"""
MOON PAATI — Phase 13Y Outlier GLB Optimizer
Handles the ~100 stubborn >900KB models where standard DECIMATE hit:
  1. Unwelded photogrammetry soup (remove_doubles before decimate!)
  2. Hundreds of tiny disconnected meshes (safe join for static models)
  3. Massive unused morph/shape-key deltas inflating GLB >10MB
Never modifies input GLB. Preserves UVs, materials, textures (WEBP), and normal animations.
"""
import os
import sys
import json
import time
import math
import bpy
import bmesh
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if len(argv) < 2:
    sys.exit(2)

in_path = os.path.abspath(argv[0])
out_path = os.path.abspath(argv[1])
target_tris = int(argv[2]) if len(argv) >= 3 else 3600
max_tex = int(argv[3]) if len(argv) >= 4 else 256
normalize_dim = float(argv[4]) if len(argv) >= 5 else 4.0
img_quality = int(argv[5]) if len(argv) >= 6 else 56

t0 = time.time()
in_bytes = os.path.getsize(in_path)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=in_path)
bpy.context.view_layer.update()

mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data]
armatures = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
has_rig = len(armatures) > 0
has_actions = len(bpy.data.actions) > 0

# Strip morph targets only on huge static bloat (keeps mesh & materials intact)
morphs_removed = 0
for obj in mesh_objs:
    if obj.data.shape_keys and not has_rig:
        try:
            obj.shape_key_clear()
            morphs_removed += 1
        except Exception:
            pass

# Weld duplicate vertices on unwelded photogrammetry soup (static meshes > 1000 verts)
if not has_rig:
    for obj in mesh_objs:
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        if len(obj.data.vertices) > 1000 and len(obj.data.polygons) > 500:
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)
            bm.to_mesh(obj.data)
            bm.free()

# Join static multi-mesh objects if > 40 meshes (drastically shrinks node/draw-call overhead & allows clean global decimate)
if not has_rig and not has_actions and len(mesh_objs) > 40:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in mesh_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objs[0]
    try:
        bpy.ops.object.join()
    except Exception:
        pass
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data]

orig_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in mesh_objs)
ratio = max(0.0005, min(1.0, target_tris / float(max(orig_tris, 1))))

if not has_rig and ratio < 0.92:
    for obj in mesh_objs:
        t = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
        if t <= 120:
            continue
        mod = obj.modifiers.new(name="OutlierDecimate", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = max(0.001, min(1.0, ratio))
        mod.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = obj
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception:
            try:
                obj.modifiers.remove(mod)
            except Exception:
                pass
    # If still > target_tris * 3, apply planar/voxel fallback on the largest static mesh
    cur_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in mesh_objs)
    if cur_tris > target_tris * 3.5 and not has_actions:
        for obj in sorted(mesh_objs, key=lambda o: len(o.data.polygons), reverse=True)[:4]:
            t = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
            if t > target_tris * 1.5:
                mod = obj.modifiers.new(name="OutlierPlanar", type="DECIMATE")
                mod.decimate_type = "DISSOLVE"
                mod.angle_limit = math.radians(12.0)
                bpy.context.view_layer.objects.active = obj
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except Exception:
                    try:
                        obj.modifiers.remove(mod)
                    except Exception:
                        pass

try:
    bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
except Exception:
    pass

bpy.context.view_layer.update()
mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data]
out_tris = sum(sum(max(0, len(p.vertices) - 2) for p in o.data.polygons) for o in mesh_objs)

# Ground & normalize static models
min_v = Vector((math.inf, math.inf, math.inf))
max_v = Vector((-math.inf, -math.inf, -math.inf))
found = False
for obj in mesh_objs:
    for c in obj.bound_box:
        wc = obj.matrix_world @ Vector(c)
        if math.isfinite(wc.x) and math.isfinite(wc.y) and math.isfinite(wc.z):
            found = True
            min_v.x = min(min_v.x, wc.x); min_v.y = min(min_v.y, wc.y); min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x); max_v.y = max(max_v.y, wc.y); max_v.z = max(max_v.z, wc.z)

if found and not has_rig and not has_actions and normalize_dim > 0:
    max_dim = max(max_v.x - min_v.x, max_v.y - min_v.y, max_v.z - min_v.z)
    if max_dim > 1e-4:
        cx, cy, mz = (min_v.x + max_v.x) * 0.5, (min_v.y + max_v.y) * 0.5, min_v.z
        roots = [o for o in bpy.context.scene.objects if o.parent is None]
        piv = bpy.data.objects.new("MP13Y_OUT_ROOT", None)
        bpy.context.scene.collection.objects.link(piv)
        for r in roots:
            r.parent = piv
            r.matrix_parent_inverse = piv.matrix_world.inverted()
        sc = normalize_dim / max_dim
        piv.scale = (sc, sc, sc)
        piv.location = (-cx * sc, -cy * sc, -mz * sc)
        bpy.context.view_layer.update()
        min_v = Vector((math.inf, math.inf, math.inf))
        max_v = Vector((-math.inf, -math.inf, -math.inf))
        for obj in mesh_objs:
            for c in obj.bound_box:
                wc = obj.matrix_world @ Vector(c)
                if math.isfinite(wc.x) and math.isfinite(wc.y) and math.isfinite(wc.z):
                    min_v.x = min(min_v.x, wc.x); min_v.y = min(min_v.y, wc.y); min_v.z = min(min_v.z, wc.z)
                    max_v.x = max(max_v.x, wc.x); max_v.y = max(max_v.y, wc.y); max_v.z = max(max_v.z, wc.z)

for img in bpy.data.images:
    if img.type == "IMAGE" and img.size[0] > 0 and img.size[1] > 0:
        w, h = img.size[0], img.size[1]
        if w > max_tex or h > max_tex:
            sc = max_tex / float(max(w, h))
            try:
                img.scale(max(4, int(round(w * sc))), max(4, int(round(h * sc))))
            except Exception:
                pass

os.makedirs(os.path.dirname(out_path), exist_ok=True)
export_kwargs = dict(
    filepath=out_path,
    export_format="GLB",
    export_apply=False,
    export_yup=True,
    export_texcoords=True,
    export_normals=True,
    export_materials="EXPORT",
    export_animations=(in_bytes < 50 * 1024 * 1024 and len(bpy.data.actions) <= 3),
    export_image_format="WEBP",
    export_image_quality=img_quality,
    export_unused_images=False,
    export_unused_textures=False,
    export_all_vertex_colors=False,
    export_active_vertex_color_when_no_material=True,
)
try:
    bpy.ops.export_scene.gltf(**export_kwargs)
except Exception:
    export_kwargs["export_image_format"] = "AUTO"
    bpy.ops.export_scene.gltf(**export_kwargs)

out_bytes = os.path.getsize(out_path)
dims_gltf = [round(max_v.x - min_v.x, 4), round(max_v.z - min_v.z, 4), round(max_v.y - min_v.y, 4)] if found else None
print("OPT_RESULT:" + json.dumps({
    "outKB": round(out_bytes / 1024, 1),
    "origTris": orig_tris,
    "outTris": out_tris,
    "meshes": len(mesh_objs),
    "morphsRemoved": morphs_removed,
    "animations": len(bpy.data.actions) if export_kwargs["export_animations"] else 0,
    "dimsGltf": dims_gltf,
    "durationSec": round(time.time() - t0, 2),
}))
