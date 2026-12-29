extends CompositorEffect
# This pass uses Vulkan RT for secondary rays. Godot retains the complete raster
# material pass (including normal maps and cutout foliage) for primary visibility.
const AS=RenderingDevice.ACCELERATION_STRUCTURE_PREFER_FAST_TRACE_BIT
var rd:RenderingDevice
var pipe:RID
var shader:RID
var table:RID
var top:RID
var materials:RID
var params:RID
var sampler:RID
var handles:Array[RID]=[]
var ready_rt=false
var attempted=false
var passes=0
var sun_strength=1.0
var lamp_strength=1.0
var diagnostic=false
var world_data:PackedByteArray
var source:String
var enabled_rt=true
var ray_count=5

const MISS="""
#version 460
#extension GL_EXT_ray_tracing : require
layout(location=0) rayPayloadInEXT vec4 hit;
void main(){hit=vec4(0,0,0,-1);}
"""
const CLOSEST="""
#version 460
#extension GL_EXT_ray_tracing : require
layout(location=0) rayPayloadInEXT vec4 hit;
layout(set=0,binding=4,std430) readonly buffer Surfaces {vec4 data[];} mat;
layout(set=0,binding=3,std140) uniform View {mat4 viewToWorld;mat4 invProj;vec4 mood;} frame;
void main(){
 vec3 p=gl_WorldRayOriginEXT+gl_WorldRayDirectionEXT*gl_HitTEXT;
 vec3 n=mat.data[gl_PrimitiveID*2+1].xyz;
 vec3 albedo=mat.data[gl_PrimitiveID*2].rgb;
 vec3 w=vec3(-.4,1.95,-2.9)-p, l=vec3(-1.45,1.22,-.47)-p;
 vec3 light=vec3(.145,.16,.19)+frame.mood.x*vec3(1.3,1.69,2.15)*max(.1,dot(n,normalize(w)))/(1.1+dot(w,w));
 light+=frame.mood.y*vec3(1.15,.58,.22)*max(.12,dot(n,normalize(l)))/(.37+dot(l,l));
 hit=vec4(albedo*light,gl_HitTEXT);
}
"""
func _init():
 effect_callback_type=EFFECT_CALLBACK_TYPE_POST_TRANSPARENT
 access_resolved_color=true
 access_resolved_depth=true
 world_data=FileAccess.get_file_as_bytes("res://assets/world.bin")
 source=FileAccess.get_file_as_string("res://rays.glsl.txt")

func keep(h:RID)->RID:
 handles.append(h)
 return h

func initialize():
 attempted=true
 rd=RenderingServer.get_rendering_device()
 if rd==null or not rd.has_feature(RenderingDevice.SUPPORTS_RAYTRACING_PIPELINE):
  print("317 | RT unavailable. Forward+ remains active.")
  return
 var desc=RDShaderSource.new()
 desc.source_raygen=source
 desc.source_miss=MISS
 desc.source_closest_hit=CLOSEST
 var code=rd.shader_compile_spirv_from_source(desc)
 for stage in [RenderingDevice.SHADER_STAGE_RAYGEN,RenderingDevice.SHADER_STAGE_MISS,RenderingDevice.SHADER_STAGE_CLOSEST_HIT]:
  var message=code.get_stage_compile_error(stage)
  if message!="":
   push_error(message)
   return
 shader=keep(rd.shader_create_from_spirv(code))
 if not shader.is_valid():return
 var ps=RDPipelineShader.new()
 ps.shader=shader
 var hit=RDHitGroup.new()
 hit.closest_hit_shader=ps
 pipe=keep(rd.raytracing_pipeline_create([ps],[ps],[hit],1))
 if not pipe.is_valid():return
 table=keep(rd.hit_sbt_create(pipe,32))
 var address=rd.hit_sbt_range_alloc(table,1)
 if rd.hit_sbt_range_update(table,address,0,PackedInt32Array([0]))!=OK:return
 var nv=world_data.decode_u32(0)
 var ni=world_data.decode_u32(4)
 var off=8+nv*12
 var end_ix=off+ni*4
 var flags=RenderingDevice.BUFFER_CREATION_DEVICE_ADDRESS_BIT|RenderingDevice.BUFFER_CREATION_ACCELERATION_STRUCTURE_BUILD_INPUT_READ_ONLY_BIT
 var geom=RDAccelerationStructureGeometry.new()
 geom.flags=RenderingDevice.ACCELERATION_STRUCTURE_GEOMETRY_OPAQUE_BIT
 geom.vertex_buffer=keep(rd.vertex_buffer_create(nv*12,world_data.slice(8,off),flags))
 geom.vertex_count=nv
 geom.vertex_stride=12
 geom.vertex_format=RenderingDevice.DATA_FORMAT_R32G32B32_SFLOAT
 geom.index_buffer=keep(rd.index_buffer_create(ni,RenderingDevice.INDEX_BUFFER_FORMAT_UINT32,world_data.slice(off,end_ix),false,flags))
 geom.index_count=ni
 materials=keep(rd.storage_buffer_create(world_data.size()-end_ix,world_data.slice(end_ix)))
 world_data.clear()
 var bottom=keep(rd.blas_create([geom],AS))
 if not bottom.is_valid() or rd.blas_build(bottom)!=OK:return
 var instance=RDAccelerationStructureInstance.new()
 instance.blas=bottom
 instance.transform=Transform3D.IDENTITY
 instance.id=0
 instance.mask=255
 instance.hit_sbt_range=address
 top=keep(rd.tlas_create(1,AS))
 if not top.is_valid() or rd.tlas_build(top,[instance])!=OK:return
 params=keep(rd.uniform_buffer_create(144))
 sampler=keep(rd.sampler_create(RDSamplerState.new()))
 ready_rt=true
 print("317 | Vulkan RT pipeline + BLAS + TLAS ready | ",ni/3," triangles")

func uniform(kind,index,resources):
 var u=RDUniform.new()
 u.uniform_type=kind
 u.binding=index
 for h in resources:u.add_id(h)
 return u

func _render_callback(_type,data):
 if not attempted:initialize()
 if not ready_rt or not enabled_rt:return
 var buffers:RenderSceneBuffersRD=data.get_render_scene_buffers()
 var view:RenderSceneDataRD=data.get_render_scene_data()
 if not buffers or not view:return
 var sz=buffers.get_internal_size()
 var tr=view.get_cam_transform()
 var ip=view.get_view_projection(0).inverse()
 var content=PackedFloat32Array()
 for v in [tr.basis.x,tr.basis.y,tr.basis.z,tr.origin]:
  content.append_array([v.x,v.y,v.z,1.0 if content.size()==12 else 0.0])
 for v in [ip.x,ip.y,ip.z,ip.w]:
  content.append_array([v.x,v.y,v.z,v.w])
 content.append_array([sun_strength,lamp_strength,1.0 if diagnostic else 0.0,float(ray_count)])
 rd.buffer_update(params,0,144,content.to_byte_array())
 var bindings:Array[RDUniform]=[
  uniform(RenderingDevice.UNIFORM_TYPE_ACCELERATION_STRUCTURE,0,[top]),
  uniform(RenderingDevice.UNIFORM_TYPE_IMAGE,1,[buffers.get_color_layer(0)]),
  uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE,2,[sampler,buffers.get_depth_layer(0)]),
  uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER,3,[params]),
  uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER,4,[materials])]
 var u=UniformSetCacheRD.get_cache(shader,0,bindings)
 if not u.is_valid():return
 var cmd=rd.raytracing_list_begin()
 rd.raytracing_list_bind_raytracing_pipeline(cmd,pipe)
 rd.raytracing_list_bind_uniform_set(cmd,u,0)
 rd.raytracing_list_trace_rays(cmd,0,table,sz.x,sz.y,1)
 rd.raytracing_list_end()
 passes+=1
 if passes==3:print("317 | trace_rays dispatched at ",sz)

func release():
 enabled_rt=false
 RenderingServer.call_on_render_thread(cleanup)
func cleanup():
 if rd==null:return
 handles.reverse()
 for h in handles:
  if h.is_valid():rd.free_rid(h)
 handles.clear()
 ready_rt=false

