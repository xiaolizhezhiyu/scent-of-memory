import bpy as b,os,sys,re
from pathlib import Path
from mathutils import Matrix
from collections import defaultdict
P=Path(__file__).resolve().parents[1]
C=b.context;D=b.data;S=C.scene
S.frame_set(209)
# Game renderer handles the light, reflection and wind in its own shaders.
for m in list(D.materials):
 if not m.use_nodes:continue
 tr=m.node_tree;N=tr.nodes;bs=N.get('Principled BSDF')
 if not bs:continue
 tex=m.get('pbr_texture')
 if tex:
  for k in ['Normal','Roughness','Base Color']:
   for l in list(bs.inputs[k].links):tr.links.remove(l)
  img=next(t for t in N if t.type=='TEX_IMAGE' and t.image and t.image.name.startswith(tex+'_diff'))
  tr.links.new(img.outputs[0],bs.inputs[0])
  bs.inputs[0].default_value=(1,1,1,1)
  m['Tint']=list(m.diffuse_color)
  m['grain']=tex
 elif m.name.startswith('Leaf '):
  im=next(t for t in N if t.type=='TEX_IMAGE');tr.links.new(im.outputs[0],bs.inputs[0]);tr.links.new(bs.outputs[0],N.get('Material Output').inputs[0])
 elif m.name in ['Piano lacquer','Ivory','Warm brass','Chromium','Eggshell glaze']:
  for k in ['Normal','Roughness']:
   for l in list(bs.inputs[k].links):tr.links.remove(l)
 if bs.inputs['Alpha'].is_linked or bs.inputs['Alpha'].default_value<1:m.surface_render_method='BLENDED'
 if m.name.startswith('Mirror'):bs.inputs['Metallic'].default_value=.75
# Convert static objects, bucket by appearance. Retain the transforms of movable parts.
gd=C.evaluated_depsgraph_get();bucket=defaultdict(list);remove=[]
for o in list(S.objects):
 if o.type not in ('CURVE','MESH'):continue
 if o.hide_render or o.name.startswith(('Bead','Bubble','Droplet','Impact rings','Stream','Flow')):
  remove.append(o);continue
 if o.parent and o.parent.name in ['Sash','Phone','Fallboard','Postcard','Tap'] or re.fullmatch('K[0-9]{3}',o.name):continue
 if o.name.startswith(('Sheer','Drape','Vinyl','Groove','Label','Bulb','Candlelight','Strip','Diffuser','Session','session','Mirror','Pane')):continue
 if o.type=='CURVE':o.data.resolution_u=5;o.data.bevel_resolution=1
 if o.name.startswith(('Woven pinstripe','Windowpane')):pass
 mat=o.data.materials[0] if o.data.materials else None
 if not mat:continue
 if o.name.startswith(('Book','Spine','Paperback','Keycap','Sampler pad','Fringe','Gilt','Button','Stud','Flute','Woven medallion')):o.modifiers.clear()
 bucket[(mat.name,'Exterior' if o.name.startswith(('Camphor','Broad bough','Twig','New growth')) or o.name.startswith('Curved leaf') and o.parent.name.startswith(('02','15')) else 'Room')].append(o)
for o in remove:D.objects.remove(o,do_unlink=True)
C.view_layer.update()
# Use bmesh transform and append; cap the number of GL draw calls.
import bmesh
for (name,zone),lst in bucket.items():
 if len(lst)<2:continue
 bm=bmesh.new()
 for ob in lst:
  ev=ob.evaluated_get(gd);m=ev.to_mesh();m.transform(ob.matrix_world);bm.from_mesh(m);ev.to_mesh_clear()
 m=D.meshes.new(name);bm.to_mesh(m);bm.free();m.materials.append(D.materials[name])
 dest=D.objects.new(zone+' · '+name,m);S.collection.objects.link(dest)
 for ob in lst:D.objects.remove(ob,do_unlink=True)
for a in list(S.objects):
 if a.type in ['CAMERA','LIGHT']:D.objects.remove(a,do_unlink=True)
for o in list(S.objects):
 if o.animation_data:o.animation_data_clear()
C.view_layer.update()
print('Web nodes',len(S.objects))
b.ops.export_scene.gltf(filepath=str(P/'art/Room.glb'),export_format='GLB',export_animations=False,export_apply=True,export_cameras=False,export_lights=False,export_extras=True,export_yup=True,export_image_format='AUTO',export_current_frame=True,export_tangents=False,export_normals=True)

