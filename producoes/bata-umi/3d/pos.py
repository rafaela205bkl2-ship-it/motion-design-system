"""Pós: fumaça (atrás e à frente da bata), brilho, vinheta e grão. uso: pos.py ENT SAI SIM MESH frames..."""
import numpy as np,cv2,sys,os,cam as CM
cv2.setNumThreads(1)
ent,sai,sim,mesh=sys.argv[1:5]; W,H=1080,1920; w,h=270,480
fr=[]
for a in sys.argv[5:]:
    if '-' in a: x,y,*st=a.split('-'); fr+=range(int(x),int(y),int(st[0]) if st else 1)
    else: fr.append(int(a))
os.makedirs(sai,exist_ok=True); S=np.load(sim,mmap_mode='r'); F=np.load(mesh)['f']; R=np.random.default_rng(5); n=512
def per(beta,seed):   # ruído periódico
    r=np.random.default_rng(seed); k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)); k[0,0]=1
    f=np.fft.fft2(r.standard_normal((n,n)))*k**(-beta)*(k>1.5); x=np.fft.ifft2(f).real; return (x/x.std()).astype(np.float32)
A,B,WX,WY=per(1.75,1),per(1.6,2),per(2.3,3),per(2.3,4)
yy,xx=np.mgrid[:h,:w].astype(np.float32); u,v=xx/w-.5,yy/h
def am(T,x,y): return cv2.remap(T,np.mod(x,n).astype(np.float32),np.mod(y,n).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def fumo(T,t,sc,vx,vy,of):
    x,y=xx*sc+of-vx*t,yy*sc*.8+of*.7+vy*t
    dx=am(WX,x*.6+9*t,y*.6)*16; dy=am(WY,x*.6,y*.6+7*t)*16
    a=am(T,x+dx,y+dy)*.65+am(T,(x+dy)*2.1+5*t,(y+dx)*2.1+11*t)*.3; return 1/(1+np.exp(-(a-.25)*2.4))
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
def mascara(f):
    s=min(max(CM.fonte(f/30)*30,0),449); i=int(s); q=s-i; V=S[i]*(1-q)+S[min(449,i+1)]*q
    lo,tg,ln,_=CM.camera(f); lo,tg=np.array(lo,float),np.array(tg,float); d=tg-lo; d/=np.linalg.norm(d); r=np.cross(d,[0,0,1]); r/=np.linalg.norm(r); up=np.cross(r,d)
    p=V-lo; z=p@d; e=ln/36*H; X=W/4+(p@r)/z*e/2; Y=H/4-(p@up)/z*e/2
    m=np.zeros((H//2,W//2),np.uint8); T=np.round(np.stack([X,Y],1)*16).astype(np.int32)[F]
    for tr in T: cv2.fillConvexPoly(m,tr,255,cv2.LINE_8,4)
    return cv2.GaussianBlur(m,(0,0),1.6).astype(np.float32)/255
up=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
Y_,X_=np.mgrid[:H,:W]; vin=(1-.42*ss(.45,1.15,np.hypot((X_/W-.5)*1.25,(Y_/H-.5)*1.1)*1.35)).astype(np.float32)[...,None]
for f in fr:
    t=f/30; im=cv2.imread(f'{ent}/{f:04d}.png').astype(np.float32)/255; im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4)
    im+= .35*(im-cv2.GaussianBlur(im,(0,0),1.3))
    k=CM.revela(t); cl=CM.camera(f)[3]; m=up(mascara(f)); z=1 if not cl else .62
    halo=np.exp(-((u/.42)**2+((v-.60)/.27)**2))
    d1=fumo(A,t,1.0*z,10,26,40)*(.25+.75*ss(.30,.85,v))*(1-.12*k)*.80
    d2=(fumo(B,t,.8*z,-22,17,200)*ss(.62,1.02,v)*(.90-.08*k)+fumo(A,t,.7*z,18,20,330)*ss(.28,.55,abs(u))*ss(.25,.8,v)*.22)*(.55 if cl else 1)
    # sopro de fumaça na revelação
    p=np.exp(-((t-3.25)/.42)**2); d1=np.clip(d1+p*.30*fumo(B,t*1.8,1.1,0,40,90)*halo,0,.9)
    c1=(np.array([.62,.86,.62])*(1-k)+np.array([.58,.70,.60])*k)[None,None]*(.30+.70*halo[...,None])          # BGR
    c2=(np.array([.30,.42,.30])*(1-k)+np.array([.68,.78,.70])*k)[None,None]*(.65+.35*halo[...,None])
    C=lambda c:cv2.resize(c.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    a1=up(d1.astype(np.float32))*(1-m)
    # a fumaça passa também por trás do logo: preserva a leitura
    im=im*(1-a1)+C(c1)*a1; a2=up(np.clip(d2,0,.75).astype(np.float32)); im=im*(1-a2)+C(c2)*a2
    b=np.clip(im-.62,0,1); g=cv2.resize(cv2.GaussianBlur(cv2.resize(b,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),11),(W,H)); im=1-(1-np.clip(im,0,1))*(1-np.clip(g*.55,0,1))
    im=im*vin; im=im+.10*im*(1-im)*(2*im-1)*4*.6      # contraste
    im+=np.random.default_rng(f).standard_normal((H,W,1)).astype(np.float32)*.011
    im*=ss(0,.35,t) if t<.35 else 1
    cv2.imwrite(f'{sai}/{f:04d}.jpg',(np.clip(im,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])
