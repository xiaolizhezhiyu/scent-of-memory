import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// After the last bus. All objects, wet pavement, rain and passing headlights are live.
export function createRain(T,assets){
 const scene=new T.Scene(),V=T.Vector3,pi=Math.PI,tau=2*Math.PI,sin=Math.sin,cos=Math.cos,clock={value:0};
 let seed=1951;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),U=(a,b)=>a+(b-a)*R();
 scene.background=new T.Color(0x101f35);scene.fog=new T.FogExp2(0x14364b,.064);
 const mat=(color,r=.47,m=.21)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m}),lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const post=mat(0x344552,.25,.68),edge=mat(0x99b3bf,.24,.72),paint=mat(0x375356),ink=mat(0x181e2b),wood=mat(0xa5623b,.48,.08),amber=lit(0xffdca6),white=lit(0xfff3cf);
 const cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,16);
 function put(g,m,x,y,z,w=1,h=1,d=1,p=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o}
 const box=(m,...a)=>put(cube,m,...a),rod=(m,x,y,z,r,h,p)=>put(cyl,m,x,y,z,r,h,r,p);
 function canvas(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex}
 const bloom=canvas(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);for(let [s,a]of [[0,1],[.08,.58],[.23,.24],[.6,.058],[1,0]])f.addColorStop(s,'rgba(255,255,255,'+a+')');c.fillStyle=f;c.fillRect(0,0,128,128)});
 function glow(x,y,z,w,h,color,k,p=scene){
  const o=new T.Sprite(new T.SpriteMaterial({map:bloom,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:k,toneMapped:false}));o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o
 }
 function light(x,y,z,c,k,r,p=scene){let a=new T.PointLight(c,k,r,2);a.position.set(x,y,z);p.add(a);return a}
 scene.add(new T.HemisphereLight(0x9ccff9,0x405367,.98));
 const fill=new T.DirectionalLight(0x80bfff,1.13);fill.position.set(-2,4,2);scene.add(fill);
 // Lost in the drizzle, the last street light shines back through the canopy.
 light(-1.42,1.56,-1.54,0x6ccaff,6.4,4.2);
 light(.53,.82,-.47,0xff9e51,1.45,1.65);
 // A single planar pass reflected through animated puddles and tiled pavement.
 const ground=new Reflector(new T.PlaneGeometry(92,66),{textureWidth:1536,textureHeight:864,multisample:0,clipBias:.0005});
 ground.rotation.x=-pi/2;ground.position.z=-8;scene.add(ground);
 const g=ground.material;g.uniforms.rainTime=clock;
 g.vertexShader='varying vec2 pavement;\n'+g.vertexShader.replace('vUv = textureMatrix','pavement=(modelMatrix*vec4(position,1.)).xz;vUv = textureMatrix');
 g.fragmentShader='uniform float rainTime; varying vec2 pavement;\n'+g.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',''+
 `vec2 p=pavement;vec2 st=vUv.xy/vUv.w;
 float n=fract(sin(dot(floor(p*560.),vec2(43.27,78.21)))*1343.);
 float grain=sin(242.*p.y+2.*sin(48.*p.x)+rainTime*1.3)*sin(p.y*106.+p.x*51.+rainTime)+.55*n;
 vec2 q=p*3.4;float r=length(fract(q)-.5);
 float u=fract(rainTime*1.94+fract(sin(dot(floor(q),vec2(17.,39.)))*7543.));
 float ring=sin(65.*(r-u*.42))*exp(-abs(r-.42*u)*27.)*(1.-u);
 float wet=smoothstep(-.42,.53,sin(p.x*3.1+sin(p.y*4.))+sin(p.y*6.+sin(p.x*5.))+.3*grain);
 vec2 m=abs(fract(p/vec2(.67,.48))-.5);float seam=smoothstep(.488,.499,max(m.x,m.y));
 if(p.y < -1.45){wet=.76;seam=0.;}
 st+=vec2(.0018*grain,.009*grain+.018*ring+.003*n)*(1.1-.58*wet);
 vec3 col=texture2D(tDiffuse,st).rgb*.5+texture2D(tDiffuse,st+vec2(.002,.008)).rgb*.25+texture2D(tDiffuse,st-vec2(.002,.008)).rgb*.25;
 float slate=fract(sin(dot(floor(p/vec2(.67,.48)),vec2(7.87,6.48)))*4151.);
 col=(col*(.14+.49*wet)+vec3(.014,.027,.046)*(.57+n*.45+slate*.35)+.031*abs(ring))*(1.-.64*seam);
 vec2 falloff=(p-vec2(1.92,.05))*vec2(1.15,.88);
 col+=vec3(.183,.111,.041)*exp(-dot(falloff,falloff))*(.48+.65*wet);
 falloff=(p-vec2(-1.2,.63))*vec2(.72,1.24);
 col+=vec3(.089,.053,.026)*exp(-dot(falloff,falloff))*(.55+.5*wet);
 col+=vec3(.007,.018,.025)*smoothstep(.472,.488,max(m.x,m.y))*(1.-seam);
 for(int a=0;a<3;a++){
   vec2 d=(p-vec2(-1.94+float(a)*1.38,.06))*vec2(7.8,3.5);
   col*=1.-.66*exp(-dot(d,d));
 }
 col*=1.-.64*exp(-((p.x+.57)*.72)*((p.x+.57)*.72)-((p.y-.14)*2.4)*((p.y-.14)*2.4));`).replace('blendOverlay( base.rgb, color )','col');
 const city=canvas(1024,1024,(c,w,h)=>{
  c.fillStyle='#101f32';c.fillRect(0,0,w,h);
  for(let j=0;j<13;j++){let y=6+j*80;c.fillStyle='#0a1a25';c.fillRect(0,y,w,68);
   for(let i=0;i<15;i++){let x=9+i*69;c.fillStyle=R()<.66?'#1c3446':R()<.5?'#fece8c':'#99c7d7';c.globalAlpha=U(.27,1);c.fillRect(x,y+6,53,46);c.globalAlpha=1;c.fillStyle='#122b3d';c.fillRect(x+25,y+6,3,46);c.fillRect(x,y+16,56,2)}
  }
 });
 // Diffused windows are seen through two layers of rain-pitted glass.
 const cityM=new T.MeshBasicMaterial({map:canvas(1024,1024,(c,w,h)=>{c.filter='blur(4px)';c.drawImage(city.image,0,0);c.globalCompositeOperation='lighter';c.filter='blur(17px)';c.globalAlpha=.61;c.drawImage(city.image,0,0)})});
 for(let i=-3;i<=3;i++){
  let h=U(9,17),z=U(-22,-15);box(ink,i*10,h*.5,z,9.9,h,4);put(plane,cityM,i*10,h*.5,z+2.03,9.74,h);
 }
 const rail=mat(0x647c8e);
 for(let i=-10;i<=10;i++){let x=i*1.85;rod(post,x,.47,-9,.025,.94);box(rail,x,.86,-9,1.86,.042,.046);box(post,x,.34,-9,1.86,.03,.04)}
 // Campus perimeter, bare trunks, windblown crowns.
 const tree=new T.IcosahedronGeometry(1,1),bark=mat(0x1c2531),fol=mat(0x173a3d,.97,0);
 const leaves=new T.InstancedMesh(tree,fol,156),dummy=new T.Object3D();let ni=0;
 for(let i=-6;i<=6;i++){
  let x=i*3.44+1.4,z=U(-12,-10);rod(bark,x,2,z,.116,4.4);
  for(let j=0;j<12;j++){dummy.position.set(x+U(-1.8,1.8),U(2.55,4.47),z+U(-1.2,1.2));dummy.scale.set(U(.5,1.72),U(.41,1),U(.54,1.6));dummy.rotation.y=R()*6;dummy.updateMatrix();leaves.setMatrixAt(ni++,dummy.matrix)}
 }scene.add(leaves);
 for(let [x,z] of [[-4.45,-1.9],[4.95,-2.5],[-9,-8],[.78,-8],[10,-8]]){
  rod(post,x,1.85,z,.054,3.7);rod(edge,x,.32,z,.091,.64);box(post,x,3.7,z+.28,.11,.084,.66);
  box(white,x,3.63,z+.58,.37,.088,.25);glow(x,3.58,z+.58,3.8,3.8,0xff9543,1);glow(x,3.6,z+.58,1.2,.7,0xffcc6b,1);
  if(z>-4)light(x,3.44,z+.58,0xffa24d,51,8);
  glow(x,2.9,z+.59,3.1,5.95,0xffad66,.33);
 }
 for(let i=0;i<22;i++){let x=U(-16,14),y=U(.6,2.3),z=U(-12,-8);glow(x,y,z,U(.6,1.7),.75,R()<.54?0xffb169:0x80d9ff,U(.23,.85))}
 // The shelter is open on the street side. Film of water on rear glazing.
 const wetGlass=canvas(768,768,(c,w,h)=>{
  const humid=c.createLinearGradient(0,0,0,h);
  humid.addColorStop(0,'rgba(226,174,105,.27)');humid.addColorStop(.19,'rgba(32,61,76,.13)');humid.addColorStop(.71,'rgba(27,66,84,.15)');humid.addColorStop(1,'rgba(103,152,160,.26)');
  c.fillStyle=humid;c.fillRect(0,0,w,h);
  for(let k=0;k<3300;k++){let x=R()*w,y=R()*h,s=U(.35,1.9);if(k%13===0){c.fillStyle='rgba(171,205,211,.12)';c.fillRect(x,y,s,U(11,68))}
   c.fillStyle='rgba(5,18,30,.69)';c.beginPath();c.ellipse(x,y,s,s*1.36,0,0,pi*2);c.fill();c.fillStyle='rgba(202,228,234,.68)';c.fillRect(x-.68*s,y,s*1.38,s*.68)}
 });
 const glass=new T.MeshBasicMaterial({map:wetGlass,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(const x of [-2.68,-1.31,.06,1.43,2.8]){
  box(post,x,1.32,-.59,.091,2.64,.097);box(edge,x-.038,1.318,-.537,.009,2.61,.009);box(ink,x,.095,-.59,.16,.19,.17);
  if(x<2.6){put(plane,glass,x+.683,1.363,-.594,1.318,2.28);box(paint,x+.683,.22,-.59,1.36,.048,.056)}
 }
 box(ink,.06,2.695,.12,5.75,.15,1.96);box(edge,.06,2.713,1.11,5.82,.034,.052);
 for(let i=-3;i<=3;i++)box(post,.06+i*.9,2.594,.14,.045,.092,1.88);
 box(paint,.06,2.476,1.08,5.77,.34,.082);
 for(let i of [-1.32,1.36]){
  box(post,i,2.588,.22,2.01,.085,.18);box(white,i,2.536,.22,1.96,.029,.11);glow(i,2.49,.22,3,.56,0xffc880,.61);
  glow(i,2.445,.25,3.8,2.06,0xffb978,.34);
  light(i,2.38,.27,0xffd091,8.9,4)
 }
 const sign=(w,h,draw)=>new T.MeshBasicMaterial({map:canvas(w,h,draw),toneMapped:false});
 const label=(c,txt,x,y,sz,color,font='Microsoft YaHei')=>{c.fillStyle=color;c.font='bold '+sz+'px "'+font+'",sans-serif';c.fillText(txt,x,y)};
 const head=sign(3072,192,(c,w,h)=>{
  c.fillStyle='#125257';c.fillRect(0,0,w,h);c.fillStyle='#e79444';c.fillRect(0,0,404,h);
  label(c,'317',84,145,137,'#fff7dc','Arial');label(c,'大学城南站',520,125,91,'#fffceb');label(c,'UNIVERSITY TOWN SOUTH',1120,114,48,'#bddcd5','Arial');
  label(c,'末班车   22:40',2445,119,62,'#ffdda1')
 });
 put(plane,head,.06,2.477,1.123,5.74,.337);
 const info=sign(768,1280,(c,w,h)=>{
  c.fillStyle='#e8e2cb';c.fillRect(0,0,w,h);c.fillStyle='#12595b';c.fillRect(0,0,w,235);
  label(c,'大学城南站',47,118,79,'#fffbea');label(c,'UNIVERSITY TOWN  /  SOUTH',52,187,31,'#bee2d6','Arial');
  label(c,'317',47,370,113,'#16494d','Arial');label(c,'校区环线',355,352,46,'#20494b');
  label(c,'06:15  —  22:40',52,445,34,'#846039','Arial');
  c.fillStyle='#16706b';c.fillRect(75,539,9,529);
  ['东门','图书馆','音乐学院','北区宿舍','湖滨路','大学城南站'].forEach((s,i)=>{
    c.fillStyle=i===5?'#de7739':'#156965';c.beginPath();c.arc(79,542+i*103,i===5?21:14,0,pi*2);c.fill();label(c,s,143,557+i*103,42,i===5?'#ba5424':'#215256')
  });c.fillStyle='#c65925';c.fillRect(0,1149,w,131);label(c,'终点站     /     TERMINUS',49,1236,48,'#fff5d8')
 });
 const rim=put(new RoundedBoxGeometry(1.075,1.774,.127,3,.026),post,1.918,1.345,-.425);
 put(plane,info,1.918,1.345,-.357,.997,1.673);light(1.9,1.37,.03,0xffd598,2.5,2.1);
 glow(1.91,1.3,-.328,2.36,3.86,0xffe9ad,.098);
 for(const x of [1.398,2.437])for(const y of [.52,2.17])rod(edge,x,y,-.357,.008,.008).rotation.x=pi/2;
 // Slatted bench with an abandoned folded umbrella.
 for(let x of [-1.94,-.53,.82]){
  for(let z of [-.15,.27]){box(post,x,.239,z,.06,.478,.06);box(edge,x,.02,z,.121,.025,.125)}
  box(post,x,.443,.06,.063,.045,.58);box(post,x,.666,-.182,.053,.58,.06).rotation.x=-.14;
 }
 // Long-grain varnished timber, each board cut from a different strip.
 // A separate deterministic generator keeps tree and drop placement unchanged.
 let timberSeed=231;const rand=()=>((timberSeed=Math.imul(timberSeed,1664525)+1013904223>>>0)/4294967296);
 const grainMap=canvas(2048,512,(c,w,h)=>{
   const im=c.createImageData(w,h),data=im.data;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const v=j+3.1*sin(i*.009+j*.077)+1.13*sin(i*.018+j*.042)+.61*sin(i*.036+sin(j*.18));
    const band=sin(.76*v+.61*sin(v*.18)+.7*sin(i*.007))*.5+.5;
    const streak=12*sin(.17*v)+6*sin(v*1.94)+11*sin(.062*v)-28*band**6+15*(rand()-.5);
    const k=(j*w+i)*4;data[k]=157+streak;data[k+1]=91+.79*streak;data[k+2]=54+.49*streak;data[k+3]=255;
   }
   c.putImageData(im,0,0);
   for(let j=0;j<1250;j++){let x=rand()*w,y=rand()*h;c.fillStyle=j%3===0?'rgba(226,174,108,.24)':'rgba(55,19,12,.22)';c.fillRect(x,y,rand()*84+.4,rand()*.84+.2)}
 });
 const seat=new RoundedBoxGeometry(3.15,.042,.079,2,.006),back=new RoundedBoxGeometry(3.15,.087,.039,2,.005);
 function slat(i,vertical){
  const id=i+(vertical?6:0),m=wood.clone();
  m.color.setScalar(.83+.17*rand());m.map=grainMap.clone();m.map.repeat.set(.78,.095);m.map.offset.set(rand()*.21,id*.1);
  m.roughness=.35;m.metalness=.026;m.bumpMap=m.map;m.bumpScale=.00045;m.map.needsUpdate=true;
  const y=vertical?.59+i*.1:.485,z=vertical?-.172-i*.015:-.142+i*.087;
  put(vertical?back:seat,m,-.563,y,z).rotation.x=vertical?-.149:0;
  for(let x of [-1.94,-.53,.82]){
   const stud=rod(edge,x,y+(vertical?0:.021),z+(vertical?.0195:0),.0055,.002);
   if(vertical)stud.rotation.x=pi/2-.149;
  }
 }
 for(let i=0;i<6;i++)slat(i,false);
 for(let i=0;i<4;i++)slat(i,true);
 for(let i=0;i<5;i++){
  const smudge=new T.MeshBasicMaterial({map:bloom,color:0x050909,transparent:true,depthWrite:false,opacity:.93});
  const o=put(plane,smudge,-.88+i*.15,.5073,.16-i*.031,.54-.048*i,.247-.018*i);o.rotation.x=-pi/2;
 }
 const umbrella=new T.Group();umbrella.position.set(-.6,.576,.111);umbrella.rotation.z=-.039;umbrella.rotation.y=.21;scene.add(umbrella);
 const cloth=mat(0xa73325,.43,.01),stitch=mat(0x7e1f18,.47,.04),handle=mat(0x341e1b,.33,.28);
 let vs=[],ix=[];for(let i=0;i<=45;i++)for(let j=0;j<=72;j++){
  const u=i/45,a=j/72*tau,r=(.012+.072*(1-u)**.66)*(.84+.145*cos(9*a+u*2.91)+.031*sin(27*a+6*u))*(1-.16*Math.exp(-((u-.34)**2)/.0018));
  vs.push(u*.708-.35+.012*cos(9*a)*(1-u)**9,r*cos(a),r*sin(a));if(i<45&&j<72){const k=i*73+j;ix.push(k,k+73,k+1,k+1,k+73,k+74)}
 }
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));geom.setIndex(ix);geom.computeVertexNormals();cloth.side=T.DoubleSide;put(geom,cloth,0,0,0,1,1,1,umbrella);
 for(const [x,r,len,m] of [[-.405,.014,.148,handle],[.394,.006,.107,edge],[-.109,.062,.041,stitch],[.352,.013,.039,handle]])rod(m,x,0,0,r,len,umbrella).rotation.z=pi/2;
 put(new T.TorusGeometry(.062,.014,10,28,pi*1.21),handle,-.476,.062,0,1,1,1,umbrella).rotation.z=pi*.5;
 const snap=mat(0xc18d56,.29,.63);
 put(new T.SphereGeometry(1,20,12),snap,-.109,.009,.061,.008,.008,.002,umbrella);
 for(let x of [-.127,-.091])put(new T.TorusGeometry(.062,.00073,5,48),snap,x,0,0,1,1,1,umbrella).rotation.y=pi/2;
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat(0x94aab2,.12,.53),96);
 for(let i=0;i<96;i++){const x=rand()*.68-.34,u=(x+.35)/.708,a=rand()*2.25-.51;
  const r=Math.abs(x+.109)<.021?.062:(.012+.072*(1-u)**.66)*(.84+.145*cos(9*a+u*2.91)+.031*sin(27*a+6*u))*(1-.16*Math.exp(-((u-.34)**2)/.0018));
  dummy.position.set(x,r*cos(a),r*sin(a));dummy.scale.setScalar(.0007+.0018*rand());dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix)}
 umbrella.add(beads);
 // Animated downpour and beads travelling down glazing.
 const tau0=2*pi;
 const rain=[],speeds=[];
 for(let i=0;i<3900;i++){
  const x=U(-10,10),y=U(0,7),z=U(-11,4.2);if(x>-2.81&&x<2.89&&z>-.92&&z<1.31)continue;
  const l=U(.044,.164);rain.push(x,y,z,x+.137*l,y-l,z+.018*l);speeds.push(U(3.2,5.9))
 }
 const rg=new T.BufferGeometry(),ra=new T.Float32BufferAttribute(rain,3);rg.setAttribute('position',ra);const shower=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xc9e5ff,transparent:true,opacity:.179,depthWrite:false}));shower.frustumCulled=false;scene.add(shower);
 const car=new T.Group();scene.add(car);
 const body=mat(0x182331,.28,.43);
 put(new RoundedBoxGeometry(3.96,.72,1.65,3,.19),body,0,.53,0,1,1,1,car);
 function profile(points,z,d,m){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:3,bevelSize:.016,bevelThickness:.015});
  put(geom,m,0,0,z,1,1,1,car);
 }
 profile([[-1.74,.84],[-1.12,1.222],[-.85,1.284],[.20,1.273],[.41,1.22],[1.17,.84]],-.699,1.398,body);
 for(let x of [-1.28,1.28])rod(ink,x,.323,.728,.34,.19,car).rotation.x=pi/2;
 const tint=mat(0x203545,.19,.46);
 profile([[-1.50,.898],[-1.04,1.191],[-.77,1.226],[-.39,1.226],[-.39,.898]],.71,.004,tint);
 profile([[-.297,.898],[-.297,1.226],[.18,1.224],[.358,1.178],[.91,.898]],.71,.004,tint);
 for(let z of [-.62,.62]){box(white,1.983,.671,z,.05,.143,.342,car);glow(2.04,.69,z,2.85,1.22,0xffefbf,1,car);glow(-2.04,.681,z,1.97,.82,0xff3821,.97,car)}
 light(2.4,.65,.66,0xffe3b7,24,6.3,car);light(-2.14,.73,.69,0xff3724,8.1,4,car);
 const drift=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xb4d4d6,transparent:true,opacity:.48,depthWrite:false}),120);
 scene.add(drift);const drops=Array.from({length:120},()=>[U(-2.56,2.72),U(0,2.16),U(.016,.134),U(.00093,.0025)]);
 function update(cam,t){
  const s=t*6.2,k=t*t*(3-2*t);clock.value=s;
  car.position.set(-11.6+s*4.2,0,-4.09);car.rotation.y=-.017;
  for(let i=0;i<speeds.length;i++){let j=i*6,d=(s*speeds[i]+7-rain[j+1])%7;ra.array[j+1]=7-d;ra.array[j+4]=7-d+rain[j+4]-rain[j+1];ra.array[j]=rain[j]+.137*d;ra.array[j+3]=rain[j+3]+.137*d}ra.needsUpdate=true;
  drops.forEach(([x,y,v,r],i)=>{dummy.position.set(x,.29+(y+2.16-s*v)%2.16,-.587);dummy.scale.set(r,r*(1.1+v*20),r);dummy.updateMatrix();drift.setMatrixAt(i,dummy.matrix)});drift.instanceMatrix.needsUpdate=true;
  cam.position.set(-2.61+2.51*t,1.34-.353*t,4.77-2.56*t);cam.lookAt(.18-.84*k,1.322-.741*k,-.069);cam.fov=35.75-7.4*k;cam.updateProjectionMatrix();
 }
 return {scene,update};
}

