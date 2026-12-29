"""Extract the original 24 Hz camera, articulated wrists, hand shapes and linen curves."""
from pathlib import Path
import numpy as np, bpy as b, struct, json
from mathutils import Quaternion
P=Path(__file__).resolve().parent.parent
b.ops.wm.open_mainfile(filepath=str(P/'Take.blend'))
O=b.data.objects
data=bytearray()
def pack(a,dtype='<f4'):
 a=np.asarray(a,dtype=dtype); start=len(data);data.extend(a.tobytes());data.extend(bytes(-len(data)%4))
 return [start,a.size]
def channels(ob):
 a=ob.animation_data
 return a.action.layers[0].strips[0].channelbag(a.action_slot).fcurves
def track(ob,field,fr):
 curves=sorted((c for c in channels(ob) if c.data_path==field),key=lambda x:x.array_index)
 return [c.evaluate(fr) for c in curves]
def pose(o,f):
 x,y,z=track(o,'location',f)
 q=Quaternion((1,0,0),-np.pi/2)@Quaternion(track(o,'rotation_quaternion',f))
 return [x,z,-y,q.x,q.y,q.z,q.w]
def geo(o):
 m=o.data;m.calc_loop_triangles()
 ix=np.empty(3*len(m.loop_triangles),np.int32);m.loop_triangles.foreach_get('vertices',ix)
 return pack(ix,'<u2')
def verts(key):
 a=np.empty(len(key)*3,'f');key.foreach_get('co',a)
 return a.reshape(-1,3)
cam=O['POV']
cloth=O['Rumpled duvet'].data.shape_keys
poses=[]
for f in range(1,502):
 k=pose(cam,f);lens=track(cam.data,'lens',f)[0]
 k+= [cam.data.sensor_width/(2*lens), (track(O['Sash'],'location',f)[0]+.705)/1.185, -track(O['Fallboard'],'rotation_euler',f)[0]/1.544,track(O['Tap'],'scale',f)[0]]
 for name in ('Breathing','Lift','Turn down','Settle'):
  k+=track(cloth,'key_blocks["'+name+'"].value',min(120,f))
 assert len(k)==15
 poses.append(k)
meta={'camera':pack(poses),'clips':[],'fabric':[]}
wash=json.loads((P/'art/washfix.json').read_text('utf-8'))
for o in sorted([o for o in O if o.name.endswith(' • hand')],key=lambda o:o.name):
 arm=O[o.name[:-4]+'forearm']
 if not meta['fabric']:
  for m in arm.children:
   meta['fabric'].append(dict(positions=pack(verts(m.data.vertices)),tri=geo(m),material=m.data.materials[0].name.split(' ')[0]))
 points=channels(o).find('location',index=0).keyframe_points
 start=int(points[0].co.x); end=min(501,int(points[-1].co.x))
 wrist=[]; shapes=[]
 for f in range(start,end+1):
  pos=pose(o,f)
  if 'Water' in o.name:
   dx,dy,dz=wash[str(f)][int('Water R' in o.name)]
   pos[:3]=[pos[0]+dx,pos[1]+dz,pos[2]-dy]
  wrist.append(pos+pose(arm,f)[3:])
  shapes.append(verts(o.data.shape_keys.key_blocks[f-start].data))
 shapes=np.array(shapes)
 # Local hand deformation is low rank. Store principal poses plus 24 Hz weights.
 n=len(shapes);shape=shapes.reshape(n,-1);rest=shape.mean(axis=0);delta=shape-rest
 e,w=np.linalg.eigh(delta@delta.T)
 w=w[:,::-1]
 rank=min(n,1+np.count_nonzero(e>0.000012))
 while rank<n:
  err=delta-w[:,:rank]@(w[:,:rank].T@delta)
  if abs(err).max()<.000085:break
  rank+=1
 w=w[:,:rank];basis=np.vstack([rest,w.T@delta]);scales=abs(basis).max(axis=1)/32760
 buf=np.rint(basis/np.maximum(scales[:,None],1e-11))
 weights=np.column_stack([np.ones(n),w])*scales
 print(o.name.split(' ')[0],start,end,rank,shapes.shape,flush=True)
 meta['clips'].append(dict(start=start-1,end=end,tri=geo(o),wrist=pack(wrist),basis=pack(buf,'<i2'),weights=pack(weights),rank=rank+1))
header=json.dumps(meta,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
(P/'art'/'Intro.bin').write_bytes(struct.pack('<I',len(header))+header+data)
print('intro',len(data),meta['fabric'],flush=True)
b.ops.wm.read_factory_settings(use_empty=True)

