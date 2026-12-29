# Performance for the first-person shots. Coordinates are in metres.
# Bake skinned XR meshes into ordinary shape keys so this file needs no
# handlers, external add-ons, or Python at render time.
def build_performance():
 import numpy as np
 from mathutils import Quaternion
 from collections import defaultdict
 notes=json.loads((P/'art'/'notes.json').read_text(encoding='utf8')) if (P/'art'/'notes.json').exists() else []
 def frame(t):return 1+round(t*24)
 def clamp(x):return max(0.,min(1.,x))
 def ease(x):x=clamp(x);return x*x*(3.-2.*x)
 def track(t,pts):
  for (a,x),(b,y) in zip(pts,pts[1:]):
   if t<=b:return x+(y-x)*ease((t-a)/(b-a))
  return pts[-1][1]
 def set_linear(o):
  if o.animation_data and o.animation_data.action:
   for c in o.animation_data.action.fcurves:
    for k in c.keyframe_points:k.interpolation='LINEAR'
 def rot(axis,t):
  a=np.eye(3);i=(axis+1)%3;j=(axis+2)%3
  a[i,i]=a[j,j]=cos(t);a[i,j]=-sin(t);a[j,i]=sin(t)
  return a
 def hinge(axis,t,p):
  M=np.eye(4);R=rot(axis,t);M[:3,:3]=R;M[:3,3]=p-R@p;return M
 # Pivot about the rear end of each key, preserving its original parent and mesh.
 by_pitch=defaultdict(list)
 for start,n,velocity,duration in notes:
  if n in keys:by_pitch[n].append((start,velocity,duration))
 for n,events in by_pitch.items():
  key=keys[n];z=float(key.location.z);white=n%12 in (0,2,4,5,7,9,11)
  for i,(a,v,d) in enumerate(events):
   f=frame(a);release=max(f+2,frame(a+d))
   if i+1<len(events):release=min(release,frame(events[i+1][0])-3)
   depth=(.0079+.0021*v) if white else (.0055+.0016*v)
   for fr,u in [(f-2,0),(f,1),(release-1,.95),(release+1,0)]:
    key.location.z=z-depth*.53*u
    key.rotation_euler.x=depth*u/(.206 if white else .116)
    key.keyframe_insert(data_path='location',index=2,frame=fr)
    key.keyframe_insert(data_path='rotation_euler',index=0,frame=fr)
 skin=mat('Hands • warm skin','d79b7c',.49)
 bs=skin.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Subsurface Weight'].default_value=.085
 bs.inputs['Subsurface Scale'].default_value=.008
 bs.inputs['Specular IOR Level'].default_value=.31
 # Rest-space pigment and nail masks travel with the skinned vertices.
 nodes=skin.node_tree.nodes;wire=skin.node_tree.links.new
 pigment=nodes.new('ShaderNodeVertexColor');pigment.layer_name='Complexion'
 nail=nodes.new('ShaderNodeAttribute');nail.attribute_name='Nail space'
 dist=nodes.new('ShaderNodeVectorMath');dist.operation='LENGTH';wire(nail.outputs['Vector'],dist.inputs[0])
 mask=nodes.new('ShaderNodeMapRange');mask.interpolation_type='SMOOTHERSTEP'
 for i,v in enumerate((.89,1.075,1.,0.),1):mask.inputs[i].default_value=v
 wire(dist.outputs['Value'],mask.inputs[0])
 mix=nodes.new('ShaderNodeMixRGB');wire(mask.outputs[0],mix.inputs[0]);wire(pigment.outputs[0],mix.inputs[1])
 mix.inputs[2].default_value=linear('e7b6a5');wire(mix.outputs[0],bs.inputs['Base Color'])
 gloss=nodes.new('ShaderNodeMath');gloss.operation='MULTIPLY_ADD'
 gloss.inputs[1].default_value=-.185;gloss.inputs[2].default_value=.512
 wire(mask.outputs[0],gloss.inputs[0]);wire(gloss.outputs[0],bs.inputs['Roughness'])
 pore=nodes.new('ShaderNodeTexNoise');pore.inputs['Scale'].default_value=178
 pore.inputs['Detail'].default_value=2
 texture=nodes.new('ShaderNodeBump');texture.inputs['Distance'].default_value=.000082
 texture.inputs['Strength'].default_value=.26;wire(pore.outputs['Fac'],texture.inputs['Height'])
 edge=nodes.new('ShaderNodeBump');edge.inputs['Distance'].default_value=.00027
 edge.inputs['Strength'].default_value=.41;wire(mask.outputs[0],edge.inputs['Height'])
 wire(texture.outputs['Normal'],edge.inputs['Normal']);wire(edge.outputs['Normal'],bs.inputs['Normal'])
 knit=mat('Sleeves • washed slate blue','687f8b',.86,pattern='fabric')
 rib=mat('Cuffs • ribbed cotton','526976',.87,pattern='fabric')
 seam=mat('Cuffs • overlock','8297a0',.82,pattern='fabric')
 def read_hand(side):
  # Read the GLB bind pose directly. On the left the glTF joint order is reversed.
  buf=(P/'art'/('right.glb' if side>0 else 'left.glb')).read_bytes()
  n=int.from_bytes(buf[12:16],'little')
  gl=json.loads(buf[20:20+n]);raw=buf[28+n:]
  def array(i):
   a=gl['accessors'][i];v=gl['bufferViews'][a['bufferView']]
   dt={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']]
   m={'MAT4':16,'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
   return np.frombuffer(raw,dt,count=m*a['count'],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,m)
  prim=gl['meshes'][0]['primitives'][0]
  V,J,W=[array(prim['attributes'][a]).copy() for a in ('POSITION','JOINTS_0','WEIGHTS_0')]
  F=array(prim['indices']).reshape(-1,3).astype(int)
  A=np.linalg.inv(array(gl['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1))[:,:3,3].copy()
  if side<0:A=A[::-1];J=24-J
  center=A[0].copy();center[0]=.032 if side>0 else -.030198
  def canonical(a):return ((a-center)[:,[2,1,0]]*[1.,-1.,side]).astype(float)
  V=canonical(V);A=canonical(A)
  # Remove UV seam duplicates before smoothing to keep knuckles watertight.
  _,keep,remap=np.unique(np.round(V,6),axis=0,return_index=True,return_inverse=True)
  F=remap.reshape(-1)[F];V=V[keep];W=W[keep];J=J[keep]
  owner=J[np.arange(len(V)),W.argmax(1)]
  W=W/np.maximum(.00001,W.sum(1,keepdims=True));V=np.c_[V,np.ones(len(V))]
  # Rounded knuckles and the subtle ridges running down the back of the hand.
  coords=V[:,:3]*1000.;x,y,z=coords.T
  dorsal=np.clip((z+4.)/11.,0.,1.)
  volume=np.zeros(len(V));flush=np.zeros(len(V))
  def spot(x0,y0,rx,ry):return np.exp(-((x-x0)/rx)**2-((y-y0)/ry)**2)
  for k in (6,11,16,21):
   x0,y0=A[k,:2]*1000
   knuckle=spot(x0,y0,8.4,8.7)
   shaft=spot(x0*.57+x0*.42*(y-44)/47,55.,4.1,28.)
   volume+=1.82*knuckle+.81*shaft
   flush+=.64*knuckle+.08*shaft
   for j in (k+1,k+2):flush+=.44*spot(*list(A[j,:2]*1000),9.7,5.1)
  V[:,2]+=dorsal*volume*.001
  nail_uv=np.empty((len(V),3));near=np.full(len(V),np.inf)
  for k,center,length,width,normal in [
   (3,(-80.8,88.2,-35.5),7.6,5.95,(-.53,-.49,.69)),
   (8,(-18.9,171.25,.64),6.28,4.82,(0,0,1)),
   (13,(8.5,180.46,4.42),6.92,5.04,(0,0,1)),
   (18,(36.91,165.49,-2.12),6.02,4.58,(0,0,1)),
   (23,(52.31,139.1,-9.26),5.58,4.19,(0,0,1))]:
   direction=A[k+1]-A[k];direction/=np.linalg.norm(direction)
   tangent=np.cross(direction,normal);tangent/=np.linalg.norm(tangent)
   normal=np.cross(tangent,direction)
   space=(coords-center)@np.array([tangent/width,direction/length,normal/5.9]).T
   d2=(space*space).sum(1);idx=d2<near
   nail_uv[idx]=space[idx];near[idx]=d2[idx]
   flush+=.53*np.exp(-d2*.103)
  erythema=np.clip(flush,0,1)[:,None]
  colors=np.array(linear('d59d81'))*(1-erythema)+np.array(linear('c77c6a'))*erythema
  def finish_hand(me):
   color=me.color_attributes.new(name='Complexion',type='FLOAT_COLOR',domain='POINT')
   color.data.foreach_set('color',np.ascontiguousarray(colors.ravel(),dtype='f'))
   uv=me.attributes.new(name='Nail space',type='FLOAT_VECTOR',domain='POINT')
   uv.data.foreach_set('vector',np.ascontiguousarray(nail_uv.ravel(),dtype='f'))
  tips=[V[owner==i] for i in (3,8,13,18,23)]
  def pose(params,depths=None,targets=None):
   transforms=np.repeat(np.eye(4)[None],25,axis=0)
   for finger,(spread,bend,pip,dip) in enumerate(params):
    i=1+5*finger;p=A[i]
    end=hinge(0,pip,A[i+1])@hinge(0,dip,A[i+2])
    if depths is not None:
     low,high=-1.13,.45
     for step in range(11):
      bend=(low+high)/2;M=hinge(0,bend,p)@end
      if (tips[finger]@M[2]).min()>depths[finger]:high=bend
      else:low=bend
    first=hinge(0,bend,p)
    if targets is not None:
     q=tips[finger]@(first@end)[:3].T
     tip=q[q[:,2]<q[:,2].min()+.0026,:].mean(0)-p
     target=targets[finger]-p[0]
     spread=atan2(tip[0],tip[1])-math.asin(max(-.95,min(.95,target/max(.001,math.hypot(tip[0],tip[1])))))
     spread=max(-.72,min(.72,spread))
    M=hinge(2,spread,p)@first
    transforms[i]=M;M=M@hinge(0,pip,A[i+1]);transforms[i+1]=M
    transforms[i+2]=M@hinge(0,dip,A[i+2]);transforms[i+3]=transforms[i+2]
   result=np.einsum('vk,vkij,vj->vi',W,transforms[J,:,:],V,optimize=True)[:,:3]
   result[:,0]*=side
   return result
  return pose,F,finish_hand
 hands={s:read_hand(s) for s in (-1,1)}
 def visibility(o,a,b):
  for fr,v in ((a-1,True),(a,False),(b-1,False),(b,True)):
   for prop in ('hide_render','hide_viewport'):
    setattr(o,prop,v);o.keyframe_insert(data_path=prop,frame=fr)
 def sleeve(name,par):
  # The rib knit and the looser upper sleeve have independent silhouettes.
  def piece(label,rows,m,N=96,ribs=0):
   vs=[];fs=[]
   for k,(z,r) in enumerate(rows):
    for j in range(N):
     a=2*pi*j/N
     dr=(ribs*cos(a*32)+.00055*sin(5*a+z*20)+.00043*cos(3*a+z*13)) if z<.077 else (.0018*sin(a*7+z*28)+.0023*cos(a*4-z*19)+.0013*sin(10*a-z*9))
     w=r+dr
     vs.append((w*cos(a),.903*w*sin(a),z+.0011*sin(3*a+.3*k)))
     if k:
      l=(k-1)*N+j;q=(k-1)*N+(j+1)%N
      fs.append((l,q,q+N,l+N))
   return obj(label,mesh(label,vs,fs,m,True),(0,0,0),parent=par)
  piece('Cuff • '+name,[(-.009,.019),(-.008,.031),(-.006,.034),(-.003,.035),(.001,.035),(.005,.034),(.049,.037),(.053,.038),(.057,.037),(.059,.035)],rib,128,.00057)
  piece('Sleeve • '+name,[(.047,.034),(.054,.041),(.055,.045),(.06,.0475),(.069,.049),(.08,.047),(.092,.045),(.105,.047),(.118,.052),(.131,.054),(.148,.051),(.171,.052),(.219,.057),(.27,.06),(.335,.068),(.391,.071),(.482,.081),(.61,.084)],knit)
  for v,r in ((-.003,.0352),(.047,.0374)):
   piece('Cuff stitch',[(v-.0008,r-.0006),(v,r),(v+.0008,r-.0005)],seam,96)
 def bake(name,side,a,b,animate):
  group(name)
  geo=hands[side];pose,faces,finish_hand=geo
  arm=obj(name+' • forearm',None,(0,0,0))
  sleeve(name,arm)
  hand=None;prevq=None;preva=None
  for f in range(a,b):
   t=(f-1)/24
   xyz,R,elbow,vertices=animate(t,f,pose)
   xyz=Vector(xyz)
   if hand is None:
    hand=obj(name+' • hand',mesh(name,vertices.tolist(),faces.tolist(),skin,True),(0,0,0))
    finish_hand(hand.data)
    smooth=hand.modifiers.new('Smooth knuckles','SUBSURF');smooth.levels=1;smooth.render_levels=2
    block=hand.shape_key_add(name='Rest',from_mix=False);ks=hand.data.shape_keys;ks.use_relative=False
    for ob in (hand,arm):ob.rotation_mode='QUATERNION'
   else:
    block=hand.shape_key_add(name='Frame %03d'%f,from_mix=False)
   block.data.foreach_set('co',np.ascontiguousarray(vertices.ravel(),dtype='f'))
   block.interpolation='KEY_LINEAR';ks.eval_time=block.frame;ks.keyframe_insert(data_path='eval_time',frame=f)
   q=Matrix(R.tolist()).to_quaternion()
   if prevq is not None:q.make_compatible(prevq)
   prevq=q.copy()
   armq=(Vector(elbow)-xyz).to_track_quat('Z','Y')
   if preva is not None:armq.make_compatible(preva)
   preva=armq.copy()
   for o,p,quat in ((hand,xyz,q),(arm,xyz,armq)):
    o.location=p;o.rotation_quaternion=quat
    for attr in ('location','rotation_quaternion'):o.keyframe_insert(data_path=attr,frame=f)
  for o in [hand,arm,*arm.children]:visibility(o,a,b)
  for o in (ks,arm,hand):set_linear(o)
 # White-key fingering choices. Sustain-pedal lengths in the audio are independent
 # of wrist movement and fingertip release.
 events=[(p[0],p[1]) for p in notes if 20.79<=p[0]<26]
 fingers=[(-1,4),(1,0),(1,4),(-1,2),(-1,0),(1,3),(1,2),(1,0),(1,1),(-1,4),(1,0),(1,1),(1,4),(-1,2),(-1,0),(1,2),(1,0),(1,1)]
 assigned=defaultdict(list)
 for (t,pitch),(side,finger) in zip(events,fingers):
  assigned[side].append((t,float(keys[pitch].location.x),finger))
 clavier=rot(2,-pi/2)
 origin=np.array([1.877,.944,0])
 def channel(name,prop,idx):
  return next(c for c in D.objects[name].animation_data.action.fcurves if c.data_path==prop and c.array_index==idx)
 # Keep the desk above the full height swept by the 256 mm fallboard.
 # The score stays readable and stationary while the cover rotates under it.
 desk=D.objects.get('Music ledge')
 if desk is not None:
  high=1.105;change=high-desk.location.z
  for part in [o for o in desk.parent.children if o==desk or o.name.startswith('Score page')]:
   part.location.z+=change
  tab=D.objects.get('Bookmark')
  if tab is not None:tab.location.z+=change
  group('15 • Music desk')
  box('Music desk return',(0,-.331,high),(.676,.067,.018),ebony,.004,parent=desk.parent)
  for x in (-.281,.281):
   box('Desk bracket',(x,-.318,high-.037),(.016,.036,.061),brass,.005,parent=desk.parent)
 lid_f=channel('Fallboard','rotation_euler',0)
 sash_f=channel('Sash','location',0)
 def curl(k,thumb=.3):
  return [(thumb,-.01-.13*k,-.155*k,-.145*k),
          (-.01,-.14*k,-.58*k,-.32*k),(.045,-.16*k,-.66*k,-.35*k),
          (.115,-.19*k,-.72*k,-.39*k),(.16,-.22*k,-.78*k,-.42*k)]
 for side in (-1,1):
  def play(t,f,pose):
   events=assigned[side]
   lx=track(t,[(20.46,-.28),(20.8,-.268),(20.89,-.266),(21.15,-.221),(21.44,-.175),(21.77,-.184),(22.55,-.20),(23.17,-.24),(23.49,-.293),(23.57,-.284),(23.865,-.224),(24.2,-.225),(24.9,-.217),(25.47,-.213),(26,-.248)])
   rx=track(t,[(20.48,.036),(20.83,.006),(21.38,.005),(21.8,.004),(22.16,.004),(22.53,.005),(23.14,.007),(23.53,-.0415),(23.89,-.038),(24.55,-.022),(24.83,-.016),(25.46,.002),(25.84,-.014),(26,-.017)])
   x=lx if side<0 else rx
   press=[0.]*5;targets=[-.064,-.020,.0055,.031,.053]
   for onset,tx,i in events:
    dt=t-onset
    if not (-.31<dt<.5):continue
    hold=(.105 if side<0 else .19)
    amt=ease((dt+.115)/.115)*(1-ease((dt-hold)/.137))
    follow=ease((dt+.305)/.24)*(1-ease((dt-hold)/.245))
    press[i]=max(amt,press[i]);targets[i]+=((tx-x)*side-targets[i])*follow
   approach=1-ease((t-20.44)/.355)
   z=.823+.002*sin(5.3*t+side)+.004*(1-max(press))+.082*approach
   wide=(ease((t-23.18)/.31)*(1-ease((t-23.72)/.31))) if side>0 else 0.
   y=-.683+.004*sin(3.7*t+side)-.075*approach+.032*wide
   params=[(0,0,-.04,-.045),(0,0,-.602,-.34),(0,0,-.68,-.39),(0,0,-.59,-.39),(0,0,-.44,-.24)]
   if wide>0:
    for k in (1,2,3):
     a,b,c,d=params[k];params[k]=(a,b,c-.36*wide,d-.23*wide)
   hits=(.7599,.762,.7623,.7616,.7606)
   depths=[(.784+.002*cos(i*2+t*7))*(1-p)+hits[i]*p-z+.08*approach for i,p in enumerate(press)]
   verts=pose(params,depths,targets)
   wrist=np.array([x,y,z]);elbow=np.array([-.314 if side<0 else .218,-1.092,.724]);R=clavier
   if side<0:
    enter=1-ease((t-20.17)/.47)
    wrist+=enter*np.array([-.061,-.235,-.217])
   elif t<20.69:
    # Follow the rotating lip until the last part of its travel, then let
    # the wrist describe a single arc down to the treble side of the keys.
    a=lid_f.evaluate(f);u=-a/1.544
    reach=ease((t-18.18)/.55);release=ease((t-20.04)/.65)
    lip=np.array([.111,-.358,.82])+rot(0,a)@np.array([0.,-.252,.014])
    pitch=-.17+.52*u
    turn=rot(2,.105)@rot(0,pitch)@rot(1,-.07)
    grasp=curl(.51+.35*reach-.18*u,.24)
    grasp[0]=(-.42,-.18,-.31,-.095)
    lifted=pose(grasp)
    offset=np.array([.006,.143,-.039])
    held=lip-turn@offset+(1-reach)*np.array([.115,-.291,-.226])
    wrist=held*(1-release)+wrist*release
    wrist[1]-=.072*sin(pi*release)
    elbow=elbow*release+(1-release)*np.array([.286+.106*(1-reach),-.999-.236*(1-reach),.723+.18*u-.184*(1-reach)])
    R=clavier@rot(2,.105*(1-release))@rot(0,pitch*(1-release))@rot(1,-.07*(1-release))
    verts=lifted*(1-release)+verts*release
   return origin+clavier@wrist,R,origin+clavier@elbow,verts
  bake('15 • Piano '+('L' if side<0 else 'R'),side,frame(20.17 if side<0 else 18.18),frame(26),play)

 # A single deformation field keeps the duvet, lengthwise pinstripes and
 # woven cross-stripes together. A small wave travels towards the footboard.
 duvet=D.objects.get('Rumpled duvet')
 if duvet is not None:
  cues=[
   ('Breathing',[(0,.82),(.76,.97),(1.6,.83),(2.48,1.),(2.92,.91),(3.28,.76),(3.88,.11),(4.31,0)]),
   ('Lift',[(0,0),(2.63,0),(2.97,.29),(3.31,.94),(3.46,1.),(3.72,.65),(4.07,.04),(4.24,0)]),
   ('Turn down',[(0,0),(3.01,0),(3.36,.23),(3.76,.87),(3.97,1.),(4.36,.875),(4.65,.9)]),
   ('Settle',[(0,0),(3.33,0),(3.67,.35),(3.99,1.),(4.27,.34),(4.49,.53),(4.85,.43)])]
  def folds(x,y):
   chest=np.exp(-((x-.086)/.38)**2-((y+.233)/.538)**2)
   grasp=np.exp(-((x-.255)/.274)**2-((y+.184)/.255)**2)
   slide=np.exp(-((x-.237)/.415)**2-((y+.238)/.493)**2)
   wave=np.exp(-((x-.128)/.443)**2-((y-.16+.175*x)/.271)**2)
   return [[-.013*chest,.008*chest,.151*chest],
           [-.021*grasp,.031*grasp,grasp*(.216+.011*np.sin(18*x+11*y))],
           [-.131*slide,.208*slide,.036*slide*np.cos(26*y+3*x)],
           [-.017*wave,.047*wave,wave*(.072+.03*np.cos(30*y+5*x))]]
  for cloth in [o for o in duvet.parent.children if o.type=='MESH' and o.name.startswith(('Rumpled duvet','Woven pinstripe','Windowpane'))]:
   if cloth.data.shape_keys is None:cloth.shape_key_add(name='Laid flat',from_mix=False)
   coords=np.empty(len(cloth.data.vertices)*3,dtype='f');cloth.data.vertices.foreach_get('co',coords)
   base=coords.reshape(-1,3)
   for displacement,(name,points) in zip(folds(base[:,0],base[:,1]),cues):
    shape=cloth.shape_key_add(name=name,from_mix=False)
    target=base+np.stack(displacement,axis=1)
    shape.data.foreach_set('co',np.ascontiguousarray(target.ravel(),dtype='f'))
    for f in range(1,121,3):kf(shape,'value',f,track((f-1)/24,points))
   set_linear(cloth.data.shape_keys)
  def duvet_hand(t,f,pose):
   dest=np.array(quilt(.698,.196))
   for delta,(_,points) in zip(folds(*dest[:2]),cues):
    dest+=track(t,points)*np.array(delta)
   dest+=np.array(duvet.parent.location)
   touch=ease((t-2.43)/.54)
   lift=ease((t-2.73)/.55)*(1-ease((t-3.54)/.41))
   release=ease((t-3.70)/.55)
   away=1-touch+release
   R=rot(2,.7+.25*lift-.23*away)@rot(0,-.18+.17*lift)@rot(1,.17-.09*lift)
   hand=dest-R@np.array([-.008,.128,-.044]) + np.array([.176*away,-.12*away,-.159*away+.018*lift])
   elbow=(-.705+.19*release,-1.904+.18*release,.729+.054*lift)
   fingers=curl(.58+.68*lift,-.337-.12*lift)
   return hand,R,elbow,pose(fingers)
  bake('12 • Duvet',1,frame(2.43),frame(4.25),duvet_hand)

 # The basin impact is at the drain only while the stream reaches the basin.
 if D.objects.get('Impact rings'):visibility(D.objects['Impact rings'],189,235)
 # Palms draw together beneath the spout, turn upward and scoop.
 for side in (-1,1):
  def rinse(t,f,pose):
   arrive=ease((t-7.60-.039*side)/.54)
   leave=ease((t-9.57+.024*side)/.51)
   away=1-arrive+leave
   breathe=sin(5.65*(t-8.11)+.34*side)
   scoop=ease((t-8.34)/.49)*(1-ease((t-9.12)/.46))
   x=1.511+.015*breathe-.219*away-.021*scoop
   y=-1.502-side*(.051+.003*cos(t*5)+.039*away)+.009*sin(4.51*t)
   z=.966+.008*breathe+.032*scoop+.056*away
   R=rot(2,-pi/2+side*(.097+.027*breathe))@rot(0,-.232+.057*breathe+.085*scoop)@rot(1,pi-side*(.29+.085*scoop+.14*away))
   bend=.57+.09*breathe+.22*scoop
   ps=curl(bend,.293+.08*scoop)
   ps[0]=(-.32-.075*scoop,-.061,-.101,-.15)
   return (x,y,z),R,(1.037,-1.502-.325*side,1.032+.018*scoop),pose(ps)
  bake('13 • Water '+('L' if side<0 else 'R'),side,frame(7.583),frame(10.083),rinse)
 # Anchor to the animated latch curve itself, including its easing.
 def slide(t,f,pose):
  x=sash_f.evaluate(f)+.678
  touch=ease((t-12.23)/.49)
  letgo=ease((t-14.93)/.42)
  away=(1-touch)+letgo
  angle=.937+.28*ease((t-12.68)/2.36)-.19*away
  R=rot(2,angle)@rot(0,.266+.11*away)@rot(1,-1.35+.21*away)
  handle=np.array([x,2.598,1.405])
  wrist=handle-R@np.array([.0,.125,-.033])+np.array([-.022-.078*away,-.033-.29*away-.303*(1-touch),-.25*away-.245*(1-touch)])
  elbow=(x*.69-.038,2.097-.395*(1-touch),1.121-.06*away-.291*(1-touch))
  bends=curl(.48+.83*(1-away),.254)
  bends[0]=(-.44+.13*away,-.22,-.29,-.22)
  return wrist,R,elbow,pose(bends)
 bake('14 • Window',-1,frame(12.23),frame(15.36),slide)
build_performance()




