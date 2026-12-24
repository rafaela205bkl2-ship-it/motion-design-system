"""Gera public/motion/geada.webp (transição frostReveal). RGB = gelo; A = ordem de congelamento.

Uso: python3 scripts/gerar-geada.py public/motion/geada.webp   (requer numpy, scipy, pillow; ~30 s)
"""
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom
W,H=1080,1920; rng=np.random.default_rng(12)
def ruido(esc,o=4):
    s=np.zeros((H,W))
    for k in range(o):
        e=esc/2**k; g=rng.standard_normal((int(H/e)+4,int(W/e)+4)); z=zoom(g,(H/(g.shape[0]-3),W/(g.shape[1]-3)),order=3)[:H,:W]; s+=z/2**k
    return s/s.std()
yy,xx=np.mgrid[:H,:W].astype(float)
xx2=xx+ruido(260)*26+ruido(60,2)*4; yy2=yy+ruido(260)*26+ruido(60,2)*4
# sementes concentradas nas bordas
N=95; e=rng.random(N); sx=np.where(e<.5,rng.uniform(-40,W+40,N),np.where(rng.random(N)<.5,-30,W+30)); sy=np.where(e<.5,np.where(rng.random(N)<.5,-30,H+30),rng.uniform(-40,H+40,N))
i=rng.random(N)<.42; sx[i]=rng.uniform(0,W,i.sum()); sy[i]=rng.uniform(0,H,i.sum()); ang=np.arctan2(H/2-sy,W/2-sx)+rng.normal(0,.6,N); peso=rng.uniform(.75,1.35,N)
best=np.full((H,W),1e9); alt=np.zeros((H,W)); seg=np.full((H,W),1e9)
for k in range(N):
    dx,dy=xx2-sx[k],yy2-sy[k]; c,s=np.cos(ang[k]),np.sin(ang[k]); u=dx*c+dy*s; v=-dx*s+dy*c
    d=np.hypot(u*np.where(u>0,.62,1.5),v*1.15)*peso[k]
    cur=v+18*np.sin(u/110+k)                       # espinha levemente curva
    av=np.abs(cur); f=np.cos((u-av*.95)/ (8+3*(k%3)) *2*np.pi/2)  # farpas a ~45 graus
    f2=np.cos((av-u*.35)/6.5+k)
    esp=np.exp(-(av/3.2)**2)
    h=.55*np.clip(f,0,1)**2.2*np.exp(-av/170)+.25*np.clip(f2,0,1)**3*np.exp(-av/90)+1.0*esp
    m=d<best; seg=np.where(m,best,np.minimum(seg,d)); alt=np.where(m,h,alt); best=np.where(m,d,best)
borda=np.exp(-((seg-best)/9)**2)
alt=alt+.35*borda+.16*np.abs(ruido(26,3))+.24*rng.standard_normal((H,W)); alt=G(alt,.7)
gy,gx=np.gradient(G(alt,1.0)); luz=(-gx*.6-gy*.8)*1.9
corpo=G(alt,14); corpo=(corpo-corpo.min())/np.ptp(corpo)
v=np.clip(.12+.62*corpo+.42*(alt-alt.mean())+luz*1.0,0,1)[...,None]
esc=np.array([92,140,166.]); mid=np.array([186,217,229.]); cla=np.array([253,254,254.])
rgb=np.where(v<.5,esc+(mid-esc)*v*2,mid+(cla-mid)*(v-.5)*2)
dist=np.minimum(np.minimum(xx,W-xx)/(W/2),np.minimum(yy,H-yy)/(H/2)); t=dist*.75+.17*ruido(210,3)*.6+.10*(1-np.clip(alt,0,1.2)); 
r=np.argsort(np.argsort(t.ravel()[::8])); q=np.interp(t,np.sort(t.ravel()[::8]),np.linspace(0,1,len(r)))
a=.25+.75*(1-q)     # alfa alto = congela primeiro
Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA').save(sys.argv[1],quality=90,method=4)
