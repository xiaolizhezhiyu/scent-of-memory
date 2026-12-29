"""Cross-check the reduction with the stereo master, independent of the MIDI player's clock."""
from pathlib import Path
from scipy import signal,ndimage
import numpy as np, json, re,subprocess as sp,imageio_ffmpeg
P=Path(__file__).resolve().parents[1];sr=22050
(P/'.tools/sequenceLyrics').mkdir(parents=True,exist_ok=True)
notes=json.loads((P/'art/performance.json').read_text())['notes']
cues=[(float(m[1]),m[2]) for m in re.finditer(r"\[([\d.]+),'(\w+)'",(P/'src/cues.js').read_text('utf8'))]
piano=[(t,cues[i+1][0]) for i,(t,c) in enumerate(cues) if c=='piano']
def analyse():
 a=np.frombuffer(sp.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-i',str(P/'local/track.m4a'),'-ac','2','-ar',str(sr),'-f','f32le','-']),np.float32).reshape(-1,2)
 seq=[]
 for lo,hi in piano:
  part=a[max(0,int(sr*(lo-.35))):int(sr*(hi+.35))]
  off=max(0,int(sr*(lo-.35)))/sr
  # Vocal is predominantly centred. Monitor the stereo difference for the piano
  # attack, then use the mid channel to check the first, much quieter phrase.
  rows=[]
  for x in [part[:,0]-part[:,1],part.mean(1)]:
   f,t,F=signal.stft(x,sr,nperseg=1152,noverlap=1108,nfft=2048)
   t+=off;mask=(f>75)&(f<5200)
   L=np.abs(F[mask]);score=np.maximum(0,np.diff(L**.53,axis=1)).mean(0)
   rows.append(ndimage.gaussian_filter1d(score,2.2))
  t=t[1:];t-=.000998
  flux=rows[0]*.79+rows[1]*.21
  events={}
  for a0,n,v,d,h,k in notes:
   if lo<=a0<hi:events.setdefault(round(a0*7/3),[]).append((a0,n))
  for ix,hit in events.items():
   at=ix*3/7;sel=np.where(abs(t-at)<.12)[0];j=sel[np.argmax(flux[sel])]
   q=flux[j]/np.median(flux[(t>at-.24)&(t<at+.24)])
   seq.append(dict(cue=lo,beat=round(at,6),sound=round(float(t[j]),6),prom=round(float(q),2),offset_ms=round(float((t[j]-at)*1000),1),notes=[x[1] for x in hit]))
  print('lens',lo,hi,[(r['beat'],r['offset_ms'],r['prom'])for r in seq if r['cue']==lo])
 out=P/'.tools/sequenceLyrics/piano-clock.json'
 out.write_text(json.dumps(seq,indent=2))
 # Windowed spectral flux leads the transient. Measure the bias with the
 # identical STFT and a unit impulse; avoid advancing the hands by that bias.
 w=np.zeros(sr,dtype='f');w[sr//2]=1
 _,tt,ff=signal.stft(w,sr,nperseg=1152,noverlap=1108,nfft=2048)
 rise=ndimage.gaussian_filter1d(np.maximum(0,np.diff(abs(ff)**.53,axis=1)).mean(0),2.2)
 bias=tt[np.argmax(rise)+1]-.000998-.5
 stable=np.median([r['offset_ms']/1000-bias for r in seq if r['prom']>=1.45])
 knots=[];report=[]
 for r in seq:
  played=[a for a,*_ in notes if abs(a-r['beat'])<.094]
  center=float(np.median(played))
  local=r['offset_ms']/1000-bias
  use=r['prom']>=1.40 and abs(local-stable)<.036
  target=r['beat']+(local if use else stable)
  shift=round(np.clip(center-target,-.045,.055),6)
  knots.append([round(float(target),6),shift])
  report.append(dict(**r,salient=bool(use),target=float(target),contact=center-shift,sample=round(float(target)*24)/24))
 assert all(a[0]<b[0] for a,b in zip(knots,knots[1:]))
 (P/'art/pianoClock.json').write_text(json.dumps(knots,separators=(',',':')))
 (P/'.tools/sequenceLyrics/piano-proof.json').write_text(json.dumps(report,indent=2))
 print('STFT bias, robust master phase, seconds:',round(float(bias),5),round(float(stable),5))
 print('Visible attacks / strong transients / notes',len(seq),sum(r['salient'] for r in report),sum(len(r['notes']) for r in seq))
 print('Largest frame quantization ms:', round(max(abs(r['sample']-r['target']) for r in report)*1000,2))
 return seq
if __name__=='__main__':analyse()

