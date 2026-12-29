extends Node3D
const Tracer=preload("res://Trace317.gd")
var cam=Camera3D.new()
var env=Environment.new()
var lighting=WorldEnvironment.new()
var rt
var room
var lamp
var sun
var fill
var sash
var cover
var record
var dust
var window_open=false
var lid_open=true
var warm=false
var tint=0.0
var desk_on=true
var want_rt=true
var pianist=preload('res://Pianist.gd').new()
var piano
var has_session=false
var demo_time=-1.
var wind
var keys={}
var track=[]
var tick=0
var clock=0.0
var mouse_down=false
var shot=0
var fly=0.0
var from_pos:Vector3
var from_q:Quaternion
var target_q:Quaternion
var hud=CanvasLayer.new()
var label=Label.new()
var hint=Label.new()
var reel=false
var reel_start=0.
var review=false
var bench=false
var frames=[]
var sample_start=0
var previous_us=0
var heavy=true
var last_size=Vector2i.ZERO
var sky_material
var breeze=preload('res://Breeze.gd').new()
var path_lights=[]
var tour=false
var tour_time=0.0
var idle=0.0
var status=""
var mood_changed=false
var cover_angle=1.0
var window_amount=0.0
var presets=[
 [Vector3(-.61,1.255,2.32),Vector3(.095,1.20,-1.50),54.0,"清晨"],
 [Vector3(-.38,1.406,-1.48),Vector3(-.85,1.49,-5.94),45.0,"窗边"],
 [Vector3(.862,1.265,-.97),Vector3(1.344,.803,-1.055),40.0,"钢琴"],
 [Vector3(-.64,1.245,-.06),Vector3(-1.57,1.06,-1.086),50.0,"书桌"],
 [Vector3(.98,1.488,-.47),Vector3(1.626,1.372,-.998),28.0,"明信片"],
 [Vector3(.44,1.38,1.952),Vector3(-.52,1.086,-.943),53.0,"床边"],
 [Vector3(.93,1.426,1.09),Vector3(1.597,1.12,1.485),52.0,"洗漱台"]
]
func _ready():
 bench=OS.get_cmdline_user_args().has('--bench')
 review=OS.get_cmdline_user_args().has("--proof")
 DisplayServer.window_set_title("记忆嗅觉    /    ROOM 317      •      Vulkan")
 var doc=GLTFDocument.new()
 var data=GLTFState.new()
 if doc.append_from_file("res://assets/room.glb",data)!=OK:
  push_error("Missing room.glb")
  get_tree().quit(2)
  return
 room=doc.generate_scene(data)
 add_child(room)
 add_child(cam)
 quality()
 cam.near=.022
 cam.far=45.0
 cam.current=true
 cam.rotation_order=EULER_ORDER_YXZ
 setup_materials(room)
 setup_world()
 setup_audio()
 if has_session:add_child(pianist)
 setup_ui()
 go(0,true)
 var args=OS.get_cmdline_user_args()
 if "--reel" in args:
  reel=true
  hud.visible=false
  rt.ray_count=8
 if "--warm" in args:warm=true
 if "--tour" in args:tour=true
 if "--no-rt" in args:want_rt=false
 if "--piano" in args:
  go(2,true)
  if not review and has_session:piano.play()
 if review or bench:hud.visible=false
 print("317 | ",RenderingServer.get_video_adapter_name()," | keys ",keys.size()," | sash ",is_instance_valid(sash)," | lid ",is_instance_valid(cover))

func quality():
 last_size=get_window().size
 var size=Vector2(last_size)
 if size.x<8.0 or size.y<8.0:return
 var pixels=3600000. if heavy else 1900000.
 get_viewport().scaling_3d_scale=clamp(sqrt(pixels/(size.x*size.y)),.61,1.5 if heavy else 1.)
func setup_materials(o):
 var name317=String(o.name)
 if name317=="Tap" or name317.begins_with("Flow"):o.visible=false
 if name317=="Sash":sash=o
 if name317=="Fallboard":cover=o
 if name317=="Vinyl":record=o
 if name317.begins_with("K") and name317.substr(1).is_valid_int():keys[int(name317.substr(1))]=[o,o.position.y]
 if o is MeshInstance3D and o.mesh:
  for k in o.mesh.get_surface_count():
   var m=o.mesh.surface_get_material(k)
   if m is StandardMaterial3D:
    var mn=String(m.resource_name)
    m.texture_filter=BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
    if name317=="Quiet":
     sky_material=m
     m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
     o.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
     o.scale.x*=1.42
     o.scale.y*=1.34
    if mn.contains("Gauze") or name317.begins_with("Pane") or mn.contains("glass"):
     o.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    if mn.contains("Leaf") or name317.contains("Leaf"):
     o.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
     m.cull_mode=BaseMaterial3D.CULL_DISABLED
     m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
     m.alpha_scissor_threshold=.24
     if name317.begins_with("Exterior"):
      m=m.duplicate()
      o.set_surface_override_material(k,m)
      m.albedo_color=Color(.54,.66,.42)
      m.emission_enabled=true
      m.emission_texture=m.albedo_texture
      m.emission=Color(.25,.32,.31)
      m.emission_energy_multiplier=.55
    if mn.contains("Filament") or name317 in ["Candlelight","Bulb"]:
     m.emission_enabled=true
     m.emission=Color(1.,.73,.44)
     m.emission_energy_multiplier=1.85
     o.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    if mn=="Mirror":
     m.albedo_color=Color(.65,.7,.76)
     m.metallic=1
     m.roughness=.025
    breeze.add_mesh(o,k,m)
 for c in o.get_children():setup_materials(c)

func omni(pos:Vector3,col:String,energy:float,radius:float,shadow=false):
 var o=OmniLight3D.new()
 add_child(o)
 o.position=pos
 o.light_color=Color(col)
 o.light_energy=energy
 o.omni_range=radius
 o.omni_attenuation=1.45
 o.shadow_enabled=shadow
 o.shadow_bias=.065
 o.shadow_normal_bias=.52
 o.light_size=.043
 o.light_volumetric_fog_energy=.24
 return o

func setup_world():
 add_child(lighting)
 lighting.environment=env
 env.background_mode=Environment.BG_COLOR
 env.background_color=Color("9db4c9")
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color("afc8e6")
 env.ambient_light_energy=.22
 env.tonemap_mode=Environment.TONE_MAPPER_ACES
 env.tonemap_exposure=.84
 env.adjustment_enabled=true
 env.adjustment_contrast=1.035
 env.adjustment_saturation=.98
 env.ssao_enabled=true
 env.ssao_radius=.39
 env.ssao_intensity=1.30
 env.ssao_power=1.55
 env.ssao_detail=.55
 env.ssil_enabled=false
 env.ssil_radius=1.12
 env.ssil_intensity=1.35
 env.ssr_enabled=false
 env.ssr_max_steps=74
 env.glow_enabled=true
 env.glow_intensity=.38
 env.glow_strength=1.08
 env.glow_bloom=.034
 env.glow_hdr_threshold=1.1
 env.glow_blend_mode=Environment.GLOW_BLEND_MODE_ADDITIVE
 env.volumetric_fog_enabled=true
 env.volumetric_fog_density=.011
 env.volumetric_fog_length=8.8
 env.volumetric_fog_albedo=Color("e5c998")
 env.volumetric_fog_ambient_inject=.115
 env.volumetric_fog_anisotropy=.51
 env.volumetric_fog_temporal_reprojection_enabled=false
 sun=DirectionalLight3D.new()
 add_child(sun)
 sun.position=Vector3(-2.35,4.3,-7.4)
 sun.look_at(Vector3(.25,.64,-.16))
 sun.light_color=Color("ffd3a1")
 sun.light_energy=3.3
 sun.light_angular_distance=.84
 sun.shadow_enabled=true
 sun.directional_shadow_max_distance=15.
 sun.shadow_bias=.031
 sun.shadow_normal_bias=.43
 sun.light_volumetric_fog_energy=1.02
 fill=omni(Vector3(-.14,1.93,-2.88),"b1d7ff",3.42,5.3)
 lamp=omni(Vector3(-1.423,1.225,-.43),"ffac58",1.1,2.1,true)
 omni(Vector3(.17,2.28,.02),"ffc896",.48,4.1)
 omni(Vector3(-.24,1.96,1.85),"b2c7f9",.33,3.8)
 omni(Vector3(1.45,1.95,1.48),"ffc887",.4,2.2,true)
 omni(Vector3(1.64,1.51,-.383),"ff9c49",.14,1.1)
 omni(Vector3(-.5,1.03,-2.4),"ffae60",.09,.96)
 omni(Vector3(-1.68,1.63,-1.15),"ff9d58",.31,1.72)
 var fx=Compositor.new()
 rt=Tracer.new()
 fx.compositor_effects=[rt]
 lighting.compositor=fx
 var probe=ReflectionProbe.new()
 add_child(probe)
 probe.size=Vector3(3.8,2.95,5.37)
 probe.position=Vector3(0,1.47,0)
 probe.origin_offset=Vector3(.78,-.33,-.93)
 probe.box_projection=true
 probe.interior=true
 probe.intensity=.56
 setup_dust()
func setup_dust():
 dust=MultiMeshInstance3D.new()
 var cloud=MultiMesh.new()
 cloud.transform_format=MultiMesh.TRANSFORM_3D
 var speck=SphereMesh.new()
 speck.radius=.0017
 speck.height=.0034
 speck.radial_segments=5
 speck.rings=2
 var mat=StandardMaterial3D.new()
 mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 mat.albedo_color=Color(1.0,.88,.68,.47)
 mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
 speck.material=mat
 cloud.mesh=speck
 cloud.instance_count=260
 var rng=RandomNumberGenerator.new()
 rng.seed=317
 for i in cloud.instance_count:
  var pos=Vector3(rng.randf_range(-1.53,1.56),rng.randf_range(.45,2.38),rng.randf_range(-2.44,1.4))
  cloud.set_instance_transform(i,Transform3D(Basis.IDENTITY.scaled(Vector3.ONE*rng.randf_range(.37,1.21)),pos))
 dust.multimesh=cloud
 dust.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
 add_child(dust)

func sound(stem,db,looping=false,play_now=true):
 var a=AudioStreamPlayer.new()
 a.stream=AudioStreamMP3.load_from_file("res://assets/"+stem+".mp3")
 a.stream.loop=looping
 a.volume_db=db
 add_child(a)
 if not looping and play_now:a.finished.connect(a.queue_free)
 if play_now and not review:a.play()
 return a
func setup_audio():
 sound("ambient",-13,true)
 wind=sound("wind",-31,true)
 has_session=FileAccess.file_exists("res://assets/piano.mp3") and FileAccess.file_exists("res://assets/performance.json") and FileAccess.file_exists("res://assets/hand0.bin") and FileAccess.file_exists("res://assets/hand1.bin")
 if has_session:
  piano=sound("piano",-3,false,false)
  track=JSON.parse_string(FileAccess.get_file_as_string("res://assets/performance.json")).notes
func setup_ui():
 add_child(hud)
 var family=SystemFont.new()
 family.font_names=PackedStringArray(["Microsoft YaHei UI","Microsoft YaHei","Arial"])
 for h in [label,hint]:
  hud.add_child(h)
  h.add_theme_font_override("font",family)
  h.add_theme_font_size_override("font_size",17)
  h.add_theme_color_override("font_color",Color("f3e6ce"))
  h.add_theme_color_override("font_shadow_color",Color("100e0bea"))
  h.add_theme_constant_override("shadow_offset_y",2)
  h.add_theme_constant_override("shadow_outline_size",4)
 label.position=Vector2(42,32)
 hint.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
 hint.position=Vector2(42,839)
 hint.text="按住左键环顾   ·   WASD 移动   ·   1–7 机位   ·   T 运镜   ·   F2 光追   ·   F3 画质   ·   M 氛围   ·   L 台灯   ·   E 开窗   ·   K 琴盖   ·   P 钢琴   ·   H 隐藏"
func go(i,instant=false):
 shot=i
 from_pos=cam.position
 from_q=cam.quaternion
 var d=presets[i]
 target_q=Basis.looking_at((d[1]-d[0]).normalized(),Vector3.UP).get_rotation_quaternion()
 if instant:
  cam.position=d[0]
  cam.quaternion=target_q
  cam.fov=d[2]
  fly=0
 else:fly=1.0
 idle=0
func _input(e):
 if e is InputEventMouseButton:
  if e.button_index==MOUSE_BUTTON_LEFT:mouse_down=e.pressed
  if e.button_index==MOUSE_BUTTON_WHEEL_UP:cam.fov=max(23.,cam.fov-2.)
  if e.button_index==MOUSE_BUTTON_WHEEL_DOWN:cam.fov=min(76.,cam.fov+2.)
 if e is InputEventMouseMotion and mouse_down:
  tour=false
  fly=0
  cam.rotation.y-=e.relative.x*.0024
  cam.rotation.x=clamp(cam.rotation.x-e.relative.y*.0024,-1.38,1.38)
 if e is InputEventKey and e.pressed and not e.echo:
  idle=0
  if e.keycode>=KEY_1 and e.keycode<=KEY_7:
   tour=false
   go(e.keycode-KEY_1)
  match e.keycode:
   KEY_ESCAPE:get_tree().quit()
   KEY_F2:
    want_rt=not want_rt
    hud.visible=true
   KEY_F3:
    heavy=not heavy
    rt.ray_count=5 if heavy else 3
    quality()
   KEY_M:warm=not warm
   KEY_L:
    desk_on=not desk_on
    sound("key",-11)
   KEY_H:hud.visible=not hud.visible
   KEY_T:
    tour=not tour
    tour_time=0.0
   KEY_E:
    window_open=not window_open
    sound("slide",-7)
   KEY_K:
    lid_open=not lid_open
    if not lid_open and has_session:piano.stop()
    sound("lid",-8)
   KEY_P:
    tour=false
    lid_open=true
    if not has_session:go(2)
    elif piano.playing:piano.stop()
    else:
     piano.play()
     go(2)
   KEY_F11:
    var w=get_window()
    w.mode=Window.MODE_WINDOWED if w.mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
func move_room(delta):
 var d=Vector3(int(Input.is_key_pressed(KEY_D))-int(Input.is_key_pressed(KEY_A)),0,int(Input.is_key_pressed(KEY_S))-int(Input.is_key_pressed(KEY_W)))
 if d.length()>0.:
  tour=false
  fly=0
  var p=cam.position+d.normalized().rotated(Vector3.UP,cam.rotation.y)*delta*1.35
  p.x=clamp(p.x,-1.46,1.17)
  p.z=clamp(p.z,-2.18,2.35)
  if p.x<-.65 and p.z>-.03:p.x=-.65
  if p.x<-.89 and p.z<-.04 and p.z> -2.05:p.x=-.89
  if p.z>.72 and p.x>.97:p.x=.97
  cam.position=p
 if tour:
  tour_time+=delta
  if tour_time>6.4:
   go((shot+1)%presets.size())
   tour_time=0
  elif fly<=0:
   cam.position.x+=.014*delta
   cam.rotate_y(.009*delta)
 if fly>0:
  fly=max(0.,fly-delta*(.38 if tour else .72))
  var f=smoothstep(0.,1.,1.-fly)
  cam.position=from_pos.lerp(presets[shot][0],f)+Vector3.UP*.043*sin(f*PI)
  cam.quaternion=from_q.slerp(target_q,f)
  cam.fov=lerp(cam.fov,float(presets[shot][2]),1.-exp(-delta*4.6))
func _process(delta):
 if rt==null:return
 if get_window().size!=last_size:quality()
 tick+=1
 clock+=delta
 idle+=delta
 move_room(delta)
 if reel:compose_reel(maxf(0.,(tick-17)/30.))
 var a=1.-exp(-delta*3.2)
 tint=lerp(tint,float(warm),a)
 lamp.light_energy=lerp(lamp.light_energy,(.48+.07*tint)*float(desk_on),a*1.35)
 sun.light_energy=lerp(2.05,1.82,tint)
 sun.light_color=Color("ffe1b4").lerp(Color("ff9958"),tint)
 fill.light_color=Color("a8c9ff").lerp(Color("efac83"),tint)
 fill.light_energy=lerp(1.96,1.28,tint)
 env.ambient_light_energy=lerp(.162,.123,tint)
 rt.enabled_rt=want_rt
 rt.lamp_strength=lamp.light_energy
 rt.sun_strength=lerp(1.,.58,tint)
 if sky_material:sky_material.albedo_color=Color.WHITE.lerp(Color("ffc49e"),tint)
 window_amount=lerp(window_amount,float(window_open),a)
 breeze.advance(window_amount,tint)
 if sash:sash.position.x=-.705+window_amount*1.185
 cover_angle=lerp(cover_angle,float(lid_open),a)
 if cover:cover.rotation.x=-1.544*cover_angle
 wind.volume_db=-35.+window_amount*20.
 if record:record.rotation.y=-clock*3.49
 if dust:
  dust.position.y=.041*sin(clock*.57)
  dust.rotation.y=.022*sin(clock*.4)
 if not keys.is_empty():
  var notes={}
  if has_session:pianist.visible=false
  if has_session and (piano.playing or demo_time>=0.):
   var t=demo_time if demo_time>=0. else piano.get_playback_position()+AudioServer.get_time_since_last_mix()-AudioServer.get_output_latency()
   if shot==2 and fly<.18 and cam.position.distance_to(presets[2][0])<.15 and cover_angle>.93:
    pianist.perform(t)
   for ev in track:
    if ev[0]>t+.06:break
    if t<ev[0]+ev[3]+.04:notes[int(ev[1])]=smoothstep(ev[0]-.048,ev[0],t)*(1.-smoothstep(ev[0]+ev[3]-.041,ev[0]+ev[3]+.008,t))
  for pitch in keys:keys[pitch][0].position.y=keys[pitch][1]-.008*notes.get(pitch,0.)
 if tick%8==1:
  var mark="VULKAN RT  /  开" if rt.ready_rt and rt.passes>0 and want_rt else "FORWARD+  /  光追关" if rt.attempted else "光照准备中"
  label.text="317     /     "+("暮色" if warm else "晨雾")+"     ·     "+presets[shot][3]+"          "+mark+"        "+str(int(Engine.get_frames_per_second()))+" FPS"
  hint.modulate.a=1.-smoothstep(7.,10.,idle)
  label.modulate.a=1.-.72*smoothstep(7.,10.,idle)
 if review:proof()
 if bench:profile_rt()
func compose_reel(t):
 # All moves follow the same piano clock. The first 16 frames warm the material cache.
 var v=Vector3.ZERO
 var at=Vector3.ZERO
 var s=0.
 var fov=52.
 demo_time=t
 shot=0
 var q=smoothstep(9.,18.7,t)
 warm=q>.5
 tint=q
 window_open=t>3.2
 if t<4.28:
  s=t/4.28
  v=Vector3(-.72+.24*s,1.145+.097*s,2.355-.365*s)
  at=Vector3(.08+.13*s,1.23,-1.585)
  fov=54.-3.3*s
 elif t<8.57:
  s=(t-4.28)/4.29
  shot=2
  v=Vector3(.811+.105*s,1.286-.045*s,-1.05+.16*s)
  at=Vector3(1.353,.817,-.948-.06*s)
  fov=43.-3.*s
 elif t<12.:
  s=(t-8.57)/3.43
  v=Vector3(-.67-.092*s,1.213+.07*s,-.025-.262*s)
  at=Vector3(-1.526,1.07,-1.022)
  fov=49.-3.*s
 elif t<15.43:
  s=(t-12.)/3.43
  v=Vector3(.975+.099*s,1.48+.07*s,-.58-.226*s)
  at=Vector3(1.632,1.389,-.969-.088*s)
  fov=26.-1.8*s
 elif t<19.72:
  s=(t-15.43)/4.29
  v=Vector3(-.145-.393*s,1.425+.036*s,-1.24-.376*s)
  at=Vector3(-1.28-.35*s,1.565,-5.72)
  fov=44.-3.5*s
 else:
  s=(t-19.72)/4.28
  v=Vector3(-.27-.29*s,1.35-.096*s,1.885+.45*s)
  at=Vector3(.12-.083*s,1.218,-1.555)
  fov=48.1+s*4.32
 cam.position=v
 cam.look_at(at)
 cam.fov=fov
 if tick==739:
  print("317 | Reel complete, traced ",rt.passes," frames.")
  get_tree().quit()
func profile_rt():
 var now=Time.get_ticks_usec()
 if tick%132==1:
  frames=[]
  var variant=int(tick/132.)
  if variant>3:
   get_tree().quit()
   return
  want_rt=variant!=3
  rt.ray_count=[5,3,3,3][variant]
  if variant==2:get_viewport().scaling_3d_scale=1.0
 if tick%132==12:sample_start=now
 if tick%132>12 or tick%132==0:frames.append((now-previous_us)*.001)
 if tick%132==0:
  frames.sort()
  print("BENCH ",tick,"  RT=",want_rt,"  rays=",rt.ray_count,"   fps=",snapped(120000000./(now-sample_start),.1),"  median ms=",snapped(frames[60],.01),"  p90 ms=",snapped(frames[108],.01))
 previous_us=now
func proof():
 if tick==20:save_shot("on")
 if tick==24:want_rt=false
 if tick==38:save_shot("off")
 if tick==41:
  want_rt=true
  rt.diagnostic=true
 if tick==51:save_shot("ao")
 if tick==55:
  rt.diagnostic=false
  warm=true
  tint=1.
 if tick==68:save_shot("warm")
 if tick==72:
  go(2,true)
  demo_time=6.93
 if tick==86:save_shot("keys")
 if tick==90:
  demo_time=-1.
  go(1,true)
 if tick==100:save_shot("window")
 if tick==104:go(3,true)
 if tick==114:save_shot("desk")
 if tick==115:
  go(0,true)
  hud.visible=true
  idle=0.
 if tick==121:save_shot("ui")
 if tick==122:
  print("317 | submitted frames ",rt.passes," | end FPS ",Engine.get_frames_per_second())
  get_tree().quit()
func save_shot(tag):
 await RenderingServer.frame_post_draw
 var img=get_viewport().get_texture().get_image()
 DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://../.tools/engine/"))
 img.save_jpg(ProjectSettings.globalize_path("res://../.tools/engine/"+tag+".jpg"),.95)
func _exit_tree():
 if rt:
  lighting.compositor=null
  rt.release()
 if not has_session and is_instance_valid(pianist):pianist.free()

