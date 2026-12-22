"""Trilha épica original, 100% sintetizada (sem amostras). Ré menor, 15 s.
0-3.27 tensão e subida | 3.27 impacto da revelação | 3.27-9.6 tema com percussão | 9.6 corte p/ close | 12 clímax final"""
import numpy as np, wave, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=15.; n=int(SR*D); t=np.arange(n)/SR; R=np.random.default_rng(21); hz=lambda m:440*2**((m-69)/12)
seco=np.zeros((2,n)); sala=np.zeros((2,n))
def bota(x,at,g=1,pan=0,env=.4):
    i=int(at*SR); x=x[:max(0,n-i)]
    for c,p in((0,1-max(pan,0)),(1,1+min(pan,0))): seco[c,i:i+len(x)]+=g*p*x; sala[c,i:i+len(x)]+=g*p*env*x
fl=lambda x,k,f:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def serra(f,m,h=24,vib=0.):   # serra limitada em banda, com leve vibrato
    s=np.arange(m)/SR; ph=2*np.pi*f*s+vib*np.sin(2*np.pi*5.2*s+R.random()*6)*np.clip(s/.5,0,1); o=np.zeros(m)
    for k in range(1,h+1):
        if f*k>9000: break
        o+=np.sin(k*ph+R.random()*.4)/k
    return o
def metal(m,at,d,g,br=1.):   # trompas: várias vozes, brilho cresce com o ataque
    M=int((d+.5)*SR); s=np.arange(M)/SR; e=np.clip(s/.07,0,1)*np.clip((d+.5-s)/.5,0,1)*(.75+.25*np.exp(-s*2))
    for v in range(4):
        x=serra(hz(m)*(1+R.normal(0,.0028)),M,18,.10); b=np.clip(s/.16,0,1)*np.exp(-s*.5)
        bota((fl(x,'low',420+hz(m)*1.2)*(1-.55*b*br)+fl(x,'low',2600)*.55*b*br)*e,at,g*.3,(v-1.5)*.4,.5)
def cordas(m,at,d,g,a=.35):
    M=int((d+.6)*SR); s=np.arange(M)/SR; e=np.clip(s/a,0,1)*np.clip((d+.6-s)/.6,0,1)
    for v in range(4): bota(fl(serra(hz(m)*(1+R.normal(0,.0035)),M,20,.14),'low',3400)*e,at,g*.25,(v-1.5)*.55,.6)
def spic(m,at,g,p): M=int(.2*SR); s=np.arange(M)/SR; x=serra(hz(m),M,22)+serra(hz(m)*1.004,M,22); bota(fl(x,'low',3000)*np.clip(s/.006,0,1)*np.exp(-s*17),at,g,p,.35)
def coro(m,at,d,g):
    M=int((d+.8)*SR); s=np.arange(M)/SR; e=np.clip(s/.5,0,1)*np.clip((d+.8-s)/.8,0,1)
    for v in range(4):
        x=serra(hz(m)*(1+R.normal(0,.004)),M,26,.2); y=sum(a*sosfilt(butter(2,[f*.88,f*1.12],'band',fs=SR,output='sos'),x) for f,a in((620,1.),(1080,.6),(2650,.2))); bota(y*e,at,g*.5,(v-1.5)*.6,.9)
def taiko(at,g,f=62,p=0): M=int(1.1*SR); s=np.arange(M)/SR; x=np.sin(2*np.pi*(f*s+f*.9*(1-np.exp(-s*28))/28*2.2))*np.exp(-s*5.2)+.45*fl(R.standard_normal(M),'low',900)*np.exp(-s*38); bota(np.tanh(1.7*x),at,g*.72,p,.45)
def impacto(at,g):
    M=int(3.2*SR); s=np.arange(M)/SR; x=np.sin(2*np.pi*(33*s+26*(1-np.exp(-s*8))/8*2))*np.exp(-s*1.5)+.5*fl(R.standard_normal(M),'low',1400)*np.exp(-s*9); bota(np.tanh(1.9*x),at,g,0,.5)
    y=fl(R.standard_normal(M),'high',4200)*np.exp(-s*2.1)*np.clip(s/.004,0,1); bota(y,at,g*.13,.2,.6); bota(fl(R.standard_normal(M),'high',3500)*np.exp(-s*2.4),at,g*.11,-.2,.6)
def subida(a,b,g):
    M=int((b-a)*SR); s=np.arange(M)/M; x=np.zeros(M); w=R.standard_normal(M)
    for lo,hi,c in((300,900,.15),(900,2500,.5),(2500,7000,.85)): x+=fl(w,'band',[lo,hi])*np.exp(-((s-c)/.32)**2)
    f=hz(50)*2**(s*1.0); x=x*.8+.35*np.sin(2*np.pi*np.cumsum(f)/SR)+.25*np.sin(2*np.pi*np.cumsum(f*1.5)/SR); bota(x*s**2.4,a,g,0,.5)
def baixo(m,at,d,g): M=int(d*SR); s=np.arange(M)/SR; bota((np.sin(2*np.pi*hz(m)*s)+.35*fl(serra(hz(m),M,14),'low',420))*np.clip(s/.03,0,1)*np.clip((d-s)/.12,0,1),at,g*.55,0,.1)
# --- abertura: drone, coro distante, coração
G0=3.27; B=(9.6-G0)/12     # 12 tempos até o corte (~114 bpm)
baixo(26,0,3.2,.16); cordas(38,0,2.7,.10,1.4); cordas(45,.3,2.4,.08,1.4); coro(62,.2,2.4,.13); coro(65,1.3,1.4,.13); cordas(74,1.0,1.8,.045,1.2)
for a,g in((.05,.34),(.40,.20),(1.2,.36),(1.55,.22),(2.25,.42),(2.55,.32),(2.80,.38),(2.95,.44),(3.08,.5)): taiko(a,g,50)
metal(38,1.2,.8,.17,.6); metal(38,2.25,.75,.24,.9); subida(1.3,G0-.03,.34)
# --- tema: Dm  Bb  F  C  (3 tempos cada), depois Gm | A no close, Dm no clímax
ac=[(38,[50,57,62,65],3),(34,[46,58,62,65],3),(41,[48,57,60,65],3),(36,[48,55,60,64],3)]; mel=[(74,1.5),(77,1.5),(76,1),(74,.5),(70,1.5),(72,1.5),(77,1.5),(79,1.5),(76,1.5)]
p=G0
for b,ch,d in ac:
    L=d*B; baixo(b if b>=34 else b+12,p,L,.17); [metal(m,p,L-.12,.115) for m in ch[:3]]; [cordas(m+12,p,L-.05,.055) for m in ch[1:]]; coro(ch[2]+12,p,L-.1,.12); coro(ch[3]+12,p,L-.1,.10)
    for i in range(d*4): spic([ch[1],ch[2],ch[3],ch[2]][i%4]+(12 if i%8>3 else 0),p+i*B/4,.060+(.03 if i%4==0 else 0),(-.35,.35)[i%2])
    p+=L
q=G0
for m,d in mel:
    if q<9.45: cordas(m,q,d*B-.1,.10,.09); metal(m-12,q,d*B-.12,.10,1.1)
    q+=d*B
for i in range(12):
    a=G0+i*B; taiko(a,.52 if i%3==0 else .34,58); 
    if i%3==2: taiko(a+B/2,.30,74,.3); taiko(a+.75*B,.34,74,-.3)
    if i%3==1: taiko(a+B*.5,.24,80,-.3)
impacto(G0,.62); subida(8.5,9.58,.18)
# close: recua, tensão crescente em Gm -> A
impacto(9.6,.34); C=(12-9.6)/4
baixo(31,9.6,2*C,.17); [cordas(m,9.6,2*C-.05,.085,.15) for m in(55,62,67,70,79)]; coro(70,9.6,2*C-.1,.15)
baixo(33,9.6+2*C,2*C-.06,.17); [cordas(m,9.6+2*C,2*C-.12,.095,.12) for m in(57,61,64,69,81)]; coro(73,9.6+2*C,2*C-.2,.16); [metal(m,9.6+2*C,2*C-.15,.11) for m in(45,52,57)]
for i in range(16): m=[67,70,74,70][i%4] if i<8 else [69,73,76,73][i%4]; spic(m,9.6+i*C/4,.05+.004*i,(-.4,.4)[i%2])
for i in range(8): taiko(9.6+2*C+i*C/4,.14+.045*i,66,(-.3,.3)[i%2])
subida(10.4,11.97,.34)
# clímax
impacto(12.,.72); taiko(12.,.6,52)
baixo(26,12,2.5,.20); baixo(38,12,2.5,.12); [metal(m,12.,2.1,.135,1.1) for m in(38,50,57,62,65)]; [cordas(m,12.,2.2,.075,.08) for m in(62,69,74,77,81,86)]; [coro(m,12.,2.1,.15) for m in(62,69,74,77)]
for a,g in((12.6,.42),(12.8,.34),(13.0,.46),(13.55,.62)): taiko(a,g,56)
m=int(2.9*SR); s=np.arange(m)/SR; ir=np.stack([fl(R.standard_normal(m),'low',5200)*np.exp(-s*2.3)*np.clip(s/.012,0,1) for _ in(0,1)]); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
y=seco+.55*np.stack([fftconvolve(sala[c],ir[c])[:n] for c in(0,1)])
y=np.stack([fl(c,'high',32) for c in y]); y=y+.55*np.stack([fl(c,'high',700) for c in y])+.5*np.stack([fl(c,'high',2200) for c in y]); y*=np.clip((D-t)/1.1,0,1)**1.3*np.clip(t/.03,0,1); y*=np.interp(t,[0,1.2,3.2,3.27,9.55,9.6,10.8,11.98,12,15],[.6,.7,1,1.12,1.05,.85,.9,1,1.15,1.1]); y=np.tanh(y/np.percentile(abs(y),99.7)*.9)*.85
w=wave.open(sys.argv[1]+'.wav','wb'); w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1]+'.wav','-af','volume=1.5dB,alimiter=limit=0.87:level=false','-ar','48000','-b:a','256k',sys.argv[1]],check=True)
r=[20*np.log10(np.sqrt((y[:,int(i*SR/2):int((i+1)*SR/2)]**2).mean())+1e-9) for i in range(30)]; print('RMS por 0,5 s:',np.round(r).astype(int))
