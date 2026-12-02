"""Plano 10 (21–23 s, 48 quadros): macro na ilustração de São Jorge (arco do rótulo) e recuo
até o painel frontal; folhas reais de espada-de-São-Jorge desfocadas em primeiro plano e ao fundo."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0012, 0.001, 0.001))
pai, corpo, tampa, rot = vsj.garrafa_nova(sc)
gt = vsj.condensacao(sc, n=6000, evitar=[vsj.Z_ROT]); gt.parent = pai
vsj.luz_produto(sc, alvo=(0, 0, 0.15))
R = vsj.R_CORPO; z0, z1 = vsj.Z_ROT
zk = z0 + 0.62 * (z1 - z0)   # centro do cavaleiro no rótulo
mf = vsj.mat_folha()
vsj.folha_espada(sc, "fg1", comp=0.30, larg=0.04, loc=(-0.075, -0.20, zk - 0.20), rot=(0.25, -0.15, 0.3), mat=mf)
vsj.folha_espada(sc, "fg2", comp=0.28, larg=0.036, loc=(0.085, -0.17, zk - 0.20), rot=(0.2, 0.2, -0.4), mat=mf)
vsj.touceira(sc, (-0.12, 0.18, -0.05), n=4, altura=0.4, lado=-1, mat=mf, nome="fb_e", seed=2)
vsj.touceira(sc, (0.12, 0.18, -0.05), n=4, altura=0.4, lado=1, mat=mf, nome="fb_d", seed=5)
vsj.luz_area(sc, "ouro_folhas", (0.0, 0.5, 0.35), (0, 0.18, 0.15), 6, (0.5, 0.1), (1.0, 0.7, 0.35))
alvo = vsj.vazio(sc, "alvo", (0, -R, zk))
cam = vsj.camera(sc, lente=100, loc=(0, -R - 0.085, zk), alvo=alvo, fstop=8, foco=alvo)
for f, d, za in [(1, 0.085, zk), (48, 0.36, zk - 0.012)]:
    cam.location = (0, -R - d, za); cam.keyframe_insert("location", frame=f)
    alvo.location.z = za; alvo.keyframe_insert("location", frame=f, index=2)
vsj.suave(cam); vsj.suave(alvo)
vsj.render_setup(sc, o)
sc.view_settings.exposure = -1.0
vsj.renderizar(sc, o)
