import cv2,numpy as np
D='../proc/';R='public/producoes/jj-distribuidora-story'
im=cv2.imread(D+'tabua2x.png').astype(np.float32)*np.array([.86,1.,1.1]);im=np.clip((im-110)*1.08+122,0,255)
H,W=im.shape[:2];m=cv2.resize(cv2.imread(D+'tabua_mask.png',0),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
m=cv2.GaussianBlur(np.clip((cv2.erode(m,np.ones((5,5)))-.3)/.5,0,1),(0,0),1.5)
g=np.zeros((H,W),np.float32);s=W/864
cv2.fillPoly(g,[(np.array([(0,288),(30,276),(170,240),(440,262),(600,296),(800,322),(806,350),(864,352),(864,520),(0,520)])*s).astype(int)],1)
g=cv2.GaussianBlur(g,(0,0),5)
np.save('g.npy',g);a=np.maximum(m,g)[...,None]
# quadro final: 1400x2489; copos ocupam x 120..620 da foto (de 864)
FW,FH=1512,2688;x0,x1=int(150*s),int(735*s);k=FW/(x1-x0);w2,h2=int(W*k),int(H*k)
I=cv2.resize(im,(w2,h2),interpolation=cv2.INTER_CUBIC);A=cv2.resize(a,(w2,h2))[...,None];G=cv2.resize(m,(w2,h2))[...,None]
ox=int(x0*k);oy=FH-h2+int(H*k*.05)
bg=cv2.imread('ceu.png').astype(np.float32);bg=cv2.resize(bg,(FW,FH))
M=np.zeros((FH,FW,1),np.float32);T=M.copy();F=np.zeros((FH,FW,3),np.float32)
h=min(FH-oy,h2);F[oy:oy+h]=I[:h,ox:ox+FW];M[oy:oy+h]=A[:h,ox:ox+FW];T[oy:oy+h]=G[:h,ox:ox+FW]
if oy+h<FH:F[oy+h:]=F[oy+h-1:oy+h][:, :]*.6;M[oy+h:]=1
# luz do sol nas bordas dos copos
F=F*(1-.0)+0
y=np.linspace(0,1,FH)[:,None,None];F*=1-.8*np.clip((y-.88)/.12,0,1)
o=bg*(1-M)+F*M;cv2.imwrite(R+'/imagens/tabua-feira.jpg',o.astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,91])
# mesmos pixels com alfa (piso 25% para o navegador não apagar a cor de fundo)
from PIL import Image
al=np.maximum(T,M);q=np.dstack([o[:,:,::-1],64+191*al]).clip(0,255).astype(np.uint8)
Image.fromarray(q,'RGBA').resize((1080,1920),Image.LANCZOS).save(R+'/imagens/tabua-copos.webp',quality=90,exact=True)
