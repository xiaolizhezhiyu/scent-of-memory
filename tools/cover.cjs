// Render the project title plate at the aspect ratio used on the repository home page.
const path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1800,height:760},reducedMotion:'reduce'});
  await page.goto(pathToFileURL(path.resolve('docs/index.html')).href);
  await page.evaluate(async()=>{
    let h=document.querySelector('.hero');
    h.replaceChildren(h.querySelector('.stage'),h.querySelector('.mast'),h.querySelector('.hero-body'));
    document.querySelector('.mast').innerHTML=document.querySelector('.brand').outerHTML+'<div class="clock">06:17 <i>AM</i></div>';
    document.querySelector('.hero-body').innerHTML='<h1>记忆嗅觉</h1><div class="english">Scent of Memory</div><div class="stripe"><i></i>第一人称互动短片</div>';
    await document.fonts.ready;
  });
  await page.addStyleTag({content:'.hero{display:block;height:760px;min-height:0;padding:0 122px}.mast{justify-content:space-between;padding-top:64px}.brand{font-size:22px;gap:19px}.brand svg{width:43px;height:43px}.stage img{object-position:50% 54%}.stage:before{background:linear-gradient(90deg,#071215c9 0%,#0810148a 30%,#08151612 66%),linear-gradient(0deg,#05090b77,transparent 38%,transparent 80%,#0a10153d)}.hero-body{padding:0;position:absolute;left:119px;top:242px}.hero h1{font-size:142px;margin:0 0 8px;letter-spacing:.12em;line-height:1.36}.english{font-size:48px;letter-spacing:.029em;color:#f3ce94}.stripe{display:flex;align-items:center;gap:22px;font-size:22px;letter-spacing:.29em;color:#faead1;margin:69px 0 0 5px}.stripe i{width:58px;height:1px;background:#eed59a}.clock{font:23px Georgia,serif;letter-spacing:.2em;color:#f3dfc2}.clock i{font-size:16px;letter-spacing:.14em;font-style:normal}.mast .brand svg{color:#ffe4b3}'});
  await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.stage img').decode()});
  await page.locator('.hero').screenshot({path:'docs/assets/cover.jpg',quality:95});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
