import cv2,numpy as np,onnxruntime as ort,sys
so=ort.SessionOptions();so.intra_op_num_threads=2
S=ort.InferenceSession('models/Real-ESRGAN_x2plus.onnx',so)
im=cv2.imread(sys.argv[1])[:,:,::-1].astype(np.float32)/255;P=8;T=64;st=T-2*P
h,w=im.shape[:2];H=-(-h//st)*st;W=-(-w//st)*st
p=np.pad(im,((P,P+H-h),(P,P+W-w),(0,0)),'reflect');out=np.zeros((H*2,W*2,3),np.float32)
c=[(y,x) for y in range(0,H,st) for x in range(0,W,st)]
for i in range(0,len(c),1):
    b=np.stack([p[y:y+T,x:x+T].transpose(2,0,1) for y,x in c[i:i+1]])
    o=S.run(None,{'input':b})[0]
    for (y,x),q in zip(c[i:i+1],o):out[y*2:(y+st)*2,x*2:(x+st)*2]=q.transpose(1,2,0)[P*2:-P*2,P*2:-P*2]
o=(out[:h*2,:w*2].clip(0,1)*255)
# 70% SR + 30% original para manter textura natural
b=cv2.resize(im*255,(w*2,h*2),interpolation=cv2.INTER_LANCZOS4)
cv2.imwrite(sys.argv[2],(o*.72+b*.28).clip(0,255)[:,:,::-1])
