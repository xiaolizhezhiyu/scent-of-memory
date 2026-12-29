"""Trace diffuse light paths in the actual furnished 317 room, in Three.js coordinates.
Two independent transfer functions let the desk lamp still switch on and off."""
from pathlib import Path
import os, time
P=Path(__file__).resolve().parents[1]
os.chdir(P)
src=Path('src/build.cjs').read_text(encoding='utf8').split('const bake=String.raw' + chr(96))[1]
exec(src.split('# Densify broad surfaces')[0])
normal=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
def unit(x):return x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9)
normal=unit(normal)
rng=np.random.default_rng(317)
def color(m):
 if m.startswith(('Chestnut','Walnut','Oiled','Leather')):return [.39,.23,.14]
 if m.startswith(('Mineral','Dark','Indigo','Chambray')):return [.16,.21,.26]
 if m.startswith(('Piano','Black','Ink','Chromium')):return [.06,.052,.056]
 if m.startswith(('Lime','Bone','Washed','Eggshell')):return [.72,.64,.55]
 return [.36,.31,.26]
reflectance=np.concatenate([np.tile(np.array(color(mn),'f4'),(len(ix),1)) for p,v,n,ix,cn,mn in items])
def hit(p,d):
 return scene.run(np.ascontiguousarray(p,'f4'),np.ascontiguousarray(d,'f4'),query='INTERSECT')
def segment(p,q):
 dir=q-p;length=np.linalg.norm(dir,axis=1);d=dir/np.maximum(1e-7,length[:,None])
 dist=scene.run(np.ascontiguousarray(p,'f4'),np.ascontiguousarray(d,'f4'),query='DISTANCE')
 return d,length,dist+.005>=length
def gather(p,d):
 index=hit(p,d);escaped=index<0;n=normal[index]
 n=n*np.where((n*d).sum(1)>0,-1,1)[:,None]
 dot=(n*d).sum(1);length=((tri[index,0]-p)*n).sum(1)/np.minimum(dot,-1e-6)
 pos=p+d*np.clip(length,.001,12)[:,None]+n*.002
 window=rng.uniform([-1.34,.95,-2.72],[1.34,2.48,-2.72],size=pos.shape)
 light=rng.uniform([-1.56,1.255,-.51],[-1.38,1.29,-.34],size=pos.shape)
 wo,wl,wv=segment(pos,window);lo,ll,lv=segment(pos,light)
 sky=wv*np.maximum(0,(n*wo).sum(1))*np.maximum(0,-wo[:,2])*3.7/(.93+wl*wl)
 lamp=lv*np.maximum(0,(n*lo).sum(1))*np.maximum(0,lo[:,1])/(.18+ll*ll)
 k=reflectance[index]
 base=sky[:,None]*k
 base[escaped]=0;lamp[escaped]=0
 return base,lamp*k.mean(axis=1),pos,n,k,escaped
def sample(points):
 reps=192;p=np.repeat(points,reps,axis=0);d=unit(rng.normal(size=p.shape))
 a,b,p2,n,k,escaped=gather(p,d)
 d2=unit(n+unit(rng.normal(size=n.shape)))
 c,f,*_=gather(p2,d2)
 c[escaped]=0;f[escaped]=0
 lit=np.column_stack((a+k*c,b+f*k.mean(axis=1)))
 return lit.reshape(-1,reps,4).mean(axis=1)
z,y,x=np.mgrid[-2.62:2.62:35j,.05:2.89:20j,-1.86:1.86:25j]
points=np.column_stack([a.ravel() for a in (x,y,z)])
out=[]
for i in range(0,len(points),500):
 out.append(sample(points[i:i+500]))
 if i%2500==0:print(i,flush=True)
from scipy.ndimage import gaussian_filter
lit=gaussian_filter(np.concatenate(out).reshape(35,20,25,4),(.75,.75,.75,0))
print('percentiles',np.percentile(lit,[.1,25,50,97,100],axis=(0,1,2)))
assert np.isfinite(lit).all() and lit.max()>.001
encoded=np.sqrt(np.clip(lit*np.array([7,7,7,4]),0,1))
Path('art/Daylight.bin').write_bytes(np.rint(encoded*255).astype('u1').tobytes())

