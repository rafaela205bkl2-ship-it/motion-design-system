import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import vsj
sc = vsj.limpar(); o = vsj.args()
vsj.mundo(sc)
vsj.garrafa_nova(sc, loc=(0.05, 0, 0))
vsj.garrafa_antiga(sc, loc=(-0.06, 0.02, 0))
vsj.chao_espelho(sc)
vsj.luz_produto(sc)
vsj.camera(sc, lente=70, loc=(0, -0.75, 0.16), alvo=(0, 0, 0.14), fstop=None)
vsj.render_setup(sc, o)
vsj.renderizar(sc, o)
