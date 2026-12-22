import bpy,numpy as np,struct,time,sys
from alvo import *
import os
SEG=int(sys.argv[1]); TAG=sys.argv[2]
a0,a1=[(-20,132),(80,232),(204,330),(302,450)][SEG]
tot=a1-a0
F=np.stack([alvo(max((i+a0)/FPS, 3.55 if SEG==1 else -9)) for i in range(tot)])
PC=os.getcwd()+f'/alvo{TAG}{SEG}.pc2'
with open(PC,'wb') as f: f.write(struct.pack('<12siiffi',b'POINTCACHE2\0',1,len(v0),1.,1.,tot)); f.write(F.tobytes())
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
me=bpy.data.meshes.new('b'); me.from_pydata(F[0].tolist(),[],m['f'].tolist()); ob=bpy.data.objects.new('b',me); sc.collection.objects.link(ob)
# comprimento de repouso = pose heroi
ob.shape_key_add(name='Basis'); 
rk=ob.shape_key_add(name='rest'); rk.data.foreach_set('co',v0.astype(np.float32).ravel()); rk.value=0
top=np.clip((v0[:,2]-.25)/.35,0,1); w=(.10 if SEG else .16)+.75*top**1.5
vg=ob.vertex_groups.new(name='pin')
for i,a in enumerate(w): vg.add([i],float(a),'REPLACE')
mc=ob.modifiers.new('mc','MESH_CACHE'); mc.cache_format='PC2'; mc.filepath=PC; mc.frame_start=1; mc.interpolation='NONE'; mc.forward_axis='POS_Y';mc.up_axis='POS_Z'
cl=ob.modifiers.new('cl','CLOTH'); s=cl.settings
s.quality=6; s.mass=.15; s.tension_stiffness=s.compression_stiffness=12; s.shear_stiffness=4; s.bending_stiffness=.25; s.tension_damping=s.compression_damping=4; s.bending_damping=.4; s.air_damping=1.2
s.vertex_group_mass='pin'; s.pin_stiffness=6 if SEG else 22; s.rest_shape_key=rk
s.effector_weights.gravity=.12
c=cl.collision_settings; c.use_self_collision=True; c.self_distance_min=.005; c.self_friction=0; c.collision_quality=3; c.use_collision=False
sc.frame_start=1; sc.frame_end=tot; cl.point_cache.frame_start=1; cl.point_cache.frame_end=tot
out=np.zeros((tot,len(v0),3),np.float32); T=time.time(); b=np.zeros(len(v0)*3,np.float32)
for i in range(tot):
    sc.frame_set(i+1); e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); e.data.vertices.foreach_get('co',b)
    out[i]=b.reshape(-1,3)
    if i%45==0:
        d=np.linalg.norm(b.reshape(-1,3)-F[i],axis=1); print(i,round(time.time()-T,1),'desvio',d.mean().round(4),d.max().round(3),flush=True); 
np.savez(f'sim{TAG}{SEG}.npz',o=out,a0=a0)
