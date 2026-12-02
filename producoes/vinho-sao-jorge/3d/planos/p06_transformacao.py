"""Planos 6–7 (12–18 s, 144 quadros): a embalagem antiga sobre o pedestal; um anel de luz sobe
e, por onde passa, a garrafa antiga dá lugar à nova; flocos do rótulo metalizado se soltam
e giram em vórtice. O emblema do cavaleiro fica no centro do quadro o tempo todo."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, random, vsj, cenario_hero
from mathutils import Vector
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0008, 0.0007, 0.0007))
cenario_hero.montar(sc, folhas=False)
cenario_hero.luz(sc)
H = vsj.ALTURA_NOVA
anel = vsj.vazio(sc, "anel", (0, 0, -0.01))
for f, z in [(1, -0.01), (60, -0.01), (108, H + 0.01)]:
    anel.location.z = z; anel.keyframe_insert("location", frame=f, index=2)
for k in anel.animation_data.action.fcurves[0].keyframe_points:
    k.interpolation = "SINE"; k.easing = "EASE_IN_OUT"

nova = vsj.garrafa_nova(sc, "nova")
ant = vsj.garrafa_antiga(sc, "antiga")
mats_ok = set()
for grupo, lado in ((nova, "abaixo"), (ant, "acima")):
    for ob in grupo[0].children:
        for m in ob.data.materials:
            if m.name in mats_ok:
                continue
            vsj.mascarar_por_anel(m, anel, lado)
            mats_ok.add(m.name)

# --- flocos: pontos sobre o rótulo antigo, ordenados de baixo para cima → emissão segue o anel ---
rnd = random.Random(7)
R = vsj.R_CORPO * 0.985 + 0.001
z0, z1 = vsj.Z_ROT_ANT[0] * H, vsj.Z_ROT_ANT[1] * H
pts = sorted([(rnd.uniform(z0, z1), rnd.uniform(0, 2 * math.pi)) for _ in range(1800)])
me = bpy.data.meshes.new("emissor"); bm = bmesh.new()
for z, a in pts:
    bm.verts.new((R * math.cos(a), R * math.sin(a), z))
bm.to_mesh(me); bm.free()
em = bpy.data.objects.new("emissor", me); sc.collection.objects.link(em)
# floco: plaquinha com o material metalizado do rótulo antigo
bpy.ops.mesh.primitive_plane_add(size=0.0026, location=(0, 0, -5))
floco = bpy.context.active_object; floco.name = "floco"
fm = vsj._mat("floco_metal")[0]
b = fm.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.55, 0.025, 0.02, 1); b.inputs["Metallic"].default_value = 1.0
b.inputs["Roughness"].default_value = 0.18
floco.data.materials.append(fm)
ps = em.modifiers.new("flocos", "PARTICLE_SYSTEM").particle_system.settings
z_ini = lambda z: 60 + (z - (-0.01)) / (H + 0.02) * 48
ps.count = len(pts); ps.emit_from = "VERT"; ps.use_emit_random = False
ps.frame_start = z_ini(z0); ps.frame_end = z_ini(z1)
ps.lifetime = 60; ps.lifetime_random = 0.4
ps.normal_factor = 0.12; ps.factor_random = 0.08
ps.effector_weights.gravity = 0.0
ps.render_type = "OBJECT"; ps.instance_object = floco
ps.particle_size = 1.0; ps.size_random = 0.6
ps.use_rotations = True; ps.rotation_mode = "VEL"; ps.angular_velocity_mode = "RAND"; ps.angular_velocity_factor = 12
ps.phase_factor_random = 2.0
em.show_instancer_for_render = False
for tipo, forca, loc in (("VORTEX", 3.0, (0, 0, 0)), ("WIND", 0.5, (0, 0, -0.1)), ("TURBULENCE", 0.35, (0, 0, 0.15))):
    bpy.ops.object.effector_add(type=tipo, location=loc)
    fx = bpy.context.active_object; fx.field.strength = forca
    if tipo == "WIND": fx.rotation_euler = (0, 0, 0)
    if tipo == "TURBULENCE": fx.field.size = 0.05
# bake das partículas
sc.frame_start, sc.frame_end = 1, 144
cache = em.particle_systems[0].point_cache
with bpy.context.temp_override(point_cache=cache):
    bpy.ops.ptcache.bake(bake=True)

# --- câmera: dolly lateral 30° (1–60) e depois push-in + giro de 40° (60–144) ---
piv = vsj.vazio(sc, "pivo")
alvo = vsj.vazio(sc, "alvo", (0, 0, 0.135))
cam = vsj.camera(sc, lente=85, loc=(0, -1.0, 0.15), alvo=alvo, fstop=4.0, foco=alvo)
cam.parent = piv
for f, ang, dist, zz, za in [(1, -18, 1.00, 0.15, 0.135), (60, 12, 0.92, 0.15, 0.14), (144, 52, 0.58, 0.16, 0.15)]:
    piv.rotation_euler = (0, 0, math.radians(ang)); piv.keyframe_insert("rotation_euler", frame=f, index=2)
    cam.location = (0, -dist, zz); cam.keyframe_insert("location", frame=f)
    alvo.location.z = za; alvo.keyframe_insert("location", frame=f, index=2)
for ob in (piv, cam, alvo):
    vsj.suave(ob)
# luz-chave varre o rótulo antigo (o selo "DESDE 1996" brilha ~13 s)
vsj.render_setup(sc, o, motion_blur=True)
vsj.renderizar(sc, o)
