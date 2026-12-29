# Blender 4.5 · metric Y-up in plan, Z-up in space. Furniture built in local coordinates.
import bpy, math, random, os, sys, json
from pathlib import Path
from math import sin,cos,pi,atan2,sqrt,radians as rad
from mathutils import Vector,Euler,Matrix
B=bpy; D=B.data; C=B.context
B.ops.wm.read_factory_settings(use_empty=True)
S=C.scene; rng=random.Random(317); U=rng.uniform; pick=rng.choice
P=Path(__file__).resolve().parents[1]
S.render.engine='CYCLES';S.render.fps=24;S.frame_start=1;S.frame_end=912
S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=100
S.cycles.samples=40;S.cycles.max_bounces=6;S.cycles.diffuse_bounces=3;S.cycles.glossy_bounces=3;S.cycles.transmission_bounces=4;S.cycles.use_denoising=True;S.cycles.sample_clamp_indirect=5
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=0.25
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.filepath='//frames/room_'
W=D.worlds.new('Quiet');S.world=W;W.use_nodes=True;bg=W.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.45,.63,.92,1);bg.inputs[1].default_value=.58
def linear(c):
 if not isinstance(c,str):return c
 return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
def mat(n,c,rough=.52,metal=0,emit=0,pattern=None,glass=0,opacity=1):
 m=D.materials.new(n);m.use_nodes=True;tree=m.node_tree;N=tree.nodes;link=tree.links.new;bs=N.get('Principled BSDF');base=linear(c);m.diffuse_color=base
 def val(k,v):bs.inputs[k].default_value=v
 val('Base Color',base);val('Roughness',rough);val('Metallic',metal)
 if glass:val('Transmission Weight',glass);val('IOR',1.47)
 if opacity!=1:val('Alpha',opacity)
 if emit:val('Emission Color',base);val('Emission Strength',emit)
 if pattern:
  tc=N.new('ShaderNodeTexCoord');vec=N.new('ShaderNodeVectorMath');vec.operation='MULTIPLY'
  sc={'wood':(1.9,22,25),'plaster':(5,5,5),'fabric':(34,34,34),'terrazzo':(88,88,88),'rug':(110,110,110)}[pattern]
  vec.inputs[1].default_value=sc;link(tc.outputs['Object'],vec.inputs[0])
  no=N.new('ShaderNodeTexNoise');link(vec.outputs[0],no.inputs['Vector']);no.inputs['Scale'].default_value=2.9;no.inputs['Detail'].default_value=4
  ramp=N.new('ShaderNodeValToRGB');lo,hi=ramp.color_ramp.elements;lo.position=.24;hi.position=.77
  lo.color=tuple(v*(.45 if pattern=='wood' else .72) for v in base[:3])+(1,);hi.color=tuple(v*(1.32 if pattern=='wood' else 1.09) for v in base[:3])+(1,)
  link(no.outputs['Fac'],ramp.inputs[0]);link(ramp.outputs[0],bs.inputs[0])
  bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.001 if pattern!='wood' else .0006
  link(no.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
  if pattern in ('fabric','rug'):val('Sheen Weight',.28)
  if pattern=='fabric':val('Roughness',.91)
 return m
images={}
def picture(name,e=0,alpha=False,ink=None):
 key=(name,e,alpha,ink)
 if key in images:return images[key]
 m=mat(name,ink or 'ffffff',.62);tree=m.node_tree;N=tree.nodes;link=tree.links.new;bs=N.get('Principled BSDF')
 tx=N.new('ShaderNodeTexImage');tx.image=D.images.load(str(P/'art'/(name+'.png')),check_existing=True)
 if not ink:link(tx.outputs['Color'],bs.inputs[0])
 if e:
  if not ink:link(tx.outputs['Color'],bs.inputs['Emission Color'])
  else:bs.inputs['Emission Color'].default_value=linear(ink)
  bs.inputs['Emission Strength'].default_value=e
 if alpha:link(tx.outputs['Alpha'],bs.inputs['Alpha'])
 images[key]=m;return m
wall=mat('Limewash','d9cebc',pattern='plaster');bluewall=mat('Mineral green','637775',pattern='plaster');trim=mat('Bone','e8dac2');oak=mat('Oiled oak','ae7951',.42,pattern='wood');maple=mat('Birch','c59464',.46,pattern='wood');walnut=mat('Walnut','663e2d',.44,pattern='wood')
brass=mat('Warm brass','d4a769',.26,.8);steel=mat('Chromium','c4ced0',.19,.86);iron=mat('Black alloy','35373b',.35,.58);ink=mat('Ink','191c24',.43);ebony=mat('Piano lacquer','20212a',.215,.32);ivory=mat('Ivory','fff4dd',.29);felt=mat('Felt','913337',pattern='fabric')
paper=mat('Cotton paper','f3e4c9');clay=mat('Terracotta','a95536',.7);tea=mat('Glazed celadon','79938e',.23);ceramic=mat('Eggshell glaze','f0e7d1',.24);umber=mat('Leather','754833',.45);dark=mat('Dark linen','293a4b',pattern='fabric');linen=mat('Chambray','617b89',pattern='fabric');sheet=mat('Washed flax','c8b89f',pattern='fabric');stripe=mat('Piping','cad1bc',pattern='fabric');saffron=mat('Saffron','c48747',pattern='fabric')
sunny=mat('Filament','ffd29a',.3,0,4.5);amber=mat('Standby','ff803e',.33,0,2.3);cyan=mat('LCD','7dcfdb',.3,0,1.1)
books=[mat('Spine '+str(i),c) for i,c in enumerate('9c4430 c59d68 33444a 274658 d8c9a9 9c9470 b9633e 485e54 36323d 9fb0af 974a37'.split())]
greens=[mat('Leaf '+str(i),c,.47) for i,c in enumerate('32512a 567234 78964a 2f6037 819249 355e38 456c36'.split())]
def group(name,loc=(0,0,0),angle=0):
 global col,root
 col=D.collections.new(name);S.collection.children.link(col);root=None;root=obj(name,None,loc,(0,0,rad(angle)));return root
def obj(n,data,loc,rot=(0,0,0),parent=None):
 o=D.objects.new(n,data);col.objects.link(o);o.parent=parent or root;o.location=loc;o.rotation_euler=rot;return o
def mesh(n,vs,fs,m=None,smooth=False,uv=None):
 a=D.meshes.new(n);a.from_pydata(vs,[],fs);a.update()
 if m:a.materials.append(m)
 if smooth:
  for f in a.polygons:f.use_smooth=True
 if uv:
  layer=a.uv_layers.new(name='Printed')
  for loop in a.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
 return a
cube_faces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
cache={}
def box(n,p,d,m,b=.006,rot=(0,0,0),parent=None):
 x,y,z=[v*.5 for v in d];k=(m.name,*d)
 if k not in cache:cache[k]=mesh(n,[(i*x,j*y,g*z) for g in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],cube_faces,m)
 o=obj(n,cache[k],p,rot,parent)
 if b:
  mod=o.modifiers.new('Edge highlights','BEVEL');mod.width=min(b,min(d)*.475);mod.segments=3 if b>.002 else 2;mod.harden_normals=True
 return o
def plane(n,p,w,h,m,rot=(0,0,0),parent=None):
 v=[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)]
 return obj(n,mesh(n,v,[(0,1,2,3)],m,False,[(0,0),(1,0),(1,1),(0,1)]),p,rot,parent)
def photo(tex,p,w,h,e=0,rot=(0,0,0),parent=None,alpha=False,ink=None):
 return plane(tex,p,w,h,picture(tex,e,alpha,ink),rot,parent)
def lathe(n,p,profile,m,rot=(0,0,0),N=32,parent=None):
 vs=[(cos(a*2*pi/N)*r,sin(a*2*pi/N)*r,z) for r,z in profile for a in range(N)];fs=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(profile)-1) for i in range(N)]
 return obj(n,mesh(n,vs,fs,m,True),p,rot,parent)
def cyl(n,p,r,h,m,rot=(0,0,0),N=28,parent=None,b=.0015):
 v=min(b,h*.19,r*.2);u=h/2
 return lathe(n,p,[(0,-u),(r-v,-u),(r,-u+v),(r,u-v),(r-v,u),(0,u)],m,rot,N,parent)
def ball(n,p,d,m,rot=(0,0,0),parent=None):
 k=('ball',m.name)
 if k not in cache:
  a=lathe(n,p,[(cos(pi*(i/14-.5)),sin(pi*(i/14-.5))) for i in range(15)],m,rot,22,parent);cache[k]=a.data
 else:a=obj(n,cache[k],p,rot,parent)
 a.scale=d;return a
def rod(n,a,b,r,m,parent=None):
 A=Vector(a);V=Vector(b)-A;return cyl(n,A+V*.5,r,V.length,m,V.to_track_quat('Z','Y').to_euler(),14,parent)
def path(n,pts,r,m,cyclic=False,parent=None):
 cv=D.curves.new(n,'CURVE');cv.dimensions='3D';cv.resolution_u=8;cv.bevel_depth=r;cv.bevel_resolution=2;cv.materials.append(m)
 sp=cv.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for bp,p in zip(sp.bezier_points,pts):bp.co=p;bp.handle_left_type='AUTO';bp.handle_right_type='AUTO'
 sp.use_cyclic_u=cyclic;return obj(n,cv,(0,0,0),parent=parent)
def grid(n,nx,ny,fn,m,thick=0,parent=None):
 vs=[fn(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)];fs=[(k,k+1,k+nx+2,k+nx+1) for j in range(ny) for i in range(nx) for k in [j*(nx+1)+i]]
 o=obj(n,mesh(n,vs,fs,m,True), (0,0,0),parent=parent)
 if thick:o.modifiers.new('Hem','SOLIDIFY').thickness=thick
 return o
def light(n,p,energy,c,size=.2,to=None,typ='AREA',parent=None):
 l=D.lights.new(n,typ);l.energy=energy;l.color=c
 if typ=='AREA':l.shape='DISK';l.size=size
 if typ=='POINT':l.shadow_soft_size=size
 if typ=='SUN':l.angle=size
 return obj(n,l,p,(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler() if to else (0,0,0),parent)
def kf(o,prop,f,val):
 setattr(o,prop,val);o.keyframe_insert(data_path=prop,frame=f)
def shelf(x,y,z,w):
 end=x+w
 while x<end-.022:
  b=U(.017,.051);h=U(.15,.27);dep=U(.136,.19);yy=y+U(-.01,.018)
  box('Book',(x+b/2,yy,z+h/2),(b-.002,dep,h),pick(books),.002)
  for zz in [h*.15,h*.83,h*.875]:
   box('Spine foil',(x+b/2,yy-dep/2-.0003,z+zz),(b*.65,.001,.0025),pick([brass,paper]),0)
  x+=b
def stack(x,y,z,count=3,w=.22):
 for i in range(count):
  s=U(.86,1.08);a=U(-.15,.15);v=pick(books);h=U(.015,.035)
  for zz,hh,ma in [(z+.0015,.003,v),(z+h/2,h-.004,paper),(z+h-.0015,.003,v)]:
   box('Paperback',(x,y,zz),(w*s,.72*w*s,hh),ma,.0015,(0,0,a))
  z+=h
 return z
def plant(x,y,z,s=1,m=clay,trail=False):
 p=(x,y,z);lathe('Thrown pot',p,[(a*s,b*s) for a,b in [(0,0),(.062,0),(.077,.116),(.083,.118),(.083,.132),(.072,.132),(.069,.12),(0,.118)]],m)
 cyl('Compost',(x,y,z+s*.121),s*.069,s*.007,walnut)
 for i in range(16):
  a=i*2.4;R=U(.064,.20)*s;h=U(.18,.42)*s
  start=Vector((x,y,z+s*.12));q=Vector((x+R*cos(a),y+R*sin(a),z+h));v=(q-start);mid=start+v*.5+Vector((0,0,s*.04))
  path('Stalk',[start,mid,q],.00165*s,greens[0])
  leaf(q,a,U(.084,.152)*s,U(-.09,.115)*s,pick(greens))
 if trail:
  for j in range(3):
   t=U(.33,.77);p=[(x,y,z+.15*s),(x+(.10-j*.1),y-.13,z+.10*s)]
   for i in range(11):
    f=(i+1)/11;q=(x+.1-j*.107+.032*sin(i*.89+j),y-.17+.04*sin(i*.71),z+.06*s-f*t);p.append(q)
    leaf(q,-1.57+(-1)**i*1.34,.067*s,-.072*s,pick(greens))
   path('Trailing vine',p,.0019,greens[1])
leaftx=D.images.load(str(P/'art'/'Leaf.png'))
for gi,m in enumerate(greens):
 tree=m.node_tree;N=tree.nodes;link=tree.links.new;bs=N.get('Principled BSDF')
 tex=N.new('ShaderNodeTexImage');tex.image=leaftx
 mult=N.new('ShaderNodeMixRGB');mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1;mult.inputs[2].default_value=(.33+.07*gi,.65+.089*gi,.67+.08*gi,1)
 link(tex.outputs[0],mult.inputs[1]);link(mult.outputs[0],bs.inputs[0]);bs.inputs['Roughness'].default_value=.435
 t=N.new('ShaderNodeBsdfTranslucent');link(mult.outputs[0],t.inputs[0]);mx=N.new('ShaderNodeMixShader');mx.inputs[0].default_value=.315;link(bs.outputs[0],mx.inputs[1]);link(t.outputs[0],mx.inputs[2]);link(mx.outputs[0],N.get('Material Output').inputs[0])
def leaf(q,a,L,H,m):
 w=L*U(.214,.344);x,y,z=q;tilt=U(-.95,.95);curl=U(.11,.327)
 def point(u,v):
  b=sin(pi*u)**.814*w*(v*2-1)*(1.174-.419*u);ang=tilt+.54*u
  return (x+L*u*cos(a)-b*sin(a)*cos(ang),y+L*u*sin(a)+b*cos(a)*cos(ang),z+H*u+L*curl*sin(pi*u)-abs(b)*.282+b*sin(ang)+.0023*sin(22*u+2*v))
 ob=grid('Curved leaf',12,4,point,m);ly=ob.data.uv_layers.new(name='Midrib')
 for lo in ob.data.loops:
  u=(lo.vertex_index%13)/12;v=(lo.vertex_index//13)/4
  ly.data[lo.index].uv=(.5+.656*(v-.5)*sin(pi*u)**.89*(1.04-.216*u),.108+.821*u)
def poster(tex,x,y,z,w,h,a=0,framed=True):
 par=obj('Print • '+tex,None,(x,y,z),(0,a,0));box('Border',(0,0,0),(w,.012 if framed else .0018,h),walnut if framed else paper,.001,parent=par)
 photo(tex,(0,-.007 if framed else -.0011,0),w*.954,h*.96,0,parent=par)
 if not framed:box('Washi tape',(0,-.003,h*.49),(.062,.001,.017),sheet,0,(0,.12,0),par)
 return par
def cup(x,y,z,s=1,m=ceramic):
 lathe('Mug',(x,y,z),[(a*s,b*s) for a,b in [(0,0),(.038,0),(.042,.008),(.044,.092),(.043,.095),(.039,.094),(.038,.008),(0,.008)]],m)
 path('Handle',[(x+.04*s,y,z+.078*s),(x+.069*s,y,z+.076*s),(x+.07*s,y,z+.037*s),(x+.04*s,y,z+.026*s)],.005*s,m)
def bottle(x,y,z,h,r,m,cap):
 lathe('Bottle',(x,y,z),[(0,0),(r*.92,0),(r,.004),(r,h*.69),(r*.94,h*.73),(r*.52,h*.8),(r*.5,h*.89),(0,h*.89)],m)
 cyl('Cap',(x,y,z+.925*h),r*.58,h*.15,cap)
 box('Label',(x,y-r,z+h*.43),(1.22*r,.001,h*.29),paper,0)

group('01 • Shell')
floor=[mat('Chestnut%02d'%i,c,.48,pattern='wood') for i,c in enumerate('90674e a57855 a17456 946849 966a4d 8f674c'.split())]
box('Subfloor',(0,0,-.049),(3.86,5.4,.06),walnut)
for j in range(31):
 x=-1.9;y=-2.64+j*.176
 while x<1.89:
  w=min(1.9-x,U(.46,1.34) if x<-.4 else U(.99,1.83))
  box('Parquet',(x+w/2,y,-.011),(w-.0015,.1748,.022),pick(floor),.001);x+=w
for x in [-1.97,1.97]:
 box('Wall',(x,0,1.47),(.14,5.55,2.94),wall if x<0 else bluewall)
 box('Skirting',(x*.956,0,.047),(.036,5.33,.094),walnut)
box('Door wall',(0,-2.73,1.47),(3.84,.14,2.94),wall);box('Ceiling',(0,0,3.0),(4,5.55,.12),wall)
for x in [-1.675,1.675]:box('Window reveal',(x,2.735,1.47),(.45,.17,2.94),wall)
for z,h in [(.426,.852),(2.755,.37)]:box('Window header',(0,2.735,z),(2.92,.17,h),wall)
box('Sill',(0,2.6,.86),(3.12,.42,.054),maple)
box('Window skirting',(0,2.635,.046),(3.8,.034,.092),walnut)
rug=mat('Indigo kilim','44585c',pattern='rug')
box('Kilim',(.09,.21,.009),(1.42,3.08,.016),rug,.007)
for s in [-1,1]:
 for k,colr in [(.033,sheet),(.052,clay),(.078,saffron),(.118,sheet)]:
  box('Warp',(.09+s*(.71-k),.21,.0175),(.009,3.08-2*k,.001),colr,0);box('Weft',(.09,.21+s*(1.54-k),.0175),(1.42-2*k,.01,.001),colr,0)
 for i in range(70):rod('Fringe',(-.6+i*.02,.21+s*1.54,.01),(-.6+i*.02+U(-.013,.013),.21+s*U(1.57,1.61),.008),.0035,sheet)
for j in range(7):
 for i in range(3):
  x=.09+(i-1)*.35;y=.21+(j-3)*.39
  for w,c in [(.188,umber),(.16,saffron),(.14,rug),(.094,linen),(.048,sheet)]:
   box('Woven medallion',(x,y,.018+(.2-w)*.009),(w,w,.0007),c,0,(0,0,.7854))
group('02 • Window & trees')
sky=photo('Quiet',(0,12,.83),22,12.38,1.75);sky.visible_shadow=False;sky.visible_diffuse=False
for x in [-1.445,1.445]:box('Jamb',(x,2.695,1.721),(.062,.14,1.71),iron)
for z in [.91,2.535]:box('Rail',(0,2.697,z),(2.91,.14,.054),iron)
glass=mat('Window glass','c0daea',.14,.22,opacity=.072)
for s in [1,-1]:
 leafp=obj('Sash' if s==-1 else 'Fixed',None,(s*.705,2.727 if s==1 else 2.648,1.715))
 for x in [-.69,.69]:box('Stile',(x,0,0),(.044,.049,1.573),iron,parent=leafp)
 for z in [-.773,.773]:box('Sash rail',(0,0,z),(1.394,.045,.036),iron,parent=leafp)
 plane('Pane',(0,0,0),1.34,1.52,glass,parent=leafp)
 if s==-1:
  box('Latch',(.678,-.05,-.31),(.036,.065,.141),brass,parent=leafp)
  for f,x in [(1,-.705),(305,-.705),(361,.48)]:kf(leafp,'location',f,(x,2.648,1.715))
rod('Curtain pole',(-1.79,2.395,2.682),(1.79,2.395,2.682),.017,brass)
voile=mat('Gauze','fff0d7',.89,opacity=.57)
for s in [-1,1]:
 for k,m in enumerate([voile,sheet]):
  def drape(u,v):
   phase=u*pi*13+.14*sin(v*14)+v*.87
   return (s*(1.77-(.81 if not k else .52)*u+.108*sin(v*3.1)*u),2.42-k*.132+.053*sin(phase)+.023*cos(5*v+u*3),.185+2.46*v+.026*cos(phase)*(1-v)+.034*sin(u*4))
  a=grid('Sheer' if not k else 'Drape',80,24,drape,m,.002 if k else 0)
  for i in range(8):
   x,y,z=drape(i/7,1);path('Loop',[(x,y,z),(x,2.394,2.716),(x,2.438,z)],.007,m)
plant(-1.11,2.503,.887,1.06,ceramic);plant(1.13,2.515,.887,.84,tea)
stack(.735,2.501,.887,3);bottle(-.74,2.51,.887,.218,.034,tea,iron)
for s in [-1,1]:
 for j in range(4):
  a=Vector((s*3.6,3.7+j*.6,2.7-j*.67));b=Vector((s*U(.44,1.95),3.62+j*.65,U(1.94,3.36) if j<2 else U(-.1,.85)))
  path('Camphor branch',[a,a.lerp(b,.45)+Vector((0,-.16,.17)),b],.016,walnut)
  for k in range(12):
   q=a.lerp(b,U(.23,1));q+=Vector((0,-.16,.17))*sin(pi*(q-a).length/(b-a).length);t=q+Vector((U(-.43,.34),U(-.43,.57),U(-.26,.44)));rod('Twig',q,t,.003,walnut)
   for h in range(8):leaf(q.lerp(t,.3+.1*h),U(-pi,pi),U(.072,.175),U(-.112,.09),pick(greens))
group('03 • Bed',(-1.279,-1.237,0))
box('Frame',(0,0,.286),(1.178,2.126,.207),oak,.036);box('Headboard',(0,-1.052,.52),(1.197,.06,.93),oak,.023)
for x in [-.51,.51]:
 for y in [-.95,.95]:box('Leg',(x,y,.114),(.081,.085,.228),walnut)
box('Mattress',(0,0,.469),(1.15,2.064,.225),sheet,.092)
def quilt(u,v):
 x=1.32*(u-.5);y=-.552+1.717*v+.065*sin(10*u+.36)*max(0,1-v*4)
 h=.67+.032*cos(11*u+6*v)+.028*sin(18*v+5*u)+.026*sin(31*u+8*v+.6*cos(12*v))+.016*cos(40*v+u*17)+.083*math.exp(-((v-.088)*14)**2)
 z=h-.202*(max(0,abs(x)-.525)/.135)**1.45-.272*max(0,(y-.96)/.21)**1.5
 return (x-.073*sin(x*3)*max(0,(abs(x)-.538)/.136)**2,min(y,1.081+.012*sin(29*u)),z)
grid('Rumpled duvet',96,110,quilt,linen,.033)
for i in range(22):
 for j in [0,.009] if i%4==0 else [0]:
  grid('Woven pinstripe',1,94,lambda u,v:(lambda x,y,z:(x,y,z+.002))(*quilt(.016+i*.045+j+.003*u,v)),stripe if i%4==0 else dark)
for i in range(24):
 grid('Windowpane',84,1,lambda u,v:(lambda x,y,z:(x,y,z+.0027))(*quilt(u,.014+i*.042+.002*v)),stripe if i%3==0 else dark)
for i,(x,y,z,ma,a) in enumerate([(-.092,-.788,.704,ivory,.14),(-.26,-.833,.84,dark,-.16),(.298,-.773,.744,saffron,.16)]):
 p=obj('Pillow',None,(x,y,z),(.48 if i else .12,a,a*.43))
 def pillow(u,v):
  a=2*u-1;b=2*v-1;return (a*(.372 if i<2 else .234)*(1-.06*sin(v*pi)),b*.234*(1-.05*sin(u*pi)),.122*(max(.001,sin(pi*u)*sin(pi*v)))**.46+.009*sin(26*u+17*v)*cos(v*15))
 o=grid('Pillowcase',42,29,pillow,ma,.014,p);o.modifiers.new('Down','MIRROR').use_axis=(False,False,True)
group('04 • Workbench',(-1.897,1.125,0),90)
box('Desk',(0,-.378,.746),(1.98,.744,.069),oak,.019)
for x in [-.88,.88]:
 for y in [-.115,-.64]:box('Trestle',(x,y,.367),(.054,.056,.727),iron)
 box('Trestle foot',(x,-.376,.054),(.059,.594,.044),iron)
box('Drawers',(-.678,-.326,.38),(.438,.547,.664),walnut)
for i in range(3):
 box('Birch drawer',(-.678,-.61,.166+i*.211),(.411,.026,.194),maple);box('Pull',(-.678,-.638,.216+i*.211),(.144,.032,.019),brass)
box('Monitor neck',(-.008,-.168,.94),(.069,.049,.322),iron)
box('Display',(-.008,-.184,1.167),(.836,.047,.477),ink,.018);photo('session',(-.008,-.2081,1.167),.805,.447,1.06)
box('Shelf riser',(0,-.197,.869),(.907,.312,.032),maple)
for x in [-.414,.414]:box('Riser support',(x,-.197,.814),(.026,.26,.083),walnut)
for x in [-.58,.58]:
 box('Monitor speaker',(x,-.203,.961),(.217,.245,.356),ink,.014)
 for z,r in [(.91,.085),(1.06,.037)]:
  for j,(sc,ma) in enumerate([(1,iron),(.84,saffron if r>.05 else steel),(.48,ink),(.33,iron)]):cyl('Driver',(x,-.327-j*.003,z),r*sc,.008,ma,(pi/2,0,0),48)
 ball('Pilot',(x+.074,-.33,.823),(.004,.003,.004),cyan)
box('Desk mat',(.044,-.522,.784),(.846,.338,.006),dark)
box('Keyboard',(-.067,-.51,.798),(.431,.144,.025),iron)
for j in range(5):
 for i in range(15):
  if j==0 and 4<i<10:continue
  box('Keycap',(-.26+i*.0275+(.068 if j==0 and i==4 else 0),-.561+j*.026,.818),(.161 if j==0 and i==4 else .025,.024,.017),clay if i==0 and j==4 else (trim if i%5 else tea),.003)
ball('Mouse',(.313,-.509,.804),(.042,.064,.026),ceramic)
box('Sampler',(.666,-.51,.805),(.297,.226,.044),iron)
pads=[mat('Pad'+str(i),c,.42,0,.85) for i,c in enumerate(['ff956c','78ded3','ccb4ef','ffc16e'])]
for i in range(4):
 for j in range(4):box('Sampler pad',(.605+i*.048,-.58+j*.046,.83),(.042,.04,.014),pads[(i+j//2)%4],.005)
 cyl('Dial',(.549,-.579+i*.047,.841),.015,.031,ink)
box('Interface',(-.643,-.464,.824),(.25,.174,.081),clay)
for i in range(5):cyl('Gain',(-.728+i*.044,-.559,.825),.014,.022,iron,(pi/2,0,0))
path('Patch cable',[(-.736,-.569,.826),(-.72,-.666,.796),(-.47,-.761,.759),(-.378,-.766,.39),(-.493,-.76,.236),(-.782,-.78,.32),(-.877,-.768,.59),(-.869,-.564,.813)],.0042,ink)
cup(-.836,-.542,.783,1.14,tea);plant(.838,-.173,.782,.79,ceramic)
for z in [1.836,2.26]:
 box('Floating shelf',(0,-.142,z),(1.978,.276,.041),oak)
 for x in [-.813,.813]:box('Wall cleat',(x,-.038,z-.102),(.033,.042,.178),iron)
shelf(-.92,-.13,1.857,.65);stack(.11,-.123,1.858,5);plant(.718,-.164,1.857,.89,tea,True)
plant(-.762,-.173,2.281,1.19,clay,True);shelf(-.422,-.138,2.281,.873);stack(.652,-.13,2.281,4)
for i in range(6):
 poster(['score','Quiet','score','EmptyHall','score','Quiet'][i],-.77+i*.296,-.021,1.568+U(-.05,.033),.194,.248 if i%2==0 else .144,U(-.125,.095),False)
cyl('Base',(-.887,-.22,.796),.091,.028,iron)
for j,(a,b) in enumerate([((-.886,-.235,.805),(-.937,-.28,1.225)),((-.937,-.28,1.225),(-.711,-.402,1.447))]):
 for k in [-.014,.014]:rod('Lamp arm',Vector(a)+Vector((k,0,0)),Vector(b)+Vector((k,0,0)),.007,iron)
 ball('Pivot',b,(.028,.026,.029),brass)
lathe('Lamp shade',(-.69,-.422,1.414),[(.0,.054),(.046,.049),(.064,-.024),(.142,-.123),(.142,-.133),(.133,-.132),(.059,-.026),(.0,.041)],iron,(0,-.33,0))
ball('Bulb',(-.656,-.424,1.312),(.042,.047,.046),sunny)
light('Desk lamp',(-.635,-.425,1.261),19,(1,.47,.18),.084,typ='POINT')
for x in [-.257,.257]:
 for y in [-.216,.216]:rod('Chair leg',(x-.05,y-1.103,.02),(x*.78-.05,y*.78-1.103,.455),.018,iron)
box('Chair seat',(-.05,-1.103,.477),(.54,.485,.096),umber,.045)
for x in [-.268,.166]:rod('Chair back',(x,-1.286,.412),(x,-1.38,.971),.014,iron)
box('Chair back',(-.051,-1.374,.87),(.549,.069,.265),oak,.032,(.13,0,0))
grid('Hoodie',36,40,lambda u,v:(-.249+u*.324,-1.377+.089*cos(v*pi)+.014*sin(22*u+v*4),1.045-.53*abs(2*v-1)**1.65+.014*sin(18*u)),dark,.014)
for x in [-.185,.183]:
 rod('Headband arm',(x+.668,-.695,.797),(x*.55+.668,-.695,.87),.009,ink)
 ball('Ear cushion',(x*.502+.666,-.693,.827),(.036,.034,.049),ink)
path('Headphones',[(.568,-.689,.835),(.565,-.677,.942),(.663,-.668,.995),(.761,-.677,.942),(.759,-.689,.835)],.011,iron)

# Upright, keyboard and personal objects. The origin lies at the back of the piano.
group('05 • Piano',(1.877,.944,0),-90)
box('Back', (0,-.151,.663),(1.52,.304,1.181),ebony,.024)
for x in [-.726,.726]:
 box('Cheek',(x,-.312,.732),(.077,.56,.174),ebony,.017)
 box('Cornice',(x,-.157,1.022),(.048,.324,.455),ebony,.009)
 box('Post',(x,-.518,.374),(.072,.075,.611),ebony,.016)
 box('Shoe',(x,-.312,.096),(.11,.585,.108),ebony,.014)
 for y in [-.51,-.13]:cyl('Caster',(x,y,.043),.037,.066,brass,(0,pi/2,0))
box('Toe board',(0,-.303,.166),(1.412,.084,.186),ebony)
box('Lower inset',(0,-.31,.445),(1.343,.015,.323),iron)
for z in [.259,.618,.675,1.178,1.204]:
 box('Raised moulding',(0,-.312,z),(1.44,.041,.026),ebony)
box('Lid',(0,-.175,1.263),(1.565,.37,.044),ebony,.012)
box('Brass trim',(0,-.356,1.245),(1.505,.006,.003),brass,.001)
for x in [-.069,0,.069]:
 rod('Pedal arm',(x,-.337,.123),(x,-.466,.078),.009,brass);ball('Pedal',(x,-.463,.076),(.023,.057,.01),brass)
box('Keybed',(0,-.456,.691),(1.422,.324,.072),ebony,.009)
box('Felt strip',(0,-.392,.78),(1.322,.014,.018),felt,.002)
box('Front lip',(0,-.608,.728),(1.39,.022,.019),walnut,.003)
for x in [-.653,.653]:box('Key block',(x,-.492,.761),(.063,.233,.071),ebony,.008)
keys={};index=0
for midi in range(21,109):
 white=midi%12 in (0,2,4,5,7,9,11);x=-.6175+.02375*(index+(.5 if white else 0));index+=white
 key=box('K%03d'%midi,(x,-.493 if white else -.455,.75 if white else .775),(.02298,.206,.039) if white else (.0134,.116,.032),ivory if white else ink,.0017)
 keys[midi]=key
pivot=obj('Fallboard',None,(0,-.358,.82))
box('Lacquer cover',(0,-.128,0),(1.381,.256,.029),ebony,.008,parent=pivot)
box('Finger rail',(0,-.247,.006),(1.361,.016,.036),ebony,.006,parent=pivot)
box('Inlay',(0,-.255,.005),(1.326,.003,.003),brass,.001,parent=pivot)
for x in [-.512,.512]:box('Handle',(x,-.224,.02),(.097,.027,.012),brass,.005,parent=pivot)
photo('brand',(0,-.081,-.0155),.172,.034,.14,(pi/2,0,0),pivot,True,'d9af68')
for f,a in [(1,0),(449,0),(495,-1.544)]:kf(pivot,'rotation_euler',f,(a,0,0))
box('Music ledge',(0,-.407,.958),(.677,.097,.023),ebony,.006)
for i in [-1,1]:
 par=obj('Score page',None,(i*.094,-.408,1.092),(-.153,0,i*-.069))
 box('Paper',(0,0,0),(.185,.003,.247),paper,.001,parent=par);photo('score',(0,-.002,0),.183,.245,parent=par)
box('Bench',(0,-1.004,.487),(.743,.369,.105),umber,.044)
box('Bench frame',(0,-1.004,.413),(.713,.337,.058),ebony)
for x in [-.304,.304]:
 for y in [-1.135,-.883]:box('Bench leg',(x,y,.22),(.052,.055,.44),ebony)
 for y in [-1.082,-.952]:ball('Button',(x*.58,y,.539),(.01,.01,.003),walnut)
plant(-.612,-.143,1.285,.754,tea,True)
stack(.552,-.159,1.285,3,.206)
cyl('Candle',(.564,-.174,1.413),.051,.112,ceramic);cyl('Wax',(.564,-.174,1.47),.042,.004,sunny)
ball('Candlelight',(.564,-.174,1.485),(.006,.006,.016),sunny)
light('Warm edge',(.564,-.186,1.539),3.5,(1,.42,.128),.047,typ='POINT')
# Framed postcard and amber glass
card=obj('Postcard',None,(-.222,-.23,1.385),(-.20,-.063,.046))
box('Print stock',(0,0,0),(.268,.004,.186),paper,.002,parent=card)
photo('EmptyHall',(0,-.0022,.009),.251,.148,.09,parent=card)
photo('time',(.076,-.0026,-.077),.059,.012,0,parent=card,alpha=True,ink='573a26')
box('Stand',(-.222,-.228,1.296),(.18,.069,.023),walnut)
tint=mat('Amber crystal','ba7135',.12,.24,glass=.41)
box('Eau de parfum',(.036,-.279,1.341),(.094,.056,.112),tint,.012)
cyl('Nozzle',(.036,-.279,1.409),.018,.031,brass)
cyl('Perfume cap',(.036,-.279,1.434),.024,.032,ink)
box('Perfume label',(.036,-.3075,1.344),(.066,.001,.049),paper,.001)
photo('bottle',(.036,-.3082,1.345),.056,.012,0,alpha=True,ink='392a24')
# phone on a small angled stand
phone=obj('Phone',None,(.275,-.255,1.376),(-.355,0,-.12))
box('Leather case',(0,0,0),(.091,.013,.174),ink,.006,parent=phone)
photo('clock',(0,-.0068,0),.083,.161,.54,parent=phone)
box('Charging cradle',(.275,-.236,1.296),(.112,.122,.022),walnut)
path('Braided cable',[(.281,-.29,1.301),(.375,-.339,1.296),(.465,-.291,1.288),(.805,-.207,1.127),(.791,-.161,.621),(.865,-.141,.026)],.0027,iron)
poster('blue',.337,-.035,2.069,.584,.771,-.028)
poster('red',-.35,-.035,2.147,.49,.639,.036)
for i in range(3):poster(['Quiet','EmptyHall','EmptyHall'][i],-.603+i*.207,-.042,1.663+U(-.057,.032),.173,.126,U(-.092,.051),False)
# room notes hung above the bed
group('06 • Scrapbook',(-1.896,-1.2,0),90)
poster('blue',-.484,-.035,1.81,.551,.73,.04)
for i in range(3):
 for j in range(2):
  poster(pick(['Quiet','EmptyHall','EmptyHall','score']),.011+i*.26,-.036,1.58+j*.316+U(-.04,.05),.213,.169 if i!=1 else .261,U(-.125,.129),False)
path('Wire',[(-.933,-.08,2.39),(-.13,-.093,2.202),(.99,-.087,2.357)],.003,iron)
for i in range(13):
 x=-.933+i*.158;z=2.203+.177*(x-.02)**2
 rod('Flex',(x,-.092,z),(x,-.092,z-.042),.005,iron);ball('Fairy light',(x,-.092,z-.054),(.014,.014,.021),sunny)
 if i%4==0:light('String lamp',(x,-.11,z-.08),1.2,(1,.48,.15),.066,typ='POINT')
group('07 • Basin',(1.894,-1.502,0),-90)
tile=mat('Mist green tile','98aca2',.29)
box('Grout',(0,-.009,.858),(1.619,.021,1.688),trim)
for i in range(10):
 for j in range(10):box('Tile',(-.72+i*.16,-.026,.099+j*.16),(.157,.018,.157),tile,.002)
box('Vanity',(0,-.245,.431),(1.214,.469,.708),oak,.022)
for x in [-.297,.297]:
 box('Fluted panel',(x,-.488,.432),(.579,.026,.671),maple,.009)
 for i in range(19):box('Flute',(x-.269+.03*i,-.507,.435),(.016,.012,.649),oak,.005)
 box('Knob',(x*.228,-.535,.658),(.034,.04,.026),brass)
box('Terrazzo',(0,-.304,.799),(1.307,.591,.058),mat('Stone','dfd3bd',pattern='terrazzo'),.013)
lathe('Basin',(0,-.339,.829),[(0,0),(.129,0),(.182,.04),(.22,.116),(.219,.134),(.21,.137),(.198,.126),(.163,.058),(.115,.023),(0,.022)],ceramic,N=80)
cyl('Drain',(0,-.339,.854),.028,.003,steel)
path('Spout',[(0,-.104,.832),(0,-.104,1.112),(0,-.158,1.145),(0,-.276,1.135),(0,-.281,1.092)],.018,steel)
rod('Lever',(.027,-.105,.944),(.104,-.105,.985),.009,steel)
water=mat('Water','a5d4db',.13,.18,glass=.32,opacity=.54)
flow=cyl('Flow',(0,-.281,.973),.0087,.243,water)
for f,a in [(1,.0001),(182,.0001),(190,1),(232,1),(238,.0001)]:kf(flow,'scale',f,(a,a,a))
mirror=mat('Mirror','b9c7c7',.065,.95)
box('Frame',(0,-.068,1.558),(.812,.058,.857),walnut,.026)
box('Mirror',(0,-.1,1.558),(.763,.01,.805),mirror,.005)
box('Sconce',(0,-.116,2.063),(.691,.104,.06),brass);box('Diffuser',(0,-.145,2.037),(.655,.073,.043),sunny)
light('Vanity lamp',(0,-.2,2.01),24,(1,.615,.346),.58,(0,-.43,1.03))
plant(-.49,-.195,.828,.71,ceramic)
bottle(.317,-.233,.828,.191,.043,tea,iron);bottle(.481,-.185,.828,.247,.042,ceramic,brass);bottle(.528,-.327,.828,.149,.033,clay,ink)
cup(-.359,-.421,.828,1.08,tea)
for i in [-1,1]:
 rod('Toothbrush',(-.36,-.42,.854),(-.36+i*.047,-.42,1.043),.006,ceramic if i>0 else umber)
 box('Bristles',(-.36+i*.047,-.426,1.047),(.014,.018,.027),trim)
rod('Towel rail',(-.594,-.632,.765),(-.198,-.632,.765),.012,brass)
grid('Hand towel',27,24,lambda u,v:(-.536+.282*u,-.635+.017*sin(u*23)+.038*cos(v*pi),.796-.391*abs(2*v-1)**1.44+.009*cos(u*15)),sheet,.007)
group('08 • Entry',(0,-2.649,0),180)
box('Door',(.028,-.033,1.096),(.976,.061,2.191),bluewall,.012)
for x in [-.495,.552]:box('Doorframe',(x,-.064,1.124),(.061,.093,2.249),walnut)
box('Lintel',(.028,-.065,2.218),(1.1,.093,.068),walnut)
box('Nameplate',(.028,-.071,1.714),(.255,.015,.085),iron)
photo('tag',(.028,-.08,1.714),.213,.042,.05,alpha=True)
rod('Handle',(-.403,-.13,1.031),(-.251,-.13,1.031),.013,brass)
rod('Handle mount',(-.404,-.068,1.031),(-.404,-.134,1.031),.018,brass)
for j in range(2):
 x=-.902-j*.41;box('Hook',(x,-.079,1.78),(.036,.116,.063),brass)
 path('Tote strap',[(x-.119,-.124,1.496),(x,-.116,1.807),(x+.122,-.14,1.511)],.011,umber)
 box('Canvas bag',(x,-.135,1.317),(.33,.122,.431),dark if j else sheet,.049,(0,.084-j*.147,0))
for x in [-.773,-1.036]:
 ball('Sneaker',(x,-.324,.081),(.076,.156,.078),trim,(0,0,.17));ball('Sole',(x,-.324,.036),(.079,.162,.027),umber,(0,0,.17))
 for j in range(4):box('Lace',(x,-.325-.019*j,.156-.003*j),(.075,.008,.005),paper,.001)
group('09 • Dawn')
light('Sun',(-2.6,5.7,4.25),3.3,(1,.692,.414),.072,(0,0,.9),'SUN')
light('Sky fill',(0,2.89,2.02),218,(.69,.815,1),2.47,(0,-1.15,1.05))
light('Bounce',(-.574,-.44,2.674),39,(1,.811,.64),2.11,(.3,.475,.176))
light('Blue ambient',(.237,-2.337,2.401),38,(.741,.833,1),1.73,(-.4,1.34,1.27))
# Central bank of animation cues, shared with the realtime player.
def camera(n,eye,look,mm,focus=None,fstop=4):
 d=D.cameras.new(n);a=obj(n,d,eye,(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler());d.lens=mm;d.clip_start=.016;d.clip_end=75
 d.dof.use_dof=True;d.dof.aperture_fstop=fstop;d.dof.focus_distance=focus or (Vector(look)-Vector(eye)).length
 return a
exec((P/'src'/'detail.py').read_text(encoding='utf8'))
exec((P/'src'/'dawn.py').read_text(encoding='utf8'))
exec((P/'src'/'surfaces.py').read_text(encoding='utf8'))
group('10 • Lenses')
hero=camera('Room',(-.497,-2.389,1.319),(.044,.986,1.201),21,3.35,5.6)
camera('Piano',(.127,-.162,1.376),(1.513,.965,1.117),31,None,3.4)
camera('Morning',(-1.091,-1.857,.986),(.227,1.262,1.244),23,3.34,3.8)
camera('Water', (.981,-1.831,1.289),(1.609,-1.50,.974),51,.776,5.6)
camera('Sink',(.552,-.937,1.48),(1.57,-1.5,1.123),30,None,3.2)
camera('Letter',(.994,.905,1.497),(1.654,1.105,1.374),63,None,3.5)
camera('Window',(-.428,1.584,1.582),(-.531,5.6,1.398),30,6,6.3)
S.camera=hero
S.frame_set(538)
B.ops.file.pack_all()
S.render.use_persistent_data=True
def save():
 C.preferences.filepaths.save_version=0
 B.ops.wm.save_as_mainfile(filepath=str(P/'Morning.blend'),compress=True)
save()

