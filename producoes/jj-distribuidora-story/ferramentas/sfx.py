import numpy as np,subprocess,sys
sr=44100;D=476/30;N=int(D*sr);R=sys.argv[1]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','drive/musica.mp3','-af','highpass=f=28,equalizer=f=70:t=q:w=1:g=1.5,equalizer=f=9000:t=q:w=.8:g=2','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)[:N].astype(float)
mus=np.zeros((N,2));mus[:len(a)]=a;fx=np.zeros((N,2));rg=np.random.default_rng(7)
def bp(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
def put(fr,x,g,pan=0,center=False):
    i=int(fr/30*sr)-(len(x)//2 if center else 0);j=max(0,i);x=x[j-i:][:N-j]
    fx[j:j+len(x),0]+=x*g*(1-pan*.5);fx[j:j+len(x),1]+=x*g*(1+pan*.5)
def whoosh(d,lo,hi):
    n=int(d*sr);x=rg.normal(size=n);t=np.linspace(0,1,n);y=bp(x,lo,lo*3)*(1-t)+bp(x,hi/3,hi)*t;return y*np.sin(np.pi*t**1.4)**2.2/np.abs(y).max()
def clink(f=2650):
    n=int(1.1*sr);t=np.arange(n)/sr
    y=sum(g*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k) for i,(r,g,k) in enumerate([(1,1,7),(1.007,.6,8),(1.83,.7,11),(2.71,.5,16),(3.9,.3,24)]))
    y[:300]+=rg.normal(size=300)*np.linspace(1.2,0,300);return y/np.abs(y).max()
def fizz(d):
    n=int(d*sr);y=bp(rg.normal(size=n)*(rg.random(n)<.05),4500,14000);t=np.linspace(0,1,n);return y*np.minimum(1,t*12)*(1-t)**1.3/np.abs(y).max()
def thump():
    n=int(.35*sr);t=np.arange(n)/sr;return np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*28))/28*4))*np.exp(-t*13)
def tick(f=1900):
    n=int(.04*sr);t=np.arange(n)/sr;return np.sin(2*np.pi*f*t)*np.exp(-t*140)
def pop():
    n=int(.09*sr);t=np.arange(n)/sr;y=np.sin(2*np.pi*(180*t+520*(1-np.exp(-t*60))/60))*np.exp(-t*55)+rg.normal(size=n)*np.exp(-t*160)*.5;return y/np.abs(y).max()
def madeira():
    n=int(.3*sr);t=np.arange(n)/sr;return (np.sin(2*np.pi*172*t)*np.exp(-t*24)+.6*np.sin(2*np.pi*391*t)*np.exp(-t*38)+.25*np.sin(2*np.pi*810*t)*np.exp(-t*60))/1.5
put(2,whoosh(.3,300,5000),.08,center=True);put(10,whoosh(.4,120,2500),.12,center=True)
for f in(8,20):put(f,thump(),.28)
put(44,pop(),.5);put(44,clink(4300),.13,.3);put(44.5,fizz(1.5),.24);put(44,thump(),.3)
for i in range(7):put(47+i*2.6+i*i*.12,clink(3600-i*160)[:int(.09*sr)]*np.linspace(1,0,int(.09*sr)),.05,(-1)**i*.5)
put(54,whoosh(.5,150,6000),.22,center=True);put(68,thump(),.4);put(68,clink(2100),.16)
put(101,whoosh(.4,200,8000),.20,center=True);put(107,whoosh(.25,300,6000),.10,center=True)
put(116,clink(),.30,.2);put(116,clink(3300),.14,-.4);put(116,thump(),.35);put(117,fizz(.9),.13)
put(152,whoosh(.5,120,5000),.20,center=True);put(188,thump(),.24)
for i in range(12):put(158+i*1.7+(i%3)*.4,clink(2300+(i*577)%1900)[:int(.12*sr)]*np.linspace(1,0,int(.12*sr)),.045,(-1)**i*.6)  # gelo no balde
put(225,whoosh(.4,200,5000),.14,center=True)
for i in range(9):put(222+i*1.1,madeira()[:int(.08*sr)]*np.linspace(1,0,int(.08*sr)),.10,(-1)**i*.6)
put(243,whoosh(.45,150,7000),.22,center=True);put(248,thump(),.36);put(248,madeira(),.18)
put(257,whoosh(.25,500,3000),.10,center=True);put(260,thump(),.5);put(260,madeira(),.42);put(262,madeira(),.12,.3)
put(287,whoosh(.45,200,6000),.16,center=True)
for i in range(13):put(284+i*.9,tick(1300+i*90),.05,(-1)**i*.6)
put(297,pop(),.2);put(303,whoosh(.35,200,4000),.12,center=True);put(308,clink(2900),.26);put(308,thump(),.34)
put(332,whoosh(.35,200,6000),.14,center=True);put(332,thump(),.28);put(341,pop(),.22)
for i in range(11):put(346+i*1.1,tick(2100),.05)
put(347,whoosh(.35,150,4000),.12,center=True);put(356,thump(),.32);put(356,clink(2700),.12,-.3);put(357,clink(3300),.10,.3)
# musica abre espaco para o impacto
duck=np.ones(N)
for f in(44,68,116,260,308,356):
    i=int(f/30*sr);n=int(.22*sr);duck[i:i+n]*=1-.28*np.linspace(1,0,n)
out=mus*2.0*duck[:,None]+fx
n=int(.9*sr);out[-n:]*=np.linspace(1,0,n)[:,None]**1.3
out[:400]*=np.linspace(0,1,400)[:,None]
p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','acompressor=threshold=-16dB:ratio=2:attack=12:release=140,loudnorm=I=-14:TP=-1.5:LRA=7','-ar','48000','-c:a','aac','-b:a','256k',R+'/audio/trilha.m4a'],input=out.astype(np.float32).tobytes())
