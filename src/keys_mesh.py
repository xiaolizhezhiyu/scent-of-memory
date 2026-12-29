"""Bake the score as continuous, skinned finger poses in piano-local metres."""
from pathlib import Path
import json,math,struct,numpy as np
from math import cos,sin,atan2
from scipy.optimize import least_squares
from textwrap import dedent
P=Path(__file__).resolve().parents[1]
data=json.loads((P/'art/performance.json').read_text())
source=(P/'src/hands.py').read_text(encoding='utf8')
exec(dedent(source[source.index(' def rot('):source.index(' # Pivot about')]))
def linear(c):return [1.,.83,.7]
# Share the Blender take's bind pose, without importing bpy in the web build.
exec(dedent(source[source.index(' def read_hand('):source.index(' hands={')]).replace('return pose,F,finish_hand','return V,F,A,J,W,owner'))
def black(n):return n%12 in (1,3,6,8,10)
def key(n):
 return -.6175+.02375*(sum(not black(k) for k in range(21,n))+.5*(not black(n)))
def surface(n,y,stroke):
 # Same rear pivot, travel and key height as updateRoom in game.js.
 dark=black(n);d=(.0064 if dark else .009)*stroke;angle=d/(.116 if dark else .206)
 return ((.775 if dark else .75)-.55*d+(.016 if dark else .0195)/cos(angle)
         +(y+(.455 if dark else .493))*math.tan(angle))

buf=bytearray()
def store(a,dtype='<f4'):
 a=np.asarray(a,dtype=dtype)
 addr=len(buf);buf.extend(a.tobytes());buf.extend(bytes(-len(buf)%4));return [addr,a.size]
meta=[]
for h in (0,1):
 side=2*h-1
 V,F,A,J,W,owner=read_hand(side)
 groups=[]
 for t,n,v,d,hand,f in data['notes']:
  if h!=hand:continue
  if not groups or t-groups[-1][0]>.105:groups.append([t,t+d,[]])
  groups[-1][2].append([n,f-1,t,t+d])
 shapes=[];cache={};timeline=[]
 # Each finger has a metacarpal, proximal, intermediate and distal segment.
 # The thumb has only two phalanges. All rotations are in the common bind frame.
 def chain(f,angles):
  s,b,c=angles;i=max(1,5*f)
  if f==0:
   a=hinge(2,s,A[i])@hinge(0,b,A[i])
   p=a@hinge(2,-c*.35,A[i+1])@hinge(0,-c,A[i+1])
   q=p@hinge(0,-.52*c,A[i+2])
   return [a,p,q,q]
  a=hinge(2,s*.22,A[i])
  p=a@hinge(2,s*.78,A[i+1])@hinge(0,b,A[i+1])
  q=p@hinge(0,-c,A[i+2])
  return [a,p,q,q@hinge(0,-c*.53,A[i+3])]
 def skin(matrices):
  v=np.einsum('vk,vkij,vj->vi',W,matrices[J],V,optimize=True)[:,:3]
  v[:,0]*=side
  return v
 pads=[np.flatnonzero(owner==3+5*f) for f in range(5)]
 def solve(f,tx,y,z,n,stroke,seed=None):
  points=V[pads[f]]
  thumb=f==0;dark=n is not None and black(n)
  # Solve on the actual finger pad. Its longitudinal position is free on a
  # white key, including the strip between adjacent black keys.
  curl=.088 if thumb else (.35 if dark else (.46 if f==4 else .65))
  lo=[-.77,-.79,.015] if thumb else [-.67,-1.16,.15]
  hi=[.64,.73,.38] if thumb else [.67,.47,1.16]
  initial=seed if seed is not None else ([0,.12,curl] if thumb else [0,-.08,curl])
  def residual(v):
   matrices=chain(f,v)
   q=points@matrices[2 if thumb else 3][:3].T
   floor=q[:,2].min();w=np.exp((floor-q[:,2])/.00135)
   px,py=w@q[:,:2]/w.sum();py+=y
   if n is None:tz=.799+.003*cos(1.3*f)
   elif stroke<0:tz=(.801 if dark else .789)+.002*sin(f*2)
   else:tz=surface(n,py,stroke)-.00023
   ymin,ymax=(-.504,-.422) if dark else (-.583,-.412)
   dy=min(0,py-ymin)+max(0,py-ymax)
   return [(px-tx)*1400,(floor+z-tz)*2600,dy*1600 if n is not None else 0,
           (v[2]-curl)*1.8,v[0]*.36,v[1]*.24]
  result=least_squares(residual,initial,bounds=(lo,hi),max_nfev=24,ftol=1e-7,xtol=1e-7)
  return result.x
 def make(chord):
  if chord in cache:return cache[chord]
  neutral=np.array([-.068,-.022,.005,.030,.054])
  goal={f:key(n) for n,f in chord}
  x=np.mean([p-neutral[f]*side for f,p in goal.items()])
  if len(goal)>1:
   left=min(goal);right=max(goal)
   x=.5*(goal[left]+goal[right]-side*(neutral[left]+neutral[right]))
  targets=neutral.copy()
  for f,p in goal.items():targets[f]=side*(p-x)
  a=sorted(goal)
  for f in range(5):
   if f in goal:continue
   if f<a[0]:targets[f]=min(neutral[f],targets[a[0]]-.018*(a[0]-f))
   elif f>a[-1]:targets[f]=max(neutral[f],targets[a[-1]]+.018*(f-a[-1]))
   else:targets[f]=np.interp(f,a,targets[a])
  notes={f:n for n,f in chord}
  y=-.647 if any(black(n) for n in notes.values()) else -.673
  if 4 in notes and black(notes[4]):y=-.618
  if 0 in notes and black(notes[0]):y=-.597
  wide=0 in notes and 4 in notes and abs(notes[4]-notes[0])>=11
  if wide:
   y=-.583 if black(notes[0]) else -.646

  z=.818 if wide else .821
  rest=np.repeat(np.eye(4)[None],25,axis=0);angles=[]
  for f in range(5):
   q=solve(f,targets[f],y,z,notes.get(f),-1)
   angles.append(q);rest[max(1,5*f):max(1,5*f)+4]=chain(f,q)
  base=skin(rest);states=[base]
  for n,f in chord:
   # Store separate deltas for touching and depressing each key. The skinning
   # weights blend at the knuckle, so no rings of vertices can tear apart.
   prev=base;seed=angles[f]
   for stroke in (0,1):
    mat=rest.copy();seed=solve(f,targets[f],y,z,n,stroke,seed)
    mat[max(1,5*f):max(1,5*f)+4]=chain(f,seed)
    verts=skin(mat);states.append(verts-prev);prev=verts
  idx=len(shapes);shapes.append(store(np.rint(np.array(states)*100000),'<i2'))
  cache[chord]=[idx,x,y,z];return cache[chord]
 for a,b,c in groups:
  timeline.append([a,b,*make(tuple((n,f) for n,f,t,end in c)),[[n,t,end] for n,f,t,end in c]])
 meta.append(dict(faces=store(F,'<u2'),count=len(V),shapes=shapes,timeline=timeline))
 print(h,len(groups),len(shapes),len(F))
head=json.dumps(meta,separators=(',',':')).encode()
head+=b' '*(-len(head)%4)
(P/'art/Keys.bin').write_bytes(struct.pack('<I',len(head))+head+buf)
