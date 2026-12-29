/* End-to-end checks for the actual offline files and the local HTTP viewer.
 * No recordings are needed. The local media picker receives silent PCM. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const server=require('./serve.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.tools','review');
const entry=pathToFileURL(path.resolve(process.env.ROOM_WEB_ROOT||path.join(root,'docs'),'index.html')).href;
fs.mkdirSync(out,{recursive:true});
function silence(seconds){
 const rate=8000,size=rate*2*seconds,buffer=Buffer.alloc(44+size);
 buffer.write('RIFF');buffer.writeUInt32LE(36+size,4);buffer.write('WAVEfmt ',8);
 buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
 buffer.writeUInt32LE(rate,24);buffer.writeUInt32LE(rate*2,28);buffer.writeUInt16LE(2,32);
 buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(size,40);
 return {name:'silence.wav',mimeType:'audio/wav',buffer};
}
async function run(){
 const issues=[];
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 const u='http://127.0.0.1:'+server.address().port+'/';
 let browser;
 try{
  const range=await fetch(u+'media/film.mp4',{headers:{Range:'bytes=0-63'}});
  assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,64);
  assert.equal((await fetch(u+'package.json')).status,404);
  browser=await chromium.launch({
   ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
   headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]
  });
  const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN'});
  page.setDefaultTimeout(25000);
  page.on('pageerror',e=>issues.push(e.message));
  page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url().slice(-75))});
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(u))issues.push('Unexpected external request: '+new URL(r.url()).hostname)});
  const snap=async name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:85,animations:'disabled'});
  const checkLayout=async()=>{
   await page.evaluate(()=>document.fonts.ready);
   assert.equal((await page.locator('h1').textContent()).trim(),'记忆嗅觉');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await page.locator('.stills .still').count(),4);
   assert.ok(await page.locator('.enter').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
  };
  for(const [url,width,height,name] of [[u,390,844,'phone'],[entry,1440,900,'exhibition']]){
   await page.setViewportSize({width,height});
   await page.goto(url);await checkLayout();await snap(name);
   const choices=page.locator('.selector button:not(.motion)');
   for(const i of [1,2,3,0]){
    await choices.nth(i).click();
    assert.equal(await page.locator('#shotNo').textContent(),'0'+(i+1));
   }
   await page.click('.sound');await page.waitForFunction(()=>!document.querySelector('#ambience').paused);
   await page.click('.sound');assert.equal(await page.getAttribute('.sound','aria-pressed'),'false');
   await page.click('.screen');
   await page.waitForFunction(()=>document.querySelector('#feature').readyState>=2);
   assert.ok(await page.evaluate(()=>Math.abs(document.querySelector('#feature').duration-5612/24)<.05));
   await page.click('[data-at="185.7"]');
   await page.waitForFunction(()=>{const f=document.querySelector('#feature');return f.currentTime>=185.65&&!f.seeking&&f.readyState>=2});
   await snap(name+'-theater');
   if(url===entry){
    await page.setInputFiles('#audioInput',silence(3));
    await page.waitForFunction(()=>document.querySelector('#filmStatus').textContent.includes('请选择约'));
    await page.setInputFiles('#audioInput',silence(213));
    await page.waitForFunction(()=>document.querySelector('#filmStatus').textContent.includes('序幕结束处'));
    await page.setInputFiles('#lyricsInput',{name:'scene.lrc',mimeType:'text/plain',buffer:Buffer.from('[00:00.00]琴房测试\n[02:44.00]站台测试\n')});
    await page.waitForFunction(()=>document.querySelector('#caption').textContent==='站台测试');
    await page.click('[data-at="20.792"]');
    await page.waitForFunction(()=>document.querySelector('#caption').textContent==='琴房测试'&&!track.paused);
    await page.waitForFunction(()=>Math.abs(track.currentTime-(document.querySelector('#feature').currentTime-499/24))<.15);
    if(process.env.ROOM_HD_FILE){
     await page.setInputFiles('#pictureInput',path.resolve(process.env.ROOM_HD_FILE));
     await page.waitForFunction(()=>{const v=document.querySelector('#feature');return v.videoHeight===1440&&v.currentTime>20.7&&v.readyState>=3&&!v.paused&&!track.paused});
     await page.waitForFunction(()=>Math.abs(track.currentTime-(document.querySelector('#feature').currentTime-499/24))<.15);
     await snap('film-hd');
     if(await page.isVisible('#fullView')){
      await page.click('#fullView');
      await page.waitForFunction(()=>document.fullscreenElement===document.querySelector('.screen-body'));
      await page.click('#smallView');
      await page.waitForFunction(()=>!document.fullscreenElement);
     }
     await page.click('#pickPicture');
     await page.waitForFunction(()=>{const v=document.querySelector('#feature');return v.videoHeight===720&&v.currentTime>20.7&&v.readyState>=3&&!v.paused});
     console.log('Local 1440p, fullscreen, audio alignment and return to 720p passed');
    }
    await page.click('#pickMusic');
    await page.setInputFiles('#audioInput',silence(234));
    await page.waitForFunction(()=>document.querySelector('#filmStatus').textContent.includes('全片时间'));
    await page.waitForFunction(()=>!track.paused&&Math.abs(track.currentTime-document.querySelector('#feature').currentTime)<.15);
   }
   await page.click('.close');
   await page.waitForFunction(()=>!document.querySelector('#cinema').open&&!document.querySelector('#feature').hasAttribute('src')&&!track.hasAttribute('src')&&document.querySelector('#caption').hidden);
   console.log(name+' layout, ambience, chapter seeking and release of local media passed');
  }
  await page.goto(new URL('credits.html',entry).href);await page.waitForSelector('.proscenium');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await snap('credits');await page.click('.return');await checkLayout();
  await page.goto(entry+'#film');await page.waitForSelector('#cinema[open]');await page.click('.close');
  await page.waitForFunction(()=>!location.hash);
  await page.goto(new URL('room/index.html?high#walk',entry).href);
  await page.waitForSelector('#top:not([hidden])',{timeout:90000});
  await page.waitForFunction(()=>window.MEMORY_SCENT?.state().mode==='free');
  await snap('room');await page.click('#tour');
  await page.locator('#places button',{hasText:'钢琴'}).first().click();
  await page.waitForSelector('#pianobar:not([hidden])');
  await page.keyboard.press('a',{delay:420});
  await page.click('#playnotes');
  await page.waitForFunction(()=>document.querySelector('#playnotes').textContent.includes('停止'));
  await snap('instrument');await page.click('#back');await page.click('#home');await page.click('#live');
  await page.waitForFunction(()=>window.MEMORY_SCENT.state().scene==='intro');
  const state=await page.evaluate(()=>{const api=window.MEMORY_SCENT;api.pauseRealtime(true);api.scene('rain');return api.state()});
  assert.equal(state.scene,'rain');assert.ok(state.paused);assert.ok(Math.abs(state.seconds-164.9)<.001);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await snap('rain');
  await page.evaluate(()=>window.MEMORY_SCENT.exitRealtime());
  await page.click('#follow');await page.setInputFiles('#trackFile',silence(213));
  await page.waitForFunction(()=>window.MEMORY_SCENT.state().running);
  assert.equal(await page.evaluate(()=>window.MEMORY_SCENT.state().lead),0);
  await page.evaluate(()=>window.MEMORY_SCENT.exitRealtime());
  assert.deepEqual(issues,[]);
  console.log('OK: HTTP byte ranges, file URLs, local audio and LRC, WebGL walk, piano replay, rain cue and real-time playback.');
 }finally{
  if(browser)await browser.close();
  server.closeAllConnections();server.close();
  if(issues.length)console.error(issues);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
