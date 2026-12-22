"""Fumaça a partir da imagem de abertura: tira a bata/manequim e monta a placa vertical + mapa de densidade."""
import numpy as np,cv2
from scipy import ndimage as nd
im=cv2.imread('abertura.jpg').astype(np.float32)/255; h,w=im.shape[:2]
m=np.zeros((h,w),np.uint8)
P=np.array([[945,140],[1055,140],[1060,200],[1090,228],[1190,262],[1215,330],[1305,722],[1235,765],[1222,800],[1195,850],[1165,880],[1165,940],[1095,945],[1040,1045],[1030,1125],[970,1125],[965,1045],[920,960],[835,940],[830,870],[770,770],[695,722],[790,330],[815,262],[915,228],[940,200]])
cv2.fillPoly(m,[P],255); m=cv2.dilate(m,np.ones((13,13),np.uint8)); M=m>0
# preenche com fumaça real dos lados, casando as baixas frequências
src=im.copy(); L=np.roll(im,620,1); R=np.roll(im,-620,1); x=np.clip((np.arange(w)-850)/300,0,1)[None,:,None]; f=L*(1-x)+R*x
low=lambda a,s=60:cv2.GaussianBlur(a,(0,0),s)
wt=(~M).astype(np.float32); lo=low(im*wt[...,None],150)/np.maximum(low(wt,150),1e-4)[...,None]
l2=low(wt,55); b2=low(im*wt[...,None],55)/np.maximum(l2,1e-4)[...,None]; q=np.clip(l2/.25,0,1)[...,None]; lo=lo*(1-q)+b2*q; fg=f.mean(2); cr=lo/np.maximum(lo.mean(2,keepdims=True),1e-3); cr=.35*cr+.65*np.array([.79,.99,1.22]); fill=np.clip(lo.mean(2)[...,None]*cr*((fg+.05)/(low(fg,110)+.05))[...,None],0,1); a=cv2.GaussianBlur(cv2.dilate(m,np.ones((61,61),np.uint8)).astype(np.float32)/255,(0,0),13); a=np.clip(a*1.05,0,1)[...,None]; pl=im*(1-a)+fill*a
# enquadramento vertical: 1296x2304 (sobra p/ movimento), centro 540,960 em escala 1.2
W,H=1296,2304; X=(np.arange(W)/1.2-540)/1.334+1000; Yo=np.arange(H)/1.2
Y=np.interp(Yo,[0,397,1588,1920],[0,147,1040,1289]); Y=np.where(Y>1124,2248-Y,Y)
mx,my=np.meshgrid(X.astype(np.float32),Y.astype(np.float32)); v=cv2.remap(pl,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
cv2.imwrite('placa.png',(np.clip(v,0,1)*255).astype(np.uint8))
# densidade (fiapos): imagem larga sem a luz de fundo
g=pl.mean(2); d=g/(low(g,120)+.06); d=np.clip((d-.55)/1.0,0,1); d[:, :]=d; d=d*np.clip(low(g,40)/.16,0,1)
d=np.concatenate([d,d[:,::-1]],1); d=np.concatenate([d,d[::-1]],0)      # ladrilha
cv2.imwrite('dens.png',(d*255).astype(np.uint8)); 
