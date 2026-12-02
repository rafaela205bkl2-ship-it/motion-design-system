"""Plano 11 (23–25 s, 48 quadros): órbita de 75° ao redor da garrafa, desacelerando até pousar
exatamente no enquadramento da assinatura (planos 12–13) — a passagem é sem corte."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vsj, cenario_hero
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.001, 0.0008, 0.0008))
vsj.garrafa_nova(sc)
cenario_hero.montar(sc)
cenario_hero.luz(sc)
piv = vsj.vazio(sc, "pivo", (0, 0, 0))
cam = vsj.camera(sc, lente=85, loc=(0, -1.32, 0.19), alvo=(0, 0, 0.19), fstop=4.0, foco=1.31)
cam.parent = piv
# 0 → 47: de 75° para 0°, chegada suave (easeOut forte no fim, como "pousar")
for f, ang in [(1, 75), (48, 0)]:
    piv.rotation_euler = (0, 0, math.radians(ang))
    piv.keyframe_insert("rotation_euler", frame=f, index=2)
fc = piv.animation_data.action.fcurves[0]
k0, k1 = fc.keyframe_points
k0.interpolation = "BEZIER"; k0.handle_right_type = "FREE"; k1.handle_left_type = "FREE"
k0.handle_right = (k0.co.x + 10, k0.co.y - 0.25)   # já sai em movimento
k1.handle_left = (k1.co.x - 26, k1.co.y)           # pousa devagar
vsj.render_setup(sc, o, motion_blur=True)
vsj.renderizar(sc, o)
