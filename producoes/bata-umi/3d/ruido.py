import numpy as np,cv2
R=np.random.default_rng(4)
def fbm(h,w,s0,oc,g,ay=1.):
    o=np.zeros((h,w),np.float32);a=1.
    for i in range(oc):
        s=s0/2**i
        if s<.8: break
        hh,ww=int(h/s*2/ay)+4,int(w/s*2)+4
        n=cv2.resize(R.random((hh,ww)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); o+=a*(n-.5); a*=g
    return o/o.std()
# troca: campo em uv (3000x4000)
wob=fbm(2000,1500,170,3,.4)*.017+fbm(2000,1500,8,4,.8)*.0045
cv2.imwrite('wob.png',(np.clip(wob/.3+.5,0,1)*65535).astype(np.uint16))
# parede 6 x 6 m
n=3000
a=fbm(n,n,420,6,.55,3.); b=fbm(n,n,60,6,.62)
t=np.clip(.5+.2*a,0,1)[...,None]; c=np.array([.40,.245,.17])*(1-t)+np.array([.54,.36,.265])*t
gy,gx=np.gradient(cv2.GaussianBlur(b,(0,0),1.2)); sh=np.clip(1+(gx*1.1-gy*.9)*.14,.8,1.2)
c=c*sh[...,None]*(1+.012*b[...,None])
# veios verticais discretos
for x in R.uniform(0,n,26): 
    w=R.uniform(2,6); X=np.arange(n)[None]; dx=X-(x+12*np.sin(np.arange(n)[:,None]/170+x)); y0=R.uniform(0,n); env=np.exp(-((np.arange(n)[:,None]-y0)/500)**2)
    c*=(1-.09*env*np.exp(-(dx/w)**2))[...,None]
s=np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,1)**(1/2.4)-.055)
cv2.imwrite('parede.png',(np.clip(s,0,1)*255).astype(np.uint8)[...,::-1])
