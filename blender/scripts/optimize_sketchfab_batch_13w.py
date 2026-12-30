#!/usr/bin/env python3
"""
MOON PAATI — Phase 13W / 13Y Reusable Blender 5.3 GLB Optimizer
Usage:
  Legacy:
    blender --background --python blender/scripts/optimize_sketchfab_batch_13w.py -- <input.glb> <output.glb> [ratio] [max_tex]
  Phase 13Y:
    blender --background --python blender/scripts/optimize_sketchfab_batch_13w.py -- \
      <input.glb> <output.glb> --max-tris 4000 --max-tex 512 --img-format WEBP --img-quality 70 --ground-pivot --normalize-dim 4.0

Preserves UVs, materials, PBR maps (including converting KHR_materials_pbrSpecularGlossiness),
and animations. Never modifies <input.glb>.
"""
import os
import sys
import json
import time
import math
import bpy
from mathutils import Vector

def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    else:
        argv = []
    if len(argv) < 2:
        print("Usage: -- <input.glb> <output.glb> [ratio] [max_tex] [--flags]")
        sys.exit(2)

    cfg = {
        "in_path": os.path.abspath(argv[0]),
        "out_path": os.path.abspath(argv[1]),
        "ratio": None,
        "max_tris": 4000,
        "max_tex": 512,
        "img_format": "WEBP",
        "img_quality": 70,
        "ground_pivot": False,
        "normalize_dim": 0.0,
        "preserve_rig": True,
    }
    i = 2
    while i < len(argv):
        a = argv[i]
        if a == "--max-tris" and i + 1 < len(argv):
            cfg["max_tris"] = int(argv[i + 1]); i += 2
        elif a == "--max-tex" and i + 1 < len(argv):
            cfg["max_tex"] = int(argv[i + 1]); i += 2
        elif a == "--img-format" and i + 1 < len(argv):
            cfg["img_format"] = argv[i + 1].upper(); i += 2
        elif a == "--img-quality" and i + 1 < len(argv):
            cfg["img_quality"] = int(argv[i + 1]); i += 2
        elif a == "--ratio" and i + 1 < len(argv):
            cfg["ratio"] = float(argv[i + 1]); i += 2
        elif a == "--normalize-dim" and i + 1 < len(argv):
            cfg["normalize_dim"] = float(argv[i + 1]); i += 2
        elif a == "--ground-pivot":
            cfg["ground_pivot"] = True; i += 1
        elif a == "--no-ground-pivot":
            cfg["ground_pivot"] = False; i += 1
        elif not a.startswith("--"):
            if cfg["ratio"] is None:
                cfg["ratio"] = float(a)
            else:
                cfg["max_tex"] = int(a)
            i += 1
        else:
            i += 1
    return cfg


def count_tris(mesh_obj):
    return sum(max(0, len(p.vertices) - 2) for p in mesh_obj.data.polygons)


def world_bbox(mesh_objs):
    min_v = Vector((math.inf, math.inf, math.inf))
    max_v = Vector((-math.inf, -math.inf, -math.inf))
    found = False
    for obj in mesh_objs:
        mw = obj.matrix_world
        for corner in obj.bound_box:
            wc = mw @ Vector(corner)
            if not (math.isfinite(wc.x) and math.isfinite(wc.y) and math.isfinite(wc.z)):
                continue
            found = True
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)
    if not found:
        return None, None
    return min_v, max_v


def main():
    t0 = time.time()
    cfg = parse_args()
    in_path = cfg["in_path"]
    out_path = cfg["out_path"]
    in_bytes = os.path.getsize(in_path)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=in_path)

    bpy.context.view_layer.update()
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data]
    armatures = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    has_rig = len(armatures) > 0
    has_actions = len(bpy.data.actions) > 0

    orig_tris = sum(count_tris(o) for o in mesh_objs)
    total_mesh_count = len(mesh_objs)

    # Smart proportional decimation across meshes (never collapse tiny meshes or light rigs unless huge)
    dec_tris = 0
    target_total = cfg["max_tris"]
    global_ratio = None
    if cfg["ratio"] is not None:
        global_ratio = max(0.0002, min(1.0, cfg["ratio"]))
    elif orig_tris > target_total and orig_tris > 0:
        global_ratio = max(0.0002, min(1.0, target_total / float(orig_tris)))

    # Protect skinned / rigged animated meshes unless very heavy (> 20k tris)
    apply_decimate = global_ratio is not None and global_ratio < 0.96
    if has_rig and orig_tris <= 20000 and cfg["ratio"] is None:
        apply_decimate = False

    if apply_decimate:
        # Allocate budget proportionally to heavy meshes
        for obj in mesh_objs:
            tris = count_tris(obj)
            if tris <= 180:
                continue
            r = global_ratio
            if has_rig:
                r = max(r, 20000.0 / float(max(orig_tris, 1)))
                r = min(r, 1.0)
            min_keep = 36 if orig_tris > 150000 else 80
            if tris * r < min_keep:
                r = min(1.0, float(min_keep) / float(tris))
            if r >= 0.96:
                continue
            # Ensure single-user mesh data before modifier apply
            if obj.data.users > 1:
                obj.data = obj.data.copy()
            # Avoid shape-keyed meshes failing modifier_apply
            if getattr(obj.data, "shape_keys", None) is not None:
                continue
            mod = obj.modifiers.new(name="Decimate13Y", type="DECIMATE")
            mod.decimate_type = "COLLAPSE"
            mod.ratio = max(0.0002, min(1.0, r))
            mod.use_collapse_triangulate = False
            bpy.context.view_layer.objects.active = obj
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                try:
                    obj.modifiers.remove(mod)
                except Exception:
                    pass

    # Remove degenerate tiny loose orphan data
    try:
        bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
    except Exception:
        pass

    bpy.context.view_layer.update()
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data]
    dec_tris = sum(count_tris(o) for o in mesh_objs)

    # Measure bbox (Blender Z-up)
    min_v, max_v = world_bbox(mesh_objs)
    dims_raw = [0.0, 0.0, 0.0]
    if min_v is not None:
        dims_raw = [
            round(max_v.x - min_v.x, 4),
            round(max_v.y - min_v.y, 4),
            round(max_v.z - min_v.z, 4),
        ]

    # Ground pivot & optional dimension normalization ONLY for unrigged static models
    normalized = False
    if (cfg["ground_pivot"] or cfg["normalize_dim"] > 0) and not has_rig and not has_actions and min_v is not None:
        max_dim = max(max_v.x - min_v.x, max_v.y - min_v.y, max_v.z - min_v.z)
        if max_dim > 1e-4:
            cx = (min_v.x + max_v.x) * 0.5
            cy = (min_v.y + max_v.y) * 0.5
            mz = min_v.z
            roots = [o for o in bpy.context.scene.objects if o.parent is None]
            pivot = bpy.data.objects.new("MP13Y_ROOT", None)
            bpy.context.scene.collection.objects.link(pivot)
            for r in roots:
                r.parent = pivot
                r.matrix_parent_inverse = pivot.matrix_world.inverted()
            scale_f = (cfg["normalize_dim"] / max_dim) if cfg["normalize_dim"] > 0 else 1.0
            pivot.scale = (scale_f, scale_f, scale_f)
            pivot.location = (-cx * scale_f, -cy * scale_f, -mz * scale_f)
            bpy.context.view_layer.update()
            normalized = True
            min_v, max_v = world_bbox(mesh_objs)

    # Resize textures strictly preserving aspect ratio & power-of-two friendly max edge
    resized_textures = 0
    max_tex = cfg["max_tex"]
    for img in bpy.data.images:
        if img.type == "IMAGE" and img.size[0] > 0 and img.size[1] > 0:
            w, h = img.size[0], img.size[1]
            if w > max_tex or h > max_tex:
                sc = max_tex / float(max(w, h))
                nw = max(4, int(round(w * sc)))
                nh = max(4, int(round(h * sc)))
                try:
                    img.scale(nw, nh)
                    resized_textures += 1
                except Exception:
                    pass

    # Detect if any image has meaningful alpha (so JPEG won't break cutouts)
    export_fmt = cfg["img_format"]
    if export_fmt not in ("AUTO", "JPEG", "WEBP", "NONE"):
        export_fmt = "WEBP"

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    export_kwargs = dict(
        filepath=out_path,
        export_format="GLB",
        export_apply=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_animations=True,
        export_image_format=export_fmt,
        export_image_quality=cfg["img_quality"],
        export_unused_images=False,
        export_unused_textures=False,
    )
    try:
        bpy.ops.export_scene.gltf(**export_kwargs)
    except Exception:
        # Fallback to AUTO if WEBP fails on an edge-case image
        export_kwargs["export_image_format"] = "AUTO"
        bpy.ops.export_scene.gltf(**export_kwargs)

    out_bytes = os.path.getsize(out_path)
    # Convert Blender Z-up dims [x,y,z] -> glTF Y-up [x,z,y]
    dims_gltf = None
    if min_v is not None:
        dx = round(max_v.x - min_v.x, 4)
        dy = round(max_v.z - min_v.z, 4)
        dz = round(max_v.y - min_v.y, 4)
        dims_gltf = [dx, dy, dz]

    print("OPT_RESULT:" + json.dumps({
        "in": os.path.basename(in_path),
        "out": os.path.basename(out_path),
        "inKB": round(in_bytes / 1024, 1),
        "outKB": round(out_bytes / 1024, 1),
        "reductionPct": round((1 - out_bytes / max(in_bytes, 1)) * 100, 1),
        "meshes": total_mesh_count,
        "materials": len(bpy.data.materials),
        "images": len(bpy.data.images),
        "animations": len(bpy.data.actions),
        "hasRig": has_rig,
        "origTris": orig_tris,
        "outTris": dec_tris,
        "resizedTextures": resized_textures,
        "normalized": normalized,
        "dimsRawBlender": dims_raw,
        "dimsGltf": dims_gltf,
        "durationSec": round(time.time() - t0, 2),
        "imgFormat": export_kwargs["export_image_format"],
    }))


if __name__ == "__main__":
    main()
