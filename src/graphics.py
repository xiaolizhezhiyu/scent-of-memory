from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import random,math
r=random.Random(119)
base=Path(__file__).resolve().parents[1]/'art'
def start(w,h,bg):
 global im,d
 im=Image.new('RGBA',(w,h),bg); d=ImageDraw.Draw(im)
def t(x,y,txt,n=25,color='#222629',font='consola.ttf',anchor='lt'):
 d.text((x,y),txt,font=ImageFont.truetype('C:/Windows/Fonts/'+font,n),fill=color,anchor=anchor)
def rect(x,y,w,h,c,b=0):
 d.rounded_rectangle((x,y,x+w,y+h),b,fill=c)
def circle(x,y,rx,ry,c):
 d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=c)
def save(name):im.save(base/(name+'.png'))
start(1440,900,'#1b2029')
rect(0,0,1440,55,'#343942')
t(28,16,'MORNING     /     06_17     /     arrangement      +',22,'#d4dbe5')
t(865,14,'  008. 03. 04      72.00      4/4        REC  ●',22,'#f5bd85')
palette=['#6fb8b0','#5e83ad','#ac7d90','#c09667','#b57357','#86b5bc','#527e91','#839873']
for j in range(39):
 x=212+j*31
 d.line((x,80,x,699),'#48535c' if j%4==0 else '#303640')
 if j%4==0:t(x,63,str(j+1),15,'#dde4eb')
for i,label in enumerate(['01   Room tone','02   Upright','03   Keys L','04   Pads','05   Voice','06   Piano R','07   Tape','08   Return']):
 y=89+i*75;c=palette[i];rect(5,y,194,71,'#323841');rect(5,y,7,71,c);t(22,y+9,label,17,'#f4f3ed');t(22,y+43,'M   S     ▬▬▬▬',14,c)
 for a in range(3):
  x=212+372*a+(i%3)*31;w=r.choice([184,248,307,340]);rect(x,y,w,68,c,4)
  if i in (1,2,5):
   for j in range(27):rect(x+4+r.randrange(w-28),y+r.randrange(3,15)*4,r.randint(4,23),3,'#203442')
  else:
   for j in range(1,w-1,2):
    v=abs(math.sin(j*.048))*r.randint(3,26)+2;d.line((x+j,y+34-v,x+j,y+34+v),'#263743',2)
rect(817,75,2,615,'#ffda99')
rect(0,701,1440,196,'#2c333b')
for j in range(20):
 x=j*72;rect(x+6,712,64,14,palette[j%8])
 for k in range(2):
  circle(x+22+k*26,753,10,10,'#151a1a');rect(x+21+k*26,744,2,9,'#f4d5b6')
 rect(x+20,778,4,98,'#181f25');rect(x+9,r.randrange(780,853),26,13,'#a2a3a6',3);rect(x+45,789,9,85,'#192324');v=r.randint(13,82);rect(x+45,874-v,9,v,'#90c5a6')
save('session')
start(700,980,'#efdfbe')
ink='#393c38'
t(70,77,'Prélude',70,ink,'GARAIT.TTF')
t(75,170,'op. 06     /     andante, con moto',18)
t(620,127,'I.',28,ink,'GARA.TTF','rt')
for i in range(5):
 y=247+i*142
 for s in (0,54):
  for j in range(5):rect(70,y+j*7+s,554,1,ink)
  for j in range(4):rect(70+j*184,y+s,1,28,ink)
  for j in range(15):
   x=99+j*35;v=y+s+r.randint(0,9)*3.5
   circle(x,v,6,4,ink);rect(x+5,v-24,1,24,ink)
   if r.random()<.3:circle(x,v-7,6,4,ink)
 t(80,y+90,r.choice(['p        legato','mp              cresc.','pp          dolce']),20,ink,'GARAIT.TTF')
save('score')
start(800,1060,'#e9dec6')
t(55,55,'Blue Hour',132,'#17303b','BASKVILL.TTF')
t(60,196,'NO.  07    /    AFTER THE LAST TRAIN',25,'#193446')
rect(53,255,694,681,'#315567')
circle(500,467,147,147,'#f09a63')
for i in range(22):
 y=559+i*17
 pts=[(x,y+math.sin(0.018*x+i*.19)*12+math.cos(x*.009)*23) for x in range(53,748)]
 d.line(pts,'#cfccb2',3)
for i in [0,1,2]:
 x=190+i*35;d.line((x,562,x+124,873),'#182f3c',15)
t(54,970,'STEREO    /    33 ⅓ RPM',24,'#203747')
t(747,970,'夜 航',31,'#203747','msyh.ttc','rt');save('blue')
start(760,1000,'#b34227')
t(52,50,'MOTION',133,'#f3dfb3','GARABD.TTF')
t(57,191,'LIVE    AT    STUDIO   4     /     VOL. 03',23,'#fbebcb')
for i in range(30):
 d.arc((65+i*10,282,682-i*10,889),25,305,fill='#222834',width=6)
t(59,914,'FRI    18 : 30               PIANO SOLO',26,'#fce4c0')
save('red')
start(510,800,'#182532')
t(255,130,'06:17',118,'#f5e9da','segoeuil.ttf','mt')
t(255,274,'09    /    21       SAT',25,'#f7e5b4','consola.ttf','mt')
for i in range(85):
 x=8+i*6; a=70*abs(math.sin(i/17))*r.random();rect(x,590-a,2,2*a,'#d88b50')
save('clock')
for file,txt in [('scent','记 忆 嗅 觉'),('time','12 : 30'),('note','午后，风从走廊来。'),('motif','还 记 得 那 阵 风 吗'),('stamp','九 月  /  晴'),('brand','A  S  T  R  A'),('bottle','MATIN'),('tag','ROOM   317')]:
 start(1600,300,(0,0,0,0));t(800,144,txt,157 if file not in ('motif','note') else 123,'#fff4dd','STSONG.TTF' if file not in ('brand','time','bottle','tag') else 'BASKVILL.TTF','mm');save(file)

