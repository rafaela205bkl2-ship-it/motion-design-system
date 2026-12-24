import cv2,numpy as np,sys
R=sys.argv[1]
im=cv2.imread('proc/brinde2x.png').astype(np.float32);m=cv2.imread('proc/brinde_mask.png',0).astype(np.float32)/255
m=cv2.resize(m,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC);m=np.clip((m-.35)/.5,0,1)
m=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5))),(0,0),1.2)
im*=np.array([.86,1.0,1.07]);im=np.clip((im-128)*1.06+134,0,255)
H,W=m.shape
mx,mn=im.max(2),im.min(2);w=np.clip((mx-95)/40,0,1)*np.clip((62-(mx-mn))/24,0,1);yy=np.arange(H)[:,None]/H
w=cv2.GaussianBlur((w*np.clip((yy-.2)/.02,0,1)*np.clip((.365-yy)/.02,0,1)).astype(np.float32),(0,0),3)[...,None]
im=np.clip(im*(1+w*np.array([.17,.27,.32])),0,252);x=np.arange(W)[None];sp=571*2
for n,s in(('esq',np.clip((sp+2-x)/4,0,1)),('dir',np.clip((x-sp+2)/4,0,1))):
    a=m*s
    if n=='esq':a=a.copy()
    k,l,st,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8));b=1+np.argmax(st[1:,4]);a=a*(cv2.dilate((l==b).astype(np.uint8),np.ones((9,9)))>0)
    o=np.dstack([im,a*255]).astype(np.uint8);o=cv2.resize(o,(1620,2025),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{R}/imagens/brinde-{n}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,92])
t=cv2.imread('proc/tabua2x.png').astype(np.float32)*np.array([.9,1.,1.08]);t=np.clip((t-110)*1.08+122,0,255)
cv2.imwrite(f'{R}/imagens/tabua.jpg',t.astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,92])
