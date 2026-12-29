"""Separate both hand skins and wrist cuffs above the ceramic rim, in Blender metres."""
from pathlib import Path
P=Path(__file__).resolve().parent.parent
exec((P/'src/intro_export.py').read_text('utf-8').split('cam=O')[0])
def ease(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def world(o,f,vs):
 return vs@np.array(Quaternion(track(o,'rotation_quaternion',f)).to_matrix()).T+np.array(track(o,'location',f))
source={}
for si,side in enumerate('LR'):
 o=O['13 • Water '+side+' • hand'];arm=O['13 • Water '+side+' • forearm']
 sleeve=np.concatenate([verts(j.data.vertices) for j in arm.children])
 for f in range(183,243):
  skin=world(o,f,verts(o.data.shape_keys.key_blocks[f-183].data))
  cuff=world(arm,f,sleeve)
  source[f,si]=skin,cuff
def jet(p):return np.hypot(p[:,0]-1.602,p[:,1]+1.502)
def near(p):return np.hypot(p[:,0]-1.555,p[:,1]+1.502)<.232
fix={};stats=[]
for f in range(183,243):
 v=[]
 active=ease((f-185)/11)*ease((240-f)/10)
 axis=-1.502+active*.033*np.sin((f-206)*.167)
 for i,sign in enumerate([1,-1]):
  h,c=source[f,i];both=np.vstack([h,c]);ofs=np.zeros(3)
  ofs[1]=sign*max(0,.0029-((both[:,1]-axis)*sign).min())
  ofs[0]=active*(-.014+.004*np.sin((f-194)*.18))
  both+=ofs; minz=both[near(both),2].min()
  ofs[2]=max(0,.976-minz)
  v.append(ofs)
 fix[f]=v
# Smooth the raw constraints over 5 frames, preserving separation.
raw=np.array(list(fix.values()))
for f in range(183,243):
 i=f-183
 v=np.average(raw[np.clip(np.arange(i-2,i+3),0,59)],axis=0,weights=[1,2,4,2,1])
 v[:,2]=np.maximum(v[:,2],raw[i,:,2])
 v[0,1]=max(v[0,1],raw[i,0,1]);v[1,1]=min(v[1,1],raw[i,1,1])
 fix[f]=np.round(v,7).tolist()
 h,c=source[f,0];k,d=source[f,1];le=np.vstack([h,c])+v[0];ri=np.vstack([k,d])+v[1]
 both=np.vstack([le,ri]); hand=np.vstack([h+v[0],k+v[1]])
 gap=le[:,1].min()-ri[:,1].max()
 clearance=both[near(both),2].min()-.966
 spout=1.089-both[(both[:,0]>1.589)&(np.abs(both[:,1]+1.502)<.03),2].max(initial=0.)
 stats.append((f,gap,clearance,spout,float(jet(hand).min())))
(P/'art/washfix.json').write_text(json.dumps(fix,separators=(',',':')),'utf-8')
np.savetxt(P/'.tools/wash-clearance.csv',stats,delimiter=',',header='frame,hands_gap_m,rim_m,spout_m,stream_planar_m',fmt='%.6f')
print('minimum',np.min(stats,axis=0),'max',np.max(stats,axis=0))
print(np.round(np.array(stats)[::4],4))
b.ops.wm.read_factory_settings(use_empty=True)

