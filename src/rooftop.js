// Rooftop at the end of the day. Geometry, atmosphere and wind are local to this shot.
export function createRoof(T,assets){
 const scene=new T.Scene(),V=T.Vector3,P=Math.PI,TAU=2*P,{sin,cos}=Math;
 const tm={value:0};let seed=197944;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),U=(x,y)=>x+(y-x)*random();
 const canvas=(w,h)=>{const p=document.createElement('canvas');p.width=w;p.height=h;return p.getContext('2d')};
 function texture(c){const q=new T.CanvasTexture(c.canvas);q.colorSpace=T.SRGBColorSpace;q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=4;return q}
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>Math.floor(random()*256)),256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;
 const sky=new T.Mesh(new T.SphereGeometry(42,48,24),new T.ShaderMaterial({
  depthWrite:false,side:T.BackSide,toneMapped:false,uniforms:{time:tm,n:{value:noise}},
  vertexShader:'varying vec3 dir; void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform sampler2D n; uniform float time;
  float noise(vec2 a){vec2 f=fract(a);return texture2D(n,(floor(a)+f*f*(3.-2.*f)+.5)/256.).r;}
  float fbm(vec2 p){
   mat2 m=mat2(1.72,1.05,-1.05,1.72);float h=0.;
   h+=.498*noise(p);p=m*p+15.;
   h+=.252*noise(p);p=m*p+5.;
   h+=.130*noise(p);p=m*p+37.;
   h+=.063*noise(p);p=m*p+19.;
   h+=.035*noise(p);p=m*p;
   return h+.022*noise(p);
  }
  void main(){
   vec3 d=normalize(dir);float h=d.y;
   vec2 p=vec2(atan(d.x,-d.z),asin(d.y));
   float dist=distance(d,normalize(vec3(.26,.154,-1.)));
   float east=exp(-1.8*dist);
   vec3 col=mix(vec3(1.,.423,.174),vec3(.688,.242,.235),smoothstep(.03,.21,h));
   col=mix(col,vec3(.215,.204,.395),smoothstep(.145,.4,h));
   col=mix(col,vec3(.092,.187,.347),smoothstep(.28,.77,h));
   col+=vec3(.15,.234,.10)*east*east;
   vec2 r=p*vec2(3.1,14.5)+vec2(27.+time*.021,67.5);
   r.y+=.30*sin(p.x*7.+.4)+.10*sin(19.*p.x);
   float hi=fbm(r*vec2(1.32,3.6)+31.);
   float w=fbm(r+hi*.36);
   float field=w+.17*hi-.08*exp(-18.*dist);
   float amt=smoothstep(.48,.665,field)*smoothstep(.06,.25,h);
   vec3 dusk=mix(vec3(.39,.28,.42),vec3(.21,.237,.362),smoothstep(.19,.56,h));
   vec3 cloud=mix(vec3(1.01,.615,.375),dusk,smoothstep(.49,.695,field+.13*h));
   cloud+=vec3(.30,.109,.035)*east;
   col=mix(col,cloud,amt);
   col+=vec3(.093,.027,.008)*smoothstep(.45,.69,hi);
   float veil=smoothstep(.60,.72,fbm(vec2(p.x*4.+31.+.03*time,h*42.+12.)))*smoothstep(.04,.11,h)*(1.-smoothstep(.20,.34,h));
   col=mix(col,vec3(.70,.359,.325)+vec3(.49,.26,.064)*east,veil*.85);
   // Broken wisps above the ridge, with a narrow sunlit lower edge and a lilac core.
   vec2 cp=p*vec2(5.4,32.)+vec2(9.+.027*time,18.);
   cp.y+=1.16*sin(3.4*p.x+1.68)+.49*fbm(cp*.89);
   float ca=fbm(cp)+.23*fbm(cp*vec2(2.3,3.5));
   float layer=smoothstep(.083,.212,h)*(1.-smoothstep(.38,.6,h));
   vec3 edge=mix(vec3(.87,.375,.17),vec3(.223,.129,.226),smoothstep(.595,.77,ca));
   col=mix(col,edge+vec3(.56,.223,.064)*east*east,.86*layer*smoothstep(.53,.684,ca));
   col+=vec3(.635,.254,.050)*exp(-8.*dist)+vec3(2.15,1.32,.38)*exp(-41.*dist);
   col=mix(col,vec3(4.2,3.48,1.7),1.-smoothstep(.026,.0276,dist));
   for(int i=0;i<3;i++){
    float k=float(i);float ridge=fbm(vec2(p.x*(4.+1.23*k)+6.,1.1+73.*k));
    float y=.093-.047*k+(ridge-.48)*.175-.021*cos(8.*p.x+2.*k);
    vec3 land=mix(vec3(.61,.395,.413),vec3(.24,.23,.34),k*.48)+vec3(.298,.144,.052)*east;
    float strata=fbm(vec2(p.x*15.+k*17.+h*9.,h*27.-p.x*2.));
    land*=.81+.35*strata;
    land+=vec3(.084,.041,.024)*smoothstep(.006,.08,y-h);
    land=mix(land,col,.145*exp(-max(y-h,0.)*66.));
    col=mix(col,land,1.-smoothstep(y-.0014,y+.0014,h));
   }
   float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453123);
   gl_FragColor=vec4(col+.008*(grain-.5),1.);
  }`
 }));scene.add(sky);sky.renderOrder=-20;
 scene.fog=new T.FogExp2(0xd78981,.0235);
 function mat(color,options={}){return new T.MeshStandardMaterial({color,roughness:.71,...options})}
 function mesh(geo,m,par=scene,shadow=true){let o=new T.Mesh(geo,m);o.castShadow=shadow;o.receiveShadow=true;par.add(o);return o}
 const unit=new T.BoxGeometry(1,1,1),grouped=new Map(),obj=new T.Object3D();
 function box(m,x,y,z,w,h,d,angle=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,angle,0);obj.updateMatrix();
  if(!grouped.has(m))grouped.set(m,[]);grouped.get(m).push(obj.matrix.clone())
 }
 const tube=new T.CylinderGeometry(1,1,1,12);
 function rod(m,a,b,r,par=scene){let v=new V(...a),u=new V(...b).sub(v),o=mesh(tube,m,par);o.position.copy(v).addScaledVector(u,.5);o.scale.set(r,u.length(),r);o.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize());return o}
 const steel=mat(0x485060,{roughness:.39,metalness:.46}),ink=mat(0x1a2132),rust=mat(0x784941),cable=mat(0x292535),sunny=mat(0xf0bc8e);
 function aged(c1,c2){
  const c=canvas(512,512);c.fillStyle=c1;c.fillRect(0,0,512,512);
  for(let i=0;i<22000;i++){c.fillStyle=i%2?c2:'#ffffff';c.globalAlpha=U(.02,.13);c.fillRect(U(0,512),U(0,512),U(.2,3),U(.8,4))}
  for(let i=0;i<160;i++){c.globalAlpha=U(.015,.072);c.fillStyle=c2;c.fillRect(U(0,512),0,U(.4,15),U(13,490))}
  return texture(c)
 }
 const plaster=aged('#b89683','#503c3b');
 const concrete=mat(0xffffff,{map:plaster,bumpMap:plaster,bumpScale:.011,roughness:.82});
 const relief=new T.TextureLoader().load('data:image/jpeg;base64,'+assets['white_plaster_02_disp.jpg']);
 relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.repeat.set(5.5,4.8);relief.anisotropy=8;
 const ground=mat(0x847680,{roughness:.69,metalness:.12,bumpMap:relief,bumpScale:.019,roughnessMap:relief});
 ground.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float grit317=texture2D(bumpMap,vBumpMapUv).r;
   vec2 paving317=((vBumpMapUv/vec2(5.5,4.8)-.5)*vec2(13.,-11.)+vec2(0.,2.2))/vec2(.99,.97);
   float slab317=fract(sin(dot(floor(paving317),vec2(47.5,37.9)))*892.69);
   diffuseColor.rgb*=clamp(.36+grit317*.81+slab317*.34,.4,1.27);
   `)};
 box(ground,0,-.115,.2,13,.23,11);
 for(let j=0;j<7;j++)box(concrete,0,.003,-2+j*.97,12,.008,.01);
 for(let j=-6;j<7;j++)box(concrete,j*.99,.003,.2,.013,.008,6);
 box(concrete,0,.246,-2.65,12,.496,.23);box(steel,0,.507,-2.64,12,.038,.265);
 for(let x=-6;x<=6;x+=1.5){
  box(steel,x,.829,-2.64,.058,.678,.056);
  box(rust,x,.55,-2.64,.098,.058,.093)
 }
 for(let y of [.751,1.132])rod(steel,[-6,y,-2.64],[6,y,-2.64],.021);
 for(let j=-27;j<=27;j++)box(steel,j*.222,.836,-2.64,.015,.566,.015);
 // Distant apartment blocks have different concrete, window rhythms and warm lit rooms.
 const faces=[];
 for(let i=0;i<9;i++){
  const c=canvas(768,1152);c.scale(1.5,1.5);c.fillStyle=['#463c50','#393346','#513848','#393449'][i%4];c.fillRect(0,0,512,768);
  const cols=[7,6,8,5,7,8,6,7,6][i],rows=11;
  let state=86+i*173;const detail=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle='rgba(12,11,28,.22)';
  for(let k=0;k<136;k++){let yy=k*5.7;c.fillRect(0,yy,512,.65);for(let x=(k%2)*5;x<512;x+=10)c.fillRect(x,yy,.6,5.7)}
  for(let k=0;k<450;k++){c.fillStyle=detail()>.5?'rgba(250,212,176,.038)':'rgba(12,10,28,.06)';c.fillRect(detail()*512,detail()*768,detail()*4+.4,detail()*96)}
  for(let j=0;j<=cols;j+=2){
   let x=j*512/cols;c.fillStyle='#272133';c.fillRect(x-4,0,8,768);c.fillStyle='#654858';c.fillRect(x-2,0,2,768)
  }
  for(let k=0;k<rows;k++)for(let j=0;j<cols;j++){
   let x=(j+.163)*512/cols,y=(k+.165)*768/rows,w=512/cols*.675,h=768/rows*(i%3===1?.58:.504);
   const lit=detail()<.155,bal=(j+i)%3===1;
   c.fillStyle='#181725';c.fillRect(x-2,y-1,w+4,h+4);
   const grad=c.createLinearGradient(x,y,x+.43*w,y+h);
   grad.addColorStop(0,lit?'#ffdfaa':detail()<.38?'#765265':'#37364f');
   grad.addColorStop(1,lit?['#b55627','#bc7351','#97464b'][j%3]:'#14172b');c.fillStyle=grad;c.fillRect(x,y,w,h);
   c.fillStyle='rgba(24,19,39,.55)';c.fillRect(x,y,w,3);
   if(detail()>.45){c.fillRect(x,y,w*detail()*.6,h);c.fillRect(x+w*.83,y,w*.17,h)}
   if(detail()>.67)for(let jj=0;jj<6;jj++)c.fillRect(x,y+jj*3.2,w,1.1);
   c.fillStyle='#31283d';c.fillRect(x+w*.53,y,2,h);c.fillRect(x,y+.24*h,w,1.5);
   c.fillStyle='#1d1c2b';c.fillRect(x-3,y+h+3,w+6,4);
   c.fillStyle='#896062';c.fillRect(x-3,y+h,w+6,2.3);
   if(bal){c.fillStyle='#18182c';c.fillRect(x-7,y+h-10,w+14,1.6);for(let t=-6;t<w+7;t+=5)c.fillRect(x+t,y+h-10,1.2,13);c.fillRect(x-8,y+h+2,w+16,6)}
   if(detail()<.4){let xx=x+w-13,yy=y+h+7;c.fillStyle='#20192b';c.fillRect(xx+1,yy+2,18,11);c.fillStyle='#756071';c.fillRect(xx,yy,17,10);c.fillStyle='#302c40';c.beginPath();c.arc(xx+5,yy+5,4,0,TAU);c.fill()}
  }
  const face=new T.MeshBasicMaterial({map:texture(c),toneMapped:false});
  face.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 facadeNormal; varying vec3 facadeP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facadeNormal=normal;facadeP=(instanceMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 facadeNormal; varying vec3 facadeP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 a317=normalize(facadeP-cameraPosition);
      float nearSun317=exp(-5.2*length(a317-normalize(vec3(.26,.154,-1.))));
      float wall317=smoothstep(-3.5,1.65,facadeP.y);
      outgoingLight*=mix(.42,1.,wall317)*mix(.72,1.,abs(facadeNormal.z));
      outgoingLight+=nearSun317*vec3(.155,.043,.009)*(.35+.65*wall317);
      outgoingLight+=max(facadeNormal.x,0.)*vec3(.039,.013,.003);
      #include <opaque_fragment>`)
  };faces.push(face)
 }
 const rooftop=new T.MeshBasicMaterial({color:0x242036,toneMapped:false});
 const coping=new T.MeshBasicMaterial({color:0x73525a,toneMapped:false});
 const pipes=new T.MeshBasicMaterial({color:0x3c3142,toneMapped:false});
 for(let j=0;j<3;j++)for(let k=-10;k<=10;k++){
  let x=k*U(2.35,2.62),w=U(1.5,2.8),z=-12-j*9+U(-1.63,1.41);
  let y=U(-1.28,1.4)+j*1.15+Math.abs(x)*.037;
  if(Math.abs(x+z*.26)<4)y-=.8;
  box(faces[Math.floor(random()*faces.length)],x,y-3.7,z,w,7.4,2.56);
  box(rooftop,x,y+.038,z,w+.045,.091,2.64);
  box(rooftop,x-.24,y+.16,z,w*.38,.32,1.01);
  if(random()<.62)box(rooftop,x-.43,y+.49,z,.019,.96,.02);
  // Rooftop service rooms, railings, sun-catching ledges, risers and antennae.
  const parity=Math.abs(7*k+j*11);
  box(coping,x,y+.09,z,w+.074,.018,2.66);
  if(parity%3!==1){
   const px=x+w*.28;box(pipes,px,y+.243,z+.06,.31,.34,.42);
   box(rooftop,px,y+.42,z+.06,.366,.039,.49);
   for(let i=0;i<3;i++)box(rooftop,px,y+.18+.074*i,z+.28,.25,.03,.025);
   box(pipes,px+.215,y+.234,z+.08,.045,.29,.049)
  }
  if(parity%4===1){
   for(let q=0;q<4;q++)box(rooftop,x-.43,y+.89-q*.049,z,.27-.042*q,.012,.014);
   box(rooftop,x-.43,y+.51,z,.016,1.02,.018);
  }
  if(j<2){
   for(let q=0;q<5;q++)box(pipes,x-w*.5+.015+q*w*.248,y+.161,z+1.276,.012,.159,.015);
   box(pipes,x,y+.237,z+1.276,w,.012,.014);
   for(let q=0;q<5;q++){
    box(pipes,x,y-.649-q*.673,z+1.298,w+.023,.042,.08);
    box(coping,x,y-.624-q*.673,z+1.304,w+.025,.01,.09);
   }
   for(let side of [-1,1])box(pipes,x+side*(w*.5-.012),y-1.85,z+1.29,.029,3.76,.025);
  }
 }
 // Water tank with flanged rings, outlet pipe, stanchions and a narrow ladder.
 const metalMap=aged('#a39e9c','#493f38');
 const brushed=mat(0xc5c6cc,{map:metalMap,bumpMap:metalMap,bumpScale:.0035,metalness:.4,roughness:.35});
 const tankX=3.14,tankZ=-1.07;
 function drum(y,r,h,m){const o=mesh(new T.CylinderGeometry(r,r,h,64),m);o.position.set(tankX,y,tankZ);return o}
 drum(1.62,.716,1.72,brushed);
 for(let y of [.78,.84,1.197,1.593,1.998,2.418,2.476])drum(y,.73,.029,steel);
 drum(2.503,.676,.054,brushed);drum(2.56,.229,.071,steel);
 for(let x of [-.428,.428])for(let z of [-.428,.428]){
  box(steel,x+tankX,.42,z+tankZ,.081,.84,.08);
  box(concrete,x+tankX,.075,z+tankZ,.238,.15,.236);
  rod(steel,[x+tankX,.745,z+tankZ],[tankX-x,.144,z+tankZ],.025)
 }
 for(let x of [2.9,3.25])rod(steel,[x,.106,-.274],[x,2.754,-.274],.022);
 for(let j=0;j<10;j++)rod(steel,[2.9,.218+j*.255,-.274],[3.25,.218+j*.255,-.274],.014);
 rod(rust,[2.34,.16,-.835],[2.34,1.142,-.835],.036);rod(rust,[2.34,1.142,-.835],[2.91,1.142,-.835],.036);
 rod(rust,[2.34,.17,-.835],[2.34,.17,-2.44],.033);
 // Laundry lines sag between steel eyes. Pinned top corners remain stationary.
 const line=x=>2.138+.031*(x+1.21)**2;
 for(let x of [-3.25,.63]){
  rod(steel,[x,0,.589],[x,2.39,.589],.029);box(concrete,x,.089,.589,.276,.178,.276);
  rod(steel,[x-.18,2.33,.589],[x+.18,2.33,.589],.019);
  rod(steel,[x,.074,1.04],[x,.59,.589],.015)
 }
 const rope=new T.CatmullRomCurve3(Array.from({length:23},(_,i)=>{let x=-3.25+3.88*i/22;return new V(x,line(x),.589)}));
 mesh(new T.TubeGeometry(rope,40,.005,6,false),cable);
 const laundry=[];
 const textile=new T.TextureLoader().load('data:image/jpeg;base64,'+assets['rough_linen_disp.jpg']);
 textile.wrapS=textile.wrapT=T.RepeatWrapping;textile.repeat.set(1.2,2.2);textile.anisotropy=8;
 function cloth(cx,width,len,colour,striped=false){
  const c=canvas(512,512);c.fillStyle=colour;c.fillRect(0,0,512,512);
  c.fillStyle=striped?'#d8cbc4':'#e3d9ba';c.globalAlpha=striped?.52:.44;
  if(striped)for(let j=0;j<14;j++)c.fillRect(0,17+j*36,512,5);
  for(let y of [3,8,473,483,506])c.fillRect(0,y,512,3);
  for(let x of [2,7,505,510])c.fillRect(x,0,2,512);
  c.fillStyle='#ffffed';c.globalAlpha=.07;for(let i=0;i<512;i+=3)c.fillRect(i,0,1,512);
  const map=texture(c),m=mat(0xffffff,{map,bumpMap:textile,bumpScale:.004,side:T.DoubleSide,roughness:.94,emissiveMap:map,emissive:0xff9d56,emissiveIntensity:.395});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float thru317=pow(clamp(dot(normal,normalize(mat3(viewMatrix)*vec3(-.26,-.154,1.))),.0,1.),5.);
     outgoingLight+=diffuseColor.rgb*vec3(.66,.27,.085)*thru317;
     #include <opaque_fragment>`)};
  const o=mesh(new T.PlaneGeometry(1,1,36,29),m,scene,false);o.frustumCulled=false;
  laundry.push({o,cx,width,len});
  for(let x of [cx-width*.414,cx+width*.414]){
   for(let z of [.577,.607])box(sunny,x,line(x)+.012,z,.019,.094,.016);
   rod(steel,[x-.014,line(x)+.019,.592],[x+.014,line(x)+.019,.592],.009)
  }
 }
 cloth(-2.47,.795,1.068,'#8197b2',true);cloth(-1.489,.862,1.282,'#efe5d4');cloth(-.603,.542,.841,'#a9b3cb',true);
 // A few late swifts banking, with a hinged wrist and pointed primary feathers.
 const flock=[];
 for(let i=0;i<8;i++){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3));geo.setIndex([0,1,2,1,3,2,3,4,2,4,5,2]);
  const o=mesh(geo,new T.MeshBasicMaterial({color:0x2c273b,side:T.DoubleSide,toneMapped:false}),scene,false);o.frustumCulled=false;
  flock.push({o,phase:U(0,TAU),x:U(-4,3),y:U(-.43,.83),z:U(-21,-13.5),size:U(.74,1.25)})
 }
 // Diffraction from the sun and low, subtle optical ghosts near the axis.
 const f=canvas(256,256),rad=f.createRadialGradient(128,128,0,128,128,128);
 for(let [u,a] of [[0,.8],[.18,.32],[.53,.09],[1,0]])rad.addColorStop(u,'rgba(255,214,144,'+a+')');
 f.fillStyle=rad;f.fillRect(0,0,256,256);
 const map=texture(f),flare=[];
 for(let [dist,size,opacity]of [[1,5,.28],[.51,.24,.22],[-.42,.68,.135],[-.91,1.48,.132]]){
  let o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity,toneMapped:false,fog:false}));o.scale.setScalar(size);scene.add(o);flare.push({o,dist,opacity})
 }
 for(let [m,a]of grouped){
  const o=new T.InstancedMesh(unit,m,a.length);a.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;scene.add(o)
 }
 const sun=new T.DirectionalLight(0xffae66,5.2);sun.position.set(3.12,1.848,-12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-3,top:4,near:1,far:21});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00019;sun.shadow.normalBias=.014;
 scene.add(sun,sun.target,new T.HemisphereLight(0xc3bde3,0xe38565,1.14));
 const glowDir=new V(.26,.154,-1).normalize(),forward=new V();
 function update(cam,t){
  t=Math.min(1,Math.max(0,t));const time=7*t,k=t*t*(3-2*t),slide=.36*t+.64*k;tm.value=time;
  cam.position.set(-1.252+2.677*slide,1.345+.347*slide+.028*sin(t*P),2.982-2.927*slide);
  cam.lookAt(.505+1.42*k,1.55+.633*k,-4.65);cam.rotateZ(.012*(1-k));
  cam.fov=(43.3-6.2*slide)*Math.min(1.55,Math.max(1,1.45/cam.aspect));cam.updateProjectionMatrix();sky.position.copy(cam.position);
  cam.getWorldDirection(forward);
  for(let {o,dist,opacity}of flare){
   o.position.copy(cam.position).addScaledVector(forward,9*(1-dist)).addScaledVector(glowDir,9*dist);
   o.material.opacity=opacity*(.22+.78*k)
  }
  for(let {o,cx,width,len} of laundry){
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
    const u=(i%37)/36,v=Math.floor(i/37)/29,x=cx+(u-.5)*width,ph=x*4.3+v*2.23;
    // Adjacent hems ride the same gust. Only a small, bounded flutter
    // varies per towel, so their order stays fixed during the whole shot.
    const gust=(.5+.5*sin(2.04*time+v*1.85))*v**1.35;
    const wind=(.161+.081*sin(time*2.04+ph)+.039*sin(time*3.64-3.4*v+cx))*v**1.36;
    const ripples=sin(u*25+2.21*v+.44*sin(ph+time*2.58));
    pos.setXYZ(i,x+.068*gust+.011*v*ripples,line(x)-.007-len*v+wind*.4+v*v*(.018*ripples+.017*sin(ph+time*2.34)),.59+wind+.042*ripples*Math.min(1,v*v*8)+.042*sin(P*v))
   }
   pos.needsUpdate=true;o.geometry.computeVertexNormals()
  }
  for(let {o,phase,x,y,z,size}of flock){
   o.position.set(x-8+t*14,4.52+y+.28*sin(t*4+phase),z+1.72*t);o.scale.setScalar(size);
   const h=.115*sin(time*14.8+phase)*(.5+.5*cos(time*2.26+phase))+.043;
   o.geometry.attributes.position.array.set([-.207,h,.061,-.076,.048,.005,0,-.014,.105,0,.011,-.065,.078,.042,0,.211,h+.014,.064]);
   o.geometry.attributes.position.needsUpdate=true;o.rotation.z=.127*sin(time*2.04+phase);o.rotation.y=.38
  }
 }
 return {scene,update}
}
