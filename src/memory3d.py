"""Seven seconds on the empty gallery. Run using .tools/bpyenv/Scripts/python.exe.
HALL_PREVIEW=24,78,135 generates fast proofs. The default builds the packed scene and
renders the whole sequence. HALL_LO and HALL_HI optionally bound a resume pass.
"""
from pathlib import Path
exec((Path(__file__).resolve().parent/'room.py').read_text(encoding='utf8').split("group('01 • Shell')")[0])
import time
from PIL import Image, ImageDraw, ImageFont, ImageOps
import numpy as np
A=P/'.tools'/'hall';A.mkdir(exist_ok=True,parents=True)
test=os.getenv('HALL_PREVIEW','')
def graphic(name,w,h,base):
 global im,pen
 im=Image.new('RGB',(w,h),base);pen=ImageDraw.Draw(im)
def label(x,y,s,font,size,col,anchor='mm'):
 pen.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/'+font,size),fill=col,anchor=anchor)
def finish(name):
 a=np.asarray(im).astype('float32');a+=np.random.default_rng(87).normal(0,4,(*a.shape[:2],1));Image.fromarray(np.clip(a,0,255).astype('uint8')).save(A/(name+'.png'))
def graphicmat(name):
 m=mat(name,'eee0cc',.64);nt=m.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=D.images.load(str(A/(name+'.png')),check_existing=True);nt.links.new(tex.outputs[0],nt.nodes['Principled BSDF'].inputs[0]);return m
graphic('note',1536,980,'#ffeed0')
red='#aa4738';blue='#253b50'
for k in range(6):pen.rectangle((71+66*k,75,120+66*k,132),outline=red,width=4)
for k in range(3):pen.line((1085,585+104*k,1453,585+104*k),fill='#b39275',width=3)
pen.line((1005,250,1005,853),fill='#be987b',width=3)
pen.rectangle((1200,65,1448,326),fill='#568780')
for i in range(12):
 for j in (65,326):pen.ellipse((1197+i*22,j-6,1209+i*22,j+6),fill='#ffeed0')
 for j in (1200,1448):pen.ellipse((j-6,67+i*22,j+6,79+i*22),fill='#ffeed0')
pen.ellipse((1250,101,1396,247),fill='#ffbb66')
for i in range(8):
 pen.line([(1221+x,211+i*8+16*sin(.029*x+.11*i)) for x in range(205)],fill='#ffe5b1',width=3)
label(1320,293,'SEPT.    09','GARA.TTF',28,'#ffecbc')
for r in (116,107,82):pen.ellipse((1164-r,296-r,1164+r,296+r),outline='#7e6556',width=3)
for j in range(4):pen.line([(1214+x,302+j*17+12*sin(.034*x)) for x in range(282)],'#7e6556',3)
label(1164,291,'09.21','GARA.TTF',44,'#715748')
label(733,100,'明  信  片','STSONG.TTF',43,red)
label(728,151,'P O S T   C A R D','GARA.TTF',21,red)
# Blue fountain pen strokes with uneven pressure and a sloping baseline.
def line(xs,ys):
 pts=[]
 for i in range(len(xs)-1):
  p=[(xs[max(0,min(len(xs)-1,i+j))],ys[max(0,min(len(xs)-1,i+j))]) for j in (-1,0,1,2)]
  for h in range(12):
   u=h/12; x,y=[.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3) for a,b,c,d in zip(*p)]
   pts.append((x+.17*(476-y),y-.053*(x-450)))
 for i in range(1,len(pts)):
  w=round(7+5*sin(pi*i/len(pts))+2*sin(.2*i))
  pen.line((pts[i-1],pts[i]),blue,w)
line([187,241,252,247,239],[363,313,318,419,533])
line([333,345,408,453,441,353,302,357,475],[364,325,290,322,377,479,532,521,523])
for y in (372,477):pen.ellipse((511+int(.17*(476-y)),y-12,534+int(.17*(476-y)),y+11),fill=blue)
line([579,642,703,677,616,663,712,679,609,557],[323,296,310,364,404,398,435,508,535,514])
line([867,817,766,767,803,866,903,900,866,827],[309,323,407,505,528,491,395,326,300,314])
line([155,346,586,838,891],[601,584,586,588,598])
for i,ch in enumerate('午后，风从走廊来。'):label(143+i*94,736-4*i+U(-8,8),ch,'STXINGKA.TTF',101,blue)
finish('Ink')
graphic('photo',1536,980,'#f8eed5');im.paste(ImageOps.fit(Image.open(P/'art'/'EmptyHall.png').convert('RGB'),(1440,840)),(48,41));label(771,927,'S E P T E M B E R     /     2 1','GARA.TTF',29,'#523b27');finish('Print')
graphic('tea',1200,450,'#f6e7c4')
for x in [300,895]:
 pen.ellipse((x-133,36,x+133,304),fill='#e8a150');pen.ellipse((x-114,54,x+114,282),outline='#fff1bb',width=4)
 for i in range(4):pen.arc((x-150,232+i*10,x+147,345+i*10),175,354,fill='#2c6153',width=4)
 label(x,165,'茶','STXINGKA.TTF',186,'#22483a');label(x,385,'桂 花 乌 龙','simkai.ttf',46,'#264538')
for x in (0,597,1197):
 for j in range(6):pen.line((x-104,100+j*39,x+104,100+j*39),'#928161',4)
finish('Tea')
cardback=graphicmat('Ink');cardface=graphicmat('Print');wrap=graphicmat('Tea')
# The open side of the corridor faces +Y. Everything in metres.
S.frame_end=168;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=2
S.view_settings.exposure=.49;bg.inputs[0].default_value=(.76,.79,1,1);bg.inputs[1].default_value=1.16
group('01 | Arcade')
tile=[mat('Sea glaze',c,.24,pattern='plaster') for c in '779e91 85a399 86aaa0 7ca599 93ab9b 90af9f'.split()]
floor=[mat('Limestone',c,.35,pattern='terrazzo') for c in 'ad9983 b2a08d ab9784 b4a08c'.split()]
grout=mat('Lime cement','958f7d',.76);ledge=mat('Honed edge','c8b390',.36,pattern='terrazzo')
frame=mat('Old lacquer','70442d',.34,pattern='wood');rail=mat('Oxidised enamel','41605a',.29,.27)
pane=mat('Deep glass','283938',.095,.62);shiny=mat('Reflections','4f5952',.13,.56)
box('Underfloor',(9,-1.08,-.052),(34,2.94,.074),grout,0)
box('Vault',(9,-1.08,3.19),(34,3.26,.21),wall)
box('Dado',(9,-2.526,.503),(34,.15,1.006),grout,0)
box('Balustrade',(9,.093,.39),(34,.208,.78),grout,0)
box('Plinth',(9,-2.417,.049),(34,.09,.098),ledge)
box('Base trim',(9,-.025,.049),(34,.071,.098),ledge)
for i in range(-14,44):
 for j in range(4):
  box('Floor',(i*.6+.3,-.309-j*.6,-.008),(.598,.598,.016),pick(floor),.0016)
def tiles(n,ys,z0,count):
 vs=[];fs=[];tags=[]
 for i in range(-46,146):
  for j in range(count):
   k=len(vs);x=(i+.5)*.18;z=z0+j*.18
   vs.extend([(x+a*.0885,ys+b*.008,z+c*.0885) for c in (-1,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]])
   fs.extend(tuple(k+l for l in f) for f in cube_faces);tags.extend([rng.randrange(6)]*6)
 a=mesh(n,vs,fs)
 for m in tile:a.materials.append(m)
 for poly,t in zip(a.polygons,tags):poly.material_index=t
 o=obj(n,a,(0,0,0));bv=o.modifiers.new('Glaze','BEVEL');bv.width=.0018;bv.segments=2;bv.harden_normals=True
tiles('Jade tiles',-.016,.17,4);tiles('Jade tiles',-2.444,.185,5)
for a in range(-3,9):
 x=a*3.12
 box('Lintel',(x+1.56,-1.08,2.982),(.23,3.11,.25),wall)
 box('Post',(x+1.56,.148,1.445),(.306,.341,2.89),wall)
 box('Rail cap',(x,.086,.782),(3.11,.264,.043),ledge)
 for z,r in [(1.116,.027),(.966,.012)]:rod('Rail',(x-1.55,.157,z),(x+1.55,.157,z),r,rail)
 for dx in (-.89,.89):
  rod('Baluster',(x+dx,.157,.8),(x+dx,.157,1.112),.019,rail)
  cyl('Foot',(x+dx,.157,.811),.047,.02,rail)
 box('Classroom pier',(x+1.41,-2.526,2.036),(.375,.165,2.112),wall)
 box('Masonry',(x,-2.53,2.966),(3.13,.183,.28),wall)
 box('Glazing',(x-.142,-2.525,1.91),(2.77,.022,1.87),pick([pane,shiny]),0)
 for i in range(5):
  tx=x-1.513+i*.688
  box('Mullion',(tx,-2.467,1.925),(.069,.095,1.851),frame)
  box('Beading',(tx,-2.414,1.925),(.036,.016,1.84),walnut)
 for z in (1.014,1.86,2.457,2.818):box('Crossbar',(x-.143,-2.465,z),(2.81,.085,.065),frame)
 box('Sill',(x-.146,-2.415,1.004),(2.86,.256,.044),frame)
 if a%2:
  cyl('Light base',(x,-1.23,3.05),.151,.067,iron)
  ball('Porcelain dome',(x,-1.23,3.017),(.131,.131,.071),ivory)
 if a%3==1:
  for dx in (-.521,.521):box('Door jamb',(x+dx,-2.348,1.231),(.084,.211,2.462),walnut)
  box('Door',(x,-2.337,1.21),(1.017,.11,2.41),frame)
  for z,h,m in [(.51,.701,walnut),(1.613,1.169,pane)]:
   box('Panel',(x,-2.275,z),(.799,.029,h),m)
  for z in (1.422,1.836):box('Glazing bar',(x,-2.247,z),(.849,.036,.033),frame)
  ball('Brass knob',(x-.361,-2.196,.912),(.038,.043,.038),brass)
box('Eaves',(9,.263,2.972),(34,.22,.248),wall)
# A pale stone ledge extends into the focus plane, with a bullnose lip.
box('Window desk',(0,-.118,.818),(2.84,.597,.067),ledge,.012)
box('Cove',(0,-.374,.777),(2.82,.048,.036),ledge,.009)
for x in (-1.13,.85):box('Corbel',(x,-.152,.711),(.09,.352,.105),wall,.012)
# Deep courtyard. A sunlit facade, fully modelled leaves and moving shadows.
group('02 | Courtyard')
across=mat('Far stucco','f6e0b9');deep=mat('Shadow blue','456667',.19,.33);bark=mat('Camphor bark','665039',pattern='plaster')
box('School',(12,11,1.2),(49,2,11),across)
for i in range(-5,15):
 for j in range(-1,2):
  x=i*2.86;z=j*3.045+1.37
  box('Far window',(x,9.967,z),(2.24,.122,1.968),deep)
  for k in (-1,0,1):box('Far divider',(x+.53*k,9.843,z),(.075,.128,2.08),trim)
  box('Far sill',(x,9.819,z-.95),(2.53,.29,.095),trim)
  box('Far bar',(x,9.84,z+.33),(2.29,.137,.084),trim)
box('Garden',(9,5,-3.78),(44,10,.21),greens[2])
fol=[mat('Backlit leaf',c,.54,0,.17) for c in '49612f 6d8a36 9eac44 b2ad3b 587934 99a54a d9ba57'.split()]
def tuft(p,n,r):
 vs=[];fs=[];ms=[]
 for i in range(n):
  a=U(0,6.283);l=U(.053,.128);s=Vector((U(-1,1),U(-1,1),U(-.72,.72)))*r
  v=Vector((l*cos(a),l*sin(a),U(-.078,.087)));w=Vector((-l*sin(a)*.34,l*cos(a)*.34,U(-.035,.034)))
  k=len(vs);vs.extend([s-v,s-.27*v+w,s+.5*v+.84*w,s+v,s+.46*v-.81*w,s-.23*v-w,s+Vector((0,0,.016))]);j=rng.randrange(7)
  for t in range(6):fs.append((k+6,k+(t+1)%6,k+t));ms.append(j)
 a=mesh('Leaf cluster',vs,fs)
 for m in fol:a.materials.append(m)
 a.polygons.foreach_set('material_index',np.array(ms,dtype=np.int32))
 o=obj('Foliage',a,p);ph=U(0,6)
 for f in range(0,180,12):
  t=f/24;kf(o,'rotation_euler',f,(.043*sin(2.1*t+ph),.039*cos(2.72*t+ph),.027*sin(t*1.54+ph)))
for x in (-6,-2.9,1.28,5.26,9.41,14.2,19,23):
 y=U(1.82,3.81)
 path('Camphor',[(x-.22,y,-4),(x+.15,y,.412),(x,y,1.856),(x+.45,y,4.616)],.164,bark)
 for i in range(13):
  a=i*2.4;r=U(.77,2.4);p=Vector((x,y,U(.01,2.64)));q=Vector((x+cos(a)*r,y+sin(a)*r*.56,p.z+U(.22,1.68)))
  path('Crown',[p,p.lerp(q,.56)+Vector((.03,0,.21)),q],U(.016,.048),bark)
  tuft(q,235,.781)
 for i in range(3):tuft((x+U(-1.3,1.3),y,-.49-i*.77),310,.971)
# The end of the arcade overlooks the far trees through an arched parapet.
box('Return wall',(24.85,-1.23,.41),(.21,2.95,.82),wall)
box('Return cap',(24.85,-1.23,.85),(.29,2.95,.074),ledge)
for i in range(9):tuft((U(26.8,29),U(-3.5,2.5),U(.74,3.33)),400,1.21)
for i in range(13):
 x=i*1.62-5.41
 tuft((x,U(.79,1.63),U(2.26,2.71)),142,.6)
light('September',(3,5,4),12.91,(1,.68,.332),.019,(.1,0,-.41),'SUN')
light('Courtyard fill',(0,2.8,3.5),525,(1,.82,.603),4.15,(0,-1,.82))
group('03 | Summer breeze')
sheer=mat('Batiste','fff6de',.72,0,.35,opacity=.50);hem=mat('Double seam','fff4d5',.58,0,.43,opacity=.74)
def drape(x,y,side,ph):
 def pts(u,v,t):
  w=sin(t*2.7+ph+1.61*u-v*2.65)
  a=u*30+ph+v*2.4+w*.69
  billow=(.34+.28*sin(2.02*t+ph+u*1.57-v*2.22))*(v**1.61)
  return (x+(u-.5)*(.822+v*.179)+v*v*(.199*w+.151),y+side*(.092*sin(a)+.021*sin(a*2.17)+billow+.075*sin(pi*v)),2.81-1.824*v+.67*billow**2+v*v*(.034*sin(a)+.123*w))
 res=78;nv=30
 o=grid('Sheer cotton',res,nv,lambda u,v:pts(u,v,0),sheer);o.visible_shadow=False
 o.data.materials.append(hem)
 for f in o.data.polygons:
  if f.index//res in (nv-2,) or f.index%res in (1,res-2):f.material_index=1
 o.shape_key_add(name='Warp');o.data.shape_keys.use_relative=False
 ts=[]
 for h in range(0,178,6):
  k=o.shape_key_add(name='Gust');k.interpolation='KEY_BSPLINE'
  k.data.foreach_set('co',np.asarray([pts(i/res,j/nv,h/24) for j in range(nv+1) for i in range(res+1)],dtype=np.float32).ravel())
  kf(o.data.shape_keys,'eval_time',h,k.frame)
for i,x in enumerate((-2.37,.819,7.1,13.2)):drape(x,-2.291,1,i*1.8)
drape(1.025,.046,-1,1.452)
rod('Curtain rod',(-1.5,.081,2.823),(1.52,.081,2.823),.016,rail)
group('04 | At the sill')
tea_liquid=mat('Honey oolong','bb6415',.16,0,.12,glass=.53)
glass=mat('Bottle glass','ffedc4',.069,0,0,glass=.96)
cap=mat('Brushed enamel','54705a',.27,.37);cap2=mat('Brushed champagne','d5aa54',.288,.49)
def drink(x,y,s,ma,angle):
 p=obj('Tea',None,(x,y,.8515),(0,0,angle));p.scale=(s,s,s)
 lathe('Glass bottle',(0,0,0),[(0,.003),(.025,.003),(.03,.0015),(.034,.006),(.034,.123),(.032,.131),(.02,.147),(.017,.156),(.017,.175),(.014,.174),(.014,.155),(.018,.145),(.029,.129),(.031,.122),(.031,.009),(0,.009)],glass,N=64,parent=p)
 lathe('Oolong',(0,0,0),[(0,.0091),(.0309,.0091),(.0309,.123),(.028,.13),(.021,.139),(0,.138)],tea_liquid,N=56,parent=p)
 for z,r,h in [(.156,.0186,.003),(.162,.021,.004),(.173,.021,.015)]:cyl('Lid',(0,0,z),r,h,ma,N=56,parent=p)
 for j in range(38):
  a=j*2*pi/38;cyl('Fluting',(.02091*cos(a),.02091*sin(a),.1725),.00058,.0102,ma,N=6,parent=p)
 o=grid('Tea label',64,1,lambda u,v:(.0342*sin(2*pi*(u-.25)),-.0342*cos(2*pi*(u-.25)),.041+.079*v),wrap,parent=p)
 ly=o.data.uv_layers.new()
 for l in o.data.loops:ly.data[l.index].uv=((l.vertex_index%65)/64,l.vertex_index//65)
 for i in range(61):
  a=U(-2.52,1.11);z=U(.012,.152)
  if .039<z<.121 or z>.13:continue
  r=U(.00026,.0014);ball('Condensation',(.0339*sin(a),-.0339*cos(a),z),(r,r,r*1.23),glass,parent=p)
drink(-.239,-.098,1.18,cap,-.44);drink(-.338,.003,1.23,cap2,.31)
tome=mat('Linen cover','2e5753',.64,pattern='fabric');ochre=mat('Clothbound','aa4f32',.61,pattern='fabric')
def book(x,y,z,w,h,d,ma,a,opened=False):
 p=obj('Volume',None,(x,y,z),(0,0,a))
 for i in (0,d-.003):box('Cover',(0,0,i+.0015),(w,h,.003),ma,.0012,parent=p)
 box('Spine',(-w*.5+.003,0,d*.5),(.009,h,d),ma,.003,parent=p)
 box('Leaves',(.0008,0,d*.5),(w-.009,h-.006,d-.006),paper,.001,parent=p)
 for i in range(15):
  z=U(.003,d-.003);box('Page edge',(.001,-h/2+.0029,z),(w-.01,.00035,.00021),ledge,0,parent=p)
 if opened:
  for side in [-1,1]:
   o=grid('Score',28,5,lambda u,v:((u-.5)*w*.48+side*w*.24,(v-.5)*(h-.008),d+.0009+.005*sin(pi*u)**.8),picture('score'),parent=p)
   layer=o.data.uv_layers.new()
   for l in o.data.loops:layer.data[l.index].uv=((l.vertex_index%29)/28,l.vertex_index//29)
  path('Bookmark',[(.0,.102,d+.001),(.0,-.094,d+.001),(.012,-.126,.011),(.026,-.158,-.019)],.0019,felt,parent=p)
book(.024,-.149,.8515,.326,.235,.028,tome,-.134)
book(.01,-.158,.8795,.313,.208,.019,ochre,.047,True)
# The card bends as it turns around its lower edge and trembles in the draught.
pivot=obj('Paper in the wind',None,(.012,-.142,.9047),(0,0,.037))
def curl(u,v,t,side):
 return ((u-.5)*.161,-v*.101,.00015*side+v*v*(.0014+.0034*sin(4.42*t+u*2.1)+.0023*cos(t*3.7-3.8*u))+.0011*(u-.56)**2)
for side,ma in ((1,cardface),(-1,cardback)):
 o=grid('Postcard',20,14,lambda u,v:curl(u,v,0,side),ma,parent=pivot)
 layer=o.data.uv_layers.new()
 for l in o.data.loops:
  u=(l.vertex_index%21)/20;v=(l.vertex_index//21)/14;layer.data[l.index].uv=(u,1-v if side==1 else v)
 o.shape_key_add(name='Flat');o.data.shape_keys.use_relative=False
 for h in range(0,181,6):
  k=o.shape_key_add(name='Flex');k.interpolation='KEY_BSPLINE';k.data.foreach_set('co',np.asarray([curl(i/20,j/14,h/24,side) for j in range(15) for i in range(21)],dtype=np.float32).ravel());kf(o.data.shape_keys,'eval_time',h,k.frame)
for f,a,y,z,r in [(1,.6,0,0,0),(64,.6,0,0,0),(76,8,0,0,1),(82,3,0,0,0),(90,19,0,.001,1),(98,54,.003,.004,-1),(107,103,.011,.013,-4),(116,121,.023,.021,-6),(127,111,.031,.014,-2),(140,119,.041,.024,3),(149,124,.052,.031,1),(157,127,.063,.042,5),(168,153,.091,.065,12)]:
 kf(pivot,'rotation_euler',f,(rad(-a),rad(r*.59),rad(r+4)))
 kf(pivot,'location',f,(.012+y*.12+.006*sin(4.4*f/24)*min(1,max(0,(f-100)/30)),-.142+y,.9047+z))
# Little windfall picked out against the tile and stone.
mats=[mat('Autumn',c,.56,0,.031) for c in ('bf7023','e6a831','c9aa4e','8d8333')]
for i in range(74):
 x=U(-4,12);y=U(-2.32,-.18);l=U(.047,.113)
 z=.003
 if i<8:x,y,z=pick([U(.202,.59),U(-.923,-.41)]),U(-.343,-.043),.854
 par=obj('September',None,(x,y,z),(0,0,U(-pi,pi)))
 grid('Fallen leaf',9,4,lambda u,v:(l*u,l*.244*(2*v-1)*sin(pi*u),l*(.071*sin(pi*u)+.029*(2*v-1)**2)),pick(mats),parent=par)
 path('Midrib',[(-.014,0,.001),(l*.5,0,.071*l+.0003),(l,0,.0002)],.00046,walnut,parent=par)
group('05 | Camera')
def camera(n,f0):
 d=D.cameras.new(n);o=obj(n,d,(0,0,0));d.dof.use_dof=True;d.dof.aperture_blades=9;d.clip_start=.016;d.clip_end=120
 S.timeline_markers.new(n,frame=f0).camera=o
 return o
wide=camera('Through the arcade',1);close=camera('Postcard',69)
def shot(c,f,p,q,l,stop,focus=None):
 v=Vector(q)-Vector(p);kf(c,'location',f,p);kf(c,'rotation_euler',f,v.to_track_quat('-Z','Y').to_euler());kf(c.data,'lens',f,l)
 kf(c.data.dof,'aperture_fstop',f,stop);kf(c.data.dof,'focus_distance',f,(Vector(focus or q)-Vector(p)).length)
shot(wide,1,(-5.43,-1.44,1.408),(4.69,-.853,1.254),26,4.5)
shot(wide,27,(-3.721,-1.393,1.347),(3.362,-.789,1.213),27,3.7,(.16,-.147,.98))
shot(wide,48,(-2.51,-1.264,1.274),(1.52,-.49,1.126),30,3.15,(.04,-.147,.98))
shot(wide,68,(-1.255,-.935,1.24),(.275,-.139,1.011),36,2.3,(-.103,-.13,.945))
shot(close,69,(-.402,-.825,1.208),(-.116,-.111,.951),45,3,(-.091,-.101,.942))
shot(close,84,(-.242,-.675,1.161),(-.076,-.118,.941),49,3.2,(-.039,-.152,.931))
shot(close,106,(-.132,-.529,1.087),(-.003,-.104,.958),56,4.2,(.008,-.111,.963))
shot(close,132,(-.061,-.471,1.049),(.012,-.087,.968),54,5.7,(.015,-.086,.971))
shot(close,168,(.054,-.417,1.031),(.016,-.039,.987),54,5.7,(.022,-.036,.995))
S.camera=wide
pr=C.preferences.addons['cycles'].preferences;pr.compute_device_type='OPTIX';pr.get_devices()
for dev in pr.devices:dev.use=dev.type=='OPTIX'
S.cycles.device='GPU';S.render.use_persistent_data=True;S.cycles.use_denoising=True;S.cycles.denoiser='OPTIX';S.cycles.adaptive_threshold=.06
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=97;S.render.filepath='//memory/'
S.render.resolution_x=int(os.getenv('HALL_W','896' if test else '1600'));S.render.resolution_y=int(S.render.resolution_x*9/16)
S.cycles.samples=int(os.getenv('HALL_SPP','6' if test else '12'))
if not test:
 S.frame_set(1);B.ops.file.pack_all();B.ops.wm.save_as_mainfile(filepath=str(P/'Memory.blend'),compress=True)
frames=[int(i) for i in test.split(',')] if test else range(int(os.getenv('HALL_LO','1')),int(os.getenv('HALL_HI','168'))+1)
if not test:
 S.frame_start=frames.start;S.frame_end=frames.stop-1;S.render.use_overwrite=bool(os.getenv('HALL_FORCE',''));S.render.use_placeholder=False
 S.render.filepath=str(P/'memory')+os.sep
 log=open(A/'progress.log','w',encoding='utf8');start=time.time()
 def report(scene,*args):
  log.write(f'{scene.frame_current}   {time.time()-start:.2f}s   {scene.camera.name}\n');log.flush()
 B.app.handlers.render_write.append(report)
 sys.stdout.flush();fd=os.dup(1)
 with open(os.devnull,'w') as null:
  os.dup2(null.fileno(),1)
  try:render_status=B.ops.render.render(animation=True)
  finally:os.dup2(fd,1);os.close(fd)
 B.app.handlers.render_write.remove(report);log.close()
 if 'FINISHED' not in render_status:raise RuntimeError(str(render_status))
 for frame in frames:
  with Image.open(P/'memory'/('%04d.jpg'%frame)) as imcheck:
   if imcheck.size!=(S.render.resolution_x,S.render.resolution_y):raise ValueError(f'Invalid frame {frame}')
   imcheck.verify()
 print('COMPLETE',frames.start,frames.stop-1,flush=True)
 frames=[]
for f in frames:
 out=(A if test else P/'memory')/('%04d.jpg'%f)
 if out.exists() and not test and not os.getenv('HALL_FORCE',''):continue
 t=time.time();S.frame_set(f);S.camera=wide if f<69 else close;S.render.filepath=str(out)
 sys.stdout.flush();fd=os.dup(1)
 with open(os.devnull,'w') as null:
  os.dup2(null.fileno(),1)
  try:B.ops.render.render(write_still=True)
  finally:os.dup2(fd,1);os.close(fd)
 print('DONE',f,round(time.time()-t,2),flush=True)

# Release the persistent OptiX scene before Blender shuts down in embedded Python.
S.render.use_persistent_data=False
B.ops.wm.read_factory_settings(use_empty=True)
