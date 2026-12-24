import math,random,os
O='public/producoes/jj-distribuidora-story/cordel';os.makedirs(O,exist_ok=True)
K='#1A0D06';C='#F7E8C8'
P={'rosa':'#E2557A','turq':'#17A398','amar':'#F6B21B','azul':'#2459A8','verd':'#3B8F4A','verm':'#CF3A17'}
def talho(x,y,L,a,w,c,op=1):  # golpe de goiva: traço que afina
    dx,dy=math.cos(a)*L,math.sin(a)*L;nx,ny=-math.sin(a)*w/2,math.cos(a)*w/2
    return f'<path d="M{x:.1f} {y:.1f}Q{x+dx*.4+nx:.1f} {y+dy*.4+ny:.1f} {x+dx:.1f} {y+dy:.1f}Q{x+dx*.4-nx:.1f} {y+dy*.4-ny:.1f} {x:.1f} {y:.1f}Z" fill="{c}" opacity="{op}"/>'
def casa(k,w,h,cor,c2,sd):
    """fachada de platibanda, origem no canto inferior esquerdo, y para cima negativo"""
    r=random.Random(sd);H=h*.68;s=w/240
    if k==0:t=f'M0 0V{-H}H{w*.12}V{-H-34*s}H{w*.27}V{-H-68*s}H{w*.40}V{-H-100*s}H{w*.60}V{-H-68*s}H{w*.73}V{-H-34*s}H{w*.88}V{-H}H{w}V0Z'
    elif k==1:t=f'M0 0V{-H-26*s}H{w*.2}Q{w*.22} {-H-104*s} {w*.5} {-H-104*s}Q{w*.78} {-H-104*s} {w*.8} {-H-26*s}H{w}V0Z'
    elif k==2:t=f'M0 0V{-H-20*s}H{w*.1}L{w*.5} {-H-108*s}L{w*.9} {-H-20*s}H{w}V0Z'
    else:t=f'M0 0V{-H-64*s}H{w*.16}V{-H-30*s}H{w*.34}V{-H-86*s}H{w*.66}V{-H-30*s}H{w*.84}V{-H-64*s}H{w}V0Z'
    o=f'<path d="{t}" fill="{cor}" stroke="{K}" stroke-width="{9*s}" stroke-linejoin="round"/>'
    o+=f'<rect x="{-6*s}" y="{-H-8*s}" width="{w+12*s}" height="{20*s}" fill="{C}" stroke="{K}" stroke-width="{7*s}"/>'
    cy=-H-48*s
    if k==0:o+=f'<path d="M{w/2} {cy-26*s}l{26*s} {26*s}l{-26*s} {26*s}l{-26*s} {-26*s}z" fill="{c2}" stroke="{K}" stroke-width="{6*s}"/>'
    elif k==1:o+=''.join(f'<path d="M{w/2} {cy+22*s}L{w/2+math.cos(a)*58*s:.1f} {cy+22*s-math.sin(a)*58*s:.1f}" stroke="{K}" stroke-width="{7*s}"/>' for a in [math.pi*i/8 for i in range(9)])+f'<path d="M{w/2-24*s} {cy+24*s}a{24*s} {24*s} 0 0 1 {48*s} 0z" fill="{c2}" stroke="{K}" stroke-width="{6*s}"/>'
    elif k==2:o+=f'<circle cx="{w/2}" cy="{cy}" r="{21*s}" fill="{c2}" stroke="{K}" stroke-width="{6*s}"/>'
    else:o+=f'<path d="M{w*.38} {cy+16*s}l{w*.06} {-36*s}l{w*.06} {36*s}l{w*.06} {-36*s}l{w*.06} {36*s}z" fill="{c2}" stroke="{K}" stroke-width="{6*s}"/>'
    # faixa de losangos
    fy=-H+34*s;n=8
    o+=f'<rect x="{12*s}" y="{fy}" width="{w-24*s}" height="{26*s}" fill="{c2}" stroke="{K}" stroke-width="{5*s}"/>'+''.join(f'<path d="M{12*s+(w-24*s)*(i+.5)/n} {fy+3*s}l{10*s} {10*s}l{-10*s} {10*s}l{-10*s} {-10*s}z" fill="{K}"/>' for i in range(n))
    # porta e janelas
    top=-H+84*s;dw=w*.25
    def folha(x,y,ww,hh):
        z=f'<rect x="{x-7*s}" y="{y-7*s}" width="{ww+14*s}" height="{hh+7*s}" fill="{C}" stroke="{K}" stroke-width="{6*s}"/><rect x="{x}" y="{y}" width="{ww}" height="{hh}" fill="{c2}"/>'
        z+=f'<path d="M{x+ww/2} {y}V{y+hh}" stroke="{K}" stroke-width="{6*s}"/>'
        q=int(hh/(13*s))
        for i in range(1,q):
            yy=y+hh*i/q
            for a in(0,1):z+=talho(x+4*s+a*ww/2,yy,ww/2-8*s,0,5*s,K)
        return z
    o+=folha(w/2-dw/2,top,dw,-top)
    for x in(w*.1,w*.9-w*.19):o+=folha(x,top+6*s,w*.19,(-top)*.52)
    # golpes de goiva e sombra lateral
    for _ in range(26):
        x=r.uniform(6*s,w-40*s);y=-r.uniform(4*s,-top*.42);
        if not(w*.33<x<w*.66 ) and not (x+30*s>w*.33 and x<w*.66):o+=talho(x,y,r.uniform(14,32)*s,r.uniform(-.1,.1),4*s,K,.75)
    o+=f'<path d="M{w-15*s} {-H+14*s}H{w-4*s}V0H{w-15*s}Z" fill="{K}" opacity=".85"/>'
    return o
def mand(x,y,h,sd,c=K,l='#6FA24A'):
    w=h*.105;o='';e=''
    B=[(None,0,h)]+[(sg,y-h*at,h*b,x+sg*w*k) for sg,at,b,k in((-1,.30,.40,1.75),(1,.42,.40,1.75),(-1,.52,.18,3.0) if sd%2 else (1,.2,.22,3.1))]
    paths=[]
    for q in B[1:]:
        sg,Y,bh,X=q;r=w*.8;paths.append((f'M{x} {Y}H{X-sg*r}Q{X} {Y} {X} {Y-r}V{Y-bh}',w*.8,X,Y-r,Y-bh))
    paths.append((f'M{x} {y+w}V{y-h+w/2}',w,x,y,y-h+w/2))
    for d,ww,X,y0,y1 in paths:
        o+=f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{ww*1.2}" stroke-linecap="round" stroke-linejoin="round"/>'
        n=int((y0-y1)/(ww*.5))
        for j in range(n):
            for s_ in(-1,1):o+=f'<path d="M{X+s_*ww*.5} {y0-j*ww*.5}l{s_*ww*.34} {-ww*.16}" stroke="{c}" stroke-width="{ww*.09}"/>'
        o+=f'<path d="{d}" fill="none" stroke="{l}" stroke-width="{ww*.86}" stroke-linecap="round" stroke-linejoin="round"/>'
        for i in(-.22,.02,.26):o+=f'<path d="M{X+i*ww} {y0}V{y1+ww*.1}" stroke="{c}" stroke-width="{ww*.085}" stroke-dasharray="{ww*.9} {ww*.22}"/>'
    return o
def svg(n,w,h,b,vb=None):open(f'{O}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}">{b}</svg>')
co=[('rosa','turq',0),('amar','azul',1),('turq','verm',3),('verm','amar',2),('azul','rosa',1),('verd','amar',0),('amar','verm',2)]
# rua com casario
b='';x=-40
for i,(a,c,k) in enumerate(co[:6]):
    w=[230,205,240,210,225,215][i];h=[430,380,460,400,440,390][i];b+=f'<g transform="translate({x} 560)">{casa(k,w,h,P[a],P[c],i)}</g>';x+=w-4
svg('casario',1240,560,b)
# azulejos: uma fachada por peça
for i,(a,c,k) in enumerate(co):
    bg=[P['amar'],P['verm'],C,P['turq'],P['amar'],P['rosa'],P['azul']][i]
    rr=''.join(talho(200+math.cos(t)*110,215+math.sin(t)*110,330,t,20,K,.16) for t in [j*math.pi/14 for j in range(28)])
    svg(f'casa-{i+1}',400,430,f'<rect width="400" height="430" fill="{bg}"/>{rr}<g transform="translate(60 430)">{casa(k,280,390,P[a],P[c],i+9)}</g>')
# morros com talhos
r=random.Random(4);b=''
for y0,am,cor,ln in((150,60,'#A8390C','#D9650F'),(250,46,'#6B1F08','#B84A0C'),(350,30,K,'#8A3A0C')):
    f=lambda x,y0=y0,am=am:y0-am*math.sin(x/170+y0)-am*.5*math.sin(x/77+y0*2)
    b+='<path d="M0 520'+''.join(f'L{x} {f(x):.1f}' for x in range(0,1241,10))+'L1240 520Z" fill="'+cor+'"/>'
    for _ in range(170):
        x=r.uniform(0,1220);d=r.random()**1.6*150;sl=(f(x+12)-f(x))/12;b+=talho(x,f(x)+14+d,r.uniform(24,70),math.atan(sl)*max(.2,1-d/150),6,ln,.9)
svg('morros',1240,520,b)
svg('mandacaru',560,760,mand(290,752,730,3)); svg('mandacaru2',400,560,mand(180,552,520,8))
# sol xilogravado: raios que afinam
b=''
for i in range(56):
    t=i*2*math.pi/56;L=[245,150][i%2];b+=talho(700+math.cos(t)*452,700+math.sin(t)*452,L,t,[44,26][i%2],C if i%2 else '#F6B21B')
svg('raios',1400,1400,b)
# padrao geometrico
u=100;b=f'<rect width="400" height="400" fill="{P["azul"]}"/>'
for i in range(4):
    for j in range(4):
        x,y=i*u,j*u;q=[P['amar'],P['rosa'],P['turq'],P['verm']][(i+j)%4];b+=f'<path d="M{x+50} {y}L{x+100} {y+50}L{x+50} {y+100}L{x} {y+50}Z" fill="{q}" stroke="{K}" stroke-width="5"/><path d="M{x+50} {y+24}L{x+76} {y+50}L{x+50} {y+76}L{x+24} {y+50}Z" fill="{C}"/><circle cx="{x+50}" cy="{y+50}" r="11" fill="{K}"/>'
svg('geometrico',400,400,b)
