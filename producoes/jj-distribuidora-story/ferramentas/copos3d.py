"""Copos, brinde e balde da JJ. Uso: python copos3d.py copo SAIDA | brinde PASTA quadros | balde SAIDA"""
import numpy as np
from objetos3d import *
E_=os.environ.get
def decal(cor,nome):
    """tinta impressa: a máscara brasa.png (logo escura em branco) vira alfa"""
    m,b=mat(nome,Base_Color=cor,Roughness=.35);n=m.node_tree
    im=n.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'/brasa.png');im.extension='EXTEND'
    iv=n.nodes.new('ShaderNodeInvert');n.links.new(im.outputs[0],iv.inputs[1]);n.links.new(iv.outputs[0],b.inputs['Alpha']);return m
def etiqueta(P,z0,z1,meia,m,pai,fora=.012):
    """faixa curva sobre o perfil P, de frente para a câmera"""
    V=[];F=[];U=[];A_=40;Z=30
    for j in range(Z+1):
        z=z0+(z1-z0)*j/Z;r=float(np.interp(z,[p[1] for p in P],[p[0] for p in P]))+fora
        for i in range(A_+1):
            t=-meia+2*meia*i/A_;V.append((r*math.sin(t),-r*math.cos(t),z));U.append((i/A_,j/Z))
    for j in range(Z):
        for i in range(A_):a=j*(A_+1)+i;F.append((a,a+1,a+A_+2,a+A_+1))
    o=mesh('etq',V,F,m,U);o.parent=pai;return o
def deixa_luz(m,cor=(1,1,1,1)):
    """para raio de sombra o material é transparente: a luz atravessa o vidro"""
    n=m.node_tree;lp=n.nodes.new('ShaderNodeLightPath');tr=n.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=cor;mx=n.nodes.new('ShaderNodeMixShader');ou=n.nodes['Material Output']
    n.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);n.links.new(n.nodes['Principled BSDF'].outputs[0],mx.inputs[1]);n.links.new(tr.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],ou.inputs[0])
def mats():
    M={}
    M['vidro'],_=mat('vidro',Base_Color=(1,1,1,1),Roughness=0,IOR=1.45,Transmission_Weight=1)
    M['agua'],_=mat('agua',Base_Color=(1,1,1,1),Roughness=0,IOR=1.33,Transmission_Weight=1)
    c,_=mat('cerveja',Base_Color=(1,.84,.45,1),Roughness=0,IOR=1.34,Transmission_Weight=1);M['cerveja']=c
    ab=c.node_tree.nodes.new('ShaderNodeVolumeAbsorption');ab.inputs[0].default_value=(1,.60,.07,1);ab.inputs[1].default_value=.40;c.node_tree.links.new(ab.outputs[0],c.node_tree.nodes['Material Output'].inputs['Volume'])
    f,b=mat('espuma',Base_Color=(1,.93,.80,1),Roughness=.75,Subsurface_Weight=.4,Emission_Color=(1,.86,.66,1),Emission_Strength=.10);b.inputs['Subsurface Radius'].default_value=(.25,.17,.09)
    n=f.node_tree;vo=n.nodes.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=17;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],vo.inputs[0]);bu=n.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22;bu.inputs['Distance'].default_value=.03;n.links.new(vo.outputs[0],bu.inputs['Height']);n.links.new(bu.outputs[0],b.inputs['Normal']);M['espuma']=f
    b_,_=mat('bolha',Base_Color=(1,.95,.8,1),Roughness=0,IOR=.78,Transmission_Weight=1);M['bolha']=b_
    r,b=mat('respingo',Base_Color=(1,.74,.26,1),Roughness=0,IOR=1.33,Transmission_Weight=1);M['respingo']=r
    deixa_luz(M['vidro'],(.97,.97,.97,1));deixa_luz(M['agua']);deixa_luz(M['cerveja'],(1,.8,.4,1));deixa_luz(M['respingo'],(1,.85,.5,1));deixa_luz(M['bolha']);return M
# copo americano alto: base grossa, corpo abrindo, leve cintura
EXT=[(.001,-2.0),(.80,-2.0),(.86,-1.96),(.875,-1.86),(.87,-1.6),(.90,-1.1),(.98,-.3),(1.08,.6),(1.16,1.35),(1.20,1.9),(1.205,1.98)]
INT=[(1.165,1.98),(1.15,1.9),(1.11,1.35),(1.03,.6),(.93,-.3),(.85,-1.1),(.81,-1.5),(.74,-1.62),(.001,-1.66)]
def copo(M,seed,nd=1500):
    g=bpy.data.objects.new('copo',None);bpy.context.collection.objects.link(g);antes=set(bpy.data.objects)
    N=128;torno('vidro',EXT+INT,M['vidro'],N=N)
    ri=lambda z:float(np.interp(z,[p[1] for p in INT[::-1]],[p[0] for p in INT[::-1]]))
    nivel=1.22
    pl=[(.001,-1.655)]+[(ri(z)+.004,z) for z in np.linspace(-1.61,nivel,26)]+[(ri(nivel)*k,nivel) for k in(.8,.5,.2,.001)]
    liq=torno('cerveja',pl,M['cerveja'],N=N)
    # espuma: cilindro que cresce acima da borda e vira um domo irregular
    rn=random.Random(seed);fs=[(rn.uniform(0,6.28),rn.uniform(0,6.28),rn.choice((2,3,5)),rn.uniform(.5,1)) for _ in range(5)]
    pf=[(ri(z)+.006,z) for z in np.linspace(nivel-.06,1.95,12)]+[(1.21,2.04),(1.24,2.13),(1.20,2.24),(1.08,2.34),(.9,2.41),(.65,2.46),(.4,2.49),(.2,2.50),(.001,2.50)]
    def rf(r,z,t,j):
        if j<12:return r,z
        k=(j-11)/6;w=sum(a*math.sin(q*t+p) for p,_,q,a in fs)/3
        v=sum(a*math.sin(3.1*r*math.cos(t-p)+o) for p,o,q,a in fs)/3
        return r*(1+.035*w*min(1,k)),z+.055*v*min(1,k)
    esp=torno('espuma',pf,M['espuma'],N=N,rf=rf)
    # balanço do líquido: a superfície inclina com o copo
    for o,z0 in((liq,.4),(esp,.4)):
        o.shape_key_add(name='b');k=o.shape_key_add(name='incl')
        for v in o.data.vertices:
            f=max(0,min(1,(v.co.z-z0)/(nivel-z0)));f*=1 if o is liq else max(0,1-max(0,v.co.z-1.17)/.6)
            k.data[v.index].co=(v.co.x,v.co.y,v.co.z+v.co.x*f)
        k.slider_min=-1;k.slider_max=1;k.value=0
    # bolhas em fios
    random.seed(seed);bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8);b0=bpy.context.object;b0.data.shade_smooth();b0.data.materials.append(M['bolha']);b0.hide_render=True
    for _ in range(26):
        t=random.uniform(math.pi,2*math.pi);k=random.uniform(.55,.96);z=random.uniform(-1.5,.6)
        while z<nivel-.05:
            o=b0.copy();o.hide_render=False;bpy.context.collection.objects.link(o);r=min(ri(z)*k,ri(z)-.05);o.location=(r*math.cos(t)+random.uniform(-.015,.015),r*math.sin(t),z);s=.010+.012*(z+1.5)/2.7*random.uniform(.6,1.3);o.scale=(s,s,s);z+=random.uniform(.06,.2)
    gotas(EXT,nd,seed,M['agua'],.045,-1.75,1.85)
    etiqueta(EXT,-1.0,.72,.82,decal((1,.93,.8,1),'tinta'),g)
    for o in set(bpy.data.objects)-antes:
        if o.parent is None:o.parent=g
    return g,(liq,esp)
def fundo_copo(y=4,x=0,s=7,e=.5):
    # cartão luminoso: só o vidro o enxerga; é ele que acende a cerveja por dentro
    bpy.ops.mesh.primitive_plane_add(size=40,location=(0,y,0),rotation=(math.pi/2,0,0));o=bpy.context.object;m=bpy.data.materials.new('f');m.use_nodes=True;n=m.node_tree;n.nodes.clear();em=n.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.60,.13,1)
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=-5;mr.inputs['From Max'].default_value=4;mr.inputs['To Min'].default_value=.55*e;mr.inputs['To Max'].default_value=1.9*e
    n.links.new(tc.outputs['Object'],sp.inputs[0]);n.links.new(sp.outputs['Y'],mr.inputs[0]);n.links.new(mr.outputs[0],em.inputs[1]);ou=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(em.outputs[0],ou.inputs[0]);o.data.materials.append(m);o.visible_camera=False;o.visible_diffuse=False;o.visible_glossy=False
def luzes():
    luz((-4.5,-4,3),(0,0,0),1.0,560,(1,.97,.92),7);luz((4.8,-2.5,2),(0,0,0),.8,460,(1,.86,.66),7);luz((0,-5,7),(0,0,1.5),2.4,420);luz((2.5,4,4),(0,0,1),2,520,(1,.72,.35));luz((-3,4,3),(0,0,1),2,380,(1,.72,.35))
def luzes_fora_do_vidro():
    for o in bpy.data.objects:
        if o.type=='LIGHT':o.visible_transmission=False
def respingo(M,dt,origem,seed=4):
    """fios balísticos de cerveja: curvas com espessura variável, fundidas por remesh. dt em segundos após o choque"""
    if dt<=0:return None
    rn=random.Random(seed);g=-15;d=dt;E=[]   # esferas (centro, raio)
    def fio(pts):
        for (a,ra),(b,rb) in zip(pts,pts[1:]):
            a=Vector(a);b=Vector(b);n=max(1,int((b-a).length/max(.006,.3*min(ra,rb))));n=min(n,14)
            E.extend((a.lerp(b,i/n),ra+(rb-ra)*i/n) for i in range(n))
        E.append((Vector(pts[-1][0]),pts[-1][1]))
    def bola(c,r,vel):
        u=vel.normalized();al=r*min(2.2,1+.10*vel.length*max(0,1-d*1.6));fio([(Vector(c)+u*al*t,r*(.62 if abs(t)>.4 else .85)) for t in(-.5,0,.5)])
    for j in range(20):
        a=math.radians(rn.gauss(90,33));v0=rn.uniform(4.5,8.4);vy=rn.uniform(-2.2,.6);esp=rn.uniform(.6,1.2);fase=rn.uniform(0,6);N=48;corte=sorted(rn.uniform(.1,.9) for _ in range(5));trechos=[[]]
        ks=[1-.86*i/N for i in range(N+1)]
        for i,k in enumerate(ks):
            t=i/N;w=.16*math.sin(3*t*2+fase)*d*2
            c=(origem[0]+v0*k*math.cos(a)*d+w,origem[1]+vy*k*d,origem[2]+v0*k*math.sin(a)*d+.5*g*d*d)
            # ponta em gota, corpo fino, raiz larga; os fios se rompem com o tempo
            rr=1.45*esp*(.030+.060*math.exp(-(t/.07)**2)+.035*t*max(0,1-d*3))*max(.42,1-d*1.1)*(1+.35*math.sin(9*t*3+fase)*min(1,d*4))
            falha=any(abs(t-q)<min(.075,max(0,d-.10)*.32) for q in corte)
            if falha:
                if trechos[-1]:trechos.append([])
            else:trechos[-1].append((c,rr))
        for tr in trechos:
            if len(tr)>3:
                for q,f in((0,.35),(1,.8),(-1,.35),(-2,.8)):tr[q]=(tr[q][0],tr[q][1]*f)
                fio(tr)
            elif tr:bola(tr[0][0],tr[0][1]*1.3,Vector((v0*math.cos(a),vy,v0*math.sin(a)+g*d)))
    for j in range(75):
        a=math.radians(rn.gauss(90,46));v0=rn.uniform(3,10.5);vy=rn.uniform(-3,1);vel=Vector((v0*math.cos(a),vy,v0*math.sin(a)+g*d))
        bola((origem[0]+v0*math.cos(a)*d,origem[1]+vy*d,origem[2]+v0*math.sin(a)*d+.5*g*d*d),.014+.050*rn.random()**2.2,vel)
    import bmesh
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);v0_=np.array([v.co[:] for v in bm.verts]);f0=np.array([[v.index for v in f.verts] for f in bm.faces]);bm.free()
    E=[(c,q) for c,q in E if q>.008];C=np.array([c[:] for c,_ in E]);Q=np.array([q for _,q in E])
    V=(v0_[None]*Q[:,None,None]+C[:,None]).reshape(-1,3);F=(f0[None]+np.arange(len(E))[:,None,None]*len(v0_)).reshape(-1,3)
    me=bpy.data.meshes.new('r');me.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o);me.materials.append(M['respingo'])
    m=o.modifiers.new('v','REMESH');m.mode='VOXEL';m.voxel_size=.011;m.use_smooth_shade=True;m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=6
    return o
if __name__=='__main__':
    q=A[0];SP=int(E_('SP',32))
    if q=='copo':
        s=limpa(1000,1500,SP);M=mats();g,k=copo(M,int(E_('SEED',3)));g.rotation_euler=(0,0,math.radians(float(E_('GIRO',0))));fundo_copo(4,0,7,.7);luzes();luzes_fora_do_vidro();cam((0,-15,1.9),(0,0,.24),112);rend(A[1])
    if q=='brinde':
        s=limpa(1080,1600,SP);M=mats();a,ka=copo(M,3,1000);b,kb=copo(M,8,1000);luzes();fundo_copo(4.5,0,9,.85)
        luzes_fora_do_vidro();cam((0,-15,1.7),(0,0,1.0),90);s.render.fps=30;s.render.use_motion_blur=True;s.render.motion_blur_shutter=.45
        C=int(E_('CH',17))
        def pose(f):
            u=max(0,min(1,(f-3)/(C-3)))**2.1;d=max(0,f-C);rec=math.exp(-d/7)*abs(math.sin(d/3.2)) if d else 0
            return u,rec,d
        for f in range(-1,62):
            u,rec,d=pose(f)
            for g,k,l in((a,ka,-1),(b,kb,1)):
                g.location=(l*(1.43+(1-u)*3.6+rec*.34),.0 if l<0 else .12,-.55-(1-u)*1.5-.04*rec);inc=-l*(13+(1-u)*-30-rec*7)
                g.rotation_euler=(math.radians(2),math.radians(inc),math.radians(l*(-6+(1-u)*70)))
                for p in('location','rotation_euler'):g.keyframe_insert(p,frame=f)
                sl=-math.tan(math.radians(inc))*.75+l*(.30*math.exp(-d/9)*math.sin(d/2.6) if d else -.25*math.sin(u*math.pi))
                sl=-sl
                for o in k:kb_=o.data.shape_keys.key_blocks['incl'];kb_.value=max(-1,min(1,-sl if False else sl));kb_.keyframe_insert('value',frame=f)
        so=len(A)>3   # 'respingo': só o líquido, em camada própria
        if so:
            s.render.use_motion_blur=False
            for o in bpy.data.objects:   # cartão menor: a borda da gota refrata o escuro e ganha volume
                if o.type=='MESH' and not o.visible_camera:o.scale=(.20,.20,1);o.location.z=1.6
            luz((-3,-6,5),(0,0,2),.7,260);luz((3.5,-5,3),(0,0,2),.5,160,(1,.9,.7))
            luzes_fora_do_vidro()
            for o in bpy.data.objects:
                if o.type=='MESH' and o.visible_camera:o.hide_render=True
        for f in map(int,A[2].split(',')):
            s.frame_set(f)
            if so:r=respingo(M,(f-C+.6)/30,(0,-.35,1.72));rend(f'{A[1]}/respingo-{f:02d}.png');bpy.data.objects.remove(r)
            else:rend(f'{A[1]}/brinde-{f:02d}.png')

    if q=='balde':
        s=limpa(1300,1500,SP);M=mats();g0=bpy.data.objects.new('mundo',None);bpy.context.collection.objects.link(g0)
        v,b=mat('esmalte',Base_Color=(.62,.045,.018,1),Roughness=.22,Coat_Weight=1,Coat_Roughness=.05)
        B=[(.001,-2.2),(1.62,-2.2),(1.68,-2.15),(1.70,-2.05),(1.74,-1.95),(1.74,-1.85),(2.12,.05),(2.15,.12),(2.22,.16),(2.26,.24),(2.22,.32),(2.12,.33),(2.06,.25),(1.70,-1.8),(.001,-1.8)]
        B2=[B[0]]
        for p,n in zip(B,B[1:]):
            c=6 if abs(p[1]-n[1])>.6 else 2
            B2+=[(p[0]+(n[0]-p[0])*i/c,p[1]+(n[1]-p[1])*i/c) for i in range(1,c+1)]
        torno('balde',B2,v,N=160)
        etiqueta([(1.74,-1.85),(2.12,.05)],-1.78,-.02,.47,decal((1,.93,.8,1),'t'),g0)
        gotas([(1.74,-1.85),(2.12,.05)],1500,5,M['agua'],.05,-1.8,0)
        ac,_=mat('aco',Base_Color=(.7,.68,.64,1),Metallic=1,Roughness=.25)
        for l in(-1,1):   # alças
            bpy.ops.mesh.primitive_torus_add(major_radius=.34,minor_radius=.055,major_segments=48,location=(l*2.24,-.25,-.12),rotation=(math.radians(90),math.radians(l*14),0));o=bpy.context.object;o.data.shade_smooth();o.data.materials.append(ac)
        gl,b=mat('gelo',Base_Color=(.93,.98,1,1),Roughness=.04,IOR=1.31,Transmission_Weight=.95,Emission_Color=(.80,.93,1,1),Emission_Strength=.05);n=gl.node_tree;no=n.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;bu=n.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.15;bu.inputs['Distance'].default_value=.08;n.links.new(no.outputs[0],bu.inputs['Height']);n.links.new(bu.outputs[0],b.inputs['Normal']);deixa_luz(gl,(.85,.93,1,1))
        bpy.ops.mesh.primitive_cube_add(size=1);c0=bpy.context.object;c0.data.materials.append(gl);bv=c0.modifiers.new('b','BEVEL');bv.width=.09;bv.segments=5;c0.data.shade_smooth();c0.hide_render=True
        # leito branco sob os cubos, para o gelo não ler escuro
        br,_=mat('leito',Base_Color=(.86,.94,1,1),Roughness=.5,Emission_Color=(.8,.92,1,1),Emission_Strength=.10);torno('leito',[(.001,.05),(1.2,.02),(2.0,-.12)],br,N=48)
        random.seed(11);pos=[]
        while len(pos)<95:
            t=random.uniform(0,6.283);r=1.62*math.sqrt(random.random());z=.24+.34*(1-(r/1.95)**2)+random.uniform(-.12,.2)
            if any((x-r*math.cos(t))**2+(y-r*math.sin(t))**2+(w-z)**2<.42**2 for x,y,w in pos) and random.random()<.93:continue
            pos.append((r*math.cos(t),r*math.sin(t),z));o=c0.copy();o.hide_render=False;bpy.context.collection.objects.link(o);o.location=pos[-1];o.rotation_euler=[random.uniform(0,3) for _ in 'xyz'];o.scale=[random.uniform(.50,.62)]*3
        P=[(.001,-4),(1.02,-4),(1.08,-3.9),(1.08,-1.0),(1.07,-.6),(1.0,-.15),(.82,.35),(.6,.85),(.47,1.3),(.42,1.8),(.40,2.6),(.395,2.72),(.45,2.78),(.455,2.9),(.40,2.96),(.40,3.1)]
        w,_=mat('ambar',Base_Color=(.80,.46,.10,1),Roughness=.02,IOR=1.45,Transmission_Weight=1);ab=w.node_tree.nodes.new('ShaderNodeVolumeAbsorption');ab.inputs[0].default_value=(.9,.52,.12,1);ab.inputs[1].default_value=.55;w.node_tree.links.new(ab.outputs[0],w.node_tree.nodes['Material Output'].inputs['Volume']);deixa_luz(w,(1,.7,.35,1))
        for i,(x,y,z,ry,rx,rz) in enumerate([(-.98,.25,.95,-13,2,10),(1.0,.3,.90,14,2,-14),(.02,-.25,1.30,1.5,0,0)]):
            g=bpy.data.objects.new('gar',None);bpy.context.collection.objects.link(g);antes=set(bpy.data.objects)
            o=torno('g',P,w,N=96);md=o.modifiers.new('s','SUBSURF');md.levels=md.render_levels=1
            gotas(P,1500,20+i,M['agua'],.055,-1.6,2.55)
            t=tampa();t.scale=(.49,.49,.62);t.location=(0,0,3.14)
            for o in set(bpy.data.objects)-antes:
                if o.parent is None:o.parent=g
            g.scale=(.86,)*3;g.location=(x,y,z);g.rotation_euler=[math.radians(k) for k in(rx+3,ry,rz)]
        fundo_copo(5,0,9,.5);luzes();cam((0,-16,4.2),(0,0,.72),82);rend(A[1])
