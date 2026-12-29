from pathlib import Path
import bpy as b, os, sys, time
P=Path(__file__).resolve().parents[1]
b.ops.wm.open_mainfile(filepath=str(P/'Take.blend'))
s=b.context.scene;pr=b.context.preferences.addons['cycles'].preferences
pr.compute_device_type='OPTIX';pr.get_devices()
for d in pr.devices:d.use=d.type=='OPTIX'
s.cycles.device='GPU';s.render.use_persistent_data=True;s.render.use_sequencer=False
s.render.resolution_percentage=100;s.render.resolution_x=int(os.getenv('W','1600'));s.render.resolution_y=int(s.render.resolution_x*9/16)
s.cycles.samples=int(os.getenv('SPP','12'));s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.07
s.cycles.use_denoising=True;s.cycles.denoiser='OPTIX' if os.getenv('DN','OPTIX')=='OPTIX' else 'OPENIMAGEDENOISE'
s.cycles.max_bounces=5;s.cycles.diffuse_bounces=2;s.cycles.transmission_bounces=4;s.cycles.glossy_bounces=3
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=97
s.render.use_motion_blur=False
sel=os.getenv('F','')
frames=[int(k) for k in sel.split(',')] if sel else [n for n in range(int(os.getenv('LO',1)),int(os.getenv('HI',576))+1) if n<361 or n>426]
dest=P/os.getenv('FOLDER','frames');dest.mkdir(exist_ok=True,parents=True)
for n in frames:
 path=dest/('%04d.jpg'%n)
 if path.exists() and not os.getenv('FORCE',''):continue
 t=time.time();s.frame_set(2*n-1+int(bool(os.getenv('SUBFRAME'))));s.camera=b.data.objects['POV'];s.render.filepath=str(path)
 b.ops.render.render(write_still=True)
 print('DONE',n,round(time.time()-t,2),flush=True)

