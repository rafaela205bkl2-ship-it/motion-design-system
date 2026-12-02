"""Plano 9 (19–21 s): três macros encadeados (20 quadros cada, sobreposição de 4 para o dissolve):
 a) tampa com condensação, câmera sobe em espiral (1–20)
 b) filete dourado do rótulo, reflexo correndo, ângulo holandês 12° (21–40)
 c) arabesco do 'S' de SÃO JORGE → rack focus para a palavra (41–60)"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0012, 0.001, 0.001))
pai, corpo, tampa, rot = vsj.garrafa_nova(sc)
gt = vsj.condensacao(sc, n=6000, evitar=[vsj.Z_ROT]); gt.parent = pai
vsj.luz_produto(sc, alvo=(0, 0, 0.15))
H = vsj.ALTURA_NOVA; R = vsj.R_CORPO; z0, z1 = vsj.Z_ROT
cams = []
# a) tampa
piv = vsj.vazio(sc, "piv_a"); alvo_a = vsj.vazio(sc, "alvo_a", (0, 0, vsj.Z_TAMPA + 0.008))
foco_a = vsj.vazio(sc, "foco_a", (0, -0.0152, vsj.Z_TAMPA + 0.01))
ca = vsj.camera(sc, "cam_a", lente=100, loc=(0, -0.16, vsj.Z_TAMPA - 0.006), alvo=alvo_a, fstop=11, foco=foco_a)
foco_a.parent = piv
ca.parent = piv
for f, ang, z in [(1, -25, vsj.Z_TAMPA + 0.010), (24, 20, vsj.Z_TAMPA + 0.040)]:
    piv.rotation_euler = (0, 0, math.radians(ang)); piv.keyframe_insert("rotation_euler", frame=f, index=2)
    ca.location.z = z; ca.keyframe_insert("location", frame=f, index=2)
cams.append((1, ca))
vsj.luz_area(sc, "rasante_tampa", (0.12, 0.02, vsj.Z_TAMPA + 0.06), (0, 0, vsj.Z_TAMPA + 0.01), 1.5, (0.01, 0.06), (1.0, 0.9, 0.8))
# b) filete superior (z do rótulo topo), câmera rasante com rolagem de 12°
alvo_b = vsj.vazio(sc, "alvo_b", (0.0, -R, z1 - 0.004))
cb = vsj.camera(sc, "cam_b", lente=100, loc=(0.05, -R - 0.13, z1 + 0.004), alvo=None, fstop=11, foco=alvo_b)
for f, loc, ax in [(21, (0.05, -R - 0.13, z1 + 0.004), 0.012), (44, (-0.03, -R - 0.12, z1 + 0.002), -0.008)]:
    cb.location = loc; vsj.mirar(cb, (ax, -R, z1 - 0.004), rolagem=12)
    cb.keyframe_insert("location", frame=f); cb.keyframe_insert("rotation_euler", frame=f)
cams.append((21, cb))
# reflexo correndo: luz estreita varre o filete
ls = vsj.luz_area(sc, "varredura", (-0.25, -0.30, z1 + 0.06), (0, -R, z1), 5, (0.01, 0.25), (1.0, 0.85, 0.6))
ls.keyframe_insert("location", frame=21); ls.location = (0.25, -0.30, z1 + 0.06); ls.keyframe_insert("location", frame=40)
# c) logotipo: fração da altura do rótulo onde fica o 'SÃO JORGE' (~0,30 a partir da base)
zl = z0 + 0.25 * (z1 - z0)
alvo_c = vsj.vazio(sc, "alvo_c", (-0.020, -R, zl))
foco_c = vsj.vazio(sc, "foco_c", (-0.025, -R + 0.006, zl))
cc = vsj.camera(sc, "cam_c", lente=100, loc=(-0.035, -R - 0.10, zl + 0.002), alvo=alvo_c, fstop=5.6, foco=foco_c)
foco_c.keyframe_insert("location", frame=41); foco_c.location = (0.0, -R - 0.004, zl); foco_c.keyframe_insert("location", frame=60)
alvo_c.keyframe_insert("location", frame=41); alvo_c.location = (0.0, -R, zl); alvo_c.keyframe_insert("location", frame=60)
cc.keyframe_insert("location", frame=41); cc.location = (0.0, -R - 0.27, zl + 0.002); cc.keyframe_insert("location", frame=60)
cams.append((41, cc))
for f, c in cams:
    mk = sc.timeline_markers.new(f"m{f}", frame=f); mk.camera = c
sc.camera = cams[0][1]
for ob in (piv, ca, cb, cc, alvo_c, foco_c, ls):
    vsj.suave(ob)
vsj.render_setup(sc, o, motion_blur=False)
sc.view_settings.exposure = -1.5
vsj.renderizar(sc, o)
