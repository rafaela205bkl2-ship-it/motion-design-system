"""Plano 3 (6–8,5 s, 60 quadros): macro de placas de armadura em aço envelhecido com filigrana
em ouro antigo (padrão original, texturas/filigrana.png); brasas sobem. Órbita de 20° com rack focus."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0005, 0.0004, 0.0004))
# material: aço com pátina + ouro incrustado pela máscara de filigrana
m, n, l = vsj._mat("aco_filigrana")
b = n["Principled BSDF"]; b.inputs["Metallic"].default_value = 1.0
uv = n.new("ShaderNodeUVMap")
mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (3.0, 0.75, 1); l.new(uv.outputs[0], mp.inputs[0])
fil = vsj._img(n, "filigrana.png", True); l.new(mp.outputs[0], fil.inputs[0])
nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 30; nz.inputs["Detail"].default_value = 10
l.new(uv.outputs[0], nz.inputs["Vector"])
aco = n.new("ShaderNodeValToRGB")
aco.color_ramp.elements[0].color = (0.10, 0.095, 0.09, 1); aco.color_ramp.elements[1].color = (0.42, 0.40, 0.38, 1)
l.new(nz.outputs["Fac"], aco.inputs["Fac"])
mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs["B"].default_value = (0.80, 0.56, 0.25, 1)
l.new(fil.outputs[0], mx.inputs["Factor"]); l.new(aco.outputs[0], mx.inputs["A"]); l.new(mx.outputs["Result"], b.inputs["Base Color"])
ru = n.new("ShaderNodeMapRange"); ru.inputs["To Min"].default_value = 0.42; ru.inputs["To Max"].default_value = 0.18
l.new(nz.outputs["Fac"], ru.inputs["Value"])
ru2 = n.new("ShaderNodeMix"); ru2.data_type = "FLOAT"; ru2.inputs["B"].default_value = 0.22
l.new(fil.outputs[0], ru2.inputs["Factor"]); l.new(ru.outputs[0], ru2.inputs["A"]); l.new(ru2.outputs["Result"], b.inputs["Roughness"])
ar = n.new("ShaderNodeTexNoise"); ar.inputs["Scale"].default_value = 400; ar.inputs["Detail"].default_value = 2
mpa = n.new("ShaderNodeMapping"); mpa.inputs["Scale"].default_value = (1, 60, 1); l.new(uv.outputs[0], mpa.inputs[0]); l.new(mpa.outputs[0], ar.inputs["Vector"])
hh = n.new("ShaderNodeMath"); hh.operation = "MULTIPLY_ADD"; hh.inputs[1].default_value = 0.15
l.new(ar.outputs["Fac"], hh.inputs[0]); l.new(fil.outputs[0], hh.inputs[2])
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5; bp.inputs["Distance"].default_value = 0.0003
l.new(hh.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
# lâminas sobrepostas (como uma espaldeira), curvas e com borda enrolada
lames = []
for i in range(5):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=24, size=1, location=(0, 0, 0))
    g = bpy.context.active_object; g.name = f"lamina_{i}"; g.scale = (0.26, 0.055, 1)
    bpy.ops.object.transform_apply(scale=True)
    for v in g.data.vertices:
        t = v.co.y / 0.055 + 0.5
        v.co.z += 0.004 * math.exp(-((1 - t) / 0.08) ** 2)   # borda enrolada
    so = g.modifiers.new("esp", "SOLIDIFY"); so.thickness = 0.002
    bd = g.modifiers.new("curva", "SIMPLE_DEFORM"); bd.deform_method = "BEND"; bd.angle = math.radians(120); bd.deform_axis = "Y"
    g.rotation_euler = (math.radians(90 - 14), 0, 0)
    g.location = (0, 0.012 * i, 0.044 * i)
    for p in g.data.polygons: p.use_smooth = True
    g.data.materials.append(m); lames.append(g)
    # rebites dourados
    for sx in (-0.10, 0.10):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0035, location=(sx, -0.004 + 0.012 * i, 0.044 * i - 0.018))
        rb = bpy.context.active_object; rb.scale = (1, 0.6, 1)
        rb.data.materials.append(vsj.mat_ouro_antigo("rebite", 0.2))
# brasas
bpy.ops.mesh.primitive_plane_add(size=0.5, location=(0, -0.12, -0.08))
em = bpy.context.active_object; em.name = "emissor_brasas"
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0007, location=(0, 0, -5))
br = bpy.context.active_object; br.name = "brasa"
mb, nb, lb = vsj._mat("brasa"); eb = nb.new("ShaderNodeEmission"); eb.inputs["Color"].default_value = (1.0, 0.38, 0.08, 1); eb.inputs["Strength"].default_value = 60
lb.new(eb.outputs[0], nb["Material Output"].inputs["Surface"]); br.data.materials.append(mb)
ps = em.modifiers.new("brasas", "PARTICLE_SYSTEM").particle_system.settings
ps.count = 160; ps.frame_start = -60; ps.frame_end = 60; ps.lifetime = 90; ps.normal_factor = 0.05
ps.factor_random = 0.04; ps.brownian_factor = 0.02; ps.effector_weights.gravity = -0.012
ps.render_type = "OBJECT"; ps.instance_object = br; ps.size_random = 0.8
em.show_instancer_for_render = False
sc.frame_start, sc.frame_end = -60, 60
with bpy.context.temp_override(point_cache=em.particle_systems[0].point_cache):
    bpy.ops.ptcache.bake(bake=True)
# luz rasante quente + recorte frio
vsj.luz_area(sc, "rasante", (-0.35, -0.15, 0.20), (0, 0.02, 0.09), 14, (0.04, 0.5), (1.0, 0.75, 0.5))
vsj.luz_area(sc, "recorte", (0.35, 0.25, 0.25), (0, 0.02, 0.09), 8, (0.04, 0.5), (0.8, 0.85, 1.0))
vsj.luz_area(sc, "brasas_luz", (0.0, -0.2, -0.05), (0, 0.02, 0.05), 1.2, (0.3, 0.1), (1.0, 0.4, 0.15))
piv = vsj.vazio(sc, "piv", (0, 0.02, 0.09))
foco = vsj.vazio(sc, "foco", (-0.03, -0.0, 0.07))
cam = vsj.camera(sc, lente=100, loc=(0, -0.42, 0.11), alvo=piv, fstop=4, foco=foco)
cam.parent = piv; cam.location = (0, -0.42, 0.02)
for f, ang in [(1, -12), (60, 8)]:
    piv.rotation_euler = (0, 0, math.radians(ang)); piv.keyframe_insert("rotation_euler", frame=f, index=2)
for f, loc in [(1, (-0.05, -0.01, 0.06)), (60, (0.03, 0.02, 0.12))]:
    foco.location = loc; foco.keyframe_insert("location", frame=f)
vsj.suave(piv); vsj.suave(foco)
vsj.render_setup(sc, o, motion_blur=True)
vsj.renderizar(sc, o)
