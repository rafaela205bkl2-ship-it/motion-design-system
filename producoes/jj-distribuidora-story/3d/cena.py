# Objetos 3D do story (Blender como módulo: uv pip install bpy==5.3.1 numpy, Python 3.13).
# uso: python cena.py garrafa|macro|comum|tampa|gelo1|gelo2|gelo3|espuma  <escala> <amostras> <saida.png absoluta>
import bpy, math, os, sys, numpy as np
from mathutils import Vector, Euler
alvo,esc,am,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
W=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; rng=np.random.default_rng(5)
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=am; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
c.max_bounces=16; c.transmission_bounces=14; c.transparent_max_bounces=12; c.caustics_reflective=False; c.sample_clamp_indirect=6; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
def mat(nome,**k):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m,b
def malha(nome,v,f,m,uv=None,suave=True):
    me=bpy.data.meshes.new(nome); me.from_pydata([tuple(p) for p in v],[],[tuple(int(j) for j in q) for q in f]); me.materials.append(m)
    if uv is not None:
        l=me.uv_layers.new(); idx=np.array([x.vertex_index for x in me.loops]); l.data.foreach_set('uv',np.asarray(uv)[idx].ravel())
    if suave: me.shade_smooth()
    o=bpy.data.objects.new(nome,me); sc.collection.objects.link(o); return o
def torno(perfil,n=160):
    v=[];f=[]
    for r,z in perfil:
        for i in range(n):
            a=2*math.pi*i/n; v.append((r*math.sin(a),-r*math.cos(a),z))
    for k in range(len(perfil)-1):
        for i in range(n): f.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    return v,f
def suaviza(pts,n=220):
    P=np.array(pts,float); 
    for _ in range(3):
        Q=[P[0]]
        for a,b in zip(P[:-1],P[1:]): Q+= [a*.75+b*.25,a*.25+b*.75]
        Q.append(P[-1]); P=np.array(Q)
    return [tuple(p) for p in P]
def area(loc,alvo_,tam,forca,cor=(1,1,1),ty=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=forca; d.color=cor; d.size=tam; 
    if ty: d.shape='RECTANGLE'; d.size_y=ty
    o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(Vector(alvo_)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def mundo(topo,base,f=1):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND')
    g=nt.nodes.new('ShaderNodeTexGradient'); t=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.pi/2,0); mp.inputs['Scale'].default_value=(.5,.5,.5); mp.inputs['Location'].default_value=(.5,0,0)
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*base,1); r.color_ramp.elements[1].color=(*topo,1)
    nt.links.new(t.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=f
def painel():
    m=bpy.data.materials.new('p'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); g=nt.nodes.new('ShaderNodeTexGradient'); g.gradient_type='SPHERICAL'; t=nt.nodes.new('ShaderNodeTexCoord'); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='EASE'
    r.color_ramp.elements[0].color=(.16,.04,.0,1); r.color_ramp.elements[1].color=(1,.86,.50,1); r.color_ramp.elements[1].position=.85; k=r.color_ramp.elements.new(.45); k.color=(.95,.50,.10,1)
    nt.links.new(t.outputs['Object'],g.inputs[0]); nt.links.new(g.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],e.inputs[0]); e.inputs[1].default_value=1.75; nt.links.new(e.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=2,location=(0,16,13),rotation=(math.pi/2,0,0)); p=bpy.context.object; p.scale=(17,26,1); p.data.materials.append(m); p.visible_camera=False
def cam(loc,al,orto=None,lente=85,wh=(1000,1000)):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); o.location=loc; o.rotation_euler=(Vector(al)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); d.lens=lente; d.clip_end=1000
    if orto: d.type='ORTHO'; d.ortho_scale=orto
    sc.collection.objects.link(o); sc.camera=o; sc.render.resolution_x=int(wh[0]*esc); sc.render.resolution_y=int(wh[1]*esc); return d
def textura(m,b,arq):
    t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(W+arq); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
def gotas(pontos,normais,raios,m,achat=.55):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object; bv=np.array([v.co[:] for v in o.data.vertices]); bf=np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o)
    V=[];F=[]
    for i,(p,n,r) in enumerate(zip(pontos,normais,raios)):
        n=n/np.linalg.norm(n); u=np.cross(n,(0,0,1)); u=u/np.linalg.norm(u) if np.linalg.norm(u)>1e-3 else np.array((1.,0,0)); w=np.cross(n,u)
        s=r*(1+rng.uniform(-.18,.18,2)); q=bv.copy(); ondul=1+.10*np.sin(3*np.arctan2(q[:,1],q[:,0])+i)
        V.append(p+np.outer(q[:,0]*s[0]*ondul,u)+np.outer(q[:,1]*s[1]*ondul*1.08,w)+np.outer(q[:,2]*r*achat,n)); F.append(bf+i*len(bv))
    return malha('gotas',np.concatenate(V),np.concatenate(F),m)
agua,_=mat('agua',Base_Color=(1,1,1,1),Roughness=.0,IOR=1.33,Transmission_Weight=1)

def tampa(z0=0,R=1.62,no_topo=True):
    n=21*16; perf=[(0,.62),(.6,.62),(1.0,.615),(1.18,.59),(1.29,.53),(1.35,.42),(1.42,.25),(1.55,.06),(1.6,.0),(1.56,-.03)]
    v=[];uv=[];f=[]
    fino=[]
    for a,b in zip(perf[:-1],perf[1:]):
        for t in np.linspace(0,1,5)[:-1]: fino.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    fino.append(perf[-1])
    for r,z in fino:
        k=max(0,min(1,(r-1.25)/.3))if z<.55 else 0
        for i in range(n):
            a=2*math.pi*i/n; o=math.cos(21*a); rr=(r+.085*k*(o if o>0 else o*.7))*R/1.62
            v.append((rr*math.sin(a),-rr*math.cos(a),z0+z)); uv.append((.5+rr*math.sin(a)/3.05,.5-(-1 if False else 1)*(rr*math.cos(a))/3.05))
    for k in range(len(fino)-1):
        for i in range(n): f.append((k*n+i,(k+1)*n+i,(k+1)*n+(i+1)%n,k*n+(i+1)%n))
    m,b=mat('tampa',Roughness=.3,Metallic=.0,Coat_Weight=.8,Coat_Roughness=.05); textura(m,b,'tampa.png'); return malha('tampa',v,f,m,uv)

perfil_ext=suaviza([(0,.35),(2.2,.3),(2.75,0),(3.05,.35),(3.05,1),(3.05,12.6),(3.0,14.2),(2.3,16.2),(1.55,18.2),(1.36,20.2),(1.32,22.2),(1.32,22.2),(1.48,22.35),(1.48,22.75),(1.3,22.9),(1.28,23.4)])
def raio(z):
    P=np.array([p for p in perfil_ext if p[0]>1]); P=P[np.argsort(P[:,1],kind='stable')]; P=P[P[:,1]>.35]; return np.interp(z,P[:,1],P[:,0])
if alvo in('garrafa','macro'):
    vid,_=mat('vidro',Base_Color=(.88,.46,.11,1),Roughness=.02,IOR=1.45,Transmission_Weight=1)
    cer,_=mat('cerveja',Base_Color=(1,.62,.14,1),Roughness=.0,IOR=1.34,Transmission_Weight=1)
    malha('g',*torno(perfil_ext),vid)
    inte=[(max(0,r-.13),max(.55,z)) for r,z in perfil_ext if z<19.6]; inte.append((0,inte[-1][1])); inte.insert(0,(0,.55)); malha('c',*torno(inte),cer)
    # rótulos
    def rot(z1,z2,ang,tex,nm):
        n=90; k=40; v=[];uv=[];f=[]
        for j in range(k+1):
            z=z1+(z2-z1)*j/k; r=raio(z)+.025
            for i in range(n+1):
                a=math.radians(-ang+2*ang*i/n); v.append((r*math.sin(a),-r*math.cos(a),z)); uv.append((i/n,j/k))
        for j in range(k):
            for i in range(n): q=j*(n+1)+i; f.append((q,q+1,q+n+2,q+n+1))
        m,b=mat(nm,Roughness=.55,Coat_Weight=.0,Specular_IOR_Level=.25); textura(m,b,tex); malha(nm,v,f,m,uv)
    rot(3.6,10.2,72,'rotulo.png','rot')
    t=tampa(22.75,1.62)
    # condensação: muitas miúdas, poucas grandes
    N=5200 if alvo=='garrafa' else 6500
    z=rng.uniform(.6,22,N); a=rng.uniform(-math.pi*.52,math.pi*.52,N); r=np.array([raio(q) for q in z]); rr=np.clip(.022*(1-rng.random(N))**(-.55),.02,.17)
    lab=(z>3.5)&(z<10.3)&(abs(a)<math.radians(73)); keep=~lab|(rng.random(N)<.28); rr=np.where(lab,np.minimum(rr,.07),rr)
    dr=np.array([(raio(q+.1)-raio(q-.1))/.2 for q in z]); R=r+np.where(lab,.025,0)
    p=np.stack([R*np.sin(a),-R*np.cos(a),z],1)[keep]; nn=np.stack([np.sin(a),-np.cos(a),-dr],1)[keep]; gotas(p,nn,rr[keep],agua)
    mundo((1.0,.74,.34),(.42,.16,.03),.5)
    area((-15,-6,13),(0,0,12),2.6,1500,ty=26); area((15,-1,13),(0,0,12),1.6,1100,(1,.93,.8),ty=24); painel()
    if alvo=='garrafa': cam((0,-90,13),(0,0,11.75),lente=125,wh=(860,2500)); sc.camera.data.sensor_fit='VERTICAL'; sc.camera.data.sensor_height=36; sc.camera.data.lens=36*90/24.6
    else: cam((-7,-26,17),(.2,0,12.4),lente=70,wh=(1300,2100)); sc.camera.data.sensor_fit='VERTICAL'; sc.camera.data.lens=62; sc.camera.data.dof.use_dof=True; sc.camera.data.dof.focus_distance=24.3; sc.camera.data.dof.aperture_fstop=.12
elif alvo=='comum':
    m,b=mat('barro',Base_Color=(.62,.52,.40,1),Roughness=.8); malha('g',*torno(perfil_ext),m); t=tampa(22.75,1.62); t.data.materials.clear(); t.data.materials.append(m)
    mundo((1,.95,.88),(.6,.5,.4),.55); area((-14,-14,20),(0,0,12),9,2600); area((14,-6,10),(0,0,12),4,300)
    cam((0,-90,13),(0,0,11.75),wh=(860,2500)); sc.camera.data.sensor_fit='VERTICAL'; sc.camera.data.sensor_height=36; sc.camera.data.lens=36*90/24.6
elif alvo=='tampa':
    tampa(0); N=90; r=1.12*np.sqrt(rng.random(N)); a=rng.uniform(0,6.283,N); p=np.stack([r*np.sin(a),-r*np.cos(a),np.full(N,.618)],1); gotas(p,np.tile((.0001,0,1.),(N,1)),np.clip(.014*(1-rng.random(N))**(-.6),.012,.075),agua)
    mundo((1,.95,.88),(.55,.42,.28),.75); area((-5,6,5),(0,0,.4),2.5,900); area((6,-4,3),(0,0,.4),2,420,(1,.9,.7)); cam((0,-2.2,16),(0,0,.3),orto=3.75,wh=(1200,1200))
elif alvo.startswith('gelo'):
    k=int(alvo[-1]); rng=np.random.default_rng(k*11); c.film_transparent_glass=True if hasattr(c,'film_transparent_glass') else None; sc.render.film_transparent=True
    m,b=mat('gelo',Base_Color=(.97,.99,1,1),Roughness=.03,IOR=1.31,Transmission_Weight=1)
    bpy.ops.mesh.primitive_cube_add(size=2); o=bpy.context.object; o.scale=(1,1.0+.12*k%.2,.92); o.data.materials.append(m)
    q=o.modifiers.new('b','BEVEL'); q.width=.2; q.segments=5; q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=4
    for es,fo in((1.3,.22),(.35,.05)):
        t=bpy.data.textures.new('n%s'%es,'CLOUDS'); t.noise_scale=es; q=o.modifiers.new('d','DISPLACE'); q.texture=t; q.strength=fo; q.texture_coords='OBJECT'; e=bpy.data.objects.new('e',None); e.location=(k*3,es,1); sc.collection.objects.link(e); q.texture_coords_object=e
    bpy.ops.object.shade_smooth(); o.rotation_euler=[(.5,.3,.6),(.9,.2,.2),(.35,.75,1.1)][k-1]
    bm,_=mat('bolha',Base_Color=(1,1,1,1),Roughness=.2,Transmission_Weight=.5)
    N=130; p=rng.normal(0,.3,(N,3)); gotas(p,rng.normal(0,1,(N,3)),np.clip(.012*(1-rng.random(N))**(-.5),.01,.06),bm,1)
    mundo((1,1,1),(.30,.36,.42),.9); area((-4,-4,6),(0,0,0),3,500); area((5,1,2),(0,0,0),1.5,350); area((0,5,-3),(0,0,0),3,250); cam((0,-12,1.5),(0,0,0),orto=3.7,wh=(800,800))
elif alvo=='espuma':
    m,b=mat('esp',Base_Color=(1,.945,.84,1),Roughness=.45,Subsurface_Weight=.7,Subsurface_Scale=.15); b.inputs['Subsurface Radius'].default_value=(1,.75,.45)
    nt=m.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); ant=None
    for es,fo in((9,.35),(22,.25),(48,.15)):
        v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=es; nt.links.new(tc.outputs['Object'],v.inputs['Vector']); bp=nt.nodes.new('ShaderNodeBump'); bp.invert=True; bp.inputs['Strength'].default_value=fo; bp.inputs['Distance'].default_value=.5/es; nt.links.new(v.outputs['Distance'],bp.inputs['Height'])
        if ant: nt.links.new(ant.outputs[0],bp.inputs['Normal'])
        ant=bp
    nt.links.new(ant.outputs[0],b.inputs['Normal'])
    N=420; x=rng.uniform(-9.5,9.5,N); r=rng.uniform(.28,.8,N); topo=1.35+.25*np.sin(x*.9+1)+.18*np.sin(x*2.1); z=-1.05+(topo-r+1.05)*rng.random(N)**.55; y=rng.uniform(-.25,.35,N)
    o=gotas(np.stack([x,y,z],1),np.tile((0,-1.,.001),(N,1)),r,m,.7); q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=.045; q.use_smooth_shade=True; q=o.modifiers.new('s','SMOOTH'); q.iterations=14; q.factor=.6
    # borda inferior: bolhas finas se soltando na cerveja
    m2,_=mat('fina',Base_Color=(1,.93,.78,1),Roughness=.2,Subsurface_Weight=.4,Subsurface_Scale=.05)
    N=9000; x=rng.uniform(-9,9,N); z=-.62-rng.exponential(.34,N)+.25*np.sin(x*1.3); y=rng.uniform(-.9,-.3,N); gotas(np.stack([x,y,z],1),np.tile((0,-1.,.001),(N,1)),np.clip(.02*(1-rng.random(N))**(-.45),.018,.11),m2,1)
    mundo((1,.96,.88),(.95,.62,.25),.55); area((-6,-7,8),(0,0,0),4,1000); area((8,-4,4),(0,0,0),3,300,(1,.88,.65)); cam((0,-20,-.35),(0,0,-.35),orto=16,wh=(1800,560))
sc.render.filepath=out; bpy.ops.render.render(write_still=True); print('OK',alvo)
