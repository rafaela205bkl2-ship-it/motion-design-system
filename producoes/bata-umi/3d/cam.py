"""Câmera, tempo e luz por quadro (usado por cena.py e pos.py)."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
def K(*kv): a=np.array(kv,float); f=PI(a[:,0],a[:,1]); return lambda t: float(f(np.clip(t,a[0,0],a[-1,0])))
CUT1,CUT2=288,360
fonte=K((0,.62),(1,1.42),(2.2,2.42),(3.2,3.22),(3.8,3.8),(15,15))   # tempo do vídeo -> tempo da simulação
revela=K((0,0),(2.98,0),(3.25,.45),(3.8,1),(15,1))                  # 3 s só de sombra
troca=K((8.0,-.15),(8.3,.06),(9.55,.46),(10.6,.65),(11.2,.82),(11.55,1.12),(11.8,1.3))
def camera(f):
    t=f/30
    if CUT1<=f<CUT2:
        u=(t-9.6)/2.4; return (-.62+.10*u,-3.35,.22+.05*u),(-.02+.02*u,0,.24+.03*u),100+5*u,True
    z=K((0,0),(3,.22),(3.8,.30),(9.6,.42),(12,.18),(15,.42))(t); return (0,-5.85+z,.22),(0,0,.22),84,False
