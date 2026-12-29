# Secondary dressing and animated details
group('11 • After hours',(1.879,.944,0),-90)
# Set of miniature camera, woven strap and film cassette on book stack
for x in [-.68,.68]:
 for z in [.378,.526,.663]:
  box('Gilt pin',(x,-.322,z),(.006,.006,.084),brass,.001)
for x in [-.674,.674]:
 for y in [-.45,-.545]:cyl('Fastener',(x,y,.8),.005,.002,brass)
for x in [-.611,-.29,.295,.61]:
 cyl('Hinge barrel',(x,-.341,1.24),.005,.132,brass,(0,pi/2,0))
for x in [-.311,.311]:
 for y in [-1.138,-.878]:
  cyl('Bench ferrule',(x,y,.037),.033,.06,brass)
for i in range(6):
 for j in range(3):ball('Tuft',(-.275+.11*i,-1.12+.114*j,.538),(.008,.008,.0035),walnut)
# Fine oxide-printed paper, punched holes, circumferential glass ridges
for i in range(18):
 z=1.45-i*.00162;cyl('Cap braid',(.036,-.279,z),.0244,.00055,brass if i in (2,15) else iron,N=40)
for i in range(9):box('Embossed bar',(.009+i*.0068,-.30825,1.33),(.003,.00025,.003),brass,.0001)
for i in range(4):
 x=-.654+i*.343;box('Brass corner',(x,-.355,1.254),(.073,.01,.006),brass,.002)
for x in [-.691,.691]:
 for z in [.217,.319,.578]:cyl('Stud',(x,-.333,z),.006,.004,brass,(pi/2,0,0))
# A tab on a score
box('Bookmark',(.131,-.4,1.219),(.037,.006,.026),saffron,.001,(0,-.09,.018))
group('12 • Writer',(-1.897,1.125,0),90)
for i in range(3):
 z=.782+.002*i;a=.17-i*.13
 box('Lead sheet',(.194,-.636,z+.021),(.214,.153,.001),paper,.00035,(0,0,a))
 photo('score',(.194,-.636,z+.0216),.207,.149,0,(-pi/2,0,a))
rod('Fineliner',(.123,-.665,.817),(.256,-.599,.817),.004,ink)
rod('Nib',(.112,-.67,.817),(.123,-.665,.817),.002,brass)
# Slatted small form factor computer below desktop
box('Tower',(.644,-.363,.326),(.273,.511,.55),ink,.021)
for i in range(20):box('Front slat',(.521+.013*i,-.623,.327),(.007,.017,.506),walnut,.003)
for i in range(2):
 cyl('Power',(.594+i*.039,-.636,.53),.012,.007,iron,(pi/2,0,0))
 cyl('LED',(.594+i*.039,-.64,.53),.004,.002,cyan,(pi/2,0,0))
for i in range(4):
 dx=.03*i
 path('Patch lead',[(.59+dx,-.189,.43),(.567+dx,-.101,.659),(.27+dx,-.054,.74),(.014+dx,-.044,.857),(.003+dx,-.143,1.098)],.0038,ink)
for a in range(4):
 x=-.042+a*.039
 cyl('Reel',(x,-.188,2.337),.018,.107,iron)
 cyl('Leader',(x,-.188,2.362),.0186,.018,saffron)
# A compact film camera
box('Camera leatherette',(.357,-.163,1.915),(.178,.081,.107),ink,.012)
box('Camera top plate',(.357,-.163,1.967),(.18,.084,.024),steel)
box('Pentaprism',(.356,-.153,1.986),(.072,.071,.033),iron,.009)
cyl('Advance',(.292,-.159,1.982),.019,.017,iron)
for i,r in enumerate([.052,.05,.049,.046,.044,.045,.042,.038,.032]):
 cyl('Focus ring',(.358,-.208-i*.009,1.917),r,.011,steel if i in [0,4,7] else ink,(pi/2,0,0))
ball('Optic',(.358,-.292,1.917),(.029,.009,.029),mat('Optical glass','1a323e',.077,.52))
group('13 • Listening nook',(1.89,-.28,0),-90)
box('Record crate',(0,-.193,.263),(.635,.367,.465),walnut)
box('Crate shadow',(0,-.392,.245),(.589,.036,.362),ink)
shelf(-.267,-.381,.085,.48)
box('Player',(0,-.203,.51),(.575,.338,.064),oak,.012)
for z,r,m in [(.548,.154,iron),(.558,.146,ink),(.56,.044,clay),(.563,.005,brass)]:cyl('Vinyl',(-.056,-.202,z),r,.005 if z>.549 else .017,m,N=72)
for i in range(7):cyl('Groove',(-.056,-.202,.561+i*.0001),.141-.013*i,.00024,iron if i%2 else ink,N=72,b=.00005)
cyl('Label',(-.056,-.202,.566),.045,.004,saffron)
cyl('Spindle',(-.056,-.202,.572),.004,.016,steel)
cyl('Arm base',(.192,-.098,.564),.033,.054,iron)
path('Tonearm',[(.211,-.065,.59),(.19,-.099,.589),(.113,-.234,.587),(.052,-.263,.586)],.005,steel)
box('Cartridge',(.05,-.264,.579),(.041,.023,.021),ink)
poster('red',-.023,-.028,.975,.397,.417,.034)
group('14 • Running water',(1.894,-1.502,0),-90)
flow.hide_render=True;flow.hide_viewport=True
water2=mat('Water IOR 1.333','edfbff',.048,0,glass=.972)
bs=water2.node_tree.nodes.get('Principled BSDF');bs.inputs['IOR'].default_value=1.333
spray=mat('Microfoam','e8fcff',.21,.15,glass=.32)
jet=obj('Tap',None,(0,-.281,1.094))
for f,s in [(1,.00001),(181,.00001),(189,1),(234,1),(240,.00001)]:kf(jet,'scale',f,(s,s,s))
def stream(u,v,ph):
 a=u*2*pi;r=.0107*(1+v*4.7)**(-.25)*(1+.085*sin(77*v+ph+a*4)+.059*cos(a*7-64*v+ph*2)+.042*sin(v*122+ph*3))
 return (r*cos(a)+.001*sin(v*28+ph)*v,r*sin(a)-.007*v+.0013*cos(v*19+ph)*v,-.241*v)
o=grid('Stream',26,104,lambda u,v:stream(u,v,0),water2,0,jet)
def morph(o,fun,nx,ny):
 o.shape_key_add(name='Basis')
 for j in range(3):
  shape=o.shape_key_add(name='Ripple'+str(j))
  for i,pt in enumerate(shape.data):pt.co=fun((i%(nx+1))/nx,(i//(nx+1))/ny,(j+1)*pi*.5)
  for f in range(179,244,2):kf(shape,'value',f,1. if (f-179)//2%4==j else 0.)
morph(o,stream,26,104)
def ripples(u,v,ph):
 a=u*2*pi;r=.002+.107*v
 return (cos(a)*r,sin(a)*r-.009-v*v*.043,-.231+.0018*sin(47*v-ph*2)*(1-v)**1.3+.0022*(1-v)**3*cos(4*a+25*v+ph))
o=grid('Impact rings',48,42,lambda u,v:ripples(u,v,0),water2,0,jet);morph(o,ripples,48,42)
for i in range(58):
 a=U(0,2*pi);r=U(.014,.096);h=U(.005,.056);sz=U(.00055,.0024)
 drop=ball('Droplet',(0,0,-.224),(sz,sz,sz*1.27),spray if i%3==0 else water2,parent=jet)
 for f in range(178,246,2):
  v=((f+3*i)%(10+2*(i%4)))/(10+2*(i%4));kf(drop,'location',f,(r*v*cos(a),r*v*sin(a)-.006,-.23+4*h*v*(1-v)))
for i in range(86):
 a=U(0,2*pi);r=U(.012,.038);sz=U(.00045,.0028)
 ball('Bubble',(r*cos(a),r*sin(a)-.009,-.229+U(0,.003)),(sz,sz,sz*.84),spray,parent=jet)
for i in range(42):
 a=U(0,2*pi);z=U(.067,.119);r=.162+(z-.058)*.52
 ball('Bead',(r*cos(a),-.339+r*sin(a),.829+z),(.0019,.0021,U(.0016,.0038)),water2)
for i in range(7):cyl('Aerator',(0,-.281,1.102-i*.002),.0186,.0009,iron if i%2 else steel)
cyl('Drain trim',(0,-.339,.854),.031,.002,iron)
for i in range(7):cyl('Drain hole',(.019*cos(i*.897),-.339+.019*sin(i*.897),.856),.003,.001,ink)
# Embroidered stripes on the towel
for j in range(4):
 grid('Towel detail',32,1,lambda u,v:(-.536+.282*u,-.636+.017*sin(u*23)+.038*cos((.921+j*.017+.006*v)*pi),.796-.391*abs(2*(.921+j*.017+.006*v)-1)**1.44+.009*cos(u*15)),tea,.0015)
group('15 • Filtered daylight')
# Irregular clusters rather than straight sprigs, some high, some in soft focus
for k in range(7):
 s=(-1)**k
 start=Vector((s*3.47,3.31+.29*k,3.7-.091*k));end=Vector((s*U(.39,1.53),3.72+.22*k,U(2.29,3.1)))
 mid=start.lerp(end,.57)+Vector((.023,.132,-.2))
 path('Broad bough',[start,mid,end],.023,walnut)
 for i in range(11):
  q=mid.lerp(end,i/11);t=q+Vector((U(-.37,.29),U(-.41,.32),U(-.34,.33)))
  path('New growth',[q,q.lerp(t,.6)+Vector((.014,.012,.029)),t],.004,walnut)
  for j in range(7):
   b=q.lerp(t,.15+j*.14);a=U(0,6.28);leaf(b,a,U(.074,.172),U(-.138,.064),pick(greens))
# Standby lamp and warm under-shelf task light
box('Strip housing',(-1.69,1.098,1.808),(.021,1.828,.014),iron)
box('Strip',(-1.69,1.098,1.799),(.013,1.806,.004),sunny)
l=light('Under shelf',(-1.683,1.082,1.785),8.4,(1,.485,.205),1.61,(-1.63,1.08,1.12));l.data.shape='RECTANGLE';l.data.size=.065;l.data.size_y=1.61
# Camera side of window receives cool sky; directional light skims the covers.
D.lights['Sky fill'].energy=95;D.lights['Sky fill'].color=(.54,.708,1)
D.lights['Sun'].energy=5.5;D.lights['Sun'].color=(1,.625,.30)
D.objects['Sun'].rotation_euler=Vector((.52,-1,-.398)).to_track_quat('-Z','Y').to_euler()
D.lights['Bounce'].energy=13;D.lights['Blue ambient'].energy=15
D.lights['Desk lamp'].energy=25;D.lights['Warm edge'].energy=4.2
S.view_settings.exposure=-.22;S.view_settings.look='AgX - Medium High Contrast'
W.node_tree.nodes.get('Background').inputs[1].default_value=.37
S.cycles.transparent_max_bounces=12;S.cycles.pixel_filter_type='BLACKMAN_HARRIS';S.cycles.filter_width=1.65
S.render.image_settings.color_depth='8'

