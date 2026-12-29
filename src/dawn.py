# Final set dressing. Morning light is localized rather than flat ambient light.
group('16 • Windowsill')
sky.data.materials[0]=picture('Quiet',1.47);sky.name='Quiet';sky.location=(.09,12,1.12);sky.scale=(.738,1,.742)
for item in D.objects:
 if item.name.startswith(('Curved leaf','Camphor branch','Broad bough','New growth','Twig')) and item.parent and item.parent.name.startswith(('02','15')) and item.type=='MESH':
  pass
# Layer of books with a record sleeve, basket and pocket radio, to one side of the walkable reveal
for x in [.821,1.466]:box('Case divider',(x,2.387,.414),(.024,.365,.80),oak)
for z in [.072,.429,.802]:box('Low bookcase',(1.142,2.387,z),(.68,.374,.033),oak)
box('Bookcase back',(1.141,2.545,.424),(.656,.024,.724),walnut)
shelf(.838,2.313,.089,.246);stack(1.27,2.32,.089,6,.253);shelf(.862,2.329,.446,.363)
box('Radio',(1.347,2.327,.54),(.197,.157,.181),umber,.014)
for i in range(17):box('Radio vent',(1.264+i*.0102,2.245,.553),(.004,.009,.101),iron,.001)
for x in [1.317,1.381]:cyl('Tuner',(x,2.234,.483),.013,.024,brass,(pi/2,0,0))
# Small lamp in a milk-glass shade with a thin golden foot
cyl('Lamp collar',(-.506,2.482,.899),.065,.022,brass)
lathe('Frosted glass',(-.506,2.482,.909),[(0,0),(.044,0),(.061,.033),(.051,.109),(.025,.143),(.008,.15),(0,.15)],mat('Milk glass','ffc07a',.44,0,2.5))
light('Window practical',(-.487,2.407,1.015),3.9,(1,.415,.116),.083,typ='POINT')
cyl('Bottle foot',(.444,2.507,.902),.042,.026,iron)
lathe('Thermos',(.444,2.507,.908),[(0,0),(.041,.002),(.042,.145),(.035,.163),(.028,.166),(.028,.18),(0,.18)],steel)
cyl('Bottle screw',(.444,2.507,1.101),.033,.036,ink)
path('Cap loop',[(.437,2.511,1.115),(.459,2.51,1.146),(.494,2.51,1.119),(.473,2.51,1.097)],.005,iron)
stack(-.198,2.514,.887,2,.222)
group('17 • Marginalia',(-1.897,1.125,0),90)
# Dress the writing wall, grids of pinned notes mixed with instant photos
for i in range(11):
 x=-.927+.175*i;z=1.714+U(-.029,.037)
 a=U(-.13,.13);p=obj('Paper scrap',None,(x,-.063,z),(0,a,0))
 ma=pick([sheet,saffron,trim,paper]);w=U(.116,.165);h=U(.116,.171)
 box('Draft',(0,0,0),(w,.0016,h),ma,.0005,parent=p)
 for j in range(rng.randint(3,8)):
  l=U(.32,.84)*w
  box('Pencil',(-.41*w+l/2,-.0015,h*.3-j*h*.079),(l,.00045,.0012),walnut,0,parent=p)
 ball('Pin',(0,-.004,h*.436),(.004,.004,.004),pick([clay,brass,iron]),parent=p)
for i in [-1,1]:poster(pick(['EmptyHall','EmptyHall']),i*.847,-.045,1.208,.165,.123,i*.112,False)
# More texture on desk, notepads, worn analogue box, patch leads
for i in range(3):
 x=-.845+i*.119
 box('Tape case',(x,-.336,.843),(.101,.025,.123),pick(books),.005,(.091,.03,0))
 for j in range(2):box('Cassette band',(x,-.35,.857-j*.017),(.084,.002,.009),trim,.0004)
for i in range(4):
 q=U(-.55,.5)
 path('Wire loop',[(q,-.095,.805),(q+.108,-.061,.789),(q+.146,-.091,.794),(q+.108,-.195,.791)],.002,ink)
# Pinboard memorabilia on the piano side and hand pinned photographs near bed.
group('18 • Memorabilia',(1.876,.944,0),-90)
for x,z,w,h,a,tex in [(-.882,1.978,.263,.353,.033,'score'),(-.912,1.711,.213,.143,-.093,'Quiet'),(-.876,2.324,.226,.17,-.04,'EmptyHall'),(.82,1.798,.271,.372,.032,'score'),(.952,2.119,.232,.158,.049,'EmptyHall'),(.21,1.584,.131,.092,.046,'EmptyHall')]:
 poster(tex,x,-.028,z,w,h,a,False)
for x in [-.69,.708]:
 for j in range(2):box('Memo',(x+.074*j,-.049,1.491+.096*j),(.102,.002,.098),saffron if j==1 else paper,.0008,(0,.066,0))
# Darken the shiny surface and reduce density of bubbles.
for o in D.objects:
 if o.name.startswith('Bead'):o.scale*=.68
 if o.name.startswith('Bubble'):o.scale*=.58
 if o.name.startswith('Lamp shade'):o.rotation_euler.y=-.52
 if o.name=='Bulb':o.location=(-.621,-.424,1.296)
 if o.name=='Desk lamp':o.location=(-.615,-.432,1.255)
 if o.name.startswith('Woven medallion'):o.hide_render=True
 if o.name.startswith('Impact rings'):o.data.materials[0]=mat('Ripples','d7e8e9',.126,0,glass=.83,opacity=.61)
D.lights['Sun'].energy=.51;D.lights['Sun'].color=(1,.571,.33);D.lights['Sun'].angle=.175
D.lights['Sky fill'].color=(.373,.549,1);D.lights['Sky fill'].energy=80
D.lights['Bounce'].energy=7;D.lights['Blue ambient'].energy=6.1;D.lights['Blue ambient'].color=(.493,.645,1)
D.lights['Desk lamp'].energy=31;D.lights['Desk lamp'].color=(1,.422,.125);D.lights['Under shelf'].energy=6.5
D.lights['Vanity lamp'].energy=17;D.lights['Vanity lamp'].color=(1,.523,.25)
D.lights['Warm edge'].energy=6
W.node_tree.nodes.get('Background').inputs[1].default_value=.27
S.view_settings.exposure=-.21
group('19 • Soft fill')
light('Amber reflection',(-1.284,-.126,1.134),4,(1,.439,.174),.341,(-1.632,.543,1.372))
light('Window return',(-.704,2.106,1.974),13,(.365,.54,1),1.21,(1.574,.619,1.3))
light('Bed spill',(-1.636,-.543,1.578),3.4,(1,.53,.254),.78,(-1.023,-1.755,.578))
light('Eyelight',(.125,.692,1.697),6.8,(1,.612,.382),.86,(1.513,1.201,1.042))

