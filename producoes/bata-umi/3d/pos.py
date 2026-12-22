"""Pós: abertura na fumaça, sopro de transição, fumaça do cenário verde, brilho, vinheta e grão.
uso: pos.py ABERTURA(RGBA) CENARIO SAI SIM MESH frames..."""
import numpy as np,cv2,sys,os,cam as CM
cv2.setNumThreads(1)
ab,ent,sai,sim,mesh=sys.argv[1:6]; W,H=1080,1920; CORTE=98
fr=[]
for a in sys.argv[6:]:
    if '-' in a: x,y,*st=a.split('-'); fr+=range(int(x),int(y),int(st[0]) if st else 1)
    else: fr.append(int(a))
os.makedirs(sai,exist_ok=True); S=np.load(sim,mmap_mode='r'); F=np.load(mesh)['f']; f32=np.float32
PL=cv2.imread('placa.png').astype(f32)/255; D=cv2.imread('dens.png',0).astype(f32)/255; DH,DW=D.shape
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
# --- escoamento: campo solenoidal (curl) lento, malha grossa 1/8
gw,gh=W//8+20,H//8+20; n=512
def per(beta,seed):
    r=np.random.default_rng(seed); k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)); k[0,0]=1
    x=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*k**(-beta)*((k>4)&(k<16))).real; return (x/x.std()).astype(f32)
p1,p2=per(2.6,1),per(2.6,2)
curl=lambda p:(np.roll(p,-1,0)-np.roll(p,1,0),np.roll(p,1,1)-np.roll(p,-1,1))
v1,v2=curl(p1),curl(p2); nv=np.std(v1[0])
GX,GY=np.meshgrid(np.arange(gw,dtype=f32),np.arange(gh,dtype=f32))
def fluxo(ns,vel,sobe):   # lista de mapas (coordenada de origem, em px de tela) a cada quadro
    mx,my=GX.copy(),GY.copy(); out=[(mx,my)]
    for i in range(ns-1):
        c,s=np.cos(i*.012),np.sin(i*.012); vx=(v1[0]*c+v2[0]*s)[60:60+gh,40:40+gw]/nv*vel/8; vy=(v1[1]*c+v2[1]*s)[60:60+gh,40:40+gw]/nv*vel/8-sobe/8
        X,Y=(GX-vx).astype(f32),(GY-vy).astype(f32); mx=cv2.remap(mx-GX,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)+X; my=cv2.remap(my-GY,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)+Y; out.append((mx,my))
    return out
cheio=lambda q:(cv2.resize(q[0],(gw*8,gh*8),interpolation=cv2.INTER_CUBIC)[80:80+H,80:80+W]*8-80,cv2.resize(q[1],(gw*8,gh*8),interpolation=cv2.INTER_CUBIC)[80:80+H,80:80+W]*8-80)
P_=150; ab_f=fluxo(112,.62,.55) if min(fr)<112 else None; lp=fluxo(P_,.62,.75)
def dens(mx,my,esc,ox,oy): return cv2.remap(D,np.mod((mx-W/2)*esc+ox,DW-1).astype(f32),np.mod((my-H/2)*esc+oy,DH-1).astype(f32),cv2.INTER_LINEAR)
def fumo(f,esc,ox,oy):
    a=(f%P_); b=((f+P_//2)%P_); w=np.sin(np.pi*a/P_)**2; A=dens(*cheio(lp[a]),esc,ox,oy); B=dens(*cheio(lp[b]),esc,ox+700,oy+260); return (A*w+B*(1-w))/np.sqrt(w*w+(1-w)**2)*.85
Y_,X_=np.mgrid[:H,:W].astype(f32); u,v=X_/W-.5,Y_/H
def mascara(f):
    V=S[f]; lo,tg,ln,_=CM.camera(f); lo,tg=np.array(lo,float),np.array(tg,float); d=tg-lo; d/=np.linalg.norm(d); r=np.cross(d,[0,0,1]); r/=np.linalg.norm(r); up=np.cross(r,d)
    p=V-lo; z=p@d; e=ln/36*H; X=W/4+(p@r)/z*e/2; Y=H/4-(p@up)/z*e/2; m=np.zeros((H//2,W//2),np.uint8)
    for tr in np.round(np.stack([X,Y],1)*16).astype(np.int32)[F]: cv2.fillConvexPoly(m,tr,255,cv2.LINE_8,4)
    return cv2.resize(cv2.GaussianBlur(m,(0,0),1.4).astype(f32)/255,(W,H))[...,None]
def borra(a,s): return cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(W,H))
bgr=lambda r,g,b:np.array([b,g,r],f32)[None,None]
vin=(1-.42*ss(.45,1.15,np.hypot(u*1.25,(v-.5)*1.1)*1.35))[...,None]
vab=(1-.45*ss(.34,.98,np.hypot(u*1.45,(v-.40)*.95)))[...,None]
rg=np.random.default_rng(3); po=rg.random((46,5))
halo=np.exp(-((u/.42)**2+((v-.60)/.27)**2))[...,None]
def abertura(f):
    t=f/30; mx,my=cheio(ab_f[f]); z=1.2/(1+.055*f/110)
    bg=cv2.remap(PL,((mx-W/2)*z+PL.shape[1]/2).astype(f32),((my-H/2)*z+PL.shape[0]/2).astype(f32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    bg=np.clip(bg,0,1)**.98*vab*(1-.55*ss(.72,1.05,v))[...,None]; bg=bg*(.97+.03*np.sin(t*2.3))
    wb=np.clip(dens(mx,my,.88,560+9*t,430)*1.3-.18,0,.9)*np.exp(-((u/.50)**2+((v-.50)/.36)**2)); bg=bg*(1-.45*wb[...,None])+bgr(.86,.72,.56)*wb[...,None]*.55
    q=cv2.imread(f'{ab}/{f:04d}.png',cv2.IMREAD_UNCHANGED).astype(f32)/255; q=cv2.resize(q,(W,H),interpolation=cv2.INTER_LANCZOS4); a=np.clip(q[...,3:],0,1); c=np.clip(q[...,:3],0,1)
    env=borra(bg,46); fora=1-borra(a[...,0],30)[...,None]
    c=c+env*np.clip(fora*1.5,0,1)**1.6*.55          # luz da fumaça contornando o tecido
    im=bg*(1-a)+c*a
    w1=dens(mx,my,.80,430+14*t,470-10*t); w2=dens(mx,my,.95,1530-18*t,640-12*t)
    fx=np.clip(w1*1.25-.22,0,1)*(.30+.45*np.exp(-((v-.33)/.13)**2)*ss(.02,.16,abs(u)))+np.clip(w2*1.2-.25,0,1)*(.12+.60*ss(.62,.95,v))
    fx=np.clip(fx,0,.8)[...,None]*(1-.55*np.exp(-((u/.14)**2+((v-.345)/.05)**2)))[...,None]      # deixa o logo legível
    im=im*(1-fx)+(env*.9+bgr(.20,.155,.11))*fx
    pp=np.zeros((H,W,3),f32)
    for a_,b_,c_,d_,e_ in po:
        x=(a_*W+(c_-.5)*26*t)%W; y=(b_*H-(10+26*d_)*t)%H; cv2.circle(pp,(int(x*8),int(y*8)),int(8*(1+1.4*e_)),tuple(float(k) for k in (.45*(.4+e_)*np.array([.6,.82,1.]))),-1,cv2.LINE_AA,3)
    return im+pp
def cenario(f):
    t=f/30; im=cv2.resize(cv2.imread(f'{ent}/{f:04d}.png').astype(f32)/255,(W,H),interpolation=cv2.INTER_LANCZOS4); im+=.35*(im-cv2.GaussianBlur(im,(0,0),1.3))
    cl=CM.camera(f)[3]; m=mascara(f); e=.62 if cl else .9
    # começa carregado de fumaça e vai limpando
    ex=np.exp(-max(t-3.3,0)/1.1); a1=np.clip(fumo(f,e,500,520)*(.16+.84*ss(.32,.85,v))*(.85+.7*ex),0,.9)[...,None]*(1-m)
    a2=np.clip(fumo(f+40,e*.85,1700,700)*(ss(.60,1.0,v)*.85+.30*ex+.13*ss(.25,.5,abs(u))),0,.75)[...,None]*(.6 if cl else 1)
    luz=.45+.55*halo; im=im*(1-a1)+bgr(.66,.76,.62)*luz*a1; return im*(1-a2)+bgr(.74,.80,.68)*(.62+.38*halo)*a2
for f in fr:
    t=f/30; im=abertura(f) if f<CORTE else cenario(f)
    c=float(ss(2.72,3.24,t)*(1-ss(3.30,4.35,t)))
    if c>0:   # sopro que cobre o quadro e troca de cenário
        mx,my=cheio(lp[(f-60)%P_]); z=.95/(1+1.5*max(t-2.6,0)); s=.5*dens(mx,my,z,560,560)+.7*dens(mx,my,z*.6,1500,520)*(.6+.8*np.exp(-(u/.5)**2-((v-.55)/.4)**2))
        lo=1.0-1.65*c; al=ss(lo,lo+.6,s)[...,None]; k=float(ss(3.1,3.9,t)); cor=bgr(.95,.78,.56)*(1-k)+bgr(.72,.82,.66)*k
        im=im*(1-al)+cor*(.30+.85*s[...,None])*(1+.35*np.exp(-((t-3.27)/.16)**2))*al
    g=borra(np.clip(im-.62,0,1),44); im=1-(1-np.clip(im,0,1))*(1-np.clip(g*.55,0,1))
    if f>=CORTE: im=im*vin
    im=im+.24*im*(1-im)*(2*im-1); im+=np.random.default_rng(f).standard_normal((H,W,1)).astype(f32)*.011
    cv2.imwrite(f'{sai}/{f:04d}.jpg',(np.clip(im,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])
