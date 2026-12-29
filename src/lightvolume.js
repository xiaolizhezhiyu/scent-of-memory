// Probe data holds two diffuse bounces. Sample at the shaded surface, not the camera.
export function roomLight(T,scene,data){
 const tex=new T.Data3DTexture(data,25,20,35);
 tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType;
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
 const day={value:1},lamp={value:1},done=new Set();
 scene.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||!m?.isMeshStandardMaterial||done.has(m)||o.isInstancedMesh||m.transparent||
    /^(Leaf|Water|Gauze|Quiet|Campus|clock|session|Filament|Mirror|Window glass)/.test(m.name))return;
  done.add(m);
  const orig=m.onBeforeCompile,key=m.customProgramCacheKey();
  const reflection=m.name==='Piano lacquer'?'0.25':/^Chestnut/.test(m.name)?'0.65':'';
  m.onBeforeCompile=function(s,r){
   orig.call(this,s,r);
   // The opaque pass has a spare alpha channel. Mark only the lacquer and wood.
   if(reflection)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
     '#include <opaque_fragment>\n gl_FragColor.a='+reflection+';');
   Object.assign(s.uniforms,{probeGrid:{value:tex},roomDay:day,roomLamp:lamp});
   s.vertexShader='varying vec3 probeWorld;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n probeWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='varying vec3 probeWorld; uniform highp sampler3D probeGrid; uniform float roomDay; uniform float roomLamp;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
     vec3 Nw=inverseTransformDirection(normal,viewMatrix);
     vec3 pVolume=(probeWorld+Nw*.079-vec3(-1.86,.05,-2.62))/vec3(3.72,2.84,5.24);
     vec4 field=texture(probeGrid,(clamp(pVolume,0.,1.)*vec3(24,19,34)+.5)/vec3(25,20,35));
     field*=field;
     vec3 bounce=field.xyz*vec3(.36,.47,.72)*roomDay+field.w*vec3(.94,.53,.22)*roomLamp;
     irradiance+=bounce*(.88+.12*Nw.y);
     #include <lights_fragment_end>`);
  };
  m.customProgramCacheKey=()=>key+'+indirect317'+reflection;m.needsUpdate=true;
 });
 return (sun,light)=>{day.value=.81+.19*sun;lamp.value=light};
}

