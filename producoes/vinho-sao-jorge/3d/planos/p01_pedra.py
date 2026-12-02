"""Planos 1–2 (0–6 s, 144 quadros): uma gota de vinho cai em câmera lenta num feixe de luz e toca
a ponta da lança de São Jorge entalhada na pedra (2,5 s); o vinho percorre os sulcos e desenha o
cavaleiro enquanto o sol varre a pedra em time-lapse. Câmera: macro → revelação do relevo inteiro.
Técnica (sem exagero): a gota é animada por quadros-chave; o avanço do vinho nos sulcos é um
mapa de fluxo geodésico calculado sobre a silhueta (texturas/cavaleiro-distancia.png)."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0006, 0.0005, 0.0005))
LX, LY = 0.60, 0.33
pedra = vsj.mat_pedra("pedra_laje", escala=9, cor_a=(0.012, 0.011, 0.010), cor_b=(0.075, 0.068, 0.058), bump=0.6)
laje = vsj.placa_relevo(sc, "laje", LX, LY, 0.006, entalhe=True, res=700, mat=pedra)
laje.rotation_euler = (0, 0, 0); laje.location = (0, 0, 0)
# a pedra continua além do quadro: quatro peças no mesmo nível em volta da laje entalhada
for nome_, cx_, cy_, sx_, sy_ in (("N", 0, LY / 2 + 0.75, 3.0, 1.5), ("S", 0, -LY / 2 - 0.75, 3.0, 1.5),
                                  ("L", LX / 2 + 0.75, 0, 1.5, LY), ("O", -LX / 2 - 0.75, 0, 1.5, LY)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(cx_, cy_, 0.0))
    pc = bpy.context.active_object; pc.name = "chao_" + nome_; pc.scale = (sx_, sy_, 1)
    pc.data.materials.append(pedra)
ox, oy = (0.4857 - 0.5) * LX, (0.9037 - 0.5) * LY   # ponta da lança (origem do fluxo)

# --- vinho nos sulcos ---
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -0.0022))
liq = bpy.context.active_object; liq.name = "vinho_sulcos"; liq.scale = (LX, LY, 1)
m, n, l = vsj._mat("vinho_sulcos")
b = n["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.045, 0.001, 0.004, 1)
b.inputs["Roughness"].default_value = 0.02
b.inputs["Coat Weight"].default_value = 1.0
b.inputs["Coat Roughness"].default_value = 0.0
b.inputs["Subsurface Weight"].default_value = 0.0
uv = n.new("ShaderNodeUVMap")
msk = vsj._img(n, "cavaleiro-mascara.png", True); l.new(uv.outputs[0], msk.inputs[0])
dst = vsj._img(n, "cavaleiro-distancia.png", True); l.new(uv.outputs[0], dst.inputs[0])
prog = n.new("ShaderNodeValue"); prog.name = "progresso"
nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40; l.new(uv.outputs[0], nz.inputs["Vector"])
nzm = n.new("ShaderNodeMath"); nzm.operation = "MULTIPLY_ADD"; nzm.inputs[1].default_value = 0.03; nzm.inputs[2].default_value = -0.015
l.new(nz.outputs["Fac"], nzm.inputs[0])
d2 = n.new("ShaderNodeMath"); d2.operation = "ADD"; l.new(dst.outputs[0], d2.inputs[0]); l.new(nzm.outputs[0], d2.inputs[1])
frente = n.new("ShaderNodeMath"); frente.operation = "LESS_THAN"; l.new(d2.outputs[0], frente.inputs[0]); l.new(prog.outputs[0], frente.inputs[1])
mk = n.new("ShaderNodeMath"); mk.operation = "GREATER_THAN"; mk.inputs[1].default_value = 0.55; l.new(msk.outputs[0], mk.inputs[0])
vis = n.new("ShaderNodeMath"); vis.operation = "MULTIPLY"; l.new(frente.outputs[0], vis.inputs[0]); l.new(mk.outputs[0], vis.inputs[1])
tr = n.new("ShaderNodeBsdfTransparent"); mix = n.new("ShaderNodeMixShader")
l.new(vis.outputs[0], mix.inputs[0]); l.new(tr.outputs[0], mix.inputs[1]); l.new(b.outputs[0], mix.inputs[2])
l.new(mix.outputs[0], n["Material Output"].inputs["Surface"])
# ondulação do impacto (anéis que se abrem a partir da ponta da lança)
tempo = n.new("ShaderNodeValue"); tempo.name = "tempo_onda"
vm = n.new("ShaderNodeVectorMath"); vm.operation = "DISTANCE"; vm.inputs[1].default_value = (0.4857, 0.9037, 0)
l.new(uv.outputs[0], vm.inputs[0])
k1 = n.new("ShaderNodeMath"); k1.operation = "MULTIPLY"; k1.inputs[1].default_value = 260; l.new(vm.outputs["Value"], k1.inputs[0])
k2 = n.new("ShaderNodeMath"); k2.operation = "SUBTRACT"; l.new(k1.outputs[0], k2.inputs[0]); l.new(tempo.outputs[0], k2.inputs[1])
sn = n.new("ShaderNodeMath"); sn.operation = "SINE"; l.new(k2.outputs[0], sn.inputs[0])
dec = n.new("ShaderNodeMath"); dec.operation = "MULTIPLY"; dec.inputs[1].default_value = -30; l.new(vm.outputs["Value"], dec.inputs[0])
ex = n.new("ShaderNodeMath"); ex.operation = "EXPONENT"; l.new(dec.outputs[0], ex.inputs[0])
am = n.new("ShaderNodeMath"); am.operation = "MULTIPLY"; l.new(sn.outputs[0], am.inputs[0]); l.new(ex.outputs[0], am.inputs[1])
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.6; bp.inputs["Distance"].default_value = 0.0004
l.new(am.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
liq.data.materials.append(m)
for f, v in [(1, 0.0), (61, 0.0), (64, 0.05), (100, 0.55), (140, 1.02)]:
    prog.outputs[0].default_value = v; prog.outputs[0].keyframe_insert("default_value", frame=f)
for f, v in [(1, 0.0), (60, 0.0), (144, 70.0)]:
    tempo.outputs[0].default_value = v; tempo.outputs[0].keyframe_insert("default_value", frame=f)
fcs = m.node_tree.animation_data.action.fcurves
for fc in fcs:
    for k in fc.keyframe_points:
        k.interpolation = "LINEAR" if "tempo" in fc.data_path or fc.data_path.endswith('default_value') and False else "BEZIER"

# --- a gota ---
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.0035, location=(ox, oy, 0.20))
gota = bpy.context.active_object; gota.name = "gota"
for p in gota.data.polygons: p.use_smooth = True
gota.data.materials.append(vsj.mat_vinho("vinho_gota"))
for f, z, sz in [(14, 0.16, 1.0), (60, 0.0005, 1.25), (61, 0.0005, 0.0)]:
    gota.location.z = z; gota.keyframe_insert("location", frame=f, index=2)
    gota.scale = (1 / max(sz, 0.01) ** 0.5 if sz else 0, 1 / max(sz, 0.01) ** 0.5 if sz else 0, sz)
    gota.keyframe_insert("scale", frame=f)
for fc in gota.animation_data.action.fcurves:
    for k in fc.keyframe_points:
        k.interpolation = "QUAD"; k.easing = "EASE_IN"

# --- poeira em suspensão (partículas reais, movimento browniano) ---
bpy.ops.mesh.primitive_cube_add(size=1, location=(ox, oy - 0.05, 0.10))
cx = bpy.context.active_object; cx.name = "emissor_poeira"; cx.scale = (0.25, 0.25, 0.2)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.00035, location=(0, 0, -5))
grao = bpy.context.active_object; grao.name = "grao"
mg = vsj._mat("poeira")[0]; mg.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.9, 0.82, 0.7, 1)
grao.data.materials.append(mg)
ps = cx.modifiers.new("poeira", "PARTICLE_SYSTEM").particle_system.settings
ps.count = 700; ps.frame_start = -200; ps.frame_end = -199; ps.lifetime = 2000
ps.emit_from = "VOLUME"; ps.normal_factor = 0.0; ps.brownian_factor = 0.004
ps.effector_weights.gravity = 0.0; ps.render_type = "OBJECT"; ps.instance_object = grao
ps.particle_size = 1.0; ps.size_random = 0.7
cx.show_instancer_for_render = False
sc.frame_start, sc.frame_end = -200, 144
with bpy.context.temp_override(point_cache=cx.particle_systems[0].point_cache):
    bpy.ops.ptcache.bake(bake=True)

# --- luz: feixe da janela alta + sol em time-lapse varrendo a pedra ---
fx_ = vsj.luz_spot(sc, "feixe", (ox - 0.35, oy + 0.25, 0.75), (ox, oy, 0.0), 45, angulo=6, blend=0.5, cor=(1.0, 0.82, 0.6), raio=0.004)
for f, e in [(1, 45), (62, 45), (110, 10)]:
    fx_.data.energy = e; fx_.data.keyframe_insert("energy", frame=f)
sol = vsj.luz_spot(sc, "sol", (-0.9, 0.3, 0.18), (0, 0, 0), 0, angulo=40, blend=0.5, cor=(1.0, 0.7, 0.45), raio=0.02)
for f, loc, e in [(1, (-0.9, 0.3, 0.18), 0), (56, (-0.9, 0.3, 0.18), 0), (72, (-0.85, -0.2, 0.22), 60), (144, (0.85, -0.35, 0.20), 60)]:
    sol.location = loc; sol.keyframe_insert("location", frame=f)
    sol.data.energy = e; sol.data.keyframe_insert("energy", frame=f)
vsj.luz_area(sc, "preenchimento", (0.0, -0.6, 0.5), (0, 0, 0), 0.25, (0.6, 0.6), (0.8, 0.85, 1.0))

# --- câmera: macro na ponta da lança → sobe e revela o relevo ---
alvo = vsj.vazio(sc, "alvo", (ox, oy, 0.012))
cam = vsj.camera(sc, lente=100, loc=(ox + 0.025, oy - 0.17, 0.035), alvo=alvo, fstop=8, foco=alvo)
for f, loc, alv, lente in [(1, (ox + 0.025, oy - 0.17, 0.035), (ox, oy, 0.004), 100),
                           (60, (ox + 0.02, oy - 0.15, 0.03), (ox, oy, 0.002), 100),
                           (144, (0.02, -0.50, 0.40), (0.0, 0.01, 0.0), 42)]:
    cam.location = loc; cam.keyframe_insert("location", frame=f)
    alvo.location = alv; alvo.keyframe_insert("location", frame=f)
    cam.data.lens = lente; cam.data.keyframe_insert("lens", frame=f)
for ob in (cam, alvo, cam.data):
    vsj.suave(ob)
sc.frame_start, sc.frame_end = o["ini"], o["fim"]
vsj.render_setup(sc, o, motion_blur=True)
vsj.renderizar(sc, o)
