"""Câmera, tempo e luz por quadro (usado por cena.py e pos.py)."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
def K(*kv): a=np.array(kv,float); f=PI(a[:,0],a[:,1]); return lambda t: float(f(np.clip(t,a[0,0],a[-1,0])))
CUT1,CUT2=288,360
fonte=lambda t:t
revela=lambda t:1.
troca=lambda t:2.
def camera(f):
    t=f/30
    if CUT1<=f<CUT2:
        u=(t-9.6)/2.4; return (-.62+.10*u,-3.35,.22+.05*u),(-.02+.02*u,0,.24+.03*u),100+5*u,True
    z=K((0,0),(3.2,0),(5,.18),(9.6,.42),(12,.12),(15,.42))(t); return (0,-5.85+z,.22),(0,0,.22),84,False
def cam_abre(f):
    z=.30*f/110; return (0,-5.85+z,.10),(0,0,.10),84,False
