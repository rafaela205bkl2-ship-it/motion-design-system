"""Trilha original sintetizada (sem amostras): pad ambiente + sopros de tecido nos movimentos."""
import numpy as np, wave, subprocess, sys
from scipy.signal import butter, sosfilt
SR=48000; D=15.0; n=int(SR*D); t=np.arange(n)/SR; R=np.random.default_rng(11); o=np.zeros((2,n))
def env(a,b,at,re): return np.clip((t-a)/at,0,1)**1.5*np.clip((b-t)/re,0,1)**1.5
def pad(notes,a,b,at,re,g):
    e=env(a,b,at,re)
    for k,m in enumerate(notes):
        f=440*2**((m-69)/12)
        for ch in(0,1):
            for d in(-.0018,.0015):
                p=R.random()*6.28; w=2*np.pi*f*(1+d*(1 if ch else -1))*t+p+.25*np.sin(2*np.pi*.17*t+k)
                o[ch]+=g*e*(np.sin(w)+.28*np.sin(2*w)+.10*np.sin(3*w)*(.5+.5*np.sin(.6*t+k)))/(1+.12*k)
pad([41,53,60,67,69],0,7.2,1.6,2.0,.05)      # Fa add9
pad([38,53,57,64,69],5.8,10.4,1.4,1.6,.05)   # Re m9
pad([43,55,59,62,69],9.4,12.6,.9,1.2,.05)    # Sol add9
pad([36,55,60,64,71],11.9,15,.5,2.2,.056)    # Do maj7
def bell(at,m,g):
    f=440*2**((m-69)/12); s=np.clip(t-at,0,None); e=(t>=at)*np.exp(-s*1.6)*np.clip(s/.012,0,1)
    for ch in(0,1): o[ch]+=g*e*(np.sin(6.2832*f*s)+.3*np.sin(6.2832*2.01*f*s)*np.exp(-s*3))*(1 if ch==(m%2) else .7)
for a,m,g in[(3.05,84,.045),(3.12,91,.02),(4.2,79,.022),(8.2,81,.024),(9.6,86,.028),(12.05,88,.04),(12.7,83,.026),(13.3,79,.02)]: bell(a,m,g)
def sopro(a,b,pk,g,lo,hi):
    for ch in(0,1):
        x=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),R.standard_normal(n)); e=np.where(t<pk,np.clip((t-a)/(pk-a),0,1),np.clip((b-t)/(b-pk),0,1))**2
        fl=1+.45*np.interp(t,np.arange(0,D+.1,.07),R.standard_normal(len(np.arange(0,D+.1,.07)))); o[ch]+=g*e*x*fl
sopro(0,1.5,.7,.15,350,2600); sopro(1.0,2.4,1.8,.18,400,3200); sopro(1.9,3.9,3.05,.30,300,5200)
s=np.clip(t-3.02,0,None); o+=(t>=3.02)*.30*np.exp(-s*2.1)*np.clip(s/.008,0,1)*np.sin(6.2832*(41*s+9*(1-np.exp(-s*9))))   # impacto grave na revelacao
sopro(6.3,9.0,7.6,.11,300,2200); sopro(9.5,11.6,10.2,.07,2500,8000); sopro(11.2,13.0,11.95,.25,450,4200)
im=np.zeros((2,int(SR*2.2)))
m=im.shape[1]; im[:]=R.standard_normal(im.shape)*np.exp(-np.arange(m)/SR*2.6)
from scipy.signal import fftconvolve
wet=np.stack([fftconvolve(o[c],im[c])[:n] for c in(0,1)]); y=o+.012*wet
y*=np.clip(t/.25,0,1)*np.clip((D-t)/.9,0,1); y=np.tanh(y/abs(y).max()*1.1)*.8
w=wave.open(sys.argv[1]+'.wav','wb'); w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1]+'.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k',sys.argv[1]],check=True)
