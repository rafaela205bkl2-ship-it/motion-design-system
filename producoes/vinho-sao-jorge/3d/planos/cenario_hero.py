"""Cenário hero (planos 11, 12 e 13): pedestal de pedra com o relevo do cavaleiro, folhas de
espada-de-São-Jorge em arco atrás, veludo bordô ao fundo. Importado pelos planos."""
import math, vsj


def montar(sc, folhas=True, cortina=True):
    pedra = vsj.mat_pedra("pedra_pedestal", escala=14, cor_a=(0.05, 0.045, 0.04), cor_b=(0.17, 0.15, 0.13))
    ped = vsj.bloco_pedra(sc, "pedestal", (0.26, 0.20, 0.30), (0, 0, -0.15), mat=pedra)
    rel = vsj.placa_relevo(sc, "relevo_pedestal", 0.20, 0.11, 0.0035, entalhe=False, res=500,
                           loc=(0, -0.0994, -0.085), mat=pedra)
    piso = vsj.bloco_pedra(sc, "piso", (3.0, 3.0, 0.1), (0, 0, -0.35), chanfro=0.0,
                           mat=vsj.mat_pedra("pedra_piso", escala=4, cor_a=(0.02, 0.018, 0.016), cor_b=(0.06, 0.055, 0.05)))
    objs = {"pedestal": ped, "relevo": rel, "piso": piso}
    if folhas:
        mf = vsj.mat_folha()
        objs["folhasE"] = vsj.touceira(sc, (-0.11, 0.16, -0.30), n=5, raio=0.03, altura=0.66, abertura=14, seed=4, lado=-1, mat=mf, nome="fE")
        objs["folhasD"] = vsj.touceira(sc, (0.11, 0.16, -0.30), n=5, raio=0.03, altura=0.66, abertura=14, seed=9, lado=1, mat=mf, nome="fD")
    if cortina:
        objs["cortina"] = vsj.cortina_veludo(sc, loc=(0, 0.75, 0.2), larg=2.4, alt=1.6)
    return objs


def luz(sc, z=0.14):
    ls = vsj.luz_produto(sc, alvo=(0, 0, z))
    ouro = (1.0, 0.72, 0.38)
    ls.append(vsj.luz_area(sc, "folhas_recorte_E", (-0.30, 0.55, 0.30), (-0.11, 0.16, 0.12), 5, (0.06, 0.6), ouro))
    ls.append(vsj.luz_area(sc, "folhas_recorte_D", (0.30, 0.55, 0.30), (0.11, 0.16, 0.12), 5, (0.06, 0.6), ouro))
    ls.append(vsj.luz_spot(sc, "rasante_relevo", (-0.35, -0.28, 0.05), (0, -0.1, -0.09), 5, angulo=18, blend=0.6, cor=(1.0, 0.8, 0.6), raio=0.01))
    ls.append(vsj.luz_spot(sc, "fundo_cortina", (0.0, 0.2, 0.9), (0.0, 0.75, 0.30), 9, angulo=22, blend=1.0, cor=(1.0, 0.35, 0.3), raio=0.1))
    return ls
