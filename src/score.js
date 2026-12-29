import {cues} from './cues.js';
// The visual clock is the studio recording's clock. No audio leaves this device.
export function mountScore({$,show,button,camera,scenePose,activate,restore,keyboard,perform,ink}){
 const cleanLyrics=new URLSearchParams(location.search).has('cleanlyrics');
 const end=5113/24, audio=new Audio(),bar=$('scrub'),tools=$('scoreTools');
 let lead=0,lookX=0,lookY=0,drag=null;
 const layer=$('scoreRun');
 layer.style.touchAction='none';
 layer.addEventListener('pointerdown',e=>{
  if(!running||e.target.closest('button,input,a,select'))return;
  drag=[e.clientX,e.clientY,lookX,lookY];layer.setPointerCapture(e.pointerId);
 });
 layer.addEventListener('pointermove',e=>{
  if(!drag)return;lookX=Math.max(-.44,Math.min(.44,drag[2]-(e.clientX-drag[0])*.002));
  lookY=Math.max(-.29,Math.min(.29,drag[3]-(e.clientY-drag[1])*.002));
 });
 layer.onlostpointercapture=()=>{drag=null};
 layer.ondblclick=()=>{lookX=lookY=0};
 let active=false,running=false,paused=false,src='',base=0,start=0,last=-1,timer=0;
 const time=()=>src?audio.currentTime:base+(paused?0:(performance.now()-start)/1000);
 const reveal=()=>{clearTimeout(timer);tools.style.opacity=1;tools.style.pointerEvents='none';if(running&&!paused&&document.activeElement!==$('chapters'))timer=setTimeout(()=>{tools.style.opacity=0;tools.style.pointerEvents='none'},3000)};
 function resetAudio(){audio.onloadedmetadata=audio.onerror=audio.onended=null;audio.pause();audio.removeAttribute('src');audio.load();if(src.startsWith('blob:'))URL.revokeObjectURL(src);src=''}
 let generation=0;
 const songTime=()=>Math.round((time()-lead)*100000)/100000;
 const state=()=>{
  const seconds=running?songTime():null;
  return {active,running,paused,seconds,lead,scene:running?(seconds<0?'intro':cues.findLast(c=>c[0]<=seconds)?.[1]):null};
 };
 function leave(){
  if(!active)return false;
  generation++;running=active=paused=false;drag=null;clearTimeout(timer);ink(camera);resetAudio();
  show('resumeLive',false);show('scoreRun',false);restore();return true;
 }
 function seek(t){
  if(!running||!Number.isFinite(t))return false;
  base=Math.max(0,Math.min(+bar.max-.02,t));start=performance.now();if(src)audio.currentTime=base;
  last=-1;lookX=lookY=0;bar.value=base;reveal();return true;
 }
 function playAudio(){
  const token=++generation;
  if(!src)return;
  audio.play().catch(e=>{
   if(token!==generation||!running||!src||e.name==='AbortError')return;
   if(e.name!=='NotAllowedError'){fail();return}
   paused=true;base=audio.currentTime;$('scorePause').textContent='继续';
   show('resumeLive');reveal();
  });
 }
 function begin(t){
  if(!active)return;
  bar.max=src?audio.duration:end+lead;
  running=true;paused=false;show('resumeLive',false);show('syncIntro',false);show('scoreBar');seek(t);
  $('scorePause').textContent=src?'暂停':'暂停画面';playAudio();
 }
 function fail(){
  generation++;resetAudio();running=false;show('resumeLive',false);show('scoreBar',false);show('syncIntro');reveal();
  $('trackHelp').textContent='无法读取音频。请换用浏览器可播放的 MP3、FLAC、WAV 或 M4A。';
 }
 function toggle(){
  if(!running){resetAudio();lead=0;begin(7.62);return}
  base=time();paused=!paused;start=performance.now();show('resumeLive',false);
  if(paused){generation++;audio.pause()}else playAudio();
  $('scorePause').textContent=paused?'继续':src?'暂停':'暂停画面';reveal();
 }
 button('resumeLive',()=>{if(running&&paused)toggle()});
 const pause=(on=true)=>{if(!running)return false;if(paused!==!!on)toggle();return true};
 const chapters={intro:-499/24,piano:0,classroom:33.72,memory:43.95,typing:50.28,tea:105.72,failed:133.35,rain:164.90,sunset:186.21,apology:197.79};
 function visit(name){
   if(!Object.hasOwn(chapters,name))return false;
   const at=chapters[name];
   if(!running||at<0&&!lead)startLive(at);else seek(lead+at);
   return true;
 }
 $('chapters').onblur=reveal;
 $('chapters').onchange=e=>{visit(e.target.value);e.target.value='';e.target.blur();reveal()};
 button('follow',()=>{
  lead=lookX=lookY=0;activate();active=true;running=false;show('scoreRun');show('syncIntro');show('scoreBar',false);
  $('breath').style.opacity=0;$('thought').textContent='';reveal();
 });
 button('endScore',leave);button('vocal',toggle);button('scorePause',toggle);
 button('lag',()=>seek(time()-.5));button('lead',()=>seek(time()+.5));
 button('localTrack',()=>$('trackFile').click());
 button('playTrack',()=>{resetAudio();lead=0;begin(0)});
 function startLive(at){
  generation++;resetAudio();lead=499/24;lookX=lookY=0;
  if(!active)activate();active=true;
  show('scoreRun');
  begin(at===undefined?0:lead+(Number(at)||0));return true;
 }
 button('live',()=>startLive());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)pause(true)});
 const file=$('trackFile');
 file.onchange=()=>{
  const f=file.files[0];if(!f)return;file.value='';resetAudio();lead=0;if(/\.ncm$/i.test(f.name))return fail();
  src=URL.createObjectURL(f);audio.src=src;
  audio.onloadedmetadata=()=>{if(!active||!src)return;if(!Number.isFinite(audio.duration)||Math.abs(audio.duration-end)>3){fail();$('trackHelp').textContent='请选择约 3 分 33 秒、没有序幕的本地音频。';return}begin(0)};
  audio.onerror=()=>{if(src&&active)fail()};audio.onended=leave;
 };
 bar.oninput=()=>seek(+bar.value);
 $('scoreRun').onpointermove=reveal;$('scoreRun').onpointerdown=reveal;
 function key(e){
  if(e.code==='Escape'){leave();return}
  if(e.target?.tagName==='SELECT')return;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
  if(running&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(time()+(e.code==='ArrowLeft'?-.5:.5))}
 }
 function frame(exportTime){
  const offline=typeof exportTime==='number';
  if(!running&&!offline)return;
  const played=offline?exportTime<0?exportTime+499/24:exportTime:time(),t=offline?exportTime:Math.round((played-lead)*100000)/100000;
  if(t>=end){leave();return}
  const el=$('thought'),style=$('breath').style;
  if(!offline){
   bar.value=played;$('clock').value=Math.floor(played/60)+':'+String(Math.floor(played%60)).padStart(2,'0');
  }
  if(t<0){
   ink(camera);last=-1;el.textContent='记忆嗅觉';el.className='last opening';
   style.opacity=String(Math.max(0,1-played*1.8,.48-Math.max(0,played-2.6)*.4));
   el.style.opacity=String(Math.max(0,Math.min(1,(played-.4)*1.3,(4.5-played)*1.2)));
   el.style.transform='translate(-50%,-50%)';
   perform(t,'intro',played);camera.rotateY(lookX*.22);camera.rotateX(lookY*.22);return {id:'intro',u:played/(499/24)};
  }
  let i=0;while(i+1<cues.length&&t>=cues[i+1][0])i++;
  const [at,id,line,lens]=cues[i],len=cues[i+1][0]-at,u=(t-at)/len;
  camera.userData.lens317=lens;
  const enter=Math.min(1,(t-at)/.35),exit=Math.min(1,(len-t+at)/.31),blend=Math.min(enter,exit);
  style.opacity=id==='end'?Math.min(1,.4+u*4):0;
  if(last!==i){last=i;el.textContent=line;el.className=id==='end'?'last closing':'';if(!drag)lookX=lookY=0}
  el.style.opacity=String(Math.max(0,Math.min(1,u*5,(1-u)*4,id==='end'&&src?(audio.duration-played)*1.65:1)));
  el.style.transform='translate(-50%,-50%) translateY('+((1-enter)*13-6*u)+'px)';
  const hall=['memory','rewind','tea','rain','classroom','sunset'].includes(id);
  let origin;
  if(!hall){
   const name=['call','failed','typing','apology'].includes(id)?'phone':id==='sunset'?'view':id==='end'?'room':id;
   const p=origin=scenePose(name,lens);
   camera.position.copy(p.eye);camera.quaternion.copy(p.q);
   const s=lens%2?1:-1,v=.32*u+.68*u*u*(3-2*u),wide=['window','bed','view','room','desk'].includes(name);
   const variation=Math.sin(lens*4.872),r=wide?2.36:(['phone','hold','erase','wash'].includes(name)?.42:name==='piano'?.65:1);
   camera.translateX(((v-.5)*s*.145+.038*variation)*r);camera.translateZ((.06-.125*v+.017*variation)*r);
   camera.translateY((.024*Math.sin(Math.PI*u)+.032*variation)*r);
   camera.rotateY((v-.5)*s*.125+.044*variation);camera.rotateX(.009*Math.sin(Math.PI*u)-.04*variation);camera.rotateZ(s*.006*Math.sin(Math.PI*u));
   camera.fov=p.fov*(1-.102*v-.08*Math.cos(lens*2.31));camera.updateProjectionMatrix();
  }
  keyboard(t,id);perform(t,id,id==='memory'?.25+u*6.33:id==='tea'?2.838+u*.855:6.86-u*6.72,u);
  const limit=hall||id==='piano'?.42:1;
  camera.rotateY(lookX*limit);camera.rotateX(lookY*limit);
  const spatial=cleanLyrics&&offline||ink(camera,origin,lens,line,u);
  if(spatial)el.style.opacity=0;
  return {i,at,id,line:spatial?'':line,u,len,blend,lens};
 }
 return {frame,key,openLive:startLive,seek:t=>seek(Number(t)+lead),close:leave,pause,state,visit,chapters};
}
