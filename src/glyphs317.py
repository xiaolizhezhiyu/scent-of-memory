"""Typeset a glyph just once. ASS paths travel with the edit regardless of fonts installed on the player."""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from functools import lru_cache
from pathlib import Path
from PIL import ImageFont
fontdir=Path('C:/Windows/Fonts')
files={'serif':'NotoSerifSC-VF.ttf','ink':'STXINGKA.TTF','latin':'georgiai.ttf','thin':'NotoSerifSC-VF.ttf'}
@lru_cache(None)
def family(face):
 f=TTFont(fontdir/files[face],lazy=True)
 gs=f.getGlyphSet(location={'wght':538 if face=='serif' else 430} if 'fvar' in f else None)
 return gs,f.getBestCmap(),f['head'].unitsPerEm
class Contour(BasePen):
 def __init__(self,gs,k):
  super().__init__(gs); self.s=[]; self.k=k;self.x=0
 def xy(self,t):
  return '%d %d'%(round(self.x+t[0]*self.k),round(-t[1]*self.k))
 def _moveTo(self,p):self.s.append('m '+self.xy(p))
 def _lineTo(self,p):self.s.append('l '+self.xy(p))
 def _curveToOne(self,a,b,c):self.s.append('b '+' '.join(self.xy(t) for t in (a,b,c)))
 def _closePath(self):pass
@lru_cache(None)
def form(text,face,size):
 gs,cmap,em=family(face)
 pen=Contour(gs,8*size/em)
 for ch in text:
  assert ord(ch) in cmap,(ch,face)
  g=gs[cmap[ord(ch)]];g.draw(pen);pen.x+=pen.k*g.width
 return ' '.join(pen.s),pen.x/8
@lru_cache(None)
def bitmap(text,face,size):
 f=ImageFont.truetype(str(fontdir/files[face]),size)
 if face in ('serif','thin'):f.set_variation_by_axes([538 if face=='serif' else 430])
 return f.getmask2(text,anchor='ls')
HEADER='''[Script Info]
Title: Room 317   /   Scent of a Memory
ScriptType: v4.00+
PlayResX: 2560
PlayResY: 1440
ScaledBorderAndShadow: yes
WrapStyle: 2
YCbCr Matrix: TV.709
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: P,Arial,60,&H00FFFFFF,&H000000FF,&H0017140E,&H00150E08,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
