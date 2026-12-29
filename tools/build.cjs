/* Build the double-click viewer. The model is separate so opening the exhibition
 * never downloads Three or the scene. Use --model PATH to refresh the light bake. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {buildSync}=require('esbuild');
process.chdir(path.join(__dirname,'..'));
const out='docs/room', target=out+'/data';
fs.mkdirSync(target,{recursive:true});
const write=(name,s)=>fs.writeFileSync(out+'/'+name,s);
const file=n=>fs.readFileSync(n,'utf8');
const modelPath=target+'/model.js';
const idx=process.argv.indexOf('--model');
if(idx>=0){
 const b=fs.readFileSync(process.argv[idx+1]);
 if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(8)!==b.length) throw Error('Invalid glTF binary');
 const info=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 if(info.nodes.filter(n=>/^K\d{3}$/.test(n.name)).length!==88||info.images.some(i=>i.uri)||info.animations?.length)throw Error('Use the static room export with embedded textures and 88 keys');
 write('data/model.js','window.MODEL="'+zlib.gzipSync(b,{level:8}).toString('base64')+'";\n');
}
if(!fs.existsSync(modelPath))throw Error('Missing baked model. Restore docs/room/data/model.js or pass --model <room.glb>.');
const b64=f=>fs.readFileSync(f).toString('base64');
const assets={};
for(const n of ['HallInk.jpg','HallPrint.jpg','HallTea.jpg','Hallscore.jpg','HallLeaf.png','Intro.bin','Daylight.bin',
  ...fs.readdirSync('art').sort().filter(n=>/^(C|Ds|Fs|A)[2345]\.mp3$|_(rough|disp)\.jpg$/.test(n))]){
 assets[n]=b64('art/'+n);
}
for(const n of ['ambient','wind','water','step','lid','slide','key','vinyl']){
 assets[n+'.mp3']=b64('docs/sounds/'+n+'.mp3');
}
write('data/materials.js','window.ASSETS='+JSON.stringify(assets)+';\n');
const bundle=buildSync({entryPoints:['src/game.js'],platform:'browser',target:['es2022'],bundle:true,minify:true,legalComments:'none',write:false,format:'iife'}).outputFiles[0].text;
write('app.js','/*! Three.js 0.180.0 — MIT. See ../licenses/three.txt */\n'+bundle+'\n');
const html=file('src/game.html').replace('/*STYLE*/',()=>file('src/game.css'));
write('index.html',html);
fs.mkdirSync('docs/licenses',{recursive:true});
for (const n of ['three.txt','hands.md','CREDITS.md']) if(fs.existsSync('licenses/'+n))fs.copyFileSync('licenses/'+n,'docs/licenses/'+n);
console.log('Built docs/room. Open docs/index.html to explore.');
