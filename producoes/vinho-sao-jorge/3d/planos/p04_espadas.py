"""Plano 4 (8,5–10,5 s, 48 quadros): folhas de espada-de-São-Jorge sobem do escuro, uma a uma,
como lâminas recortadas em ouro, e formam o arco do rótulo (vazio no centro: o lugar da garrafa)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.0005, 0.0004, 0.0004))
mf = vsj.mat_folha()
# (x, inclinação lateral°, comprimento, largura, torção, quadro de entrada)
desenho = [(-0.050, -6, 0.50, 0.046, 0.25, 4), (0.050, 6, 0.50, 0.046, -0.25, 9),
           (-0.090, -14, 0.44, 0.042, -0.3, 14), (0.090, 14, 0.44, 0.042, 0.3, 19),
           (-0.125, -22, 0.38, 0.038, 0.4, 24), (0.125, 22, 0.38, 0.038, -0.4, 28),
           (-0.155, -30, 0.31, 0.034, -0.2, 32), (0.155, 30, 0.31, 0.034, 0.2, 35)]
for i, (x, inc, comp, larg, tw, f0) in enumerate(desenho):
    fo = vsj.folha_espada(sc, f"lamina_{i}", comp=comp, larg=larg, curva=0.02, torcao=tw, loc=(x, 0, -0.62),
                          rot=(0, math.radians(inc), 0), mat=mf)
    for f, z in [(f0, -0.62), (f0 + 14, -0.30)]:
        fo.location.z = z; fo.keyframe_insert("location", frame=f, index=2)
    k = fo.animation_data.action.fcurves[0].keyframe_points
    k[0].interpolation = "EXPO"; k[0].easing = "EASE_OUT"
ouro = (1.0, 0.70, 0.36)
vsj.luz_area(sc, "recorte_E", (-0.45, 0.30, 0.15), (0, 0, -0.05), 16, (0.04, 0.9), ouro)
vsj.luz_area(sc, "recorte_D", (0.45, 0.30, 0.15), (0, 0, -0.05), 16, (0.04, 0.9), ouro)
vsj.luz_area(sc, "contra", (0.0, 0.5, 0.0), (0, 0, -0.05), 10, (0.5, 0.2), (1.0, 0.5, 0.25))
vsj.luz_area(sc, "frente", (0.0, -0.8, 0.1), (0, 0, 0), 0.25, (0.6, 0.6))
cam = vsj.camera(sc, lente=60, loc=(0, -1.05, -0.12), alvo=(0, 0, -0.10), fstop=5.6, foco=1.05)
cam.keyframe_insert("rotation_euler", frame=1)
vsj.render_setup(sc, o, motion_blur=True)
vsj.renderizar(sc, o)
