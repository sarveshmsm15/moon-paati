import os
import bpy
from mathutils import Vector

IN_PATH = os.path.abspath("blender/sketchfab_imports/bot_vipe.glb")
OUT_PATH = os.path.abspath("apps/web/public/models/sf_bot_vipe.glb")
os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN_PATH)

# Remove the studio floor pedestal (BASE_PISO) so only the flying bot follows the astronaut!
removed = []
for obj in list(bpy.context.scene.objects):
    if "base_piso" in obj.name.lower() or (obj.parent and "base_piso" in obj.parent.name.lower()):
        removed.append(obj.name)
        bpy.data.objects.remove(obj, do_unlink=True)
print(f"REMOVED floor pedestal objects: {removed}", flush=True)

meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
actions = [a.name for a in bpy.data.actions]
total_polys = sum(len(m.data.polygons) for m in meshes)
print(f"PRE bot_vipe (no floor): meshes={len(meshes)} polys={total_polys} actions={actions}", flush=True)

# Gentle per-mesh decimation preserving animation
max_faces = 10000
if total_polys > max_faces:
    ratio = max(0.22, float(max_faces) / float(total_polys))
    for m in meshes:
        if len(m.data.polygons) > 300 and not m.data.shape_keys:
            mod = m.modifiers.new(name="Dec", type="DECIMATE")
            mod.ratio = ratio
            bpy.context.view_layer.objects.active = m
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception as exc:
                print(f"WARN dec {m.name}: {exc}", flush=True)
                if mod.name in m.modifiers:
                    m.modifiers.remove(mod)

# Measure ONLY the bot itself at frame 0
depsgraph = bpy.context.evaluated_depsgraph_get()
xs, ys, zs = [], [], []
for m in meshes:
    em = m.evaluated_get(depsgraph)
    for c in em.bound_box:
        wc = m.matrix_world @ Vector(c)
        xs.append(wc.x); ys.append(wc.y); zs.append(wc.z)

w, d, h = max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs)
cx, cy, cz = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5, min(zs)
target_height = 1.05
scale = target_height / max(w, d, h, 0.001)
print(f"BOT BOUNDS w={w:.2f} d={d:.2f} h={h:.2f} -> scale={scale:.4f}", flush=True)

# Wrap roots WITHOUT touching internal animated hierarchy
roots = [o for o in bpy.context.scene.objects if o.parent is None]
norm_root = bpy.data.objects.new("NormalizedRoot", None)
bpy.context.scene.collection.objects.link(norm_root)
for r in roots:
    r.parent = norm_root

shift_root = bpy.data.objects.new("ShiftRoot", None)
bpy.context.scene.collection.objects.link(shift_root)
norm_root.parent = shift_root
norm_root.location = (-cx, -cy, -cz)
shift_root.scale = (scale, scale, scale)

# Downscale textures to 384px JPEG @ q78 so companion bot loads instantly on phones
max_tex = 384
for img in list(bpy.data.images):
    try:
        if img.users == 0:
            bpy.data.images.remove(img)
            continue
        iw, ih = img.size
        if iw > 0 and ih > 0 and max(iw, ih) > max_tex:
            if iw >= ih:
                nw, nh = max_tex, max(1, int(max_tex * ih / iw))
            else:
                nh, nw = max_tex, max(1, int(max_tex * iw / ih))
            img.scale(nw, nh)
        if img.packed_file is None and img.has_data:
            img.pack()
    except Exception as exc:
        print(f"WARN img {img.name}: {exc}", flush=True)

bpy.ops.export_scene.gltf(
    filepath=OUT_PATH,
    export_format="GLB",
    export_animations=True,
    export_image_format="JPEG",
    export_jpeg_quality=78,
)
final_polys = sum(len(m.data.polygons) for m in meshes)
print(f"OK sf_bot_vipe.glb: polys={final_polys} actions={actions} size={os.path.getsize(OUT_PATH)/1024:.1f} KB", flush=True)
