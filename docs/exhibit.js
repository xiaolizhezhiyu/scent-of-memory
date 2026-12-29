'use strict';
const one=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const hero=one('.hero'), loop=one('#loop'), motion=one('.motion');
const choices=all('.selector button:not(.motion)'), stills=all('.backdrop');
const sound=one('.sound'), roomTone=one('#ambience'), cinema=one('#cinema');
const film=one('#feature'), filmStatus=one('#filmStatus'), caption=one('#caption');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!reduce.matches && !navigator.connection?.saveData;
let visible=true, scene=0, wantsSound=false;
const labels=['06:17','12:30','21:17','18:42'];
function animate(){
 const paused=!moving||!visible||document.hidden||cinema.open;
 hero.classList.toggle('paused',paused);
 motion.querySelector('use').setAttribute('href',moving?'#pause':'#play');
 const action=moving?'暂停背景动画':'播放背景动画';
 motion.setAttribute('aria-label',action);motion.title=action;
 if(!paused&&scene===0){
  if(!loop.hasAttribute('src')) loop.src=loop.dataset.src;
  loop.play().catch(()=>loop.classList.remove('live'));
 }else loop.pause();
 if(scene!==0||!moving)loop.classList.remove('live');
}
function ambient(){
 sound.setAttribute('aria-pressed',String(wantsSound));
 sound.setAttribute('aria-label',wantsSound?'关闭环境声':'打开环境声');
 if(!wantsSound||document.hidden||cinema.open||!visible){roomTone.pause();return}
 roomTone.volume=.64;
 roomTone.play().catch(e=>{if(e.name!=='AbortError'){wantsSound=false;ambient()}});
}
function choose(i){
 scene=(i+choices.length)%choices.length;
 for(const [index,b] of choices.entries()){
   b.setAttribute('aria-pressed',String(index===scene));
   stills[index].classList.toggle('active',index===scene);
 }
 one('#shotNo').textContent=String(scene+1).padStart(2,'0');
 one('#shotName').textContent=choices[scene].getAttribute('aria-label');
 one('#shotAt').textContent=labels[scene];animate();
}
for(const [i,el] of choices.entries()){
 el.addEventListener('click',()=>choose(i));
 el.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();choose(i+(e.key==='ArrowRight'?1:-1));choices[scene].focus();
 });
}
loop.addEventListener('playing',()=>{if(scene===0&&moving)loop.classList.add('live')});
motion.addEventListener('click',()=>{moving=!moving;animate()});
sound.addEventListener('click',()=>{wantsSound=!wantsSound;ambient()});
reduce.addEventListener?.('change',()=>{moving=!reduce.matches;animate()});
if(window.IntersectionObserver)new IntersectionObserver(([e])=>{
 visible=e.isIntersecting;animate();ambient();
},{threshold:0}).observe(hero);
animate();

// Only local object URLs are used for a visitor's audio. The film remains the master clock.
const track=new Audio(),audioInput=one('#audioInput'),lyricsInput=one('#lyricsInput');
const intro=499/24, defaultStatus=filmStatus.textContent;
let trackUrl='',ready=false,offset=intro,lines=[],lyricOffset=intro,loopId=0,wasPlaying=false;
let activeLine=-1,lastFocus=null,loadSerial=0;
const marks=all('[data-at]');
function detach(){
 track.pause();ready=false;track.onloadedmetadata=track.onerror=null;
 track.removeAttribute('src');track.load();
 if(trackUrl)URL.revokeObjectURL(trackUrl);
 trackUrl='';audioInput.value='';one('#pickMusic').textContent='选择本地音频';
}
function sync(force=false){
 if(!ready)return;
 const t=film.currentTime-offset;
 if(t<0||t>=track.duration||film.ended||film.seeking||film.paused||film.readyState<3){
  if(!track.paused)track.pause();return;
 }
 if(force||Math.abs(track.currentTime-t)>.095)track.currentTime=t;
 if(track.playbackRate!==film.playbackRate)track.playbackRate=film.playbackRate;
 if(track.paused){
  const session=trackUrl;
  track.play().catch(e=>{
   if(session!==trackUrl||e.name==='AbortError'||!cinema.open)return;
   film.pause();filmStatus.textContent='浏览器暂停了本地音频。请点视频的播放键继续。';
  });
 }
}
function drawCaption(){
 const t=film.currentTime-lyricOffset;
 let i=lines.findLastIndex(line=>line.at<=t);
 if(i>=0&&(t-lines[i].at>8.5||!lines[i].text))i=-1;
 if(activeLine===i)return;
 activeLine=i;caption.hidden=i<0;caption.textContent=i<0?'':lines[i].text;
 if(i>=0&&!reduce.matches)caption.animate([{opacity:.14,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:155,easing:'ease-out'});
}
function tick(){
 cancelAnimationFrame(loopId);if(!cinema.open)return;
 sync();drawCaption();
 let mark=marks.findLast(m=>film.currentTime>=Number(m.dataset.at)-.02);
 marks.forEach(m=>m.classList.toggle('current',m===mark));
 if(!film.paused&&!film.ended)loopId=requestAnimationFrame(tick);
}
function reflect(){
 const has=Boolean(lines.length);
 one('#pickLyrics').textContent=has?'移除 LRC':'选择 LRC';
 one('#pickMusic').textContent=ready?'移除本地音频':'选择本地音频';
 filmStatus.textContent=ready||has?
 [ready?(offset?'音频将从序幕结束处同步。':'音频已按全片时间同步。'):'影片未附原曲。',has?'已读取 '+lines.length+' 个字幕时间点。':'','关闭放映会清除本次选择。'].join(''):defaultStatus;
}
// A visitor can select the separate HD release without copying it into this folder.
const pictureInput=one('#pictureInput'),pictureButton=one('#pickPicture'),screenBox=one('.screen-body');
let hdUrl='',probe=null,probeUrl='',exitTimer=0;
function clearProbe(){
 if(probe){probe.onloadedmetadata=probe.onerror=null;probe.removeAttribute('src');probe.load();probe=null}
 if(probeUrl)URL.revokeObjectURL(probeUrl);probeUrl='';pictureInput.value='';
}
function markQuality(){
 one('#definition').textContent=hdUrl?'1440p':'720p';
 pictureButton.textContent=hdUrl?'切回 720p':'载入 1440p';
 pictureButton.title=hdUrl?'返回展厅内置画面版':'选择下载的 Room-317-Picture-1440p.mp4';
}
function usePicture(url){
 const at=film.currentTime,resume=!film.paused,old=hdUrl,rate=film.playbackRate;
 hdUrl=url;film.pause();film.src=hdUrl||'media/film.mp4';
 film.currentTime=at;film.playbackRate=rate;
 if(old)URL.revokeObjectURL(old);markQuality();reflect();
 if(resume)film.play().catch(()=>{});
}
pictureButton.onclick=()=>{if(hdUrl)usePicture('');else pictureInput.click()};
pictureInput.onchange=()=>{
 const f=pictureInput.files?.[0];if(!f)return;clearProbe();
 probe=document.createElement('video');probe.preload='metadata';probeUrl=URL.createObjectURL(f);
 const reject=()=>{clearProbe();filmStatus.textContent='请选择下载页中的 Room-317-Picture-1440p.mp4，播放器会保留当前进度。'};
 probe.onerror=reject;
 probe.onloadedmetadata=()=>{
  if(!cinema.open){clearProbe();return}
  if(!Number.isFinite(probe.duration)||Math.abs(probe.duration-5612/24)>.12||probe.videoWidth!==2560||probe.videoHeight!==1440){reject();return}
  const url=probeUrl;probeUrl='';clearProbe();usePicture(url);
 };
 probe.src=probeUrl;
};
function showExit(){
 clearTimeout(exitTimer);screenBox.classList.add('show-exit');
 exitTimer=setTimeout(()=>screenBox.classList.remove('show-exit'),2200);
}
if(screenBox.requestFullscreen&&document.fullscreenEnabled){
 one('#fullView').hidden=false;film.controlsList?.add('nofullscreen');
 one('#fullView').onclick=async()=>{
  try{await screenBox.requestFullscreen();showExit()}catch{film.controlsList?.remove('nofullscreen');filmStatus.textContent='当前浏览器未允许展厅全屏，可用视频自带的全屏按钮。'}
 };
 one('#smallView').onclick=()=>{if(document.fullscreenElement===screenBox)document.exitFullscreen().catch(()=>{})};
 for(const ev of ['pointermove','pointerdown'])screenBox.addEventListener(ev,()=>{if(document.fullscreenElement===screenBox)showExit()});
}
function openFilm(at=0){
 if(cinema.open)return;lastFocus=document.activeElement;
 document.documentElement.style.setProperty('--gutter',Math.max(0,innerWidth-document.documentElement.clientWidth)+'px');
 cinema.showModal();ambient();animate();
 film.src='media/film.mp4';film.currentTime=at;film.playbackRate=1;
 film.play().catch(e=>{if(e.name!=='AbortError')filmStatus.textContent='点击画面中的播放键开始观看。'});
}
cinema.addEventListener('close',()=>{
 loadSerial++;film.pause();film.removeAttribute('src');film.load();
 clearProbe();clearTimeout(exitTimer);
 if(hdUrl){URL.revokeObjectURL(hdUrl);hdUrl='';markQuality()}
 cancelAnimationFrame(loopId);detach();lines=[];activeLine=-1;caption.hidden=true;caption.textContent='';
 lyricsInput.value='';reflect();animate();ambient();
 if(location.hash==='#film'){
  try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}
 }
 if(lastFocus?.focus)lastFocus.focus({preventScroll:true});
});
cinema.addEventListener('click',e=>{if(e.target===cinema)cinema.close()});
one('.close').addEventListener('click',()=>cinema.close());
all('[data-film]').forEach(b=>b.addEventListener('click',()=>openFilm(Number(b.dataset.film))));
for(const b of marks)b.addEventListener('click',()=>{film.currentTime=Number(b.dataset.at);if(film.paused)film.play().catch(()=>{});tick()});
for(const ev of ['playing','seeked','ratechange','play'])film.addEventListener(ev,()=>{sync(true);tick()});
for(const ev of ['pause','ended','waiting','seeking'])film.addEventListener(ev,()=>{track.pause();drawCaption()});
film.addEventListener('volumechange',()=>{track.volume=film.volume;track.muted=film.muted});
film.addEventListener('error',()=>{if(cinema.open&&film.hasAttribute('src'))filmStatus.textContent='无法播放影片。请确认已完整解压，再用支持 H.264 的浏览器打开。'});
one('#pickMusic').onclick=()=>{if(ready){detach();reflect()}else audioInput.click()};
audioInput.onchange=()=>{
 const file=audioInput.files?.[0];if(!file)return;detach();wasPlaying=!film.paused;film.pause();
 trackUrl=URL.createObjectURL(file);
 track.onloadedmetadata=()=>{
  const d=track.duration;
  if(!Number.isFinite(d)||Math.min(Math.abs(d-213.013),Math.abs(d-233.833))>3){
   detach();filmStatus.textContent='请选择约 3 分 33 秒的音频，或含序幕的 3 分 54 秒音轨。';if(wasPlaying)film.play().catch(()=>{});return;
  }
  offset=d>223?0:intro;ready=true;reflect();
  if(wasPlaying)film.play().catch(()=>{});
 };
 track.onerror=()=>{detach();filmStatus.textContent='浏览器无法读取这个音频。可以换成 MP3、WAV 或 M4A 文件。';if(wasPlaying)film.play().catch(()=>{})};
 track.src=trackUrl;track.preload='auto';track.load();
};
one('#pickLyrics').onclick=()=>{
 if(lines.length){lines=[];lyricsInput.value='';drawCaption();reflect()}else lyricsInput.click();
};
lyricsInput.onchange=async()=>{
 const f=lyricsInput.files?.[0];if(!f)return;lyricsInput.value='';
 if(f.size>1024*1024){filmStatus.textContent='请选用不超过 1 MB 的 UTF-8 LRC 文件。';return}
 const id=++loadSerial;let raw;
 try{raw=await f.text()}catch{filmStatus.textContent='未能读取字幕文件。';return}
 if(id!==loadSerial||!cinema.open)return;
 const delay=Number(raw.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1]||0)/1000;
 const parsed=[];
 for(const row of raw.split(/\r?\n/)){
  const stamps=Array.from(row.matchAll(/\[(\d{1,3}):([0-5]\d(?:\.\d{1,3})?)\]/g));
  const text=row.replace(/\[[^\]]{1,100}\]/g,'').trim().slice(0,180);
  for(const stamp of stamps)parsed.push({at:Number(stamp[1])*60+Number(stamp[2])-delay,text});
 }
 lines=parsed.filter(e=>Number.isFinite(e.at)&&e.at>=-20&&e.at<=240).sort((a,b)=>a.at-b.at).slice(0,2400);
 if(!lines.length){filmStatus.textContent='未找到有效的 LRC 时间戳，例如 [00:04.50]。';return}
 lyricOffset=lines.at(-1).at>215?0:intro;activeLine=-1;reflect();drawCaption();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cinema.open)film.pause();animate();ambient()});
window.addEventListener('pagehide',()=>{if(cinema.open)cinema.close();roomTone.pause();loop.pause()});
window.addEventListener('pageshow',e=>{if(e.persisted){animate();ambient()}});
function visitFilm(){
 if(location.hash==='#film')openFilm();
 else if(cinema.open)cinema.close();
}
window.addEventListener('hashchange',visitFilm);
visitFilm();
