# Measured albedo, micro relief, and roughness. UV scale in metres.
import numpy as np
profiles={}
for ma,tex,scale,amp,mix in [(oak,'oak_veneer_02',1.27,.00066,.36),(maple,'oak_veneer_02',1.42,.0005,.44),(walnut,'wood_table_001',1.4,.00068,.3),(umber,'brown_leather',.48,.00053,.39)]+[(v,'rough_linen',.48,.00049,.1) for v in [linen,dark,sheet,saffron,stripe,rug]]+[(v,'white_plaster_02',1.21,.00049,.052) for v in [wall,bluewall]]+[(v,'wood_floor',2.48,.00042,.53) for v in floor]:
 profiles[ma.name]=(tex,scale)
 ma['pbr_texture']=tex;ma['albedo_mix']=mix
 tr=ma.node_tree;N=tr.nodes;link=tr.links.new;bs=N.get('Principled BSDF')
 def sample(k):
  t=N.new('ShaderNodeTexImage');t.image=D.images.load(str(P/'art'/(tex+'_'+k+'.jpg')),check_existing=True)
  if k!='diff':t.image.colorspace_settings.name='Non-Color'
  return t.outputs[0]
 colortex=sample('diff');roughness=sample('rough');height=sample('disp')
 colmix=N.new('ShaderNodeMixRGB');colmix.blend_type='MIX';colmix.inputs[0].default_value=mix;colmix.inputs[1].default_value=ma.diffuse_color
 link(colortex,colmix.inputs[2]);link(colmix.outputs[0],bs.inputs[0])
 bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.36;bump.inputs['Distance'].default_value=amp
 link(height,bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 r=N.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=bs.inputs['Roughness'].default_value*.68;r.inputs['To Max'].default_value=min(1,bs.inputs['Roughness'].default_value*1.29)
 link(roughness,r.inputs[0]);link(r.outputs[0],bs.inputs['Roughness'])
for me in D.meshes:
 if not me.materials or me.materials[0].name not in profiles:continue
 tex,scale=profiles[me.materials[0].name];u=me.uv_layers.new(name='Grain');pos=np.empty(len(me.vertices)*3,dtype='f');me.vertices.foreach_get('co',pos);pos=pos.reshape(-1,3)
 ids=np.empty(len(me.loops),dtype=np.int32);me.loops.foreach_get('vertex_index',ids)
 norm=np.empty(len(me.polygons)*3,dtype='f');me.polygons.foreach_get('normal',norm);norm=norm.reshape(-1,3)
 counts=np.array([p.loop_total for p in me.polygons]);axis=np.repeat(np.argmax(abs(norm),axis=1),counts)
 if me.name.startswith(('Rumpled','Windowpane','Woven','Pillow','Hoodie')):axis[:]=2
 if me.name.startswith(('Drape','Hand towel')):axis[:]=1
 p=pos[ids];uv=np.stack([np.where(axis==0,p[:,1],p[:,0]),np.where(axis==2,p[:,1],p[:,2])],axis=-1)/scale
 if tex in ['wood_floor','wood_table_001']:uv=uv[:,::-1]
 uv+=np.array([U(0,1),U(0,1)]);u.data.foreach_set('uv',np.ascontiguousarray(uv.flatten(),dtype='f'))
for ma in [ebony,ivory,steel,brass,ceramic]:
 tr=ma.node_tree;N=tr.nodes;link=tr.links.new;bs=N.get('Principled BSDF')
 coord=N.new('ShaderNodeTexCoord');vec=N.new('ShaderNodeVectorMath');vec.operation='MULTIPLY';vec.inputs[1].default_value=(8,14,82) if ma==ebony else (26,26,31)
 link(coord.outputs['Object'],vec.inputs[0]);n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=6;n.inputs['Detail'].default_value=5;link(vec.outputs[0],n.inputs[0])
 rough=N.new('ShaderNodeMapRange');rough.inputs['To Min'].default_value=bs.inputs['Roughness'].default_value-.091;rough.inputs['To Max'].default_value=bs.inputs['Roughness'].default_value+.094
 link(n.outputs[0],rough.inputs[0]);link(rough.outputs[0],bs.inputs['Roughness'])
 if ma==ebony:
  bs.inputs['Coat Weight'].default_value=.29;bs.inputs['Coat Roughness'].default_value=.142
  bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.15;bump.inputs['Distance'].default_value=.000045;link(n.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])

