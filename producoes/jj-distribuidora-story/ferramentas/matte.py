import cv2,numpy as np
from PIL import Image
from rembg import new_session,remove
s=new_session('isnet-general-use')
for n in['brinde','tabua']:
    m=np.array(remove(Image.open(f'proc/{n}.png').convert('RGB'),session=s,only_mask=True));cv2.imwrite(f'proc/{n}_mask.png',m)
    im=cv2.imread(f'proc/{n}.png');a=m[...,None]/255.;cv2.imwrite(f'an/m_{n}.jpg',(im*a+np.array([20,110,230])*(1-a)).astype(np.uint8))
