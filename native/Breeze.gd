extends RefCounted
var materials=[]
var panes=[]
var sky
var canvas
var air_shader=Shader.new()
var wall_shader=Shader.new()
func _init():
 air_shader.code="""
shader_type spatial;
render_mode cull_disabled, world_vertex_coords, diffuse_burley, specular_schlick_ggx;
uniform sampler2D leaves : source_color,filter_linear_mipmap_anisotropic,repeat_disable;
uniform float strength;
uniform float gold;
uniform int kind;
uniform vec3 base : source_color;
varying float outside;
void vertex(){
 vec3 p=VERTEX;
 outside=smoothstep(2.74,3.22,-p.z);
 float sway=sin(p.z*.86+p.x+TIME*1.37)+.38*sin(TIME*2.93+p.y*1.3+p.z);
 if(kind<=1){
  float drape317=kind==1?1.0:0.0;
  float right317=step(0.0,p.x);
  float gather317=1.0-smoothstep(1.37,2.51,p.y);
  float free317=1.0-smoothstep(0.25,2.59,p.y);
  float outer317=smoothstep(1.35,1.59,abs(p.x));
  float base317=mix(-2.420,-2.288,drape317);
  float hem317=mix(mix(-2.294,-2.237,drape317),mix(-2.131,-2.019,drape317),right317);
  float folds317=mix(.765,mix(mix(.282,.219,drape317),.48,right317),gather317);
  folds317=mix(folds317,1.0,smoothstep(2.54,2.61,p.y));
  float gust317=.48+.31*sin(TIME*1.56+p.x*2.03+p.y*1.91)+.19*cos(TIME*2.73+p.y*3.1);
  float force317=free317*(.16+.84*clamp(strength,0.,1.));
  float range317=mix(mix(.062,.011,outer317),.076,right317);
  float lean317=force317*range317*gust317;
  float depth317=mix(base317,hem317,gather317)+(p.z-base317)*folds317+lean317;
  VERTEX.z+=depth317-p.z;
  VERTEX.x+=force317*(.021-.013*outer317)*sin(1.67*TIME+p.y*2.17+p.x*2.61);
  VERTEX.y+=lean317*lean317*.42;
 }else{
  float amount=mix(.006+.008*strength,.064,outside);
  VERTEX.x+=sway*amount;
  VERTEX.y+=amount*.39*sin(1.74*TIME+p.z+p.x*.7);
  if(kind==2)VERTEX.z+=amount*.32*cos(4.2*TIME+p.x*6.+p.y*4.);
 }
}
void fragment(){
 vec4 leaf=texture(leaves,UV);
 if(kind==2&&leaf.a<.33)discard;
 vec3 c=base;
 if(kind==2){
  float sun=.62+.32*abs(dot(NORMAL,VIEW));
  c=leaf.rgb*mix(vec3(.50,.65,.38),vec3(.16,.24,.14),outside);
  EMISSION=leaf.rgb*mix(vec3(.05,.063,.031),vec3(.089,.123,.108),outside)*sun*mix(vec3(1.),vec3(1.4,1.,.68),gold);
  BACKLIGHT=vec3(.036,.06,.026);
 }
 if(kind==1)c*=.7+.21*leaf.rgb;
 if(kind==0)c*=.94+.04*sin(UV.x*495.)*cos(UV.y*1620.);
 ALBEDO=c;
 ROUGHNESS=kind==2?.82:.92;
 SPECULAR=.14;
}
"""
 wall_shader.code="""
shader_type spatial;
render_mode cull_disabled;
uniform vec3 tint : source_color;
uniform sampler2D paint : source_color,filter_linear_mipmap_anisotropic,repeat_enable;
void fragment(){
 vec3 c=texture(paint,UV).rgb;
 ALBEDO=mix(tint,c,.075);
 ROUGHNESS=.83;
 SPECULAR=.25;
}
"""
func add_mesh(obj:MeshInstance3D,index,src):
 var name317=String(obj.name)
 var mn=String(src.resource_name)
 if name317.begins_with("Pane"):
  obj.visible=false
  return
 if name317.contains("Limewash") or name317.contains("Mineral green"):
  var plaster=ShaderMaterial.new()
  plaster.shader=wall_shader
  plaster.set_shader_parameter("tint",Color("d5cab9") if name317.contains("Limewash") else Color("536868"))
  plaster.set_shader_parameter("paint",src.albedo_texture)
  obj.set_surface_override_material(index,plaster)
  return
 var kind=0 if name317.begins_with("Sheer") else 1 if name317.begins_with("Drape") else 2 if name317.contains("Leaf") else 3 if name317.begins_with("Exterior") and name317.contains("Walnut") else -1
 if kind<0:return
 var mat=ShaderMaterial.new()
 mat.shader=air_shader
 if kind==0:
  mat.shader=Shader.new()
  mat.shader.code=air_shader.code.replace("ALBEDO=c;","ALBEDO=c; ALPHA=0.40;").replace("render_mode cull_disabled","render_mode depth_draw_never, cull_disabled")
  obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 if kind==2:obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_ON
 mat.set_shader_parameter("kind",kind)
 mat.set_shader_parameter("base",[Color("d1d8e2"),Color("748495"),Color("8a9b6c"),Color("453c36")][kind])
 if src.albedo_texture:mat.set_shader_parameter("leaves",src.albedo_texture)
 obj.set_surface_override_material(index,mat)
 materials.append(mat)
func advance(wind,gold):
 for m in materials:
  m.set_shader_parameter("strength",wind)
  m.set_shader_parameter("gold",gold)

