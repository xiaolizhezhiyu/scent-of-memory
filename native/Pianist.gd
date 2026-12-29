extends Node3D
var parts=[]
var active=false
var skin_shader=Shader.new()
func _ready():
 visible=false
 skin_shader.code="""
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D bank:filter_nearest,repeat_disable;
uniform int width;
uniform vec3 phase;
uniform vec4 contact_a;
uniform vec4 pressure_a;
uniform vec4 contact_b;
uniform vec4 pressure_b;
vec3 shape(int cell,int row,vec4 contact,vec4 pressure){
 vec3 p=texelFetch(bank,ivec2(cell,row),0).xyz;
 for(int i=0;i<4;i++){
  p+=texelFetch(bank,ivec2(cell,row+1+2*i),0).xyz*contact[i];
  p+=texelFetch(bank,ivec2(cell,row+2+2*i),0).xyz*pressure[i];
 }
 return p;
}
void vertex(){
 int i=int(UV.x*4096.+.5);
 VERTEX=mix(shape(i,int(phase.x),contact_a,pressure_a),shape(i,int(phase.y),contact_b,pressure_b),phase.z);
 NORMAL=normalize(mix(shape(i+width,int(phase.x),contact_a,pressure_a),shape(i+width,int(phase.y),contact_b,pressure_b),phase.z));
}
void fragment(){
 ALBEDO=vec3(.59,.28,.19);ROUGHNESS=.63;SPECULAR=.28;
 BACKLIGHT=vec3(.061,.016,.009);
}
"""
 for index in 2:
  var f=FileAccess.open("res://assets/hand%d.bin"%index,FileAccess.READ)
  var w=f.get_32()
  var num=f.get_32()
  var count=f.get_32()
  var rows=f.get_32()
  var ix=f.get_buffer(num*4).to_int32_array()
  var events=JSON.parse_string(f.get_buffer(count).get_string_from_utf8())
  var image=Image.create_from_data(w*2,rows,false,Image.FORMAT_RGBAH,f.get_buffer(w*2*8*rows))
  var mat=ShaderMaterial.new()
  mat.shader=skin_shader
  mat.set_shader_parameter("bank",ImageTexture.create_from_image(image))
  mat.set_shader_parameter("width",w)
  var g=ArrayMesh.new()
  var a=[]
  a.resize(Mesh.ARRAY_MAX)
  var uv=PackedVector2Array()
  var pp=PackedVector3Array()
  for k in w:
   uv.append(Vector2(k/4096.,0))
   var x=image.get_pixel(k,0)
   pp.append(Vector3(x.r,x.g,x.b))
  a[Mesh.ARRAY_VERTEX]=pp
  a[Mesh.ARRAY_NORMAL]=pp
  a[Mesh.ARRAY_TEX_UV]=uv
  a[Mesh.ARRAY_INDEX]=ix
  g.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
  var h=MeshInstance3D.new()
  h.mesh=g
  h.material_override=mat
  h.custom_aabb=AABB(Vector3(-.3,-.25,-.3),Vector3(.6,.5,.6))
  add_child(h)
  var arm=Node3D.new()
  add_child(arm)
  for spec in [[-.004,.056,.035,.042,"485b70"],[.052,.68,.049,.085,"61768d"]]:
   var cuff=MeshInstance3D.new()
   var c=CylinderMesh.new()
   c.height=spec[1]-spec[0]
   c.bottom_radius=spec[2]
   c.top_radius=spec[3]
   var cloth=StandardMaterial3D.new()
   cloth.albedo_color=Color(spec[4])
   cloth.roughness=.95
   c.material=cloth
   cuff.mesh=c
   cuff.position.y=(spec[0]+spec[1])*.5
   arm.add_child(cuff)
  parts.append([events,h,mat,arm])
func stroke(a,t,mat,suffix):
 var contact=Vector4.ZERO
 var pressure=Vector4.ZERO
 for k in a[6].size():
  var ev=a[6][k]
  contact[k]=smoothstep(ev[1]-.119,ev[1]-.048,t)*(1.-smoothstep(ev[2]+.008,ev[2]+.081,t))
  pressure[k]=smoothstep(ev[1]-.048,ev[1],t)*(1.-smoothstep(ev[2]-.041,ev[2]+.008,t))
 mat.set_shader_parameter("contact_"+suffix,contact)
 mat.set_shader_parameter("pressure_"+suffix,pressure)
func perform(t):
 visible=true
 for j in parts.size():
  var pack=parts[j]
  var events=pack[0]
  var h=pack[1]
  var mat=pack[2]
  var arm=pack[3]
  var i=0
  while i+1<events.size() and events[i+1][0]<=t:i+=1
  var a=events[i]
  var b=events[mini(i+1,events.size()-1)]
  var start=maxf(a[1]+.008,b[0]-.38)
  var u=0.0 if i==events.size()-1 else smoothstep(start,maxf(start+.001,b[0]-.048),t)
  stroke(a,t,mat,"a")
  stroke(b,t,mat,"b")
  mat.set_shader_parameter("phase",Vector3(a[2]*9,b[2]*9,u))
  var arc=.007+minf(.014,Vector2(b[3]-a[3],b[4]-a[4]).length()*.12)
  h.position=Vector3(1.877+lerp(a[4],b[4],u),lerp(a[5],b[5],u)+sin(u*PI)*arc,lerp(a[3],b[3],u)-.944)
  arm.position=h.position
  arm.quaternion=Quaternion(Vector3.UP,(Vector3(.82,.69,-.706 if j==1 else -1.235)-h.position).normalized())

