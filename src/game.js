import {curtainMotion} from './curtains.js';
import {trimPlant,settleCloth} from './finishing.js';
import * as tailoring from './wardrobe.js';
import {createInk} from './ink.js';
import {roomLight} from './lightvolume.js';
import {createUltra} from './ultra.js';
let volume,pipeline;
// Remap only the authored vocal-master performance. The pianist and all 88
// keys read the same clock. The stand-alone sampled recital keeps MIDI time.
function atRecording(t){
 const a=ASSETS.pianoClock;if(!a?.length)return t;let j=0;
 while(j<a.length&&a[j][0]<t)j++;
 const [x,s]=a[Math.max(0,j-1)],[y,e]=a[Math.min(j,a.length-1)];
 return t+s+(e-s)*(y===x?0:(t-x)/(y-x));
}
import {createPlayer} from './keyhands.js';
import {createIntro} from './intro3d.js';
import {createHall} from './livehall.js';
import {createRoof} from './rooftop.js';
import {createRain} from './rainstop.js';
import {createClassroom} from './classroom.js';
import {createContact} from './watercontact.js';
let intro,player,hall,roof,rain,classroom,hallActive=false,amounts=null,prologue=null,contact,introTime=-1,liveScene=null;
function stage(){
 const next=liveScene||scene;
 if(next!==stage.last){renderer.shadowMap.needsUpdate=true;stage.last=next}
 contact?.(introTime);
 if(pipeline)pipeline.render(next,cam,next===scene,elapsed);else renderer.render(next,cam);
}
import {addCampus} from './campus.js';
import {mountScore} from './score.js';
let scoreController,priorSet;
let updateCampus=()=>{};
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const $=id=>document.getElementById(id), show=(id,yes=true)=>{const el=$(id);if(el.hidden===yes)el.hidden=!yes;if(id==='list')$('tour').setAttribute('aria-expanded',String(yes))};
const clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp, V=T.Vector3, PI=Math.PI, rads=T.MathUtils.degToRad;
const to3=([x,y,z])=>new V(x,z,-y);
const embeddedURLs=new Map();
const texURL=(path)=>embeddedURLs.get(path)||'data:image/'+(path.endsWith('jpg')?'jpeg':'png')+';base64,'+ASSETS[path];
const touch=matchMedia('(any-pointer:coarse)').matches;
const query=new URLSearchParams(location.search);
const qualityMode=touch||query.has('high')||(!query.has('ultra')&&(navigator.deviceMemory||8)<6)?'high':'ultra';
const bytes=str=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(str);const s=atob(str),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;};
let statusTimer;
function notify(str,ms=2600){clearTimeout(statusTimer);$('status').textContent=str;show('status');statusTimer=setTimeout(()=>show('status',false),ms)}
function icon(id,name){$(id).querySelector('use').setAttribute('href','#i-'+name)}
function button(id,fn){$(id).addEventListener('click',fn)}
function unlock(){if(!audioContext){audioContext=new AudioContext();master=audioContext.createGain();master.gain.value=muted?0:.85;
 const compressor=audioContext.createDynamicsCompressor();compressor.threshold.value=-9;compressor.knee.value=9;compressor.ratio.value=4;compressor.attack.value=.006;compressor.release.value=.20;
 master.connect(compressor).connect(audioContext.destination);
 for(const [k,v] of Object.entries(ASSETS))if(k.endsWith('.mp3'))audioContext.decodeAudioData(bytes(v).buffer).then(b=>{const n=k.slice(0,-4);samples.set(n,b);delete ASSETS[k];
   if(n==='vinyl')startRecord();if(['ambient','water','wind'].includes(n)){loops[n]=play(n,0,true);updateAmbience()}}).catch(console.warn)}
if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}
const samples=new Map(),loops={},held=new Map(),keys=new Map(),noteOf=new Map();
let audioContext,master,muted=false,stepTime=0;
function play(name,v=1,loop=false,rate=1,pan=0){
 if(!audioContext||!samples.has(name))return;
 const src=audioContext.createBufferSource(),amp=audioContext.createGain(),stereo=audioContext.createStereoPanner();src.buffer=samples.get(name);src.loop=loop;src.playbackRate.value=rate;amp.gain.value=v;stereo.pan.value=pan;
 src.connect(amp).connect(stereo).connect(master);src.start();return {src,amp,stereo};
}
const soundDirection=new T.Vector3(),earRight=new T.Vector3();
function updateAmbience(){
 if(!audioContext)return;
 let on=(mode==='free'||mode==='focus'||mode==='memory')&&!document.hidden;
 const inMemory=mode==='memory',t=audioContext.currentTime;
 earRight.set(1,0,0).applyQuaternion(cam.quaternion);
 for(const [name,q] of Object.entries(loops)){
  const v=name==='ambient'?(inMemory?.26:.52):name==='wind'?(inMemory?.44:(windowOpen?.93:.075)/(1+.115*station('window').spot.distanceTo(cam.position)**1.5)):flowing?.76:0;
  const pan=inMemory||name==='ambient'?0:soundDirection.subVectors(station(name==='wind'?'window':'wash').spot,cam.position).normalize().dot(earRight)*(name==='wind'?.53:.31);
  q.amp.gain.setTargetAtTime(on?v:0,t,name==='water'?.073:.19);q.stereo.pan.setTargetAtTime(pan,t,.13);
 }
}
function toggleSound(){muted=!muted;unlock();master.gain.setTargetAtTime(muted?0:.85,audioContext.currentTime,.05);$('film').muted=$('flashback').muted=muted;
 for(let id of ['audio','cineSound','memorySound']){icon(id,muted?'mute':'sound');$(id).setAttribute('aria-label',muted?'恢复声音':'静音')}}
let octave=4;
const noteCodes={KeyA:0,KeyW:1,KeyS:2,KeyE:3,KeyD:4,KeyF:5,KeyT:6,KeyG:7,KeyY:8,KeyH:9,KeyU:10,KeyJ:11,KeyK:12,KeyO:13,KeyL:14,KeyP:15,Semicolon:16};
function pianoDown(m,v=.88,duration=0){
 if(!lidOpen||m<21||m>108)return;
 if(playingKeys&&!replaying)stopTune();
 pianoUp(m);
 if(!playingKeys)logTouch(m,v);const ix=clamp(Math.round(m/3)*3,36,81),name=['C','Ds','Fs','A'][(ix%12)/3]+(Math.floor(ix/12)-1);
 const o=play(name,.78*v,false,2**((m-ix)/12),clamp((m-60)/90,-.48,.48));held.set(m,o);if(duration>0)setTimeout(()=>{if(held.get(m)===o)pianoUp(m)},duration);
}
function pianoUp(m){if(!playingKeys)logLift(m);const o=held.get(m);if(o&&audioContext){let t=audioContext.currentTime;o.amp.gain.setTargetAtTime(0,t,.27);o.src.stop(t+1.3)}held.delete(m)}
// The visitor's last phrase lives only in memory. No automatic melody or host track.
let playingKeys=false,replaying=false,phrase=[],jobs=[],recent=-Infinity;
function logTouch(n,v){
 const t=performance.now();if(t-recent>5400||phrase.length>=300)phrase=[];
 recent=t;phrase.push({n,v,at:t,held:0});$('playnotes').disabled=false;
}
function logLift(n){
 const note=phrase.findLast(e=>e.n===n&&!e.held);if(note)note.held=clamp(performance.now()-note.at,65,6500);
}
function stopTune(){
 for(const id of jobs)clearTimeout(id);jobs=[];
 for(const n of [...held.keys()])pianoUp(n);
 playingKeys=false;replaying=false;$('playnotes').textContent='回放刚才的弹奏';
}
function tune(){
 if(playingKeys){stopTune();return}
 if(!phrase.length)return;
 stopTune();if(vinylOn)toggleVinyl();playingKeys=true;
 $('playnotes').textContent='停止回放';
 const origin=phrase[0].at;let end=0;
 for(const e of phrase){
  const t=e.at-origin,duration=e.held||360;
  jobs.push(setTimeout(()=>{replaying=true;pianoDown(e.n,e.v,duration);replaying=false},t));
  end=Math.max(end,t+duration);
 }
 jobs.push(setTimeout(stopTune,end+100));
}
let renderer,scene,cam,room,mirror,sash,lid,tap,screen,desk,strip,deskCone,bulbMat,vinyl,phone,windowOpen=false,flowing=false,lidOpen=false,lampOn=true,vinylOn=false;
let windowAmount=0,waterAmount=0,lidAmount=0,elapsed=0,windTime={value:0},windStrength={value:0},ambientDust,glows=[],drops=[],rippleRings=[],mode='menu',focus='',moving=null,lookYaw=0,lookPitch=0,walk={x:0,y:0},homePose,returnPose,drag=null,dragPointer,zoom=61,heldKeys=new Set(),minimap=false;
const textureLoader=new T.TextureLoader(),texCache=new Map();
function cacheRoomImages(gltf,buf){
 // Reuse the GPU textures and original images carried by the GLB.
 const data=gltf.parser.json,binOffset=28+new DataView(buf).getUint32(12,true);
 room.traverse(o=>{
  const mat=o.material;if(!mat?.map||!mat.name)return;
  const stem=mat.name.split(/[ .]/)[0];
  texCache.set(stem+'.pngtruefalse',mat.map);
 });
 for(const img of data.images){
  const name=img.name+'.png';
  if(img.bufferView===undefined||(img.name!=='EmptyHall'&&texCache.has(name+'truefalse')))continue;
  if(!/^(EmptyHall|Leaf|Quiet|clock|score|session|brand|time|bottle|red|blue|tag)$/.test(img.name))continue;
  const view=data.bufferViews[img.bufferView],slice=new Uint8Array(buf,binOffset+(view.byteOffset||0),view.byteLength);
  embeddedURLs.set(name,URL.createObjectURL(new Blob([slice],{type:img.mimeType})));
 }
}
function tex(name,color=true,flip=false){
 const key=name+color+flip;if(texCache.has(key))return texCache.get(key);
 let t=textureLoader.load(texURL(name));t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.flipY=flip;t.anisotropy=4;texCache.set(key,t);return t
}
function addLight(pos,col,str,range,decay=2){let l=new T.PointLight(col,str,range,decay);l.position.copy(to3(pos));scene.add(l);return l}
function glow(p,size,c,opacity=.42){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128;let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);for(const[k,a]of [[0,1],[.17,.48],[.45,.115],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 let s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(size,size,1);s.position.copy(to3(p));scene.add(s);return s;
}
function grain(){
 const c=document.createElement('canvas');c.width=c.height=256;const c2=c.getContext('2d'),p=c2.createImageData(256,256);for(let i=0;i<p.data.length;i+=4){let v=Math.random()*256;p.data.set([v,v,v,255],i)}c2.putImageData(p,0,0);$('grain').style.backgroundImage='url('+c.toDataURL()+')'
}
function lights(){
 const world=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer);
 scene.environment=pm.fromScene(world,.031).texture;scene.environmentIntensity=.085;pm.dispose();world.dispose();
 const sky=new T.HemisphereLight(0xc1d3ff,0xf6b98f,.235);scene.add(sky);
 const sun=new T.DirectionalLight(0xffcc96,1.05);sun.position.copy(to3([-2.65,6.95,3.99]));sun.target.position.copy(to3([.42,.08,.63]));sun.castShadow=true;const shadowSize=touch?1536:qualityMode==='ultra'?4096:3072;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-3.36,right:3.36,top:3.15,bottom:-3.15,near:.07,far:13});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00012;sun.shadow.normalBias=.0035;sun.shadow.radius=2.6;scene.add(sun,sun.target);
 addLight([-.05,2.96,1.87],0x91b8ff,3.42,5.4,1.42);
 addLight([.24,.44,2.12],0xffc197,.61,4.17,1.36);addLight([-.36,-1.72,2.4],0x8aa7e8,.36,3.82,1.43);
 desk=addLight([-1.456,.48,1.248],0xff9e4b,.99,1.86,1.58);
 deskCone=new T.SpotLight(0xffaf60,1.08,1.83,1.16,.58,1.86);deskCone.position.copy(to3([-1.459,.48,1.25]));deskCone.target.position.copy(to3([-1.51,.536,.783]));
 deskCone.castShadow=true;deskCone.shadow.mapSize.setScalar(touch?512:qualityMode==='ultra'?2048:1024);deskCone.shadow.camera.near=.032;deskCone.shadow.bias=-.00028;deskCone.shadow.normalBias=.0014;scene.add(deskCone,deskCone.target);
 strip=addLight([-1.716,1.39,1.645],0xffa254,.32,1.53,1.62);
 addLight([1.664,.367,1.548],0xff984c,.32,1.52,1.56);addLight([1.49,-1.5,1.952],0xffbd84,1.75,2.65,1.74);
 addLight([-.495,2.407,1.01],0xff9b42,.165,.96,1.52);
 addLight([-1.68,-1.187,2.18],0xff9e4f,.251,2.15,1.52);
 glows.push(glow([-1.443,.463,1.255],.64,0xff9236,.51),glow([1.693,.38,1.49],.27,0xff9244,.62),glow([1.697,-1.499,2.01],.66,0xffae58,.25));
 glows.push(glow([-.506,2.413,.986],.44,0xff9848,.58));
 // Reflected window light reaches the keys from the treble end. Warm fill
 // from the music stand has a short falloff so the black lacquer stays deep.
 const bounce=new T.SpotLight(0xffdfb7,1.02,2.75,.74,.89,1.6);
 bounce.position.set(.79,2.09,-1.74);bounce.target.position.set(1.36,.83,-.88);
 if(qualityMode==='ultra'){
  bounce.castShadow=true;bounce.shadow.mapSize.set(2048,2048);
  bounce.shadow.camera.near=.34;bounce.shadow.camera.far=2.78;
  bounce.shadow.bias=-.000115;bounce.shadow.normalBias=.0013;bounce.shadow.radius=2.1;
 }
 scene.add(bounce,bounce.target);
 addLight([1.10,1.79,1.23],0xa7c9ff,.185,1.49,1.55);
 const pos=[];for(let i=0;i<215;i++)pos.push(Math.random()*3.3-1.65,Math.random()*2.62+.12,Math.random()*3.95-2.36);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));ambientDust=new T.Points(geo,new T.PointsMaterial({size:.0046,color:0xffe4ad,transparent:true,depthWrite:false,opacity:.45,blending:T.AdditiveBlending}));scene.add(ambientDust);
}
// A shared, spatially continuous gust moves twigs and their attached leaves together.
function sway(m,kind){
 const cloth=kind==='cloth'||kind==='drape', blade=kind==='leaf';
 m.onBeforeCompile=sh=>{
  sh.uniforms.tRoom=windTime;sh.uniforms.windRoom=windStrength;
  const shared='uniform float tRoom; uniform float windRoom; varying float outside;\n';
  const bend=cloth?(kind==='drape'?'\n#define ROOM_DRAPE 1\n':'')+curtainMotion:`
    float strength=(.56+.29*sin(tRoom*.65+wp.z*.79)+.15*cos(tRoom*.39+wp.x*1.3));
    float sweep=sin(1.75*tRoom+wp.z*.97+wp.x*1.07)+.34*sin(3.21*tRoom-wp.y*2.4+wp.z*1.5);
    float tip=mix(.003+.007*windRoom,.048+.046*strength,outside)*clamp((3.7-abs(wp.x))*.48,.14,1.);
    transformed.x+=tip*sweep;
    transformed.y+=tip*(.57*cos(1.88*tRoom+wp.z*1.12+wp.x*.86)+.16*sin(tRoom*4.2+wp.x*5.7));
    transformed.z+=tip*(.54*sin(tRoom*1.3+wp.z*1.42+wp.y)+.17*sweep);
  `+(blade?`
    float flick=(.0018+.009*outside)*sin(tRoom*5.1+wp.z*11.5+wp.x*8.6+wp.y*5.4);
    transformed.y+=flick*(.8+.43*windRoom);
    transformed.z+=flick*.67;
  `:'');
  sh.vertexShader=shared+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
    outside=smoothstep(2.79,3.15,-wp.z);
    `+bend);
  if(blade)sh.fragmentShader=shared+sh.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(vMapUv.x<.0001&&(vMapUv.y<.0001||vMapUv.y>.9999))diffuseColor=vec4(.045,.069,.022,1.);
  `).replace('#include <opaque_fragment>',`
    float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    outgoingLight+=diffuseColor.rgb*vec3(.23,.28,.17)*(.52+sheen);
    float lightThrough=clamp(.81+normal.y*.17+.045*sin(tRoom*2.1+vViewPosition.x*5.),.31,1.);
    vec3 canopy=outgoingLight*vec3(.38,.52,.64)+vec3(.016,.027,.039)+diffuseColor.rgb*vec3(.54,.53,.365)*lightThrough;
    outgoingLight=mix(outgoingLight,canopy,outside);
    #include <opaque_fragment>
  `);
 };
 m.customProgramCacheKey=()=>kind+'Wind';
}
// Place the original matte on an enclosing sphere. Project its central field through the
// actual 16.236 x 9.186 m set plane, then let the outer field tend smoothly to the horizon.
function campus(map){
 const m=new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false,depthWrite:false,fog:false});
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=4;map.needsUpdate=true;
 m.onBeforeCompile=sh=>{
  sh.uniforms.tRoom=windTime;
  sh.vertexShader='varying vec3 campusWorld;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    campusWorld=(modelMatrix*vec4(position,1.)).xyz;
  `);
  sh.fragmentShader='varying vec3 campusWorld; uniform float tRoom;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
    vec3 sight=normalize(campusWorld-cameraPosition);
    float yaw=atan(sight.x,-sight.z);
    float pitch=asin(clamp(sight.y,-1.,1.));
    float side=abs(yaw);
    float sx=min(.285,side*.52)+.211*(1.-exp(-max(0.,side-.548)*2.46));
    float sy=min(.318,abs(pitch)*.946)+.174*(1.-exp(-max(0.,abs(pitch)-.336)*5.44));
    vec2 offset=vec2(sign(yaw)*sx,-sign(pitch)*sy)
      +vec2((cameraPosition.x-.09)*.032*(1.-smoothstep(.42,1.36,side)),(1.485-cameraPosition.y)*.041-.019);
    offset.x+=.0008*sin(tRoom*.21+8.*offset.y)*smoothstep(.14,.38,-offset.y);
    vec2 uvCampus=clamp(.5+offset,vec2(.002),vec2(.998));
    float outer=max(abs(offset.x),abs(offset.y));
    float veil=smoothstep(.38,.503,outer);
    vec3 dawn=texture2D(map,uvCampus).rgb;
    if(outer>.38)dawn=mix(dawn,textureLod(map,uvCampus,1.5+2.2*veil).rgb,veil);
    vec3 aerial=mix(vec3(.034,.07,.096),vec3(.37,.465,.64),smoothstep(-.2,.6,sight.y));
    dawn=mix(dawn,aerial,max(smoothstep(1.18,1.75,side)*.73,smoothstep(.53,1.16,abs(pitch))));
    float sun=exp(-length((uvCampus-vec2(.244,.335))*vec2(1.775,1.)) * 18.);
    diffuseColor.rgb=dawn*vec3(1.14,1.15,1.17)+vec3(.005,.01,.016)+vec3(.085,.032,.006)*sun*(.88+.12*sin(tRoom*1.53));
  `);
 };
 return m;
}
let updateGarden=()=>{};
const branchTips=[];
// The exporter merges the timber. Recover the cylindrical boughs by connectivity,
// narrow the rings toward their tips and use the tips to seed the last leaf clusters.
function taperBoughs(geo){
 const pos=geo.attributes.position,idx=geo.index.array,uf=Int32Array.from({length:pos.count},(_,i)=>i);
 function root(i){while(i!==uf[i]){uf[i]=uf[uf[i]];i=uf[i]}return i}
 for(let i=0;i<idx.length;i+=3){const a=root(idx[i]);uf[root(idx[i+1])]=a;uf[root(idx[i+2])]=a}
 const groups=new Map(),v=new V(),box=new T.Box3();
 for(let i=0;i<pos.count;i++){const k=root(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)}
 for(const verts of groups.values()){
  if(verts.length!==77)continue;
  verts.sort((a,b)=>Math.abs(pos.getX(b))-Math.abs(pos.getX(a)));
  if(Math.abs(pos.getX(verts[0])-pos.getX(verts.at(-1)))<1)continue;
  let previous;
  for(let j=0;j<11;j++){
   const ring=verts.slice(j*7,j*7+7);
   box.makeEmpty();for(const n of ring)box.expandByPoint(v.fromBufferAttribute(pos,n));
   const center=box.getCenter(new V()),size=.047+.953*Math.pow(1-j/10,.84);
   for(const n of ring){v.fromBufferAttribute(pos,n).sub(center).multiplyScalar(size).add(center);pos.setXYZ(n,v.x,v.y,v.z)}
   if(j===10)branchTips.push([center,center.clone().sub(previous).normalize()]);
   previous=center;
  }
 }
 pos.needsUpdate=true;
}
function garden(){
 // Tapered branches and curled camphor leaves in the first two metres beyond the sash.
 let seed=317;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const between=(a,b)=>lerp(a,b,rand());
 const p=[],uv=[],ix=[],colors=[],bark=[],bi=[],up=new V(0,1,0);
 function sprig(a,b,r){
  const axis=b.clone().sub(a).normalize(),u=axis.clone().cross(up).normalize(),v=axis.clone().cross(u);
  const k=bark.length/3;
  for(let h=0;h<=1;h++)for(let i=0;i<5;i++){
   const theta=i*2*PI/5,rad=r*(1-.375*h);
   bark.push(...(h?b:a).clone().addScaledVector(u,Math.cos(theta)*rad).addScaledVector(v,Math.sin(theta)*rad).toArray());
   let n=k+i,j=k+(i+1)%5;if(h)bi.push(n,j,n+5,n+5,j,j+5);
  }
 }
 function blade(root,theta,scale,tilt){
  const length=between(.078,.159)*scale,wide=length*between(.20,.29);
  const d=new V(Math.cos(theta),between(-.95,.35),Math.sin(theta)).normalize();
  const lateral=d.clone().cross(up).normalize().applyAxisAngle(d,tilt);
  const bend=d.clone().cross(lateral).normalize(),base=p.length/3;
  const tint=new T.Color().setHSL(between(.195,.266),between(.19,.39),between(.38,.69));
  for(let j=0;j<=6;j++)for(let k=-1;k<=1;k++){
   const u=j/6,w=Math.pow(Math.sin(u*PI),.77),side=k*wide*w;
   const pt=root.clone().addScaledVector(d,length*u).addScaledVector(lateral,side).addScaledVector(bend,length*(.14-.06*Math.abs(k))*w);
   p.push(pt.x,pt.y,pt.z);uv.push(.5+.309*k*w,.901-.814*u);colors.push(tint.r,tint.g,tint.b);
   const n=base+j*3+k+1;if(j<6&&k<1)ix.push(n,n+1,n+3,n+1,n+4,n+3);
  }
 }
 const clusters=[
  [[-2.42,2.97,-3.38],[-.39,2.38,-3.98],.76],
  [[-2.59,1.85,-3.86],[-1.14,1.47,-4.17],.86],
  [[2.83,2.65,-3.52],[1.14,2.08,-3.82],.68],
  [[2.67,.21,-4.65],[.84,.74,-4.46],.96],
  [[-2.46,-.08,-4.81],[-.22,.57,-4.35],1.03],
  [[-2.82,1.47,-5.73],[-1.24,1.1,-5.22],.93],
 ];
 for(const [tip,dir]of branchTips){
  for(let i=0;i<4;i++){
   const v=tip.clone().addScaledVector(dir,between(.08,.27)).add(new V(between(-.07,.07),between(-.17,.13),between(-.21,.21)));
   sprig(tip,v,.0027);
   for(let k=0;k<7;k++)blade(tip.clone().lerp(v,k/6),between(-PI,PI),.78,between(-1.2,1.2));
  }
 }
 for(const [a,b,scale] of clusters){
  const start=new V(...a),end=new V(...b),mid=start.clone().lerp(end,.54).add(new V(.06,.18,-.12));
  const curve=new T.QuadraticBezierCurve3(start,mid,end);
  for(let i=1;i<=14;i++){
   const u=i/14,root=curve.getPoint(u),v=curve.getTangent(u);
   sprig(curve.getPoint(u-1/14),root,.024*(1.096-u));
   let side=i%2?1:-1;
   const off=new V(between(-.17,.17),between(-.34,.24),side*between(.11,.35)).addScaledVector(v,between(.11,.26));
   const tip=root.clone().add(off);
   sprig(root,tip,between(.0025,.0055));
   for(let h=0;h<=7;h++){
    const at=root.clone().lerp(tip,.18+.82*h/7);
    blade(at,Math.atan2(off.z,off.x)+(h%2?1:-1)*between(.21,1.04),scale,between(-1.35,1.34));
   }
  }
 }
 const mesh=(a,b,mat,leaf=false)=>{
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(b);
  if(leaf){g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))}
  g.computeVertexNormals();const o=new T.Mesh(g,mat);scene.add(o);return o;
 };
 const branchMat=new T.MeshStandardMaterial({color:0x403731,roughness:.88,emissive:0x1f252e,side:T.DoubleSide});
 const leafMat=new T.MeshStandardMaterial({color:0xbccca3,vertexColors:true,map:tex('Leaf.png'),side:T.DoubleSide,alphaTest:.12,roughness:.62});
 sway(branchMat,'bark');sway(leafMat,'leaf');mesh(bark,bi,branchMat);mesh(p,ix,leafMat,true);
 // Three small swifts on a curved flight path. Wing joints alternate flapping and gliding.
 const flock=[];
 const birdMat=new T.MeshBasicMaterial({color:0x343e4b,side:T.DoubleSide,fog:false});
 for(let i=0;i<3;i++){
  let bird=new T.Group(),body=new T.Mesh(new T.SphereGeometry(1,7,5),birdMat);body.scale.set(.065,.016,.016);bird.add(body);
  const wings=[];
  for(const side of [-1,1]){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([.035,0,0,-.035,0,0,-.028,.031,.082*side,.021,.026,.075*side,-.083,.005,.163*side],3));
   g.setIndex([0,1,2,0,2,3,3,2,4]);const wing=new T.Mesh(g,birdMat);bird.add(wing);wings.push(wing);
  }
  scene.add(bird);flock.push({bird,wings,phase:i*1.77});
 }
 const fall=new T.InstancedMesh(new T.PlaneGeometry(.033,.069,3,4),new T.MeshBasicMaterial({map:tex('Leaf.png'),color:0xd7aa55,side:T.DoubleSide,alphaTest:.27}),13);
 fall.frustumCulled=false;scene.add(fall);
 const petal=new T.Object3D(),leaves=Array.from({length:fall.count},()=>[between(-2.58,1.85),between(-6.3,-3.62),rand(),between(.46,.77),between(.45,1.11)]);
 updateGarden=t=>{
  for(const {bird,wings,phase} of flock){
   const u=(mode==='score'&&t>147.89&&t<150.5?4.27+(t-148.02):(t+3.4)%21.4)-phase*.212;
   bird.visible=u>0&&u<11.6;
   if(!bird.visible)continue;
   bird.position.set(-10.2+1.88*u,3.63+.37*Math.sin(.84*u+phase*.45)+phase*.105,-13.45-.57*phase-.56*Math.cos(.76*u));
   bird.rotation.set(.18*Math.sin(u*.91),.28*Math.cos(u*.61+phase),.19*Math.cos(.84*u+phase*.45));
   const wave=(.24+.58*Math.pow(.5+.5*Math.cos(u*3.5+phase),2))*Math.sin(t*24+phase);
   wings[0].rotation.x=wave+.16;wings[1].rotation.x=-(wave+.16);
  }
  for(let i=0;i<leaves.length;i++){
   const [x,z,phase,speed,size]=leaves[i],v=(t*speed*.098+phase)%1,theta=t*(1.56+speed)+phase*36;
   petal.position.set(x+v*1.25+.235*Math.sin(theta),3.8-6.6*v+.065*Math.cos(theta*1.53),z+.23*Math.cos(theta*.68));
   petal.rotation.set(1.1*Math.sin(theta*1.34),theta*.81,theta*.97+.5*Math.sin(theta));petal.scale.setScalar(size);
   if(i===0&&t>133.42&&t<136.94){
    const q=t-133.42;
    petal.position.set(-.83+.31*q+.13*Math.sin(q*4.3),2.43-.64*q+.05*Math.cos(q*5.71),-3.65+.12*Math.sin(q*2.64));
    petal.rotation.set(.55+.66*Math.sin(q*4.3),Math.sin(q*4.9),.5+q*2.4);petal.scale.setScalar(1.48);
   }
   petal.updateMatrix();fall.setMatrixAt(i,petal.matrix);
  }
  fall.instanceMatrix.needsUpdate=true;
 };
}
function waterShader(m,stream){
 m.transparent=true;m.opacity=stream?.81:.68;m.depthWrite=false;m.side=stream?T.DoubleSide:T.FrontSide;m.metalness=.42;m.roughness=.087;m.color.set(0x9ab6bd);if('transmission'in m)m.transmission=0;
 m.onBeforeCompile=s=>{
  s.uniforms.tRoom=windTime;
  const header='uniform float tRoom; varying vec3 jetCoords;\n';
  const vertex=stream?`
   float j=position.y*213.+tRoom*23.;
   transformed.x+=.00048*sin(j+.56*cos(position.x*167.))+.00029*sin(j*1.75);
   transformed.z+=.00059*cos(j*1.17+1.31)+.00031*sin(j*1.57);
  `:`
   vec2 dist=position.xy-vec2(.031,0.);
   float r=length(dist);
   transformed.z+=(.0017*sin(321.*r-tRoom*14.)+.00093*sin(507.*r-tRoom*21.))*(1.-smoothstep(0.,.125,r));
  `;
  s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n jetCoords = position;'+vertex);
  const normal=stream?`
   float flow=jetCoords.y*142.+tRoom*18.0+.63*sin(jetCoords.x*558.+jetCoords.z*731.+tRoom*3.);
   float streak=sin(jetCoords.z*1225.+jetCoords.x*1018.+flow*.17);
   normal=normalize(normal+vec3(.11*sin(flow)+.11*streak,.083*cos(flow*1.65),.18*sin(flow*.81)));
   float sparkle=.24*pow(max(0.,cos(flow*.48+streak)),12.);
  `:`
   vec2 delta = jetCoords.xy-vec2(.031,0.);
   float radius=length(delta);
   float theta=atan(delta.y,delta.x);
   float ripple=radius*316.-tRoom*14.+.32*sin(5.*theta+tRoom)+.31*sin(9.*theta-tRoom*3.);
   float height=(.085*sin(ripple)+.025*sin(ripple*1.62))*(1.-smoothstep(.03,.135,radius));
   normal=normalize(normal+vec3(cos(theta)*height,sin(theta)*height,.06*cos(ripple)));
   float sparkle=(.33*exp(-radius*61.)+.088*pow(max(0.,cos(ripple)),5.))*(.5+.5*sin(theta*3.+.21*tRoom));
   diffuseColor.a*=1.-smoothstep(.056,.106,length(jetCoords.xy));
  `;
  s.fragmentShader=header+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal).replace('#include <opaque_fragment>',`
   float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight+=vec3(.81,.94,1.)*(.56*edge+sparkle);
   diffuseColor.a*=.52+.46*edge;
   #include <opaque_fragment>
  `);
 };m.customProgramCacheKey=()=>stream?'rill':'basinDrops';
}
// Aim the shade toward the open notebook. Its rings share a mesh with the other metalwork.
function aimLamp(o){
 const a=o.geometry.attributes,n=a.normal,v=a.position,p=new V(),dir=new V(),axis=new V(1,0,0),base=new V(-1.475,1.414,-.435);
 const q=new T.Quaternion().setFromAxisAngle(axis,-.98);
 const profile=[[0,.054],[.046,.049],[.064,-.024],[.142,-.123],[.142,-.133],[.133,-.132],[.059,-.026],[0,.041]];
 for(let i=0;i<v.count;i++){
  p.fromBufferAttribute(v,i).sub(base);
  if(Math.abs(p.x)>.143||p.y<-.227||p.y>.085||Math.abs(p.z)>.205)continue;
  // Inverse lathe transform distinguishes shade vertices from the hinged arm.
  const y=p.y*Math.cos(.52)+p.z*Math.sin(.52),r=Math.hypot(p.x,p.y*Math.sin(.52)-p.z*Math.cos(.52));
  if(!profile.some(([radius,h])=>Math.abs(h-y)<.0001&&Math.abs(radius-r)<.0001))continue;
  p.applyQuaternion(q).add(base);v.setXYZ(i,p.x,p.y,p.z);
  dir.fromBufferAttribute(n,i).applyQuaternion(q);n.setXYZ(i,dir.x,dir.y,dir.z);
 }
 v.needsUpdate=n.needsUpdate=true;
}
function fixture(){
 const pos=new V(-1.475,1.414,-.435),axis=new V(0,-Math.cos(.46),Math.sin(.46));
 const bulb=room.getObjectByName('Bulb');
 if(bulb){bulb.position.copy(bulb.parent.worldToLocal(pos.clone().addScaledVector(axis,.132)));bulb.updateMatrixWorld(true)}
 const diffuser=new T.Mesh(new T.CircleGeometry(.129,56),new T.MeshStandardMaterial({color:0xf1d5a7,emissive:0xffa748,emissiveIntensity:1.78,roughness:.55,side:T.DoubleSide}));
 diffuser.position.copy(pos).addScaledVector(axis,.128);diffuser.quaternion.setFromUnitVectors(new V(0,0,1),axis);
 scene.add(diffuser);deskCone.userData.liner=diffuser.material;
 desk.position.copy(pos).addScaledVector(axis,.176);deskCone.position.copy(desk.position);
 glows[0].position.copy(pos).addScaledVector(axis,.191);glows[0].material.opacity=.39;
}
// A local reflection probe records the actual desk, window and lamp in the black lacquer.
function lacquer(){
 const surfaces=new Set();
 room.traverse(o=>{if(o.isMesh&&o.material.name==='Piano lacquer')surfaces.add(o.material)});
 if(!surfaces.size||touch)return;
 const target=new T.WebGLCubeRenderTarget(qualityMode==='ultra'?512:192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const probe=new T.CubeCamera(.035,35,target);probe.position.copy(to3([1.205,.941,1.086]));
 mirror.visible=false;probe.update(renderer,scene);mirror.visible=true;
 const baker=new T.PMREMGenerator(renderer),local=baker.fromCubemap(target.texture);
 for(const m of surfaces){m.envMap=local.texture;m.envMapIntensity=1.05;m.needsUpdate=true}
 target.dispose();baker.dispose();
}
function materialize(){
 const seen=new Set(),mats=new Map();let trimmed=0;
 room.updateMatrixWorld(true);sash=room.getObjectByName('Sash');lid=room.getObjectByName('Fallboard');tap=room.getObjectByName('Tap');phone=room.getObjectByName('Phone');
 if(sash)sash.position.x=-.705;if(lid)lid.rotation.x=0;if(tap){tap.scale.setScalar(1);tap.visible=false;}
 const layer=new T.Box3(),q=new V();
 room.traverse(o=>{
  if(/^K\d{3}$/.test(o.name)){
   const n=+o.name.slice(1);keys.set(n,{obj:o,base:o.position.y,amount:0});o.traverse(child=>{if(child.isMesh)noteOf.set(child,n)});
  }
  if(!o.isMesh)return;
  let m=o.material,nn=o.name;if(Array.isArray(m))return;let name=m.name;
  if(nn.startsWith('Room')&&name.startsWith('Leaf'))trimmed+=trimPlant(o.geometry);
  settleCloth(o,name);
  if(/^(Sheer|Drape)/.test(nn))o.material=m=m.clone();
  o.receiveShadow=true;o.castShadow=!/Window glass|Gauze|Campus|Water|Microfoam|Mirror|Leaf|Filament|clock/.test(name);
  if(/^(Flow|Flow_)/.test(nn))o.visible=false;
  if(name==='clock')screen=o;if(nn==='Vinyl')vinyl=o;
  if(/Droplet/.test(nn)){drops.push({o,p:o.position.clone(),a:Math.random()*PI*2,f:Math.random(),h:.014+Math.random()*.048,r:.02+Math.random()*.068})}
  if(/Stream|Impact_rings|Impactrings/.test(nn)){o.material=m=m.clone();waterShader(m,nn.includes('Stream'));return}
  if(nn==='Quiet'||(name.startsWith('Quiet')&&o.geometry.boundingBox?.max.x>5)){
   if(!mats.has('sky'))mats.set('sky',campus(m.map||tex('Quiet.png')));
   const sky=new T.Mesh(new T.SphereGeometry(32,44,26),mats.get('sky'));
   sky.position.set(0,1.25,-2.7);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
   o.visible=false;o.castShadow=false;o.receiveShadow=false;return;
  }
  if(name==='Black alloy'&&nn.startsWith('Room'))aimLamp(o);
  if(name==='Walnut'&&nn.startsWith('Exterior')){taperBoughs(o.geometry);o.material=new T.MeshStandardMaterial({color:0x403c34,roughness:.94,emissive:0x1c2531});sway(o.material,'bark');return}
  if(name==='Mirror'){o.visible=false;return}
  if(name==='Window glass'){o.material=new T.MeshPhysicalMaterial({color:0xbcd7ed,metalness:.24,roughness:.07,transparent:true,opacity:.066,depthWrite:false,side:T.DoubleSide});return}
  if(name==='Gauze'){m.transparent=true;m.opacity=.44;m.depthWrite=false;m.side=T.DoubleSide;m.color.set(0x9facc4)}
  if(name==='Filament'&&/Bulb/.test(nn)){o.material=m=m.clone();bulbMat=m}
  if(seen.has(m))return;seen.add(m);
  if(m.map){m.map.anisotropy=Math.min(qualityMode==='ultra'?16:8,renderer.capabilities.getMaxAnisotropy())}
  if(m.userData?.Tint&&m.map){
   const tint=new T.Color().fromArray(m.userData.Tint),ratio=m.userData.albedo_mix??.2;
   m.onBeforeCompile=s=>{s.uniforms.baseTint={value:tint};s.uniforms.ratio={value:ratio};
    s.fragmentShader='uniform vec3 baseTint; uniform float ratio;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(baseTint,diffuseColor.rgb,ratio);')};
   m.customProgramCacheKey=()=>'scannedSurface';
  }
  if(/^(Sheer|Drape)/.test(nn))sway(m,nn.startsWith('Drape')?'drape':'cloth');
  if(m.metalness>.9)m.metalness=.825;
  if(/^Leaf/.test(name)){m.map=m.map||tex('Leaf.png');m.color.set([0x96a26d,0xbbca93,0xc6cf99,0x91aa87,0xcdce82,0x9cb98d,0xaeb785][+name.split(' ')[1]]||0xabc77f);m.side=T.DoubleSide;m.roughness=.53;m.metalness=.018;m.alphaTest=.13;m.alphaToCoverage=true;sway(m,'leaf')}
  if(name==='Piano lacquer'){m.color.set(0x262126);m.roughness=.158;m.metalness=.24;m.envMapIntensity=1.23}
  if(name==='Ivory')m.color.set(0xfff5e5);
  if(name==='Ink'||name==='Black alloy'){m.emissive.set(0x080909);m.emissiveIntensity=.73}
  if(name==='Amber crystal'){if('transmission'in m)m.transmission=0;m.color.set(0xb65c20);m.transparent=true;m.opacity=.88}
  if(/^(Water|Microfoam)/.test(name)){if('transmission'in m)m.transmission=0;m.transparent=true;m.opacity=.61;m.roughness=.075;m.metalness=.39;m.depthWrite=false}
  if(/^session|^clock/.test(name)){m.map=m.map||tex(name.split('.')[0]+'.png');m.emissiveMap=m.map;m.emissive.set(0xffffff);m.emissiveIntensity=.53;m.color.set(0xaaaaaa)}
  if(/^(time|brand|tag|bottle)/.test(name)){m.transparent=true;m.depthWrite=false;m.map=tex(name.split('.')[0]+'.png');m.alphaTest=.1}
  if(/^(blue|red|score|EmptyHall)/.test(name)&&!m.map){m.map=tex(name.split('.')[0]+'.png');m.color.set(0xffffff)}
  if(name==='Filament'){m.emissive.set(0xffa94c);m.emissiveIntensity=2.63}
  if(o.geometry.attributes.uv){
   let bump=m.userData?.grain;
   if(bump&&ASSETS[bump+'_disp.jpg']){
    const b=tex(bump+'_disp.jpg',false),r=tex(bump+'_rough.jpg',false);
    b.wrapS=b.wrapT=r.wrapS=r.wrapT=T.RepeatWrapping;m.bumpMap=b;m.bumpScale=bump==='rough_linen'?.00082:.00051;
    m.roughnessMap=r;
    const tint=m.onBeforeCompile,cacheKey=m.customProgramCacheKey();m.onBeforeCompile=s=>{tint(s);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor = roughness * (.73 + .53 * texture2D(roughnessMap,vRoughnessMapUv).g);')};
    m.customProgramCacheKey=()=>cacheKey+'grain';
   }
  }
  m.needsUpdate=true;
 });
 const mirrorSize=touch?512:qualityMode==='ultra'?2048:1280;
 mirror=new Reflector(new T.PlaneGeometry(.758,.795),{textureWidth:mirrorSize,textureHeight:mirrorSize,clipBias:.0015,color:0x868780,multisample:qualityMode==='ultra'?4:2});mirror.position.copy(to3([1.785,-1.502,1.558]));mirror.rotation.y=-PI/2;scene.add(mirror);
 if(!screen&&phone)phone.traverse(o=>{if(o.isMesh&&o.material.map)screen=o});
 if(screen){screen.material=screen.material.clone();screen.material.transparent=false;screen.material.color.set(0xffffff)}
 console.log('Trimmed plant sections:',trimmed);
 console.log('Loaded',keys.size,'keys. Window:',!!sash,'Cover:',!!lid,'Tap:',!!tap,'Phone:',!!screen,'Drops:',drops.length);
}

function installTap(){
 if(tap)tap.visible=false;
 tap=new T.Group();tap.position.copy(to3([1.613,-1.502,1.094]));scene.add(tap);
 let v=[],idx=[],uv=[];const seg=28,n=90;
 for(let j=0;j<=n;j++)for(let i=0;i<=seg;i++){
  let t=j/n,a=2*PI*i/seg,r=.0102*(1+5*t)**-.25*(1+.037*Math.sin(6*a+t*69)+.046*Math.cos(3*a-45*t));v.push(r*Math.cos(a)-.007*t,-.239*t,r*Math.sin(a));uv.push(i/seg,t);
  if(j<n&&i<seg){let k=j*(seg+1)+i;idx.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const water=new T.MeshStandardMaterial();waterShader(water,true);tap.add(new T.Mesh(geo,water));
 const poolM=new T.MeshStandardMaterial();waterShader(poolM,false);
 const pool=new T.Mesh(new T.RingGeometry(.0001,.107,90,38),poolM);pool.rotation.x=-PI/2;pool.position.set(-.042,-.233,0);tap.add(pool);
 for(let i=0;i<4;i++){let ring=new T.Mesh(new T.TorusGeometry(1,.017,5,64),new T.MeshBasicMaterial({color:0xeaf9ff,transparent:true,opacity:.46,depthWrite:false}));ring.rotation.x=PI/2;ring.position.set(-.009,-.232,0);tap.add(ring);rippleRings.push(ring)}
 const droplet=new T.SphereGeometry(1,8,6),mist=new T.MeshStandardMaterial({color:0xe7fcff,metalness:.64,roughness:.075,transparent:true,opacity:.72,depthWrite:false});
 for(let i=0;i<50;i++){let o=new T.Mesh(droplet,mist);o.scale.setScalar(.00065+Math.random()*.0016);o.scale.y*=1.37;tap.add(o);drops.push({o,a:Math.random()*PI*2,f:Math.random(),h:.005+Math.random()*.048,r:.013+Math.random()*.064})}
 tap.visible=false;
}
function updateRoom(dt){
 const ease=(v,t,s)=>lerp(v,t?1:0,1-Math.exp(-s*dt));
 if(Math.abs(windowAmount-Number(windowOpen))>.002||Math.abs(lidAmount-Number(lidOpen))>.002)renderer.shadowMap.needsUpdate=true;
 windowAmount=ease(windowAmount,windowOpen,3.6);waterAmount=ease(waterAmount,flowing,14);lidAmount=ease(lidAmount,lidOpen,5.8);
 if(prologue){windowAmount=prologue.windowAmount;lidAmount=prologue.lidAmount;waterAmount=prologue.waterAmount}
 if(sash)sash.position.x=-.705+1.185*windowAmount;
 if(lid)lid.rotation.x=-1.544*lidAmount;
 if(tap){tap.visible=waterAmount>.01;tap.scale.y=Math.min(waterAmount*1.24,1);tap.scale.x=tap.scale.z=Math.max(.01,waterAmount);
  if(tap.visible){
   for(let i=0;i<rippleRings.length;i++){let r=rippleRings[i],p=(elapsed*1.84+i/4)%1;r.scale.setScalar(.008+p*.083);r.position.x=-.009-.014*p;r.material.opacity=.56*(1-p)**2}
   for(let d of drops){let f=(d.f+elapsed*(2.15+d.f))%1;d.o.position.set(-.008+d.r*Math.cos(d.a)*f,-.23+d.h*4*f*(1-f),d.r*Math.sin(d.a)*f)}
  }
 }
 windTime.value=elapsed;windStrength.value=windowAmount;ambientDust.rotation.y=.031*elapsed;ambientDust.position.y=.038*Math.sin(elapsed*.51);updateGarden(elapsed);updateCampus(elapsed);
 glows[1].material.opacity=.52+.061*Math.sin(elapsed*8.2)+.044*Math.cos(elapsed*5.32);
 for(let [n,k]of keys){k.amount=amounts?(amounts.get(n)||0):ease(k.amount,held.has(n),30);const white=[0,2,4,5,7,9,11].includes(n%12),d=(white?.009:.0064)*k.amount;k.obj.position.y=k.base-.55*d;k.obj.rotation.x=d/(white?.206:.116)}
 desk.intensity=lerp(desk.intensity,lampOn?.99:0,1-Math.exp(-9*dt));deskCone.intensity=1.64*desk.intensity;deskCone.userData.liner.emissiveIntensity=desk.intensity*1.8;glows[0].visible=lampOn;if(bulbMat)bulbMat.emissiveIntensity=lampOn?4.9:0;
 volume?.(windowAmount,desk.intensity);
 if(vinyl&&vinylOn)vinyl.rotation.y=mode==='score'?-elapsed*3.49:vinyl.rotation.y-dt*3.49;
}
const stations=[
 ['wash','洗漱台',[1.612,-1.502,1.06],[.962,-1.319,1.427],[1.581,-1.494,1.002],47],
 ['window','窗边',[-.025,2.58,1.415],[-.135,1.08,1.448],[-.03,5.2,1.365],49],
 ['piano','钢琴',[1.33,.944,.793],[.729,.947,1.267],[1.417,.955,.832],53],
 ['letter','明信片',[1.635,1.165,1.38],[1.041,1.056,1.515],[1.655,1.165,1.388],25],
 ['phone','手机',[1.616,.661,1.379],[1.244,.638,1.513],[1.622,.668,1.367],36],
 ['desk','书桌',[-1.507,.461,1.31],[-.442,.63,1.313],[-1.617,1.009,1.117],55],
 ['bed','床边',[-1.127,-.986,.742],[-1.13,-1.702,1.118],[-.026,1.573,1.183],49],
 ['disc','唱片机',[1.667,-.227,.575],[1.012,-.146,1.132],[1.642,-.245,.58],41],
].map(([id,name,p,e,a,l])=>({id,name,spot:to3(p),eye:to3(e),aim:to3(a),lens:l}));
const station=id=>stations.find(d=>d.id===id);
const ray=new T.Raycaster(),aimVec=new V(),lookCam=new T.PerspectiveCamera(),pointer=new T.Vector2();
const fov=v=>Math.min(89,Math.max(v,2*Math.atan(Math.tan(v*PI/360)*1.56/Math.max(.66,cam.aspect))*180/PI));
function state(){return {eye:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov}}
function pose(eye,aim,lens){lookCam.position.copy(eye);lookCam.lookAt(aim);return {eye:eye.clone(),q:lookCam.quaternion.clone(),fov:fov(lens)}}
function fly(p,duration=1.07,after=null){
 const from=state();moving={from,to:p,age:0,duration,after};
 for(let id of ['spots','near','hint','reticle','focus','draft','stick','list'])show(id,false);
}
function syncLook(){
 cam.rotation.order='YXZ';const e=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');lookYaw=e.y;lookPitch=e.x;zoom=cam.fov;
}
function shortTour(id,fromList=false){
 if(moving||mode!=='free')return;
 unlock();heldKeys.clear();walk.x=walk.y=0;show('top',false);focus=id;returnPose=state();
 const s=station(id);mode='focus';
 const p=pose(s.eye,s.aim,s.lens);
 let d=cam.position.distanceTo(p.eye);
 const approach=()=>fly(p,clamp(.77+d*.19,.9,1.65),()=>{
  if(focus==='piano'&&!lidOpen)toggleLid();
  if(focus==='wash'&&!flowing)toggleTap();
  if(focus==='window'&&!windowOpen)toggleWindow();
  if(focus==='phone')setDraft();
  refreshFocus();
 });
 if(fromList&&d>2.6){$('shade').classList.add('black');setTimeout(()=>{cam.position.copy(p.eye.clone().lerp(cam.position,.15));cam.quaternion.copy(p.q);cam.fov=p.fov+5;cam.updateProjectionMatrix();$('shade').classList.remove('black');approach()},470)}else approach();
}
function refreshFocus(){
 if(mode!=='focus'||moving)return;
 show('focus');show('draft',focus==='phone');show('pianobar',focus==='piano'&&lidOpen);
 let options={
  wash:[flowing?'关上水龙头':'打开水龙头',''],
  window:[windowOpen?'关窗':'推开窗户',touch?'拖动环顾':'拖动环顾，滚轮变焦'],
  piano:[lidOpen?'合上琴盖':'打开琴盖',lidOpen?(touch?'轻触琴键弹奏':'点击琴键，或按 A S D F G H J K'):''],
  letter:['想起那天','九月 · 十二点半'],
  phone:['清空草稿','只保存在本机'],
  desk:[lampOn?'关掉台灯':'打开台灯',''],
  bed:['起床',''],
  disc:[vinylOn?'停止播放':'播放唱片',''],
 }[focus];
 $('act').textContent=options[0];$('explain').textContent=options[1];$('range').textContent='C'+octave+' — C'+(octave+1);
 $('lower').disabled=octave<=1;$('raise').disabled=octave>=6;
}
function toggleLid(){lidOpen=!lidOpen;if(!lidOpen)stopTune();play('lid',.79,false,lidOpen?1:.92);refreshFocus()}
function toggleTap(){flowing=!flowing;updateAmbience();play('key',.38);refreshFocus()}
function toggleWindow(){windowOpen=!windowOpen;updateAmbience();play('slide',.85,false,windowOpen?1:.89);refreshFocus()}
function toggleDesk(){lampOn=!lampOn;play('key',.87);refreshFocus()}
function toggleVinyl(){vinylOn=!vinylOn;play('key',.8);startRecord();refreshFocus()}
let surfaceNoise=null;
function startRecord(){
 if(!vinylOn||mode==='film'||mode==='menu'||mode==='memory'||mode==='score'||document.hidden){
  if(surfaceNoise){surfaceNoise.amp.gain.setTargetAtTime(0,audioContext.currentTime,.12);surfaceNoise.src.stop(audioContext.currentTime+.75);surfaceNoise=null}
  return;
 }
 if(!surfaceNoise)surfaceNoise=play('vinyl',.38,true);
}
function action(){
 if(mode!=='focus'||moving)return;
 if(focus==='phone'){$('message').value='';remember('');setDraft();$('message').focus();return}
 if(focus==='letter'){show('memory');show('focus',false);mode='memory';startRecord();replayMemory();return}
 ({piano:toggleLid,wash:toggleTap,window:toggleWindow,desk:toggleDesk,disc:toggleVinyl,bed:leaveFocus})[focus]?.()
}
function leaveFocus(){
 if(mode==='memory'){mode='focus';memorySequence++;$('flashback').pause();show('memory',false);updateAmbience();startRecord();refreshFocus();return}
 if(mode!=='focus'||moving)return;
 stopTune();$('message').blur();if(focus==='wash'&&flowing)toggleTap();
 if(focus==='phone'){remember($('message').value);if(screen&&initialPhone)screen.material=initialPhone}
 mode='free';focus='';fly(returnPose,clamp(cam.position.distanceTo(returnPose.eye)*.24+.65,.82,1.69),()=>{syncLook();hud()});
}
function hud(){
 for(let id of ['spots','top','reticle'])show(id,true);show('stick',touch);
 for(let id of ['draft','focus','menu','memory','cinema','list'])show(id,false);
 updateAmbience();
}
let initialPhone,canvasPhone,canvasMap;
let scoreDisplay,scoreOriginal,scoreText='';
function screenStory(t,id){
 if(!screen)return;
 if(!['typing','hold','erase','failed','apology','call'].includes(id)){
  if(scoreOriginal){screen.material=scoreOriginal;scoreOriginal=null;scoreText=''}
  return;
 }
 if(!scoreOriginal)scoreOriginal=screen.material;
 if(!scoreDisplay){
  const paper=document.createElement('canvas');paper.width=768;paper.height=1490;
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=8;
  scoreDisplay=new T.MeshBasicMaterial({map,toneMapped:false});
 }
 screen.material=scoreDisplay;
 const age=t-({hold:t>120?129.6:55.1,erase:98.97,typing:50.28,failed:133.35,apology:197.79,call:t>150?162.39:t>75?80.16:40.44}[id]??129.6),before='那天那首歌，我写完了。',after='还想听吗？';
 const draft=id==='hold'&&t>120?'新年快乐。'.slice(0,Math.floor(age*2.7)):id==='typing'?before.slice(0,Math.floor(age*2.83)):id==='apology'?'对不起。'.slice(0,Math.floor(age*1.5)):id==='erase'?(age<3.1?before.slice(0,Math.max(0,before.length-Math.floor(Math.max(0,age-.81)*5.15))):after.slice(0,Math.floor((age-3.1)*2.95))):after;
 const cursor=Math.floor(age*2.5)%2===0?'│':'',key=id+draft+cursor+(id==='call'?Math.floor(age*10):'');
 if(key===scoreText)return;scoreText=key;
 const c=scoreDisplay.map.image.getContext('2d');
 function block(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function txt(v,x,y,sz,col='#e6ecec'){c.fillStyle=col;c.font=sz+'px "Microsoft YaHei UI",sans-serif';c.fillText(v,x,y)}
 block(0,0,768,1490,0,'#192632');txt('06:17',52,64,32);txt('‹',58,170,62);txt('阿  禾',330,164,40);txt('···',653,164,37);
 block(0,206,768,2,0,'#2d3b46');txt('去年   09 / 21     12:30',245,304,26,'#91a3b5');
 for(const [y,m] of [[356,'午休了，还在琴房吗？'],[694,'写完记得给我听呀。']]){
  block(51,y+12,74,74,37,'#976849');txt('禾',70,y+62,35);block(147,y,462,99,22,'#30434e');txt(m,176,y+64,39);
 }
 block(239,532,445,98,21,'#426966');txt('嗯，还差最后一段。',268,595,39);
 if(id!=='failed')txt('今天    06:17',299,947,29,'#93a5b5');block(29,1021,710,128,25,'#2b414d');txt(draft+cursor,53,1102,40,'#f6e8cf');
 block(633,1045,81,81,41,'#b98a58');txt('↑',651,1101,46,'#172632');
 ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>[...row].forEach((ch,k)=>{
  const x=28+(10-row.length)*36+k*72,y=1191+j*91;block(x,y,62,76,10,'#344852');txt(ch,x+18,y+51,31,'#b2c0c8')
 }));
 if(id==='failed'){
  block(408,834,289,96,20,'#48695e');txt('新年快乐。',452,898,37);block(329,856,53,53,27,'#de4941');txt('!',349,896,37);
  block(32,1023,705,120,20,'#2b414d');txt('消息未送达',74,1095,34,'#e6c4b9');
 }
 if(id==='call'){
  const fade=.45+.22*Math.cos(age*8);
  block(0,0,768,1490,0,'#162735');txt('06:17',58,72,32);txt('阿  禾',288,421,64);
  txt(age<5.6?'来 电':'未接来电',age<5.6?324:302,528,39,'#d0c9af');
  for(let i=1;i<4;i++){const r=56+(age*87+i*35)%118;c.beginPath();c.arc(384,865,r,0,Math.PI*2);c.strokeStyle='rgba(170,219,201,'+fade*(1-r/185)+')';c.lineWidth=4;c.stroke()}
  block(324,805,120,120,60,age<5.6?'#538976':'#9e584f');txt('☎',351,888,64);
 }
 scoreDisplay.map.needsUpdate=true;
}
function remember(t){try{localStorage.setItem('morning317',t)}catch{}}
function setDraft(){
 if(!screen)return;
 if(!canvasPhone){canvasPhone=document.createElement('canvas');canvasPhone.width=650;canvasPhone.height=1250;canvasMap=new T.CanvasTexture(canvasPhone);canvasMap.flipY=false;canvasMap.colorSpace=T.SRGBColorSpace;canvasMap.anisotropy=4;initialPhone=screen.material;}
 if(screen.material===initialPhone)screen.material=new T.MeshBasicMaterial({map:canvasMap,toneMapped:false});
 const c=canvasPhone.getContext('2d');c.fillStyle='#dcded5';c.fillRect(0,0,650,1250);
 const label=(txt,x,y,size,color='#283b37')=>{c.font=size+'px "Microsoft YaHei UI", sans-serif';c.fillStyle=color;c.fillText(txt,x,y)};
 const block=(x,y,w,h,bg,r=18)=>{c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 block(0,0,650,158,'#eef0e9',0);label('06:17',39,50,27);label('‹',35,129,63);label('那年九月',239,119,39);label('···',556,128,48);
 label('昨天  22:09',236,251,27,'#607771');block(38,302,445,104,'#f7faf2');label('明天还去琴房吗？',70,368,39);
 block(38,444,372,105,'#f7faf2');label('我会带明信片。',70,511,39);
 let draft=$('message').value;const lines=[];let row='';
 c.font='36px "Microsoft YaHei UI"';for(let ch of draft){if(c.measureText(row+ch).width>466){lines.push(row);row=''}row+=ch}lines.push(row);
 let max=Math.min(lines.length,5),y=1150-max*56;block(37,y-45,572,max*56+64,'#f8f7eb',28);label('未发送',43,y-72,27,'#a66549');
 for(let i=0;i<max;i++)label(lines[i]||(!draft?'输入消息…':''),70,y+18+56*i,35,draft?'#34423b':'#98a59d');
 block(208,1215,233,9,'#4a5552');canvasMap.needsUpdate=true;
}
function enter(){
 unlock();mode='free';show('menu',false);show('loading',false);syncLook();
 const p=pose(to3([-.167,-1.873,1.484]),to3([.162,.982,1.115]),60);
 fly(p,1.32,()=>{syncLook();hud();show('hint');$('hint').textContent=touch?'左侧移动　·　拖动环顾　·　轻触光点互动':'拖动环顾　·　W A S D 移动　·　点击光点互动';setTimeout(()=>show('hint',false),5400)});updateAmbience();startRecord();
}
function menu(){mode='menu';nextSound=0;focus='';heldKeys.clear();moving=null;stopTune();for(let id of ['top','spots','hint','near','list','reticle','stick','draft','focus','memory','cinema'])show(id,false);
 show('menu');updateAmbience();startRecord();cam.position.copy(homePose.eye);cam.quaternion.copy(homePose.q);cam.fov=homePose.fov;cam.updateProjectionMatrix();}

let target=null,steps=0,velocity=new V(),touchedNote=new Map();
const blockers=[[-1.95,-.507,.036,2.462],[-1.945,-1.008,-2.232,.02],[-1.235,-.358,-1.528,-.701],[1.15,1.96,-1.856,-.032],[.55,1.20,-1.45,-.437],[1.325,1.98,-.138,.731],[1.121,1.99,.70,2.308]];
function freeSpot(x,z){return x> -1.623&&x<1.655&&z>-2.278&&z<2.419&&!blockers.some(([xmin,xmax,zmin,zmax])=>x>xmin&&x<xmax&&z>zmin&&z<zmax)}
const fwd=new V(),right=new V(),desired=new V();
function travel(dt){
 const side=+heldKeys.has('KeyD')-heldKeys.has('KeyA')+walk.x,ahead=+heldKeys.has('KeyW')-heldKeys.has('KeyS')-walk.y;
 cam.rotation.set(lookPitch,lookYaw,0,'YXZ');fwd.set(-Math.sin(lookYaw),0,-Math.cos(lookYaw));right.set(Math.cos(lookYaw),0,-Math.sin(lookYaw));
 desired.copy(fwd).multiplyScalar(ahead).addScaledVector(right,side);if(desired.length()>1)desired.normalize();desired.multiplyScalar(heldKeys.has('ShiftLeft')?1.87:1.21);
 velocity.lerp(desired,1-Math.exp(-dt*10));
 let p=cam.position,x=p.x+velocity.x*dt,z=p.z+velocity.z*dt;if(freeSpot(x,p.z))p.x=x;else velocity.x=0;if(freeSpot(p.x,z))p.z=z;else velocity.z=0;
 let sp=velocity.length();steps+=sp*dt*7.1;p.y=1.484+Math.sin(steps)*.009*Math.min(sp,1)+Math.sin(elapsed*.9)*.0035;
 if(sp>.39&&elapsed>stepTime){stepTime=elapsed+clamp(.56/sp,.32,.59);play('step',.29+Math.random()*.064,false,.9+Math.random()*.144,.16*Math.sin(steps))}
 cam.fov=lerp(cam.fov,zoom,1-Math.exp(-10*dt));cam.updateProjectionMatrix();
}
function updateSpots(){
 let min=Infinity;target=null;cam.updateMatrixWorld();cam.getWorldDirection(aimVec);
 const placed=[],p=cam.position;
 for(let s of stations){
  const d=s.spot.distanceTo(p),pt=s.spot.clone().project(cam),dot=s.spot.clone().sub(p).normalize().dot(aimVec);
  let visible=dot>0&&pt.z<1&&Math.abs(pt.x)<.95&&Math.abs(pt.y)<.86&&d<4.45;
  const x=(pt.x+1)*innerWidth*.5,y=(1-pt.y)*innerHeight*.5;
  if(visible&&placed.some(([a,b])=>Math.hypot(x-a,y-b)<(touch?38:28)))visible=false;
  s.el.hidden=!visible;
  if(!visible)continue;
  s.el.style.transform='translate3d('+x+'px,'+y+'px,0)';s.el.style.opacity=String(clamp((4.6-d)*.51,.45,.98));placed.push([x,y]);
  const score=Math.hypot(pt.x*cam.aspect,pt.y)+d*.061;
  if(score<min&&score<.47){min=score;target=s}
 }
 for(let s of stations)s.el.classList.toggle('target',s===target);
 show('near',!!target&&$('hint').hidden&&$('list').hidden);
 if(target)$('near').innerHTML=(touch?'':'<kbd>E</kbd>')+target.name;
}
function pickNote(e){
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,cam);
 const hits=ray.intersectObjects([...noteOf.keys()],false);return hits.length?noteOf.get(hits[0].object):null;
}
function input(){
 if(touch)$('directions').textContent='拖动左侧摇杆移动，滑动画面环顾\n轻触光点互动，也可以从这里直接前往';
 for(let s of stations){
  const p=document.createElement('button');p.className='spot';p.setAttribute('aria-label',s.name);p.innerHTML='<span>'+s.name+'</span>';p.onclick=()=>shortTour(s.id);s.el=p;$('spots').append(p);
  const entry=document.createElement('button');entry.textContent=s.name;entry.onclick=()=>{show('list',false);shortTour(s.id,true)};$('places').append(entry)
 }
 button('near',()=>{if(target)shortTour(target.id)});button('tour',()=>show('list',$('list').hidden));button('back',leaveFocus);button('return',leaveFocus);button('act',action);button('audio',toggleSound);button('home',menu);button('enter',enter);
 for(let btn of ['full','cineFull'])button(btn,async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('可用浏览器全屏模式欣赏')}})
 button('lower',()=>{octave=clamp(octave-1,1,6);refreshFocus()});button('raise',()=>{octave=clamp(octave+1,1,6);refreshFocus()});button('playnotes',tune);
 $('image').src=texURL('EmptyHall.png');try{$('message').value=localStorage.getItem('morning317')||''}catch{}
 $('message').oninput=()=>{play('key',.18);setDraft()};$('draft').onsubmit=e=>{e.preventDefault();remember($('message').value);$('message').blur();notify('已留在草稿箱')};
 const display=$('view');display.addEventListener('pointerdown',e=>{
  if(moving||!['free','focus'].includes(mode))return;
  unlock();show('list',false);display.setPointerCapture(e.pointerId);
  if(mode==='focus'&&focus==='piano'&&lidOpen){const n=pickNote(e);if(n){pianoDown(n);touchedNote.set(e.pointerId,n)}return}
  if(mode==='focus'&&!['window','bed','desk'].includes(focus))return;
  drag={x:e.clientX,y:e.clientY,focus:cam.rotation.clone().reorder('YXZ')};dragPointer=e.pointerId;
 });
 display.addEventListener('pointermove',e=>{
  if(touchedNote.has(e.pointerId)){let n=pickNote(e);if(n!==touchedNote.get(e.pointerId)){pianoUp(touchedNote.get(e.pointerId));if(n)pianoDown(n);touchedNote.set(e.pointerId,n)}return}
  if(!drag||e.pointerId!==dragPointer||moving)return;
  const rate=cam.fov*.000055,dx=(e.clientX-drag.x)*rate,dy=(e.clientY-drag.y)*rate;
  if(mode==='free'){lookYaw-=dx;lookPitch=clamp(lookPitch-dy,-1.47,1.47);drag.x=e.clientX;drag.y=e.clientY}
  if(mode==='focus'&&['window','bed','desk'].includes(focus)){cam.rotation.set(clamp(drag.focus.x-dy,-1.42,1.42),drag.focus.y-dx,0,'YXZ')}
 });
 function release(e){if(touchedNote.has(e.pointerId)){pianoUp(touchedNote.get(e.pointerId));touchedNote.delete(e.pointerId)}if(dragPointer===e.pointerId)drag=null}
 display.onpointerup=display.onpointercancel=display.onlostpointercapture=release;
 display.onwheel=e=>{if(mode==='free'&&!moving)zoom=clamp(zoom+e.deltaY*.027,30,Math.max(78,fov(61)));else if(mode==='focus'&&!moving){cam.fov=clamp(cam.fov+e.deltaY*.014,15,85);cam.updateProjectionMatrix()}};
 const moveStick=e=>{let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,q=Math.max(32,Math.hypot(x,y));walk={x:x/q,y:y/q};$('stick').firstElementChild.style.transform='translate('+walk.x*32+'px,'+walk.y*32+'px)'};
 $('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);moveStick(e)};
 $('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))moveStick(e)};
 $('stick').onlostpointercapture=()=>{walk={x:0,y:0};$('stick').firstElementChild.style.transform='none'};
 window.addEventListener('keydown',e=>{
  if(mode==='score'){scoreController.key(e);return}
  if(e.target===$('message')&&e.code!=='Escape')return;
  if(e.code==='Escape'){e.preventDefault();if(mode==='film')stopFilm();else if(mode==='memory'||mode==='focus')leaveFocus();else if(mode==='free'){if(!$('list').hidden)show('list',false);else menu()}return}
  if((e.target.tagName==='BUTTON'&&e.code==='Enter')||e.ctrlKey||e.metaKey||e.altKey||moving)return;
  if(mode==='menu'&&e.code==='Enter'){enter();return}
  if(mode==='film'&&e.code==='Space'){e.preventDefault();pauseFilm();return}
  if(mode==='memory'&&e.code==='Space'&&!e.repeat){e.preventDefault();toggleMemory();return}
  if(mode==='free'){
   if(e.code==='KeyE'&&!e.repeat&&target){shortTour(target.id);return}
   if(e.code==='KeyM'&&!e.repeat){toggleSound();return}
   if(e.code==='KeyH'&&!e.repeat){show('list',$('list').hidden);return}
   if(e.code==='KeyP'&&!e.repeat){showFilm();return}
   heldKeys.add(e.code);
  }else if(mode==='focus'){
   if(e.code in noteCodes&&focus==='piano'&&lidOpen){e.preventDefault();if(!e.repeat)pianoDown((octave+1)*12+noteCodes[e.code]);return}
   if(e.code==='Space'&&!e.repeat){e.preventDefault();action()}
  }
 });window.onkeyup=e=>{heldKeys.delete(e.code);if(focus==='piano'&&e.code in noteCodes)pianoUp((octave+1)*12+noteCodes[e.code])};
 window.onblur=()=>{heldKeys.clear();walk.x=walk.y=0;drag=null;for(let n of held.keys())if(!playingKeys)pianoUp(n)};
 document.addEventListener('visibilitychange',()=>{updateAmbience();startRecord();if(document.hidden){if(mode==='film')$('film').pause();if(mode==='memory')$('flashback').pause();stopTune()}});
}
let controlsTimer,filmReturn=null,memorySequence=0;
function memoryPrompt(label){
 $('replay').querySelector('span').textContent=label;
 show('replay',mode==='memory'&&$('image').hidden);
}
function replayMemory(resume=false){
 if(mode!=='memory')return;
 const seq=++memorySequence,v=$('flashback');
 const fallback=()=>{
  if(mode!=='memory'||seq!==memorySequence)return;
  show('flashback',false);show('image');show('replay',false);updateAmbience();
 };
 show('image',false);show('flashback');show('replay',false);
 v.onerror=fallback;v.muted=muted;updateAmbience();
 if(v.error)v.load();
 if(!resume||v.ended)v.currentTime=0;
 v.play().catch(e=>{
  if(seq!==memorySequence||mode!=='memory'||e.name==='AbortError')return;
  if(e.name==='NotAllowedError')memoryPrompt('播放回忆');else fallback();
 });
}
function toggleMemory(){
 const v=$('flashback');if(mode!=='memory'||!$('image').hidden)return;
 if(v.paused||v.ended)replayMemory(!v.ended);else v.pause();
}
function controls(){clearTimeout(controlsTimer);$('controls').classList.remove('quiet');$('cinema').classList.remove('quiet');controlsTimer=setTimeout(()=>{if(!$('film').paused){$('controls').classList.add('quiet');$('cinema').classList.add('quiet')}},2050)}
function showFilm(direct=false){
 const player=$('film'), file='../media/film.mp4';
 if(player.getAttribute('src')!==file){player.src=file;player.load()}
 $('seek').value=0;$('duration').textContent='';
 filmReturn=mode==='free'&&!moving?state():null;
 unlock();stopTune();heldKeys.clear();velocity.set(0,0,0);walk.x=walk.y=0;drag=null;mode='film';moving=null;focus='';for(let id of ['menu','top','spots','focus','hint','list','near','stick','reticle'])show(id,false);
 show('cinema');updateAmbience();startRecord();const v=$('film');if(v.error)v.load();v.currentTime=direct===true?499/24:0;v.muted=true;v.play().catch(e=>{if(mode==='film'&&e.name!=='AbortError'){stopFilm();notify('表演视频无法播放，请检查同目录下的 '+v.getAttribute('src'),4700)}});controls()
}
function stopFilm(){
 if(mode!=='film')return;
 $('film').pause();show('cinema',false);mode='free';clearTimeout(controlsTimer);
 if(!filmReturn){enter();return}
 cam.position.copy(filmReturn.eye);cam.quaternion.copy(filmReturn.q);cam.fov=filmReturn.fov;cam.updateProjectionMatrix();
 filmReturn=null;syncLook();hud();startRecord();
}
function pauseFilm(){const f=$('film');if(f.paused)f.play().catch(()=>{});else f.pause();controls()}
function cinema(){
 const memory=$('flashback');
 button('memorySound',toggleSound);button('replay',toggleMemory);memory.onclick=toggleMemory;
 memory.onended=()=>memoryPrompt('重看');
 memory.onplay=()=>show('replay',false);
 memory.onpause=()=>{if(mode==='memory')memoryPrompt(memory.ended?'重看':'继续播放')};
 const v=$('film');button('watch',()=>showFilm());button('direct',()=>showFilm(true));button('movie',()=>showFilm());button('pause',pauseFilm);button('stop',stopFilm);button('cineSound',toggleSound);
 v.onclick=pauseFilm;v.onended=stopFilm;
 v.onplay=()=>{icon('pause','pause');$('pause').setAttribute('aria-label','暂停');controls()};
 v.onpause=()=>{icon('pause','play');$('pause').setAttribute('aria-label','继续播放');controls()};
 v.onerror=()=>{if(mode==='film'){stopFilm();notify('表演视频无法播放，请检查同目录下的 '+v.getAttribute('src'),4700)}};
 $('cinema').addEventListener('pointermove',controls);$('cinema').addEventListener('pointerdown',controls);
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 v.ontimeupdate=()=>{if(v.duration){$('seek').value=v.currentTime/v.duration*1000;$('duration').textContent=stamp(v.currentTime)+' / '+stamp(v.duration)}};
 $('seek').oninput=e=>{if(v.duration)v.currentTime=v.duration*e.target.value/1000;controls()};
}
let prev=0,nextSound=0;
function render(t){
 requestAnimationFrame(render);
 let dt=clamp((t-prev)*.001,.00001,.084);prev=t;
 if(document.hidden||mode==='film'||mode==='memory')return;elapsed+=dt;
 if(moving){
  const mv=moving;mv.age+=dt;
  let a=clamp(mv.age/mv.duration,0,1),k=a*a*a*(a*(a*6-15)+10);
  cam.position.lerpVectors(mv.from.eye,mv.to.eye,k);cam.position.y+=Math.sin(k*PI)*.052;
  cam.quaternion.slerpQuaternions(mv.from.q,mv.to.q,k);cam.fov=lerp(mv.from.fov,mv.to.fov,k);cam.updateProjectionMatrix();
  if(a>=1){moving=null;mv.after?.()}
 }else if(mode==='score'){scoreController.frame()}
 else if(mode==='menu'){
  cam.position.copy(homePose.eye);cam.position.x+=.054*Math.sin(elapsed*.166);cam.position.y+=.018*Math.cos(elapsed*.217);cam.quaternion.copy(homePose.q);cam.rotateY(.013*Math.sin(elapsed*.164));
 }else if(mode==='free'){travel(dt);updateSpots()}
 if(mode!=='score'&&elapsed>nextSound){nextSound=elapsed+.15;updateAmbience()}

 updateRoom(dt);stage();
}
function resize(){
 if(!renderer)return;
 const density=touch?Math.min(devicePixelRatio,1.65):qualityMode==='ultra'?Math.min(Math.max(devicePixelRatio,1.8),2.2):Math.min(Math.max(devicePixelRatio,1.42),1.8);
 const targetPixels=qualityMode==='ultra'?9000000:4400000;
 renderer.setPixelRatio(Math.min(density,Math.sqrt(targetPixels/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();homePose=pose(to3([-.794,-2.218,1.059]),to3([.244,1.544,1.155]),50);
 if(mode==='menu')cam.fov=homePose.fov;
 if(mode==='focus'&&!moving)cam.fov=fov(station(focus).lens);
 if(mode==='free')zoom=fov(61);
 cam.updateProjectionMatrix();
}
async function init(){
 renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance',logarithmicDepthBuffer:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.925;
 scene=new T.Scene();scene.background=new T.Color(0xc2d4df);cam=new T.PerspectiveCamera(55,1,.01,52);cam.rotation.order='YXZ';resize();window.addEventListener('resize',resize);
 grain();lights();
 for(const event of ['pointerdown','keydown'])window.addEventListener(event,unlock,{once:true,capture:true});
 $('loadText').textContent='打开房间';const z=bytes(window.MODEL);window.MODEL=null;$('payload')?.remove();const buf=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const gltf=await new GLTFLoader().parseAsync(buf,'');room=gltf.scene;cacheRoomImages(gltf,buf);scene.add(room);materialize();fixture();garden();updateCampus=addCampus(T,scene);installTap();input();cinema();menu();
 intro=createIntro(T,scene,ASSETS);player=ASSETS['Keys.bin']&&ASSETS.performance?createPlayer(T,scene,bytes(ASSETS['Keys.bin']),ASSETS.performance,tailoring):{group:new T.Group(),update:()=>null};hall=createHall(T,ASSETS);roof=createRoof(T,ASSETS);rain=createRain(T,ASSETS);classroom=createClassroom(T,ASSETS);contact=createContact(T,tap,scene);
 volume=roomLight(T,scene,bytes(ASSETS['Daylight.bin']));
 pipeline=qualityMode==='ultra'?createUltra(T,renderer):null;
 scoreController=mountScore({$,show,button,camera:cam,ink:createInk(T,scene),
  activate(){
   if(mode==='film')$('film').pause();
   if(mode==='memory'){$('flashback').pause();memorySequence++}
   if(focus==='phone'&&initialPhone)screen.material=initialPhone;
   stopTune();moving=null;drag=null;heldKeys.clear();walk.x=walk.y=0;
   for(const id of ['top','spots','focus','hint','near','list','reticle','stick','draft','memory','cinema'])show(id,false);
   priorSet=[windowOpen,lidOpen,vinylOn,lampOn];windowOpen=lidOpen=vinylOn=lampOn=true;mode='score';show('menu',false);startRecord();updateAmbience()},
  restore(){intro.hide();introTime=-1;prologue=amounts=null;player.group.visible=false;hallActive=false;liveScene=null;renderer.toneMappingExposure=.925;renderer.shadowMap.needsUpdate=true;[windowOpen,lidOpen,vinylOn,lampOn]=priorSet;held.clear();screenStory(0,'');menu()},
  keyboard(t,id){screenStory(t,id);held.clear()},
  perform(t,id,phase,u){
   cam.userData.id317=id;
   hallActive=['memory','rewind','tea'].includes(id);
   elapsed=t+499/24;
   const piano=id==='piano',inIntro=id==='intro';
   liveScene=hallActive?hall.scene:id==='sunset'?roof.scene:id==='rain'?rain.scene:id==='classroom'?classroom.scene:null;
   if(liveScene===hall.scene)hall.update(cam,phase);
   else if(liveScene===roof.scene)roof.update(cam,u);
   else if(liveScene===rain.scene)rain.update(cam,u);
   else if(liveScene===classroom.scene)classroom.update(cam,u);
   if(player.group.visible!==piano)renderer.shadowMap.needsUpdate=true;
   amounts=player.update(piano?atRecording(t):t,piano);
   if(piano||inIntro)renderer.shadowMap.needsUpdate=true;
   if(inIntro){introTime=phase;prologue=intro.update(cam,phase)}
   else{introTime=-1;intro.hide();prologue=null;waterAmount=0;windowAmount=lidAmount=1}
   renderer.toneMappingExposure=liveScene?1.03:id==='sunset'?1.19:.98;
  },
  scenePose(id,i){
   if(i===0)return pose(to3([.862,.97,1.265]),to3([1.344,1.055,.803]),40);
   if(i===4)return pose(to3([.774,.916,1.248]),to3([1.394,.972,.839]),43);
   if(i===10)return pose(to3([1.218,.68,1.506]),to3([1.618,.667,1.354]),26);
   if(i===15)return pose(to3([1.125,.591,1.501]),to3([1.616,.667,1.371]),28);
   if(i===16)return pose(to3([-.858,.162,1.116]),to3([-1.58,.44,.868]),43);
   if(i===17)return pose(to3([1.277,-.423,1.014]),to3([1.635,-.219,.547]),40);
   if(i===20)return pose(to3([.941,.263,1.062]),to3([1.415,1.09,.836]),31);
   if(i===21)return pose(to3([.627,-1.763,1.41]),to3([-.688,1.122,1.043]),54);
   if(i===22)return pose(to3([.923,.607,1.247]),to3([1.36,.973,.79]),37);
   if(i===24)return pose(to3([1.305,.645,1.458]),to3([1.616,.665,1.349]),23);
   if(i===25)return pose(to3([-.286,1.616,1.173]),to3([-.683,2.563,1.114]),32);
   if(i===28)return pose(to3([1.137,1.334,1.539]),to3([1.634,1.15,1.393]),22);
   if(i===31)return pose(to3([-.815,.489,1.026]),to3([-1.544,1.112,1.119]),39);
   if(i===33)return pose(to3([-.123,1.419,1.515]),to3([-.865,-.617,.883]),46);
   if(i===34)return pose(to3([.987,1.59,1.113]),to3([1.351,.956,.81]),36);
   if(i===35)return pose(to3([-.748,-.517,1.126]),to3([-1.456,-1.817,.821]),48);
   if(i===37)return pose(to3([.967,.419,1.522]),to3([1.621,1.113,1.399]),31);
   if(id==='erase')return pose(to3([1.247,.699,1.492]),to3([1.618,.665,1.347]),30);
   if(id==='hold')return pose(to3([1.309,.598,1.451]),to3([1.616,.662,1.326]),23);
   if(id==='room')return pose(to3([-.497,-2.389,1.319]),to3([.044,.986,1.201]),55);
   if(i===36)return pose(to3([-.17,1.84,1.46]),to3([-.94,5.1,1.72]),39);
   if(id==='view')return pose(to3([-.31,1.91,1.538]),to3([-.584,5.61,1.51]),44);
   if(id==='perfume')return pose(to3([.962,.716,1.47]),to3([1.591,.933,1.366]),22);
   const s=station(id);return pose(s.eye,s.aim,s.lens);
  }});
 const quality=qualityMode==='ultra'?(pipeline?'极致':'高分辨率'):'高';
 function setQuality(name){
   if(touch||!['high','ultra'].includes(name)||name===qualityMode)return false;
   const url=new URL(location.href);url.searchParams.delete('ultra');url.searchParams.delete('high');url.searchParams.set(name,'');
   const s=scoreController.state();url.hash=s.running?'live?t='+s.seconds.toFixed(3):'';location.replace(url.href);return true;
 }
 $('quality').textContent='画质　'+quality+'　⇄';$('quality').hidden=touch;
 button('quality',()=>setQuality(qualityMode==='ultra'?'high':'ultra'));
 window.MEMORY_SCENT=Object.freeze({
  enterRealtime:scoreController.openLive,seekRealtime:scoreController.seek,
  exitRealtime:scoreController.close,pauseRealtime:scoreController.pause,
  scene:scoreController.visit,chapters:Object.freeze(scoreController.chapters),setQuality,
  state:()=>({...scoreController.state(),mode,quality:qualityMode,hdr:!!pipeline,
   width:renderer.domElement.width,height:renderer.domElement.height})
 });
 window.enterRealtime=window.MEMORY_SCENT.enterRealtime;
 window.addEventListener('pagehide',()=>{master?.context?.suspend().catch(()=>{})});
 window.addEventListener('pageshow',e=>{if(e.persisted&&audioContext)audioContext.resume().catch(()=>{})});
 $('loadText').textContent='点亮窗边的晨光';room.updateMatrixWorld(true);
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);lacquer();renderer.render(scene,cam);
 if(location.hash==='#render317'){
  const ss=new URLSearchParams(location.search).has('supersample')?1.5:1;
  renderer.setPixelRatio(1);renderer.setSize(2560*ss,1440*ss,false);cam.aspect=16/9;
  windowOpen=lidOpen=vinylOn=true;windowAmount=lidAmount=1;renderer.shadowMap.needsUpdate=true;
  window.draw317=t=>{
   elapsed=t+20.8;const cue=scoreController.frame(t);updateRoom(1/24);
   if(vinyl)vinyl.rotation.y=-elapsed*3.49;
   stage();return cue;
  };
 }else{
  if(location.hash==='#walk')enter();
  else if(location.hash==='#follow')$('follow').click();
  else if(location.hash.startsWith('#live')){
   const arg=new URLSearchParams(location.hash.split('?')[1]||'').get('t');
   window.enterRealtime(arg===null?undefined:Number(arg));
  }
  requestAnimationFrame(render);
 }
 window.dispatchEvent(new Event('memory-scent-ready'));
 $('loading').style.opacity=0;setTimeout(()=>show('loading',false),835);
}
init().catch(e=>{console.error(e);$('loadText').textContent='场景没能打开。请检查浏览器的硬件加速，或先观看画面版。';show('fallback');});


