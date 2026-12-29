"""Additional moving Cycles inserts, from the same room and materials as the opening."""
from pathlib import Path
import os,time,sys,math
import bpy
from mathutils import Vector,Quaternion
P=Path(__file__).resolve().parents[1]
os.chdir(P);os.environ.update(W='1920',SPP='10',FOLDER='.tools/lateOptix')
exec((P/'src/shoot.py').read_text(encoding='utf8').split('for n in frames:')[0])
s.frame_set(736);s.render.use_persistent_data=True
s.render.resolution_percentage=100;s.render.use_motion_blur=False;s.cycles.use_adaptive_sampling=True
# A fixed noise seed also prevents a changing lookup pattern on the dark wall.
s.cycles.seed=317;s.cycles.use_animated_seed=False
cam=b.data.objects['POV'];cam.animation_data_clear();cam.data.animation_data_clear()
s.camera=cam;cam.data.dof.use_dof=True;cam.data.dof.focus_object=None
# Straighten the lit wax on the room practical and control the amber edge in the bottle.
def lerp(a,b,u):return Vector(a).lerp(Vector(b),u)
def setup(i):
 # Distinct arcs. Foreground score, bevel and brass catch the same light as the prologue.
 if i<90:
  u=i/89;v=u*u*(3-2*u)
  eye=lerp((1.016,.618,1.494),(1.104,.804,1.416),u*.63+v*.37)
  target=lerp((1.598,.927,1.401),(1.582,.931,1.351),v)
  focus=lerp((1.598,.908,1.427),(1.569,.908,1.343),v)
  lens=64+7*v;stop=4.6;roll=-.012+.021*v
 elif i<209:
  u=(i-90)/118;v=u*u*(3-2*u)
  eye=lerp((1.026,.864,1.506),(1.204,1.182,1.431),.47*u+.53*v)
  target=lerp((1.637,1.093,1.399),(1.641,1.163,1.388),v)
  focus=lerp((1.637,1.14,1.414),(1.641,1.163,1.388),v)
  lens=57+6*v;stop=6.7;roll=.025-.046*v
 else:
  u=(i-209)/36;v=u*u*(3-2*u)
  eye=lerp((-.937,.516,1.037),(-1.031,.635,1.068),u)
  target=lerp((-1.525,1.096,1.025),(-1.595,1.139,1.112),v)
  focus=Vector((-1.672,1.131,1.125));lens=29+3*v;stop=4.9;roll=-.019+.022*v
 cam.location=eye;cam.rotation_quaternion=(target-eye).to_track_quat('-Z','Y')@Quaternion((0,0,1),roll)
 cam.data.lens=lens;cam.data.dof.focus_distance=(focus-eye).length;cam.data.dof.aperture_fstop=stop
 cam.data.dof.aperture_blades=9
for i in [0,44,89,90,150,208,209,245]+list(range(246)):
 f=dest/f'{i:04}.jpg'
 if f.exists():continue
 t=time.monotonic();setup(i);s.render.filepath=str(f)
 b.ops.render.render(write_still=True)
 print('DONE',i,round(time.monotonic()-t,2),flush=True)
print('LATE SHOTS COMPLETE',flush=True)
b.ops.wm.read_factory_settings(use_empty=True)

