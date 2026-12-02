"""Plano 5 (10,5–12 s, 36 quadros): um manto de veludo bordô atravessa a câmera de perto e serve de
transição. SIMULAÇÃO REAL de tecido (Blender Cloth), fundo transparente (RGBA) para a composição.
Uso: --assar 1 uma vez; depois renderize."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
o = vsj.args()
BLEND = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cache", "p05_manto.blend"))
if not o.get("assar"):
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    sc = bpy.context.scene
    vsj.render_setup(sc, o, motion_blur=True)
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
    vsj.renderizar(sc, o)
    sys.exit(0)
sc = vsj.limpar()
vsj.mundo(sc, cor=(0.0, 0.0, 0.0))
bpy.ops.mesh.primitive_grid_add(x_subdivisions=70, y_subdivisions=90, size=1, location=(0, 0, 0))
pano = bpy.context.active_object; pano.name = "manto"; pano.scale = (1.1, 1.5, 1)
bpy.ops.object.transform_apply(scale=True)
pano.rotation_euler = (math.radians(90), 0, 0)
bpy.ops.object.transform_apply(rotation=True)
vg = pano.vertex_groups.new(name="preso")
topo = [v.index for v in pano.data.vertices if v.co.z > 0.74]
vg.add(topo, 1.0, "REPLACE")
barra = vsj.vazio(sc, "barra", (0, 0, 0))  # na origem: o gancho só aplica o deslocamento animado
hk = pano.modifiers.new("gancho", "HOOK"); hk.object = barra; hk.vertex_group = "preso"
pano.location = (0, 0, 0)
# a barra atravessa da esquerda para a direita, rápida no meio
for f, x in [(-20, -1.7), (1, -1.15), (36, 1.45)]:
    barra.location.x = x; barra.keyframe_insert("location", frame=f, index=0)
cl = pano.modifiers.new("tecido", "CLOTH").settings
cl.quality = 8; cl.mass = 0.6; cl.tension_stiffness = 60; cl.compression_stiffness = 60
cl.shear_stiffness = 20; cl.bending_stiffness = 6; cl.air_damping = 2.2; cl.vertex_group_mass = "preso"
pano.modifiers["tecido"].point_cache.frame_start = -20
pano.modifiers["tecido"].point_cache.frame_end = 36
sub = pano.modifiers.new("sub", "SUBSURF"); sub.levels = sub.render_levels = 2
so = pano.modifiers.new("esp", "SOLIDIFY"); so.thickness = 0.006
for p in pano.data.polygons: p.use_smooth = True
pano.data.materials.append(vsj.mat_veludo("veludo_manto", cor=(0.09, 0.004, 0.01)))
bpy.ops.object.effector_add(type="WIND", location=(0, 0.6, 0)); w = bpy.context.active_object
w.rotation_euler = (math.radians(90), 0, 0); w.field.strength = 9; w.field.noise = 3
bpy.ops.object.effector_add(type="TURBULENCE", location=(0, 0, 0)); tu = bpy.context.active_object
tu.field.strength = 6; tu.field.size = 0.35
vsj.luz_area(sc, "chave", (-0.8, -1.0, 0.8), (0, 0, 0), 14, (0.6, 0.6), (1.0, 0.8, 0.65))
vsj.luz_area(sc, "recorte", (0.9, 0.6, 0.5), (0, 0, 0), 25, (0.1, 1.0), (1.0, 0.55, 0.4))
vsj.camera(sc, lente=35, loc=(0, -0.55, 0.05), alvo=(0, 0, 0.05), fstop=2.8, foco=0.5)
sc.frame_start, sc.frame_end = -20, 36
with bpy.context.temp_override(point_cache=pano.modifiers["tecido"].point_cache):
    bpy.ops.ptcache.bake(bake=True)
bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("ASSADO")
