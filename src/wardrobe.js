// Weave stays in sleeve space through all fingerings and camera moves.
export function jersey(T,cuff){
 const m=new T.MeshStandardMaterial({color:cuff?0x637b89:0x718999,roughness:.86});
 m.customProgramCacheKey=()=>cuff?'rib317':'wash317';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cloth317;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncloth317=position;');
  s.fragmentShader='varying vec3 cloth317;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float theta=atan(cloth317.z,cloth317.x);
   float h=cloth317.y;
   float warp=theta*64.+.28*sin(h*306.);
   float thread=sin(warp);
   float twill=sin(theta*132.+h*2380.)*sin(theta*119.-h*2940.);
   float marl=.36*sin(theta*8.+h*77.)+.16*cos(theta*19.-h*175.)+.47*cos(h*234.+theta*3.);
   float band=1.-smoothstep(.00048,.00112,abs(h-.0458));
   float seams=band*smoothstep(-.12,.31,sin(theta*58.));
   float body=.974+.073*marl+.031*twill;
   float rib=.895+.102*thread+.028*twill+.035*marl+.315*seams;
   diffuseColor.rgb*=`+(cuff?'rib;':'body;')).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor-.06*twill-.04*marl,.5,1.);
  `).replace('#include <opaque_fragment>',`
   float edge317=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=diffuseColor.rgb*(.058+edge317*.185);
   #include <opaque_fragment>`);
 };
 return m;
}
export function skinLight(T){
 const m=new T.MeshStandardMaterial({color:0xe0a88a,roughness:.605,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'skin317';
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float e317=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight+=diffuseColor.rgb*(vec3(.032,.023,.019)+e317*vec3(.09,.048,.029));
   #include <opaque_fragment>`);
 };
 return m;
}

