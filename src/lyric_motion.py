"""Room 317: timed lyric typography. Source is the local, line-timed LRC.
All independent cuts are composited BEFORE this pass. Units are 1440p pixels.
"""
from pathlib import Path
import re, json, math, random, itertools, hashlib
import numpy as np
from glyphs317 import HEADER,form,bitmap
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'.tools/sequenceCine'
D.mkdir(exist_ok=True,parents=True)
rng=random.Random(317708)
timing=ROOT/'local/timing.lrc'
if not timing.exists():raise SystemExit('Optional lyric pass: provide a licensed, line-timed local/timing.lrc first.')
raw=timing.read_text('utf-8-sig')
allrows=[(60*int(m[1])+float(m[2]),m[3].strip()) for m in re.finditer(r'^\[(\d+):([\d.]+)\](.+)',raw,re.M)]
rows=[(t,s) for t,s in allrows if 7<t<205]
assert len(rows)==74 and rows[0][0]==7.62 and rows[-1][0]==197.79
from vocal_timeline import reconcile,BREAKS,ENDS,RINGS
original_rows=rows
rows=reconcile(rows)
splits=BREAKS
# Screen positions per composition. Text never occupies the letterbox.
layouts={
 0:(1280,1134,80),1:(1780,1078,74),2:(1250,1163,79),
 3:(1280,544,73),4:(1280,1156,73),5:(804,475,94),
 6:(1280,1135,73),7:(1280,1135,73),8:(1280,1135,81),
 9:(1660,413,77),10:(1885,567,70),11:(1885,567,70),
 12:(1280,1156,73),13:(1280,1156,73),14:(1280,1156,73),15:(1280,1156,73),
 16:(476,643,67),17:(461,643,67),18:(469,631,58),
 19:(1280,1155,73),20:(1280,1155,73),21:(1660,565,76),
 22:(1883,601,87),23:(1570,1089,74),24:(1280,1136,81),25:(1895,547,72),
 26:(1280,1118,85),27:(1280,1118,85),28:(1280,1112,74),
 29:(1280,1137,74),30:(1280,1125,74),31:(1280,1148,73),32:(1280,1148,73),
 33:(1280,1148,75),34:(1655,562,75),35:(1280,1148,75),36:(1280,1148,75),
 37:(1280,1132,79),38:(1280,1132,76),39:(1280,1132,76),
 40:(1280,368,74),41:(1280,368,74),42:(1280,368,74),43:(1280,368,76),
 44:(1280,1142,71),45:(1280,1142,71),46:(1280,1142,71),47:(1492,977,100),
 48:(1280,1134,72),49:(523,581,66),50:(1280,1134,71),
 51:(1280,1134,74),52:(1280,1134,76),53:(1280,1144,80),54:(1553,1070,75),
 55:(1280,1134,81),56:(1895,547,71),57:(1280,1142,74),58:(1280,1142,74),
 59:(1280,1110,82),60:(1280,1140,76),61:(1280,1140,73),62:(1280,1140,73),
 63:(1280,1140,74),64:(1280,360,71),65:(1280,360,82),
 66:(1320,982,90),67:(1300,1086,79),68:(1300,1086,79),
 69:(1280,1140,72),70:(1280,1140,77),71:(1280,521,78),72:(1280,521,85),73:(2015,473,122)
}
hot={0:2,1:2,2:2,3:2,4:3,5:2,7:2,9:3,11:3,12:2,13:2,15:2,16:2,17:3,18:0,20:2,21:2,23:2,24:3,28:4,30:2,31:2,32:2,35:4,36:3,38:2,40:2,41:2,42:2,44:2,45:3,47:2,48:1,49:2,50:6,51:2,52:2,54:2,55:3,58:2,59:2,60:2,61:2,63:2,64:2,65:3,66:2,67:1,69:4,71:2,73:3}
warm='FFE0A5';paper='FFF8E8';ice='BCE6F0';dusk='FFD0AA';red='FF8773'
events=[];pages=[]
def tm(t):
 n=max(0,round(t*100));return f'{n//360000}:{n//6000%60:02}:{n//100%60:02}.{n%100:02}'
def bgr(rgb):return ''.join(reversed(re.findall('..',rgb)))
def color(c):return r'\1c&H'+bgr(c)+'&'
def ev(layer,a,b,tag,path):
 if b-a<.025 or not path:return
 events.append(r'Dialogue: %d,%s,%s,P,,0,0,0,,{\an7\p4%s}%s'%(layer,tm(a),tm(b),tag,path))
def motion(x0,y0,x,y,t1,t2):
 return r'\move(%.2f,%.2f,%.2f,%.2f,%d,%d)'%(x0,y0,x,y,t1,t2)
def dot(r):
 z=round(r*8)
 return f'm {-z} 0 b {-z} {-z} {z} {-z} {z} 0 b {z} {z} {-z} {z} {-z} 0'
def spray(txt,face,size,x,y,a,b,hue,heavy=False,leaves=False):
 mask,(dx,dy)=bitmap(txt,face,size)
 h,w=mask.size[1],mask.size[0]
 yy,xx=np.nonzero(np.array(mask).reshape(h,w)>132)
 if len(xx)==0:return
 # Motes peel off the actual ink, travelling toward the window.
 for j in range(25 if heavy else 6):
  k=rng.randrange(len(xx));px=x+dx+xx[k];py=y+dy+yy[k]
  end=b+rng.uniform(.015,.23 if heavy else .08)
  start=max(a+.04,b-rng.uniform(.29,1.32 if heavy else .75))
  d=end-start
  vx=rng.uniform(32,231)*(d+.1);vy=rng.uniform(-149,19)*d
  if leaves:vy=abs(vy)+48
  ev(5,start,end,motion(px,py,px+vx,py+vy,0,d*1000)+color(hue)+r'\alpha&H34&\blur0.9\fad(80,%d)'%int(d*735),dot(rng.uniform(1.08,3.85 if heavy else 2.6)))
def ripple(x,y,t,b,c):
 for i in range(2):
  a=t+i*.135;stop=min(b+.16,a+.94);span=(stop-a)*1000
  if span<130:continue
  path='m -400 0 b -400 -221 -221 -400 0 -400 b 221 -400 400 -221 400 0 b 400 221 221 400 0 400 b -221 400 -400 221 -400 0'
  ev(2,a,stop,r'\pos(%d,%d)\org(%d,%d)\1a&HFF&\3c&H%s&\3a&H43&\bord1.8\blur0.7\fscx64\fscy64\t(0,%d,0.72,\fscx270\fscy270\3a&HFF&)'%(x,y,x,y,bgr(c),span),path)
def draw(i,j,start,end,txt,origoff):
 x,y,size=layouts[i];dur=end-start
 title=i in (22,53) and j==1
 card=i in (24,55) and j==1
 bell=i in (25,56) and j==2
 final=i==73
 if title:x,y,size=(1830,735,158) if i==22 else (1420,1060,176)
 if card:x,y,size=1390,1030,159
 if bell:x,y,size=(1885,650,123) if i==25 else (1294,714,132)
 if i in (25,56) and j==3:x,y,size=(1280,1130,88)
 if i==56 and j==1:x,y,size=1280,940,91
 if i==49 and j==0:x,y,size=1280,1135,72
 if i==49 and j==1:x,y,size=435,590,77
 if i in (23,54) and j==0:x,y,size=1280,1127,74
 if i in (23,54) and j==1:x,y,size=1456,551,88
 if i==50:x,y=1280,1141
 hero=card or title or final or bell
 theme=red if i==50 else ice if i in (10,11,16,17,18,19,25,29,31,33,49,56,59,61,62) else dusk if i in (66,67,68,73) else warm
 pieces=re.findall(r"[a-zA-Z]+[.]*|\.{2}|\s+|.",txt)
 tokens=[];k=origoff
 for s in pieces:
  emphasized=(hot.get(i,0)>0 and k>=len(rows[i][1])-hot[i]) or ((33<=i<=36 or i in (38,39))and k<2) or title or card or bell
  latin=s.isascii() and not s.isspace()
  if latin and (i in (18,19,26,27,57,62,70)):emphasized=True
  face='latin' if latin else 'ink' if title or card or final or (emphasized and i in (5,38,47,59,66)) else 'serif'
  height=round(size*(1.13 if latin else 1.22 if emphasized and face=='ink' and not hero else 1.11 if emphasized and not hero else 1))
  if s.isspace():width=size*.35;path=''
  else:path,width=form(s,face,height)
  gap=size*(.162 if title or card or final else .31 if bell else .09 if dur>2.55 else .059)
  if latin:gap=size*.052
  tokens.append((s,face,height,width,gap,path,emphasized,latin));k+=len(s)
 assert ''.join(t[0] for t in tokens)==txt
 width=sum(t[3]+t[4] for t in tokens)-tokens[-1][4];x=max(182+width/2,min(2378-width/2,x))
 left=x-width/2
 assert left>=155 and left+width<=2405,(i,width)
 pages.append(dict(line=i,part=j,start=start,end=end,text=txt,rect=[round(left-36),round(y-1.21*size),round(left+width+36),round(y+.46*size)],feature=hero))
 if final:pages[-1]['rect']=[x-102,y-165,x+118,y+4*151+35]
 n=sum(bool(t[5]) for t in tokens);ix=0
 for s,face,height,w,gap,path,hi,latin in tokens:
  px=left;left+=w+gap
  if not path:continue
  f=ix/max(1,n-1);wave=math.sin(f*math.pi*1.5+.6)
  py=y+(.028*height if latin else 0)+(wave*14 if bell else -.028*height if face=='ink' else 0)
  if final:px=x-w/2;py=y+151*ix
  rise=min(.305,dur*.16) if not hero else min(.52,dur*.20)
  stagger=min(.43,dur*.145) if not hero else min(.72,dur*.24)
  if bell:stagger=dur*.58
  if final:stagger=.84
  # A full-intensity edge arrives at the sung onset. Short words remain
  # readable even when the next line arrives less than a second later.
  if i in (22,23,24,25,53,54,55,56):
   rise=min(.13,dur*.118);stagger=min(.19,dur*.112)
   if title or card:stagger=.29
  elif not hero:
   rise=min(.19,dur*.125);stagger=min(.235,dur*.099)
  a=start+stagger*f
  if bell:
   a=RINGS[i][ix]-.052;rise=.075;stagger=.65
  enter=round(rise*1000);out=round(min(.235,dur*.14)*1000)
  dx=(-32+f*64 if hero else -12 if i in (16,17,18,31,33,50) else 0)
  dy=(28+27*wave if hero else (27*wave if i in (38,59) else 14))
  tag=motion(px+dx,py+dy,px,py,0,enter)+r'\fad(%d,%d)'%(round(enter*.65),out)
  # Two passes keep strokes sharp, even against sunlit paper.
  ev(3,a,end,motion(px+dx,py+dy+3,px,py+3,0,enter)+r'\fad(%d,%d)\1c&H120D08&\bord5.4\3c&H140F0A&\blur8.2\alpha&H47&'%(round(enter*.65),out),path)
  if hero or hi:
   ev(4,a,end,tag+color(theme)+r'\alpha&H8D&\blur9.5\bord1.25\3c&H%s&'%bgr(theme),path)
  # An ivory sweep catches the line, while its last words stay coloured.
  flash=round(1000*(.05+.58*dur*f-stagger*f));arrive=max(0,flash-88)
  timing=r'\t(%d,%d,\1c&H%s&)\t(%d,%d,\1c&H%s&)'%(arrive,flash+115,bgr('FFFDF3' if hi else theme),flash+130,flash+385,bgr(theme if hi else paper))
  flare=(r'\blur1.4\t(0,%d,\blur0.23)'%enter) if hero else r'\blur0.22'
  ev(6,a,end,tag+color(theme if hi else paper)+r'\bord1.33\3c&H19140D&\3a&H61&'+timing+flare,path)
  if bell:ripple(px+w*.5,py-height*.39,RINGS[i][ix],end+.065,theme)
  if (hi or hero or i in (1,2,12,38,51,52,59,66)) and dur>.88:
   spray(s,face,height,px,py,a,end,theme,hero or i in (1,38,51,59,66),i==38)
  ix+=1
def create():
 events.clear();pages.clear();rng.seed(317708)
 for i,(start,txt) in enumerate(rows):
  end=ENDS.get(i,rows[i+1][0] if i+1<len(rows) else 202.73)
  cuts=[(start,0)]+[(dt,k) for dt,k in splits.get(i,[])]+[(end,len(txt))]
  for j,((a,k),(b,l)) in enumerate(zip(cuts,cuts[1:])):
   assert b-a>.65 and l>k,(i,k,l,txt)
   draw(i,j,a,b,txt[k:l],k)
  assert ''.join(p['text'] for p in pages if p['line']==i)==txt
 text=HEADER+'\n'.join(events)+'\n'
 (D/'lyrics.ass').write_text(text,encoding='utf-8')
 (D/'pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2),encoding='utf8')
 print('LRC rows:',len(rows),'screens:',len(pages),'drawings:',len(events),'MB',round(len(text)/1e6,2))
 for p in pages:
  if p['line'] in splits:print(p['line'],p['part'],round(p['start'],2),p['text'])
if __name__=='__main__':create()

