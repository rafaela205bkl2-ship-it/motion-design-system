"""Plano 8 (18–19 s, 24 quadros): contra-plongée da garrafa nova; a luz dura acende e uma coroa
de vinho explode da base para fora. SIMULAÇÃO REAL: Mantaflow FLIP (câmera lenta, escala de tempo 0,3).
Uso: --assar 1 para assar a simulação (uma vez); depois renderize normalmente."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
o = vsj.args()
CACHE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cache", "p08_coroa"))
BLEND = CACHE + ".blend"
if not o.get("assar"):
    # cena já assada: abrir sem reconstruir (reconstruir apagaria o cache da simulação)
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    sc = bpy.context.scene
    vsj.render_setup(sc, o, motion_blur=True)
    vsj.renderizar(sc, o)
    sys.exit(0)
sc = vsj.limpar()
vsj.mundo(sc, cor=(0.0006, 0.0005, 0.0005))
pai, corpo, tampa, rot = vsj.garrafa_nova(sc)
ped = vsj.bloco_pedra(sc, "pedestal", (0.6, 0.6, 0.30), (0, 0, -0.15), mat=vsj.mat_pedra("pedra_ped", escala=10, cor_a=(0.012, 0.011, 0.01), cor_b=(0.04, 0.036, 0.032)))

# --- simulação ---
R = vsj.R_CORPO
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.11))
dom = bpy.context.active_object; dom.name = "dominio"; dom.scale = (0.40, 0.40, 0.22)
bpy.ops.object.transform_apply(scale=True)
md = dom.modifiers.new("fluido", "FLUID"); md.fluid_type = "DOMAIN"
ds = md.domain_settings
ds.domain_type = "LIQUID"; ds.resolution_max = 128; ds.use_mesh = True
ds.mesh_scale = 2; ds.mesh_particle_radius = 1.6; ds.mesh_smoothen_pos = 2; ds.mesh_smoothen_neg = 2
ds.time_scale = 0.20; ds.use_adaptive_timesteps = True; ds.cfl_condition = 3
ds.use_spray_particles = False
ds.cache_directory = os.path.abspath(CACHE); ds.cache_type = "ALL"
ds.cache_frame_start = 1; ds.cache_frame_end = 24
ds.use_collision_border_bottom = True
ds.particle_radius = 1.0; ds.flip_ratio = 0.97
# fluxo: anel fino em 16 gomos, cada um com velocidade radial + para cima
N = 16
for i in range(N):
    a0, a1 = 2 * math.pi * i / N, 2 * math.pi * (i + 1) / N
    am = (a0 + a1) / 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.009, depth=0.012,
        location=((R + 0.012) * math.cos(am), (R + 0.012) * math.sin(am), 0.008))
    g = bpy.context.active_object; g.name = f"gomo_{i}"
    g.scale = (1.0, 2.2, 1.0); g.rotation_euler = (0, 0, am + math.pi / 2)
    fm = g.modifiers.new("f", "FLUID"); fm.fluid_type = "FLOW"
    fs = fm.flow_settings; fs.flow_type = "LIQUID"; fs.flow_behavior = "GEOMETRY"
    fs.use_initial_velocity = True
    fs.velocity_coord = (1.25 * math.cos(am), 1.25 * math.sin(am), 1.55)
    g.hide_render = True
# obstáculos: garrafa (corpo) e pedestal
for ob in (corpo, ped):
    em = ob.modifiers.new("ef", "FLUID"); em.fluid_type = "EFFECTOR"
    em.effector_settings.use_effector = True; em.effector_settings.surface_distance = 0.001

dom.data.materials.append(vsj.mat_vinho())
# --- luz: acende em 18,0 s (quadro 1). Strips duros + contraluz âmbar atravessando o vinho ---
ls = vsj.luz_produto(sc, alvo=(0, 0, 0.12), escala=1.25)
ls.append(vsj.luz_area(sc, "contra_baixo", (0.0, 0.45, 0.07), (0, 0, 0.05), 14, (0.4, 0.05), (1.0, 0.55, 0.3), spread=math.radians(35)))
cam = vsj.camera(sc, lente=50, loc=(0.02, -0.66, 0.03), alvo=(0, 0, 0.14), fstop=5.6, foco=0.64)
cam.keyframe_insert("location", frame=1)
cam.location = (0.02, -0.61, 0.034); cam.keyframe_insert("location", frame=24)
sc.frame_start, sc.frame_end = 1, 24
bpy.ops.object.select_all(action="DESELECT")
dom.select_set(True); bpy.context.view_layer.objects.active = dom
with bpy.context.temp_override(object=dom, active_object=dom):
    bpy.ops.fluid.bake_all()
bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("ASSADO")
