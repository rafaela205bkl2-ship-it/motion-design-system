import numpy as np,sys
T=sys.argv[1]; S=[np.load(f'sim{T}{i}.npz') for i in range(5)]
out=np.zeros((450,)+S[0]['o'].shape[1:],np.float32); W=np.zeros(450)
J=[(-99,-98),(70,84),(186,200),(272,286),(378,414),(999,1000)]
for i,s in enumerate(S):
    a=int(s['a0']); o=s['o']
    for k in range(len(o)):
        f=a+k
        if not 0<=f<450: continue
        r=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
        w=r((f-J[i][0])/(J[i][1]-J[i][0]))*(1-r((f-J[i+1][0])/(J[i+1][1]-J[i+1][0]))) 
        if w>0: out[f]+=w*o[k]; W[f]+=w
assert (abs(W-1)<1e-6).all(),np.flatnonzero(abs(W-1)>1e-6)
for i in(77,193,279,396): print('salto',i,np.linalg.norm(out[i]-out[i-1],axis=1).max().round(3))
np.save(f'sim{T}.npy',out)
