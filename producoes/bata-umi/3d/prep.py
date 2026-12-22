import numpy as np, cv2, sys
from scipy.spatial import Delaunay
from scipy.interpolate import PchipInterpolator, splprep, splev
from scipy import ndimage as nd
im=cv2.imread('foto.jpg').astype(np.float32)/255
H,W=im.shape[:2]
def smooth(p,n,k=3):
    p=np.array(p,float); t,_=splprep(p.T,s=0,k=min(k,len(p)-1)); return np.array(splev(np.linspace(0,1,n),t)).T
def resamp(p,step):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(round(d[-1]/step))+1)
    s=np.linspace(0,d[-1],n); return np.c_[np.interp(s,d,p[:,0]),np.interp(s,d,p[:,1])]
# contornos (px da foto), metade esquerda; direita espelhada em x=750
seamL=np.vstack([[[614,410]],smooth([[512,447],[478,459],[442,484],[418,530],[395,610],[372,700],[340,850],[300,1020],[262,1160],[236,1249]],200)])
hemL=smooth([[236,1249],[300,1283],[366,1372],[430,1488],[536,1590],[612,1675],[690,1752],[750,1817]],200)
neckF=smooth([[614,410],[642,444],[692,467],[750,473]],80)
neckB=smooth([[614,410],[660,420],[705,426],[750,428]],80)
mir=lambda p:np.c_[1500-p[:,0],p[:,1]]
ST=float(sys.argv[1]) if len(sys.argv)>1 else 13.0
sL,hL,nF,nB=[resamp(p,ST) for p in(seamL,hemL,neckF,neckB)]
def outline(neck):
    return np.vstack([neck[::-1][:-1], sL[:-1], hL[:-1], mir(hL)[::-1][:-1], mir(sL)[::-1][:-1], mir(neck)[:-1]])
def tri(ol):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(ol).astype(int)],1)
    dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
    pts=[]
    for j,y in enumerate(np.arange(400,1830,ST*.866)):
        for x in np.arange(750-int(780/ST)*ST+(j%2)*ST/2,1300,ST):
            if 0<=x<W and dt[int(y),int(x)]>ST*.6: pts.append((x,y))
    P=np.vstack([ol,pts]); T=Delaunay(P).simplices
    c=P[T].mean(1); keep=[cv2.pointPolygonTest(ol.astype(np.float32).reshape(-1,1,2),(float(a),float(b)),False)>0 for a,b in c]
    T=T[keep]; a=P[T]; e=a[:,1]-a[:,0];g_=a[:,2]-a[:,0];ar=e[:,0]*g_[:,1]-e[:,1]*g_[:,0]; T=T[abs(ar)>2]; ar=ar[abs(ar)>2]
    T[ar<0]=T[ar<0][:,::-1]; return P,T
oF,oB=outline(nF),outline(nB)
PF,TF=tri(oF);PB,TB=tri(oB)
# --- texturas
g=im.copy(); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
sil=np.zeros((H,W),np.uint8); cv2.fillPoly(sil,[np.round(oF).astype(int)],1)
V=np.zeros((H,W),np.uint8); cv2.fillPoly(V,[np.array([[560,380],[512,444],[477,458],[750,1118],[1023,458],[990,444],[940,380]])],1)
Vi=np.zeros((H,W),np.uint8); cv2.fillPoly(Vi,[np.array([[560,380],[513,446],[750,1027],[987,446],[940,380]])],1)
gr=cv2.GaussianBlur(im[...,1]-(im[...,0]+im[...,2])/2,(0,0),1.5)
mint=(gr>.028)&(nd.binary_dilation(sil>0,iterations=12))&(nd.binary_dilation(V>0,iterations=5)==0)
mint=nd.binary_closing(mint,iterations=6); mint=nd.binary_opening(mint,iterations=3)
lb,k=nd.label(mint); sz=nd.sum(mint,lb,range(1,k+1)); mint=np.isin(lb,1+np.flatnonzero(sz>20000)); mint=nd.binary_erosion(mint,iterations=5)
def fill(img,mask,blur):
    _,ix=nd.distance_transform_edt(~mask,return_indices=True); f=img[ix[0],ix[1]]
    b=cv2.GaussianBlur(f,(0,0),blur); a=cv2.GaussianBlur(mask.astype(np.float32),(0,0),2)[...,None]; return np.where(mask[...,None],f*a+b*(1-a),b)
mt=fill(im,mint,12)
med=np.percentile(im[mint],62,axis=0); L=mt.mean(2); r=np.clip(L/med.mean(),.4,1.3)
Llow=cv2.GaussianBlur(r,(0,0),9)
mintT=np.clip(med[None,None]*1.03*(r/Llow)[...,None]*(Llow**.55)[...,None],0,1)
# painel V: tira o manequim do decote
blk=(im.max(2)<.30)&(Vi>0); blk=nd.binary_erosion(blk,iterations=2)
inV=(V>0); valid=inV&((im.mean(2)<.33)|((np.mgrid[:H,:W][0]>480)|(abs(np.mgrid[:H,:W][1]-750)>232)))
valid&=~((np.mgrid[:H,:W][0]<476)&(abs(np.mgrid[:H,:W][1]-750)<225)&(im.mean(2)>.18))
valid=nd.binary_erosion(valid,iterations=1)
vt=fill(im,valid,2)
vb=fill(im,nd.binary_erosion(blk,iterations=5),14)   # costas: painel sem logo
a=cv2.GaussianBlur(V.astype(np.float32),(0,0),.8)[...,None]; ai=cv2.GaussianBlur(Vi.astype(np.float32),(0,0),.8)[...,None]
# dourado/prata
trim=np.clip(a-ai,0,1)[...,0]
gold=((hsv[...,0]>25)&(hsv[...,0]<55)&(hsv[...,1]>.3)&(hsv[...,2]>.3)&(Vi>0)&(np.mgrid[:H,:W][0]>530)&(np.mgrid[:H,:W][0]<700)).astype(np.float32)
gold=cv2.GaussianBlur(gold,(0,0),.8)
bk=np.median(im[blk],0)
yy=np.clip((490-np.mgrid[:H,:W][0])/14.,0,1)[...,None]*ai; vt=vt*(1-yy)+vb*yy
back=vt*(1-ai)+vb*ai
hem=np.zeros((H,W),np.float32)
for off in(16,): cv2.polylines(hem,[np.round(np.vstack([hL,mir(hL)[::-1]])-[0,off]).astype(int)],False,1.,2,cv2.LINE_AA)
def comp(body,v): return body*(1-a)+v*a
body=mintT*(1-.12*hem[...,None])
S2=lambda x:cv2.resize(np.clip(x,0,1),(W*2,H*2),interpolation=cv2.INTER_CUBIC)
w=lambda n,x:cv2.imwrite(n,(np.clip(S2(x),0,1)*255).astype(np.uint8))
w('front.png',comp(body,vt)); w('back.png',comp(body,back))
w('mask.png',np.dstack([gold,trim,a[...,0]]))   # R=corpo V, G=friso, B=dourado
# --- 3D pose herói
hl=cv2.GaussianBlur(L,(0,0),16); hh=hl-cv2.GaussianBlur(L,(0,0),95)
from scipy.spatial import cKDTree
seamAll=np.vstack([resamp(seamL,2),mir(resamp(seamL,2))]); kd=cKDTree(seamAll)
VB=np.clip(cv2.GaussianBlur(nd.binary_dilation(V>0,iterations=22).astype(np.float32),(0,0),14),0,1)
def lift(P,s,flip):
    d=kd.query(P)[0]/1000; D=(.150 if s>0 else .125)*(1-np.exp(-d/.085))
    x=np.clip((1500-P[:,0]) if flip else P[:,0],0,W-1).astype(int); y=np.clip(P[:,1],0,H-1).astype(int)
    hem_=np.clip((P[:,1]-700)/900,0,1)
    f=hh[y,x]*.65*np.clip(d/.05,0,1)*(1-VB[y,x])*np.clip((P[:,1]-520)/300,0,1)
    cx=(P[:,0]-750)/1000
    D=D*(1-.25*np.clip(abs(cx)/.45,0,1))+hem_*.03+f
    return np.c_[cx,-s*np.maximum(D,0),(1100-P[:,1])/1000]
vF=lift(PF,1,False);vB=lift(PB,-1,True)
# solda na costura
nbF=len(oF); kb=cKDTree(PF[:nbF]); dd,ii=kb.query(PB[:len(oB)])
onseam=(dd<.5)&(cKDTree(np.vstack([sL,mir(sL)])).query(PB[:len(oB)])[0]<.5)
mp=np.full(len(PB),-1); mp[:len(oB)][onseam]=ii[onseam]
n=len(PF)
for i in range(len(PB)):
    if mp[i]<0: mp[i]=n; n+=1
vv=np.zeros((n,3)); vv[:len(PF)]=vF
new=mp>=len(PF); vv[mp[new]]=vB[new]; 
side=np.zeros(n); side[len(PF):]=1
faces=np.vstack([TF[:,::-1],mp[TB]])
uvF=np.c_[PF[:,0]/W,1-PF[:,1]/H]; uvB=np.c_[PB[:,0]/W,1-PB[:,1]/H]
uv=np.vstack([uvF[TF[:,::-1]].reshape(-1,2),uvB[TB].reshape(-1,2)])
fb=np.r_[np.zeros(len(TF)),np.ones(len(TB))]
px=np.zeros((n,2)); px[:len(PF)]=PF; px[mp[new]]=PB[new]
np.savez(sys.argv[2] if len(sys.argv)>2 else 'mesh.npz',v=vv,f=faces,uv=uv,fb=fb,side=side,px=px)
print(n,len(faces),med*255,bk*255)
t=np.hstack([cv2.imread('front.png'),cv2.imread('back.png'),cv2.imread('mask.png')]); cv2.imwrite('tex.jpg',cv2.resize(t,None,fx=.22,fy=.22,interpolation=cv2.INTER_AREA))
