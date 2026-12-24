import bpy,math,random,sys,os
from mathutils import Vector,Matrix
A=sys.argv[1:];D=os.path.dirname(os.path.abspath(__file__))
def limpa(w,h,sp):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;r=s.render;r.engine='CYCLES'
    s.cycles.samples=sp;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=10;s.cycles.transmission_bounces=8;s.cycles.caustics_refractive=False;s.cycles.caustics_reflective=False
    r.film_transparent=True;r.resolution_x=w;r.resolution_y=h;r.resolution_percentage=int(os.environ.get('PCT',100));r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Khronos PBR Neutral';r.use_persistent_data=True
    w_=bpy.data.worlds.new('w');s.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(1,.8,.55,1);w_.node_tree.nodes['Background'].inputs[1].default_value=.25
    return s
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def mesh(n,V,F,m,uv=None,liso=True):
    me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o)
    for x in(m if isinstance(m,list) else [m]):me.materials.append(x)
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    if liso:me.shade_smooth()
    me.validate();return o
def torno(n,prof,m,N=96,rf=None,uv=None):
    V=[];F=[];U=[]
    for j,(r,z) in enumerate(prof):
        for i in range(N):
            t=2*math.pi*i/N;q=rf(r,z,t,j) if rf else (r,z);V.append((q[0]*math.cos(t),q[0]*math.sin(t),q[1]));U.append(uv(V[-1]) if uv else (i/N,j/len(prof)))
    for j in range(len(prof)-1):
        for i in range(N):k=(i+1)%N;F.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
    return mesh(n,V,F,m,U)
def luz(loc,alvo,sz,e,c=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=c;l.size=sz
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def cam(loc,alvo,lens):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_fit='HORIZONTAL';o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;return o
def tampa():
    t,b=mat('topo',Roughness=.28,Metallic=.15,Coat_Weight=.9,Coat_Roughness=.06)
    im=t.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'/cap.png');t.node_tree.links.new(im.outputs[0],b.inputs['Base Color'])
    bu=t.node_tree.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.25;bu.inputs['Distance'].default_value=.02;t.node_tree.links.new(im.outputs[0],bu.inputs['Height']);t.node_tree.links.new(bu.outputs[0],b.inputs['Normal'])
    i,_=mat('dentro',Base_Color=(.55,.5,.42,1),Metallic=.9,Roughness=.35)
    pr=[(.001,.055),(.3,.054),(.6,.048),(.8,.035),(.9,.012),(.96,-.03),(.99,-.09),(1.01,-.17),(1.05,-.27),(1.10,-.36),(1.14,-.42)]
    def rf(r,z,a,j):
        k=max(0,min(1,(-z-.03)/.3));return r+.055*k*math.cos(21*a)*(1 if k<1 else 1),z
    e=torno('ext',pr,t,N=336,rf=rf,uv=lambda v:(.5+v[0]/2.0*.8*1.0,.5+v[1]/2.0*.8))
    d=torno('int',[(max(.001,r-.025),z-.03) for r,z in pr[:-1]]+[pr[-1]],i,N=336,rf=rf)
    g=bpy.data.objects.new('tampa',None);bpy.context.collection.objects.link(g);e.parent=g;d.parent=g;return g
def gotas(o_prof,n,seed,m,rmax=.05,z0=None,z1=None):
    random.seed(seed);bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12);base=bpy.context.object;base.data.shade_smooth();base.data.materials.append(m);base.hide_render=True
    P=o_prof
    for _ in range(n):
        z=random.uniform(z0,z1)
        for (r0,a),(r1,b) in zip(P,P[1:]):
            if min(a,b)<=z<=max(a,b) and a!=b:
                r=r0+(r1-r0)*(z-a)/(b-a);sl=(r1-r0)/(b-a);break
        else:continue
        t=random.uniform(0,2*math.pi);s=rmax*(.14+.86*random.random()**4.5)
        nn=Vector((math.cos(t),math.sin(t),-sl)).normalized();o=base.copy();o.hide_render=False;bpy.context.collection.objects.link(o)
        o.location=(r*math.cos(t),r*math.sin(t),z);o.rotation_euler=nn.to_track_quat('Z','Y').to_euler();al=1+random.random()*.5*(s>rmax*.5);o.scale=(s*random.uniform(.85,1.1),s*al,s*.5)
def fundo(loc,s,cor,e):
    bpy.ops.mesh.primitive_plane_add(size=s,location=loc,rotation=(math.pi/2,0,0));o=bpy.context.object;m=bpy.data.materials.new('f');m.use_nodes=True;n=m.node_tree;n.nodes.clear();em=n.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=cor
    tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(0,.02,0);mp.inputs['Scale'].default_value=(3.4,1.5,1);gr=n.nodes.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.10*e;mr.inputs['To Max'].default_value=3.2*e
    n.links.new(tc.outputs['Object'],mp.inputs[0]);mp.inputs['Scale'].default_value=(.36,.13,1);n.links.new(mp.outputs[0],gr.inputs[0]);n.links.new(gr.outputs['Fac'],mr.inputs[0]);n.links.new(mr.outputs[0],em.inputs[1]);ou=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(em.outputs[0],ou.inputs[0]);o.data.materials.append(m);o.visible_camera=False;o.visible_diffuse=False;o.visible_glossy=False
def rend(f):
    bpy.context.scene.render.filepath=os.path.join(D,f);bpy.ops.render.render(write_still=True)
q=A[0]
if q=='tampa':
    s=limpa(1100,1100,int(os.environ.get("SP",40)));g=tampa();cam((0,-9,0),(0,0,0),110)
    luz((-3.5,-5,4),(0,0,0),3,420,(1,.95,.88));luz((4.5,-3,-1),(0,0,0),2,170,(1,.75,.45));luz((0,-2,6),(0,0,0),4,260);luz((-5,2,-3),(0,0,0),3,250,(1,.5,.2))
    N=int(A[2])
    for f in map(int,A[3].split(',')) if len(A)>3 else range(N):
        u=f/(N-1);e=1-(1-u)**2.2  # termina de frente
        g.rotation_euler=(Matrix.Rotation(math.radians(-14*(1-e)+(1-e)*30),3,'Z')@Matrix.Rotation(math.radians(90+(1-e)*-540+7*math.sin(u*3.14159)),3,'X')@Matrix.Rotation(math.radians((1-e)*200),3,'Z')).to_euler()
        rend(f'{A[1]}/tampa-{f+1:02d}.png')
if q=='garrafa':
    s=limpa(1080,1300,int(os.environ.get('SP',96)))
    P=[(.001,-4),(1.02,-4),(1.08,-3.9),(1.08,-1.0),(1.07,-.6),(1.0,-.15),(.82,.35),(.6,.85),(.47,1.3),(.42,1.8),(.40,2.6),(.395,2.72),(.45,2.78),(.455,2.9),(.40,2.96),(.40,3.1)]
    v,b=mat('vidro',Base_Color=(.80,.46,.10,1),Roughness=.02,IOR=1.45,Transmission_Weight=1)
    ab=v.node_tree.nodes.new('ShaderNodeVolumeAbsorption');ab.inputs[0].default_value=(.85,.5,.12,1);ab.inputs[1].default_value=.75;v.node_tree.links.new(ab.outputs[0],v.node_tree.nodes['Material Output'].inputs['Volume'])
    o=torno('g',P,v,N=128);md=o.modifiers.new('s','SUBSURF');md.levels=md.render_levels=2
    ag,_=mat('agua',Base_Color=(1,1,1,1),Roughness=.0,IOR=1.33,Transmission_Weight=1)
    gotas(P,3600,3,ag,.055,-3.8,2.55)
    if A[1]=='1':
        g=tampa();g.scale=(.49,.49,.62);g.location=(0,0,3.14)
    fundo((0,5,0),16,(1,.56,.10,1),.46)
    luz((-4,-3.5,2),(0,0,0),1.1,520,(1,.96,.9),7);luz((4.2,-1.5,1),(0,0,0),.8,430,(1,.8,.5),7);luz((0,-4,7),(0,0,2.5),2,260);luz((2.5,4,3),(0,0,0),2,500,(1,.6,.25))
    cam((0,-15,1.6),(0,0,.55),120);rend(A[2])
if q=='barril':
    s=limpa(1000,1100,int(os.environ.get('SP',96)));NS=22
    w,b=mat('madeira',Roughness=.5,Coat_Weight=.25,Coat_Roughness=.25);n=w.node_tree;N_=n.nodes.new;K=n.links.new
    tc=N_('ShaderNodeTexCoord');mp=N_('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,5,.55);K(tc.outputs['Object'],mp.inputs[0])
    at=N_('ShaderNodeAttribute');at.attribute_name='adua'
    ad=N_('ShaderNodeVectorMath');ad.operation='ADD';K(mp.outputs[0],ad.inputs[0]);ml=N_('ShaderNodeVectorMath');ml.operation='SCALE';ml.inputs['Scale'].default_value=37;K(at.outputs['Vector'],ml.inputs[0]);K(ml.outputs[0],ad.inputs[1])
    no=N_('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.4;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=1.1;K(ad.outputs[0],no.inputs[0])
    ra=N_('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.3;ra.color_ramp.elements[0].color=(.09,.027,.008,1);ra.color_ramp.elements[1].position=.72;ra.color_ramp.elements[1].color=(.55,.22,.055,1);K(no.outputs[0],ra.inputs[0])
    hs=N_('ShaderNodeHueSaturation');ma=N_('ShaderNodeMapRange');ma.inputs['To Min'].default_value=.65;ma.inputs['To Max'].default_value=1.35;K(at.outputs['Fac'],ma.inputs[0]);K(ma.outputs[0],hs.inputs['Value']);K(ra.outputs[0],hs.inputs['Color'])
    im=N_('ShaderNodeTexImage');im.image=bpy.data.images.load(D+'/brasa.png');im.extension='EXTEND';uvn=N_('ShaderNodeUVMap');K(uvn.outputs[0],im.inputs[0])
    mx=N_('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.012,.005,.002,1);K(im.outputs[0],mx.inputs[0]);K(hs.outputs[0],mx.inputs[7]);K(mx.outputs[2],b.inputs['Base Color'])
    bu=N_('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.05;K(no.outputs[0],bu.inputs['Height']);K(bu.outputs[0],b.inputs['Normal'])
    V=[];F=[];U=[];at_=[]
    random.seed(5);H=1.45
    for i in range(NS):
        rv=random.random();c0=2*math.pi*i/NS;c1=2*math.pi*(i+1)/NS;b0=len(V);G=7;Z=28
        for j in range(Z+1):
            z=-H+2*H*j/Z;R=1.2-.27*(z/H)**2+random.Random(i).uniform(-.006,.006)
            for k in range(G+1):
                t=c0+(c1-c0)*k/G;ed=min(k,G-k);r=R-(.035 if ed==0 else 0)
                V.append((r*math.cos(t),r*math.sin(t),z));at_.append(rv);ang=((t+math.pi/2+math.pi)%(2*math.pi))-math.pi;U.append((.5+math.sin(ang)*1.2/1.75 if abs(ang)<1.4 else -1,.5+z/1.75))
        for j in range(Z):
            for k in range(G):a=b0+j*(G+1)+k;F.append((a,a+1,a+G+2,a+G+1))
    o=mesh('b',V,F,w,U);x=o.data.attributes.new('adua','FLOAT','POINT');x.data.foreach_set('value',at_)
    me,_=mat('aro',Base_Color=(.16,.13,.10,1),Metallic=1,Roughness=.36)
    for z,h in((-1.33,.13),(-.86,.1),(.86,.1),(1.33,.13)):
        R=lambda q:1.2-.27*(q/H)**2
        torno('a',[(R(z-h/2)-.03,z-h/2),(R(z-h/2)+.028,z-h/2),(R(z+h/2)+.028,z+h/2),(R(z+h/2)-.03,z+h/2)],me,N=128)
    # tampo
    torno('t',[(.001,1.3),(.9,1.3)],w,N=64)
    luz((-4,-4,4),(0,0,0),2,620,(1,.93,.82));luz((4,-1,1),(0,0,0),1.5,520,(1,.62,.28),4);luz((0,-2,6),(0,0,0),3,250);luz((-3,4,3),(0,0,0),2,500,(1,.55,.2))
    cam((0,-10,2.0),(0,0,0),110);rend(A[1])
