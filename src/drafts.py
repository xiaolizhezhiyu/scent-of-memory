# Original unsent message, vector typesetting at texture resolution.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
P=Path(__file__).resolve().parents[1]/'art'
phrase='那天那首歌，我写完了。'
for i in range(len(phrase)+1):
 im=Image.new('RGB',(768,1490),'#192632');d=ImageDraw.Draw(im)
 def tx(x,y,s,n,c='#e5e7e7',font='msyh.ttc',a='lt'):
  d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/'+font,n),fill=c,anchor=a)
 def rect(x,y,w,h,c,r=0):d.rounded_rectangle((x,y,x+w,y+h),r,fill=c)
 tx(52,35,'06:17',32);rect(627,40,74,28,'#ccd2d0',7);rect(631,44,66,20,'#182734',4);rect(634,46,46,16,'#d7e6da',3)
 tx(60,115,'‹',64);tx(384,129,'阿  禾',39,'#f6eddb',a='mt');tx(651,130,'···',37)
 rect(0,206,768,2,'#2d3b46');tx(384,279,'去年  09 / 21     12:30',26,'#8597a5',a='mt')
 rect(51,368,74,74,'#976849',37);tx(88,387,'禾',35,'#faf0da',a='mt')
 rect(147,356,464,99,'#30434e',22);tx(176,385,'午休了，还在琴房吗？',39)
 rect(239,532,445,98,'#426966',21);tx(268,560,'嗯，还差最后一段。',39)
 rect(51,706,74,74,'#976849',37);tx(88,725,'禾',35,'#faf0da',a='mt')
 rect(147,694,428,99,'#30434e',22);tx(176,723,'写完记得给我听呀。',39)
 tx(384,922,'今天    06:17',29,'#8494a4',a='mt')
 rect(29,1021,710,128,'#2b414d',25);tx(53,1065,phrase[:i],40,'#f6e8cf')
 if i<len(phrase):rect(55+i*40,1057,3,52,'#f2c57f')
 rect(633,1045,81,81,'#b98a58',41);tx(673,1059,'↑',46,'#172632',a='mt')
 for j,string in enumerate(('QWERTYUIOP','ASDFGHJKL','ZXCVBNM')):
  for k,c in enumerate(string):
   x=28+(10-len(string))*36+k*72;y=1191+j*91
   rect(x,y,62,76,'#344852',10);tx(x+31,y+20,c,31,'#b2c0c8',a='mt')
 im.save(P/f'Draft{i:02}.png')

