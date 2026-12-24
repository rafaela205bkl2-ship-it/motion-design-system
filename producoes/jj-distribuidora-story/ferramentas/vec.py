import cv2,numpy as np,potrace,json
m=(cv2.imread('an/logo_mask.png',0)<128).astype(np.uint8);H,W=m.shape
def tr(b):
    d=''
    for c in potrace.Bitmap(~b.astype(bool)).trace(turdsize=40,alphamax=1.0,opttolerance=.6):
        p=lambda q:f'{q.x:.1f} {q.y:.1f}';d+='M'+p(c.start_point)
        for s in c.segments:d+=('L'+p(s.c)+'L'+p(s.end_point)) if s.is_corner else ('C'+p(s.c1)+' '+p(s.c2)+' '+p(s.end_point))
        d+='Z'
    return d
n,l,st,_=cv2.connectedComponentsWithStats(m)
P=[]
def add(name,b):
    ys,xs=np.where(b);P.append(dict(name=name,d=tr(b),box=[int(xs.min()),int(ys.min()),int(xs.max()-xs.min()+1),int(ys.max()-ys.min()+1)]))
line=[y for y in range(H) if m[y,60:1000].mean()>.95];top=[y for y in line if y<700];yl=min(top);print('linha',min(top),max(top))
big=l==1;MX0,MX1=1110,1930
b=big.copy();b[:,:MX0-6]=0;b[:,MX1+6:]=0;add('canecas',b)
for side,(a,z) in dict(E=(0,MX0),D=(MX1,W)).items():
    b=big.copy();b[:,:a]=0;b[:,z:]=0;fr=b.copy();fr[:yl]=0;P.append(dict(name='moldura'+side,d=('M1118 468H47V646H84V507H1118Z' if side=='E' else 'M1922 468H2988V646H2951V507H1922Z'),box=[47,468,1071,178] if side=='E' else [1922,468,1066,178]))
    it=b.copy();it[yl:]=0;k,ll,s2,_=cv2.connectedComponentsWithStats(it.astype(np.uint8))
    for j,i in enumerate(sorted([i for i in range(1,k) if s2[i][4]>400],key=lambda i:s2[i][0])):q=(ll==i);r=q[yl-1].copy();q[yl:yl+8]=r;add(f'item{side}{j}',q)
for i in sorted([i for i in range(2,n) if st[i][4]>5000 and st[i][3]<300 and st[i][2]<300],key=lambda i:st[i][0]):add('letra',l==i)
i=[i for i in range(2,n) if st[i][2]>2000][0];P.append(dict(name='base',d='M47 921H84V1060H2951V921H2988V1099H47Z',box=[47,921,2941,178]))
json.dump(dict(w=W,h=H,yl=yl,pecas=P),open('proc/logo.json','w'),separators=(',',':'))
print([(p['name'],p['box']) for p in P],len(open('proc/logo.json').read()))
open('proc/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="#140C06" fill-rule="evenodd">'+''.join(f'<path d="{p["d"]}"/>' for p in P)+'</svg>')
