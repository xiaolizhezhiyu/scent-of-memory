"""Reconcile the vocal mix with the original video's caption exposures.
Times are on the song clock after the 18.812 s editorial lead-in of Original-MV.
The two repeats have their own positions, not percentages of an LRC interval.
"""
# The film uses these independently of the piano and the camera tracks.
START = [
 7.65,10.69,14.25,19.62,24.25,28.65,33.69,35.49,37.12,38.55,
 40.35,42.15,43.62,45.65,47.19,48.49,50.25,51.96,53.22,55.37,
 56.92,58.52,60.92,66.32,74.42,80.01,89.02,90.39,91.99,95.25,
 96.99,98.82,100.39,101.95,103.87,105.66,107.49,109.05,112.65,113.99,
 115.79,117.82,119.42,121.02,122.82,124.29,125.92,127.18,127.92,129.55,
 133.09,136.42,140.05,143.28,148.62,156.72,162.30,170.89,172.42,174.12,
 175.89,177.42,179.32,180.85,182.49,184.29,186.09,187.29,189.29,190.69,
 193.25,194.59,196.49,197.62]
# Keep breaths silent on screen. No residual words during the instrumental gaps.
ENDS={2:17.66,4:28.08,5:32.56,23:72.92,24:79.33,25:87.91,54:155.26,55:161.58,56:170.16,73:202.70}
# Fractions of a second before consonants are reserved for the fade-in.
BREAKS={
 22:[(63.92,6)],23:[(69.68,11)],24:[(77.96,8)],
 25:[(82.38,8),(83.27,12),(84.30,16)],
 28:[(93.52,9)],37:[(111.02,9)],49:[(131.69,10)],
 51:[(138.74,12)],52:[(141.70,7)],
 53:[(146.22,6)],54:[(151.97,11)],55:[(160.23,8)],
 56:[(164.67,8),(165.56,12),(166.59,16)]}
# Four equal subdivisions of the accompaniment. The animator only moves the
# highlights. No waiting for a previous glyph to finish fading in.
RINGS={25:[83.31,83.53,83.74,83.96],56:[165.60,165.82,166.03,166.25]}
def reconcile(source):
 assert len(START)==len(source)
 out=[]
 for i,(_,txt) in enumerate(source):
  if i in (24,55) and not txt.startswith('那张'):txt='那张'+txt
  out.append((START[i],txt))
 return out

