// Native-depth ambient occlusion, contact shadows and short-range diffuse transport.
// The middle pixel remains sharp. All gathers sample the current frame only.
export function createUltra(T,r){
 const gl=r.getContext();
 if(!gl.getExtension('EXT_color_buffer_float'))return null;
 const target=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:true,
   minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:Math.min(4,r.capabilities.maxSamples)});
 target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
 const quad=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const u={image317:{value:target.texture},depth317:{value:target.depthTexture},invSize:{value:new T.Vector2()},
  proj:{value:new T.Matrix4()},invProj:{value:new T.Matrix4()},toSky:{value:new T.Vector3()},room317:{value:0},world317:{value:new T.Matrix4()},clock317:{value:0},lens317:{value:new T.Vector3()}};
 const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 v;
  uniform sampler2D image317,depth317;
  uniform vec2 invSize;
  uniform mat4 proj,invProj;
  uniform vec3 toSky;
  uniform float room317,clock317;
  uniform mat4 world317;
  uniform vec3 lens317;
  vec3 posAt(vec2 p){
   float z=texture2D(depth317,p).r;
   vec4 h=invProj*vec4(p*2.-1.,2.*z-1.,1.);return h.xyz/h.w;
  }
  vec2 uvAt(vec3 p){vec4 clip=proj*vec4(p,1.);return clip.xy/clip.w*.5+.5;}
  float hash21(vec2 k){return fract(52.982*fract(dot(k,vec2(.06711056,.00583715))));}
  // Trace the current depth buffer. Missing or off-screen hits fall back to the cubemap.
  vec3 traceGloss(vec3 p,vec3 n,float rough){
   vec3 eye=normalize(p),dir=reflect(eye,n),origin=p+.004*n;
   float prev=.003;
   for(int i=1;i<=24;i++){
    float f=float(i),stepD=.0035*f+.0029*f*f;
    vec3 a=origin+stepD*dir;if(a.z>-.04)break;
    vec2 uv=uvAt(a);if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999))))break;
    float delta=posAt(uv).z-a.z;
    if(delta>0.){
     if(delta>.055+stepD*.12)break;
     float lo=prev,hi=stepD;
     for(int j=0;j<4;j++){
      float d=.5*(lo+hi);vec3 at=origin+dir*d;
      if(posAt(uvAt(at)).z>at.z)hi=d;else lo=d;
     }
     vec3 hit=origin+hi*dir;uv=uvAt(hit);
     float err=abs(posAt(uv).z-hit.z);
     vec2 border=min(uv,vec2(1.)-uv);
     float weight=smoothstep(.008,.09,min(border.x,border.y))*(1.-smoothstep(.01,.04,err));
     weight*=smoothstep(.011,.035,hi)*(1.-smoothstep(.62,1.73,hi));
     vec2 d=invSize*(1.5+rough*5.)*clamp(hi*3.,.5,3.);
     vec3 glossy=texture2D(image317,uv).rgb*2.;
     glossy+=texture2D(image317,uv+d).rgb+texture2D(image317,uv-d).rgb;
     d.y=-d.y;glossy+=texture2D(image317,uv+d).rgb+texture2D(image317,uv-d).rgb;
     float fresnel=pow(1.-clamp(dot(n,-eye),0.,1.),4.);
     return min(glossy/6.,vec3(.85))*weight*mix(.085,.018,rough)*(.68+1.6*fresnel);
    }
    prev=stepD;
   }
   return vec3(0.);
  }
  void main(){
   vec4 primary=texture2D(image317,v);
   vec3 c=primary.rgb, p=posAt(v);
   if(p.z> -12. && p.z< -.08){
    vec3 a=posAt(v+vec2(invSize.x,0.))-p,b=p-posAt(v-vec2(invSize.x,0.));
    vec3 d=posAt(v+vec2(0.,invSize.y))-p,e=p-posAt(v-vec2(0.,invSize.y));
    vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(d.z)<abs(e.z)?d:e)+vec3(0.,0.,1e-10));
    float rad=clamp(.115*proj[1][1]/(-p.z),.008,.145);
    vec3 bounce=vec3(0.);float occ=0.;
    float phase=hash21(floor(gl_FragCoord.xy))*.82;
    vec2 ray=vec2(cos(phase),sin(phase));
    for(int i=0;i<16;i++){
     float f=(float(i)+.68)/16.;
     vec2 s=v+ray*vec2(invSize.x/invSize.y,1.)*rad*f*f;
     vec3 w=posAt(s)-p;
     float dist=length(w);
     float weight=max(dot(w,N)/max(dist,.0001)-.075,0.)*(1.-smoothstep(.014,.19,dist));
     weight*=smoothstep(.0005,.003,dist);
     occ+=weight;
     bounce+=weight*min(texture2D(image317,s).rgb,vec3(.95));
     ray=mat2(-.737369,.67549,-.67549,-.737369)*ray;
    }
    float shade=1.-clamp(occ*.089,0.,.39);
    c=c*shade+bounce*.017*min(c,vec3(.8));
    if(room317>.5&&(abs(primary.a-.25)<.002||abs(primary.a-.65)<.002))
      c+=traceGloss(p,N,step(.4,primary.a));
    if(room317>.5&&dot(N,toSky)>.015){
     float block=0.;
     for(int i=1;i<=9;i++){
      float j=float(i),dist=.004+j*j*.0018;
      vec3 tip=p+N*.003+toSky*dist;vec2 s=uvAt(tip);
      float dz=posAt(s).z-tip.z;
      float k=smoothstep(.003,.012,dz)*(1.-smoothstep(.018,.06,dz));
      block=max(block,k*(1.-dist*4.));
     }
     c*=1.-.19*block;
    }
   }
   // Keep only light above diffuse white in the glow. No history or in-focus blur.
   vec3 flare=vec3(0.);
   for(int i=0;i<10;i++){
    float j=float(i);vec2 dir=vec2(sin(j*2.4),cos(j*2.4));
    vec3 l=texture2D(image317,v+dir*invSize*(2.+j*1.95)).rgb;
    flare+=clamp(l-vec3(1.12),0.,2.6)*.0045;
   }
   c+=flare;
   // Integrate the visible part of the air column, up to the first surface.
   // Each sample projects back through the real opening onto the exterior canopy.
   // A soft virtual gobo represents leaves between the sun and the room.
   vec3 dir317=normalize(mat3(world317)*p);
   float reach317=min(length(p),6.35);
   if(room317>.5){
    vec3 start317=world317[3].xyz;
    float light317=0.;
    float jitter317=hash21(gl_FragCoord.xy);
    for(int i=0;i<14;i++){
      vec3 at317=start317+dir317*(float(i)+.29+.42*jitter317)*(reach317/14.);
      float z317=at317.z+2.615;
      vec2 win317=at317.xy+vec2(-.447,.489)*z317;
      float panel317=1.-smoothstep(.6,.735,abs(abs(win317.x)-.697));
      float gap317=panel317*(1.-smoothstep(.67,.81,abs(win317.y-1.715)));
      gap317*=smoothstep(-.045,.12,z317)*(1.-smoothstep(2.95,4.7,z317));
      vec2 leaf317=win317+vec2(.026*sin(clock317*.59+win317.y*3.),.011*cos(clock317*.91));
      float leaves317=sin(leaf317.x*9.4+leaf317.y*3.2)+.64*cos(leaf317.y*14.-leaf317.x*3.2)+.36*sin(leaf317.x*25.+leaf317.y*10.);
      light317+=gap317*(.20+.8*smoothstep(-.74,1.12,leaves317));
    }
    float hg317=pow(max(0.,dot(dir317,normalize(vec3(-.447,.489,-1.)))),5.);
    c+=light317*(reach317/14.)*(.0068+.023*hg317)*vec3(1.,.69,.38);
    float air317=1.-exp(-max(length(p)-1.7,0.)*.005);
    c=mix(c,vec3(.21,.29,.39),min(air317,.082));
   }
   // The warm highlight glow has a separate, broad radius. Never soften the base image.
   vec3 halation317=vec3(0.);
   for(int i=0;i<12;i++){
     float j=float(i),a=j*2.4;
     vec2 d=vec2(cos(a),sin(a))*vec2(.5625,1.)*(.004+j*.0029);
     vec3 lum317=texture2D(image317,v+d).rgb;
     halation317+=clamp(lum317-.66,0.,1.7)*.003;
   }
   c+=halation317*vec3(1.,.82,.67);
   float value317=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(value317),c,1.042);
   c*=mix(vec3(.967,1.019,1.058),vec3(1.041,1.012,.979),smoothstep(.018,.41,value317));
   // Split-diopter at the measured subject plane. Only distant defocus
   // is integrated. Protected zones cover the hands, printed notes and phone.
   if(lens317.y>.01){
    float z317=-p.z;
    float coc317=smoothstep(lens317.x*1.12,lens317.x*1.91,z317)*lens317.y;
    if(coc317>.55){
     float ang317=hash21(floor(gl_FragCoord.xy*.5))*6.283185;
     vec2 phi317=vec2(cos(ang317),sin(ang317));
     vec3 sum317=primary.rgb;float amount317=1.;
     for(int i=0;i<25;i++){
      vec2 uv317=v+sqrt((float(i)+.5)/25.)*phi317*invSize*coc317;
      float w317=smoothstep(lens317.x*1.08,lens317.x*1.34,-posAt(uv317).z);
      sum317+=texture2D(image317,uv317).rgb*w317;amount317+=w317;
      phi317=mat2(-.737369,.67549,-.67549,-.737369)*phi317;
     }
     vec3 original317=max(primary.rgb,vec3(.00015));
     vec3 softened317=sum317/amount317;
     c=mix(c,softened317*clamp(c/original317,.69,1.28)+max(c-primary.rgb*1.28,vec3(0.)),.83*smoothstep(.5,2.6,coc317));
    }
   }
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   if(lens317.z>.5){
     // Match the toe of the Cycles AgX opening. Subtle colour in deep
     // shadows, a warm shoulder, and exposure-independent fine film grain.
     vec3 ex317=gl_FragColor.rgb;
     float grey317=dot(ex317,vec3(.2126,.7152,.0722));
     vec3 lo317=vec3(.016,.029,.044)*(1.-smoothstep(.0,.37,grey317));
     vec3 hi317=vec3(.022,.009,-.014)*smoothstep(.17,.68,grey317);
     vec2 at317=gl_FragCoord.xy+vec2(floor(clock317*24.)*23.7,0.);
     float grain317=(hash21(at317)+hash21(at317.yx+85.3)-1.)*.017;
     gl_FragColor.rgb=clamp(ex317+lo317+hi317+grain317,0.,1.);
   }
  }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);mesh.frustumCulled=false;quad.add(mesh);
 return {dispose(){target.dispose();material.dispose();mesh.geometry.dispose()},
 render(scene,cam,inside,time=0){
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  if(target.width!==w||target.height!==h){target.setSize(w,h);u.invSize.value.set(1/w,1/h)}
  u.proj.value.copy(cam.projectionMatrix);u.invProj.value.copy(cam.projectionMatrixInverse);
  u.room317.value=inside?1:0;
  r.setRenderTarget(target);r.render(scene,cam);
  const name=cam.userData.id317,idx=cam.userData.lens317;
  const focus=({0:.78,4:.85,10:.48,15:.58,16:.93,17:.725,20:.98,22:.71,24:.393,28:.616,31:.99,32:.76,34:.83,35:1.39,37:.92,41:1.00})[idx];
  const cinema=location.hash==='#render317';
  u.lens317.value.set(focus||1,inside&&cinema&&focus?(name==='piano'?4.4:8.1):0,cinema?1:0);
  u.world317.value.copy(cam.matrixWorld);u.clock317.value=time;
  u.toSky.value.set(-.4,.42,-.86).transformDirection(cam.matrixWorldInverse);
  r.setRenderTarget(null);r.render(quad,eye);
 }};
}

