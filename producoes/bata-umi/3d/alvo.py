import numpy as np, os
from scipy.interpolate import PchipInterpolator as PI
FPS=30; N=450; PRE=20
m=np.load(os.environ.get('MESH','mesh.npz')); v0=m['v']; px=m['px']
def K(*kv): a=np.array(kv,float); f=PI(a[:,0],a[:,1]); return lambda t: float(f(np.clip(t,a[0,0],a[-1,0])))
# tempo (s): sobe 0.3-3.2 | balanço 3.2-6.2 | giro 6.2-9.6 | close 9.6-12.0 | pose 12.0-15
alt=K((-1,-1.75),(.2,-1.62),(1.0,-1.12),(1.7,-.72),(2.3,-.36),(2.9,-.04),(3.3,.012),(3.7,0),(15,0))
wrap=K((-1,3.6),(1.3,3.4),(1.9,2.5),(2.4,1.2),(2.8,.35),(3.2,0),(15,0))
tw=K((-1,1.5),(.8,1.4),(1.5,-.9),(2.2,.8),(2.7,.25),(3.1,-.08),(3.6,0),(6.2,0),(7.0,-.22),(8.4,-.18),(9.6,-.05),(11.2,-.05),(11.8,-.45),(12.5,-.25),(13.2,.12),(14,0),(15,0))
bend=K((-1,1.25),(.8,1.25),(1.5,1.05),(2.1,.85),(2.6,.4),(3.1,.06),(3.5,0),(15,0))
azb=K((-1,0),(.8,1.2),(1.6,3.6),(2.4,6.0),(3.4,7.5),(15,7.5))
# frente=0; termina 1 volta completa (2pi) com leve angulo
yaw=K((-1,-4.6),(.6,-3.6),(1.3,-1.9),(2.1,-.9),(2.8,-.18),(3.4,.03),(4.2,0),(6.0,0),(6.8,.35),(7.8,1.55),(8.7,2.45),(9.6,2.75),(10.9,2.95),(11.4,3.6),(12.0,5.25),(12.5,6.05),(13.2,6.36),(14,6.42),(15,6.44))
wind=K((-1,0),(2.8,0),(3.6,.7),(4.6,1.5),(6.2,1.8),(9.4,1.2),(10,.7),(11.2,.8),(12.2,1.8),(13.6,1.5),(14.6,1.1),(15,1.1))
z1=.69; hemw=np.clip((.45-v0[:,2])/1.1,0,1)**1.4
zs=np.linspace(-.75,.72,300)
def alvo(t):
    x,y,z=v0.T.copy()
    a=wind(t)*hemw
    y=y+a*.050*np.sin(6.5*x-3.0*t+2.2*z)+a*.022*np.sin(13*x+4.1*t)
    x=x+a*.022*np.sin(2.4*t+3*z)
    k=wrap(t)
    if k>1e-3:
        r=1/k+y; th=k*x*(1+.12*np.sign(x)); x=r*np.sin(th); y=-1/k+r*np.cos(th)+min(.12,.5/k)*min(1,k/2)
    q=tw(t)*(z-.25)*1.3; c,s=np.cos(q),np.sin(q); x,y=c*x-s*y,s*x+c*y
    B=bend(t)
    if B>1e-4:
        ph=B*np.sin((zs+.75)*4.2+t*1.3)*np.clip((zs+.75)/.5,0,1); dz=zs[1]-zs[0]
        px_=np.cumsum(np.sin(ph))*dz; pz=np.cumsum(np.cos(ph))*dz-.75
        i=lambda f:np.interp(z,zs,f)
        A=azb(t); u=np.cos(A)*x+np.sin(A)*y; w=-np.sin(A)*x+np.cos(A)*y
        p=i(ph); U=i(px_)+u*np.cos(p); z=i(pz)-u*np.sin(p); x=np.cos(A)*U-np.sin(A)*w; y=np.sin(A)*U+np.cos(A)*w
    Y=yaw(t); c,s=np.cos(Y),np.sin(Y); x,y=c*x-s*y,s*x+c*y
    x=x-.8*np.median(x)*min(1,B/.3); y=y-.8*np.median(y)*min(1,B/.3)
    return np.c_[x,y,z+alt(t)].astype(np.float32)
