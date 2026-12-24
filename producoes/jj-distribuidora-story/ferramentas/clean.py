import cv2,numpy as np,onnxruntime as ort
so=ort.SessionOptions();so.intra_op_num_threads=2
L=ort.InferenceSession('models/lama.onnx',so)
def lama(im,mask,box):
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1];m=mask[y0:y1,x0:x1];h,w=c.shape[:2]
    ci=cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255
    mi=(cv2.resize(m,(512,512))>20).astype(np.float32)
    o=L.run(None,{'image':ci.transpose(2,0,1)[None],'mask':mi[None,None]})[0][0].transpose(1,2,0)
    if o.max()<2:o=o*255
    o=cv2.resize(o[:,:,::-1].clip(0,255),(w,h),interpolation=cv2.INTER_CUBIC)
    a=cv2.GaussianBlur((m>20).astype(np.float32),(0,0),1.5)[...,None]
    r=im.copy();r[y0:y1,x0:x1]=(c*(1-a)+o*a).clip(0,255);return r
# --- 6286 brinde
im=cv2.imread('drive/6286.jpeg');f=im.astype(np.float32)
# regressao dentro/fora nas bordas horizontais da caixa
xs=np.r_[310:770]
out=np.r_[f[599:602,xs].mean(0),f[802:805,xs].mean(0)];ins=np.r_[f[608:611,xs].mean(0),f[792:795,xs].mean(0)]
B=[];K=[]
for c in range(3):
    k,b=np.polyfit(out[:,c],ins[:,c],1);K.append(k);B.append(b)
    res=ins[:,c]-(k*out[:,c]+b);g=abs(res)<np.percentile(abs(res),70);k,b=np.polyfit(out[g,c],ins[g,c],1);K[-1]=k;B[-1]=b
print('1-alpha',K,'b',B)
k=float(np.median(K));
rec=np.zeros_like(f)
for c in range(3):
    b=np.median(ins[:,c]-k*out[:,c]);rec[...,c]=(f[...,c]-b)/k
rec=rec.clip(0,255)
bm=np.zeros(im.shape[:2],np.uint8);x0,y0,x1,y1=269,605,811,799;r=41
cv2.rectangle(bm,(x0+r,y0),(x1-r,y1),255,-1);cv2.rectangle(bm,(x0,y0+r),(x1,y1-r),255,-1)
for p in[(x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)]:cv2.circle(bm,p,r,255,-1)
rec=cv2.bilateralFilter(rec.astype(np.uint8),9,40,5)
s=im.copy();s[bm>0]=rec[bm>0]
# mascaras: borda da caixa, textos
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
m=cv2.morphologyEx(bm,cv2.MORPH_GRADIENT,np.ones((21,21),np.uint8))
t=np.zeros_like(bm);roi=(slice(650,762),slice(305,765))
white=((f.min(2)>105)|((f[...,1]>f[...,2]+5)&(f[...,1]>150))).astype(np.uint8)*255
t[roi]=white[roi];m|=cv2.dilate(t,np.ones((13,13),np.uint8))
t=np.zeros_like(bm);yel=((hsv[...,0]>18)&(hsv[...,0]<29)&(hsv[...,1]>190)&(hsv[...,2]>200)).astype(np.uint8)*255
t[100:356,265:815]=yel[100:356,265:815];m|=cv2.dilate(t,np.ones((17,17),np.uint8))
m[1115:1255,370:710]=255
cv2.imwrite('proc/6286_rec.png',s)
s=lama(s,m,(230,60,850,400));s=lama(s,m,(240,560,840,840));s=lama(s,m,(300,1000,780,1350))
lab=cv2.cvtColor(s,cv2.COLOR_BGR2LAB);nl=cv2.fastNlMeansDenoising(lab[...,0],None,5,5,15)
ab=lab.copy()
for c in(1,2):
    q=lab[...,c]
    for _ in range(3):q=cv2.medianBlur(q,23)
    ab[...,c]=cv2.GaussianBlur(q,(0,0),2)
ab[...,0]=nl
z=cv2.cvtColor(ab,cv2.COLOR_LAB2BGR)
a=cv2.GaussianBlur(cv2.dilate(bm,np.ones((15,15),np.uint8)).astype(np.float32)/255,(0,0),4)[...,None]
s=(s*(1-a)+z*a).astype(np.uint8)
cv2.imwrite('proc/brinde.png',s)
# --- 6285 tabua
im=cv2.imread('drive/6285.jpeg');m=np.zeros(im.shape[:2],np.uint8)
m[498:712,268:812]=255;cv2.fillPoly(m,[np.array([[915,462],[1080,480],[1080,560],[940,520]])],255)
s=lama(im,m,(180,260,900,740));s=lama(s,m,(840,400,1080,640));cv2.imwrite('proc/tabua.png',s[:640])
