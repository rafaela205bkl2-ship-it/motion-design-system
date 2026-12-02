"""Planos 12–13 (25–32 s): hero frontal estático. Como câmera e cena ficam paradas, renderiza-se
UMA placa; o push-in de 2%, a poeira e o slogan entram na composição (Remotion)."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vsj, cenario_hero
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc, cor=(0.001, 0.0008, 0.0008))
vsj.garrafa_nova(sc)
cenario_hero.montar(sc)
cenario_hero.luz(sc)
vsj.camera(sc, lente=85, loc=(0, -1.32, 0.19), alvo=(0, 0, 0.19), fstop=4.0, foco=1.31)
vsj.render_setup(sc, o)
vsj.renderizar(sc, o)
