"""Conform an existing set of local shot renders into the silent picture master.
Usage: python tools/picture_cut.py [production-folder] [dest.mp4] [--nvenc]
This stage deliberately maps only picture streams. 24 fps, inclusive start, exclusive end.
"""
import math,sys,subprocess as sp
from pathlib import Path
def at(t):return math.ceil(24*t-1e-6)
def create(root, out, gpu=False):
    work=root/'.tools/sequenceCine'
    stock=root/'preview'
    edits=[
      (stock/'Inserts.mp4',at(10.83),at(14.34),132),
      (stock/'Memory-HD.mp4',at(43.95),at(50.28),6),
      (stock/'Inserts.mp4',at(50.28),at(55.10),354),
      (work/'Bed-Safe.mp4',2075,2145,0),
      (work/'Bed-Safe.mp4',2948,3054,70),
      (work/'Late-Cycles.mp4',at(136.5),at(140.25),0),
      (stock/'Memory-Return.mp4',at(143.43),at(150.15),3),
      (work/'Late-Cycles.mp4',at(157.44),at(162.39),90),
      (work/'Late-Cycles.mp4',at(170.94),at(172.5),209),
      (stock/'Inserts.mp4',at(202.9),at(205.68),472)]
    args=['ffmpeg','-v','error','-nostdin','-y','-stats_period','10','-progress','pipe:1',
          '-threads','6','-r','24','-i',work/'live.h264','-i',work/'intro.mp4']
    filters=['[0:v]trim=end_frame=5113,settb=1/24,setpts=N,setsar=1,scale=in_range=pc:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p[shot0]']
    for i,(path,a,b,k) in enumerate(edits):
        args+=['-threads','2','-i',path]
        filters+=[f'[{i+2}:v]trim=start_frame={k}:end_frame={k+b-a},scale=2560:1440:flags=lanczos,setsar=1,settb=1/24,setpts=N+{a}[insert{i}]',
                  f"[shot{i}][insert{i}]overlay=repeatlast=0:eof_action=pass:enable='gte(t,{a-.25}/24)*lt(t,{b-.25}/24)'[shot{i+1}]"]
    filters += [f'[shot{len(edits)}]eq=saturation=1.026,drawbox=x=0:y=0:w=iw:h=126:c=black:t=fill,drawbox=x=0:y=1314:w=iw:h=126:c=black:t=fill,fade=t=out:s=5095:n=17,format=yuv420p[act]',
                '[1:v]trim=end_frame=499,setsar=1,settb=1/24,setpts=N[pre]',
                '[pre][act]concat=n=2:v=1:a=0,fps=24,format=yuv420p[film]']
    args+=['-filter_complex_threads','7','-filter_complex',';'.join(filters),'-map','[film]','-an','-sn','-dn','-map_metadata','-1','-map_chapters','-1']
    args+=['-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','17','-b:v','0','-multipass','fullres','-rc-lookahead','24','-spatial-aq','1','-aq-strength','7','-temporal-aq','1'] if gpu else ['-c:v','libx264','-crf','17','-preset','medium']
    args+=['-bf','3','-g','48','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','-metadata','title=记忆嗅觉 · Room 317 | Silent picture cut',out]
    out.parent.mkdir(exist_ok=True,parents=True)
    sp.run(list(map(str,args)),check=True)
if __name__=='__main__':
    args=[Path(x) for x in sys.argv[1:] if x!='--nvenc']
    if len(args)!=2:sys.exit(__doc__)
    create(*args,'--nvenc' in sys.argv)
