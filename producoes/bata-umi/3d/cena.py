# uso: cena.py SIM MESH OUTDIR W SPP frames...
import bpy,numpy as np,sys,math,os,time
from mathutils import Vector
sim,mesh,od,RW,spp=sys.argv[1:4]+[int(sys.argv[4]),int(sys.argv[5])]
fr=[]
for a in sys.argv[6:]:
    if '-' in a: x,y,*st=a.split('-'); fr+=range(int(x),int(y),int(st[0]) if st else 1)
    else: fr.append(int(a))
from scipy.interpolate import PchipInterpolator as PI
def K(*kv): a=np.array(kv,float); f=PI(a[:,0],a[:,1]); return lambda t: float(f(np.clip(t,a[0,0],a[-1,0])))
os.makedirs(od,exist_ok=True); S=np.load(sim,mmap_mode='r'); m=np.load(mesh); v0=m['v']; px=m['px']; side=m['side']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
me=bpy.data.meshes.new('b'); me.from_pydata(v0.tolist(),[],m['f'].tolist())
ul=me.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv',m['uv'].astype(np.float32).ravel())
at=me.attributes.new('fb','FLOAT','FACE'); at.data.foreach_set('value',m['fb'].astype(np.float32))
# campo da troca de tecido: barra da frente -> lados -> costas, terminando no alto do centro
ax=np.clip(abs(px[:,0]-750)/515,0,1); hy=np.clip((1820-px[:,1])/1400,0,1)
from scipy.spatial import cKDTree
sh=np.intersect1d(np.unique(m['f'][m['fb']<.5]),np.unique(m['f'][m['fb']>.5])); ds=cKDTree(px[sh]).query(px)[0]/1000
bk=.30+.42*(1-ax)**.8+.26*hy**1.3; q=np.exp(-ds/.12); wf=np.where(side<.5,.05*(1-q)+bk*q,bk)
at=me.attributes.new('wf','FLOAT','POINT'); at.data.foreach_set('value',wf.astype(np.float32))
me.shade_smooth(); ob=bpy.data.objects.new('b',me); sc.collection.objects.link(ob)
cs=ob.modifiers.new('cs','CORRECTIVE_SMOOTH') if 0 else ob.modifiers.new('sm','SMOOTH'); cs.factor=.4; cs.iterations=2
so=ob.modifiers.new('so','SOLIDIFY'); so.thickness=.0035; so.offset=0
sb=ob.modifiers.new('sb','SUBSURF'); sb.levels=sb.render_levels=1
class G:
    def __init__(s,mt): s.t=mt.node_tree; s.n=s.t.nodes; s.l=s.t.links
    def a(s,ty,**k):
        n=s.n.new('ShaderNode'+ty)
        for q,v in k.items(): setattr(n,q,v)
        return n
    def set(s,n,i,v):
        k=n.inputs[i]
        if hasattr(v,'is_output'): s.l.new(v,k)
        else: k.default_value=v
    def M(s,op,a,b=0.,c=None,clamp=False):
        n=s.a('Math',operation=op,use_clamp=clamp); s.set(n,0,a); s.set(n,1,b)
        if c is not None: s.set(n,2,c)
        return n.outputs[0]
    def mix(s,f,a,b,ty='MIX'):
        n=s.a('MixRGB',blend_type=ty); s.set(n,0,f); s.set(n,1,a); s.set(n,2,b); return n.outputs[0]
def mat(n): x=bpy.data.materials.new(n); x.use_nodes=True; return x,G(x)
M,g=mat('tecido'); P=g.n['Principled BSDF']
def img(f,nc=False):
    i=bpy.data.images.load(os.getcwd()+'/'+f); 
    if nc: i.colorspace_settings.name='Non-Color'
    return g.a('TexImage',image=i,interpolation='Cubic')
F,B,Q=img('front.png'),img('back.png'),img('mask.png',True)
fb=g.a('Attribute',attribute_name='fb').outputs['Fac']; wa=g.a('Attribute',attribute_name='wf').outputs['Fac']
uv=g.a('UVMap').outputs[0]; col=g.mix(fb,F.outputs[0],B.outputs[0])
sp=g.a('SeparateColor'); g.l.new(Q.outputs[0],sp.inputs[0]); Vm,trim,gold=sp.outputs[0],sp.outputs[1],sp.outputs[2]
gold=g.M('MULTIPLY',gold,g.M('SUBTRACT',1.,fb))
# mascara de transicao com borda fibrosa
wob=g.M('MULTIPLY',g.M('SUBTRACT',img('wob.png',True).outputs[0],.5),.3)
T=g.a('Value'); T.outputs[0].default_value=0.
d=g.M('SUBTRACT',T.outputs[0],g.M('ADD',wa,wob))
new=g.M('MULTIPLY_ADD',d,140.,.5,True)
edge=g.M('SUBTRACT',1.,g.M('MULTIPLY',g.M('ABSOLUTE',d),70.),clamp=True)
edge=g.M('MULTIPLY',edge,g.M('MULTIPLY',g.M('GREATER_THAN',T.outputs[0],.01),g.M('LESS_THAN',T.outputs[0],1.2)))
edge=g.M('MULTIPLY',edge,g.M('SUBTRACT',1.,Vm))
# tecido A: preto da propria bata, canelado
bw=g.a('RGBToBW'); g.l.new(col,bw.inputs[0])
lum=g.M('MULTIPLY_ADD',bw.outputs[0],.03,.006); dk=g.a('CombineColor'); [g.l.new(lum,dk.inputs[i]) for i in range(3)]
bodyA=g.mix(1.,dk.outputs[0],(1.0,1.0,1.08,1),'MULTIPLY')
oldc=g.mix(Vm,bodyA,col); c=g.mix(new,oldc,col); c=g.mix(g.M('MULTIPLY',edge,.35),c,(.62,.70,.60,1)); g.l.new(c,P.inputs['Base Color'])
met=g.M('ADD',g.M('MULTIPLY',trim,.55),g.M('MULTIPLY',gold,.6),clamp=True); g.l.new(met,P.inputs['Metallic'])
g.l.new(g.M('MULTIPLY_ADD',met,-.62,.82),P.inputs['Roughness'])
P.inputs['Sheen Weight'].default_value=.12; P.inputs['Sheen Roughness'].default_value=.45; P.inputs['Specular IOR Level'].default_value=.3
# relevo
sx=g.a('SeparateXYZ'); g.l.new(uv,sx.inputs[0]); U,VV=sx.outputs[0],sx.outputs[1]
s1=lambda a,f:g.M('SINE',g.M('MULTIPLY',a,f))
rib=s1(U,1.5*2*math.pi/.0085); weave=g.M('MULTIPLY',s1(U,1.5*2*math.pi/.0032),s1(VV,2*2*math.pi/.0032))
body=g.M('SUBTRACT',1.,Vm)
hA=g.M('MULTIPLY',g.M('MULTIPLY',rib,.0008),body); hB=g.M('MULTIPLY',weave,.00022)
bwm=g.M('MULTIPLY',g.M('MULTIPLY',bw.outputs[0],met),.0035)
h=g.M('ADD',g.M('ADD',g.M('ADD',g.M('MULTIPLY',hA,g.M('SUBTRACT',1.,new)),hB),bwm),g.M('MULTIPLY',edge,.004))
bp=g.a('Bump'); bp.inputs['Distance'].default_value=1.; bp.inputs['Strength'].default_value=.8; g.l.new(h,bp.inputs['Height']); g.l.new(bp.outputs[0],P.inputs['Normal'])
me.materials.append(M)
# parede de reboco
def plane(n,w,h,loc,rz,mt):
    p=bpy.data.meshes.new(n); p.from_pydata([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,p); o.location=loc; o.rotation_euler=(0,0,rz); sc.collection.objects.link(o); p.materials.append(mt); return o
WM,q=mat('parede'); P=q.n['Principled BSDF']; g_=g; g=q; I=img('parede.png'); g=g_
TEAL=q.a('Value'); TEAL.outputs[0].default_value=0.
tc=q.a('TexCoord').outputs['Object']; sx=q.a('SeparateXYZ'); q.l.new(tc,sx.inputs[0])
cu=q.a('CombineXYZ'); q.l.new(q.M('MULTIPLY_ADD',sx.outputs[0],1/6,.5),cu.inputs[0]); q.l.new(q.M('MULTIPLY_ADD',sx.outputs[2],1/6,.5),cu.inputs[1]); q.l.new(cu.outputs[0],I.inputs[0])
xx=sx.outputs[0]; s_=q.a('MapRange',interpolation_type='SMOOTHSTEP'); q.l.new(xx,s_.inputs[0]); s_.inputs[1].default_value=.24; s_.inputs[2].default_value=.40
tea=q.mix(1.,I.outputs[0],(.62,1.32,1.72,1),'MULTIPLY')
q.l.new(q.mix(q.M('MULTIPLY',s_.outputs[0],TEAL.outputs[0]),I.outputs[0],tea),P.inputs['Base Color']); P.inputs['Roughness'].default_value=.9; P.inputs['Specular IOR Level'].default_value=.1
plane('parede',9,8,(0,1.15,0),0,WM)
# luz
def area(loc,tgt,size,E,c):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=E; l.color=c; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); return o
area((2.6,-2.6,2.2),(0,0,0),.7,150,(1,.90,.78)); area((-2.8,-2.6,.6),(0,0,0),2.2,38,(1,.985,.93)); area((-1.7,.75,1.3),(0,0,.1),.8,26,(1,.72,.52)); area((1.7,.8,.6),(0,0,.1),.8,16,(1,.8,.62))
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.95,.95,.92,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.32
# cameras: aberto / close (corte seco) / aberto
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
CUT1,CUT2=int(9.6*30),int(12.0*30)
thr=K((8.0,-.15),(8.3,.06),(9.55,.46),(10.6,.65),(11.2,.82),(11.55,1.12),(11.8,1.3))
def camera(f):
    t=f/30
    if CUT1<=f<CUT2:
        u=(t-9.6)/2.4; loc=(-.62+.10*u,-3.35,.22+.05*u); tgt=(-.02+.02*u,0,.24+.03*u); cam.lens=100+5*u; TEAL.outputs[0].default_value=1.
    else:
        z=K((0,0),(4,0),(9.6,.10),(12,.02),(15,.14))(t); loc=(0,-5.6+z,.02); tgt=(0,0,-.03); cam.lens=102; TEAL.outputs[0].default_value=0.
    co.location=loc; co.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    T.outputs[0].default_value=thr(t) if t>8.0 else -1.
r=sc.render; r.engine='CYCLES'; r.resolution_x=RW; r.resolution_y=RW*16//9; r.resolution_percentage=100; r.use_persistent_data=True
cy=sc.cycles; cy.samples=spp; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.08; cy.adaptive_min_samples=4; cy.denoising_prefilter='FAST'; cy.denoising_quality='BALANCED'; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=2; cy.diffuse_bounces=1; cy.glossy_bounces=1; cy.caustics_reflective=cy.caustics_refractive=False
sc.view_settings.view_transform='Standard'; r.image_settings.file_format='PNG'; r.image_settings.compression=20
if os.environ.get('THR'): r.threads_mode='FIXED'; r.threads=int(os.environ['THR'])
def pos(f): 
    f=float(f); i=int(math.floor(f)); w=f-i; a=S[max(0,min(449,i))]; return a if w==0 else a*(1-w)+S[min(449,i+1)]*w
for f in fr:
    p=f'{od}/{f:04d}.png'
    if os.path.exists(p): continue
    T0=time.time(); me.vertices.foreach_set('co',np.asarray(S[f],np.float32).ravel()); me.update(); sc.frame_set(f+1); camera(f)
    r.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('Q',f,round(time.time()-T0,1),flush=True)
