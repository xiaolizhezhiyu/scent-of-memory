// Script tags also work when the visitor opens the extracted folder via file://.
(async function(){
 const label=document.getElementById('loadText'),fallback=document.getElementById('fallback');
 const script=src=>new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=src;
  el.onload=()=>{el.remove();resolve()};el.onerror=()=>reject(new Error('missing '+src));
  document.body.append(el);
 });
 try{
  if(!('DecompressionStream' in window)||!document.createElement('canvas').getContext('webgl2')){
   label.textContent='浏览器未开启 WebGL 2。可以打开硬件加速，或直接观看影片。';fallback.hidden=false;return;
  }
  label.textContent='01　·　铺开房间的光影';
  await Promise.all([script('data/model.js'),script('data/materials.js')]);
  label.textContent='02　·　挂起窗帘，摆好琴谱';
  await script('app.js');
 }catch(e){
  console.error(e);label.textContent='房间文件不完整。请先完整解压下载包。';fallback.hidden=false;
 }
})();
