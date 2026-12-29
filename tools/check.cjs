/* Integrity checks for a checkout or release. No network or third-party test runner. */
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),vm=require('node:vm');
process.chdir(path.resolve(__dirname,'..'));
const str=f=>fs.readFileSync(f,'utf8');
const read=f=>fs.readFileSync(f);
const all=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?all(d+'/'+e.name):[d+'/'+e.name]);
const files=all('docs');
const href=(f,url)=>{
 if(/^(?:#|data:|blob:|mailto:|https?:)/.test(url))return;
 const local=path.resolve(path.dirname(f),decodeURIComponent(url.split(/[?#]/)[0]));
 assert.ok(local.startsWith(path.resolve('docs')+path.sep)&&fs.existsSync(local),f+' → '+url);
};
for(const f of files){
 if(f.endsWith('.html')){
  const s=str(f);for(const tag of s.matchAll(/\b(?:src|href|poster|data-src)="([^"]+)"/g))href(f,tag[1]);
  const ids=Array.from(s.matchAll(/\bid="([^"]+)"/g),m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate id in '+f);
  for(const m of s.matchAll(/(?:href="#|aria-controls="|aria-labelledby=")([^"]+)"/g))assert.ok(ids.includes(m[1]),f+' missing target '+m[1]);
 }
 if(/\.(html|css)$/.test(f))for(const m of str(f).matchAll(/url\(['"]?([^'")]+)['"]?\)/g))href(f,m[1]);
 if(f.endsWith('.js')&&!f.includes('/data/')) new vm.Script(str(f),{filename:f});
 assert.ok(fs.statSync(f).size<50*1024*1024,f);
}
for(const match of str('README.md').matchAll(/(?:\]\(|(?:href|src)=")([^)"]+)[)"]/g)){
 if(match[1].startsWith('https://'))continue;
 assert.ok(fs.existsSync(match[1]),'README → '+match[1]);
}
const parse=(name,id)=>JSON.parse(str('docs/room/data/'+name+'.js').trim().slice(('window.'+id+'=').length,-1));
const model=zlib.gunzipSync(Buffer.from(parse('model','MODEL'),'base64'),{maxOutputLength:96*1024*1024});
assert.equal(model.toString('ascii',0,4),'glTF');assert.equal(model.readUInt32LE(8),model.length);
const info=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)));
assert.equal(info.nodes.filter(n=>/^K\d{3}$/.test(n.name)).length,88);
assert.ok(!info.animations?.length && !info.images.some(i=>i.uri));
const assets=parse('materials','ASSETS');
assert.equal(Object.keys(assets).filter(x=>/^(C|Fs|Ds|A)[2345]\.mp3$/.test(x)).length,16);
assert.equal(Object.keys(assets).filter(x=>x.endsWith('.mp3')).length,24);
assert.ok(!assets.performance&&!assets['Keys.bin']&&!assets.notes);
for(const [name,data] of Object.entries(assets)){
 const file=fs.existsSync('art/'+name)?'art/'+name:'docs/sounds/'+name;
 assert.ok(read(file).equals(Buffer.from(data,'base64')),'Rebuild stale asset '+file);
}
function inspect(file){
 const buf=read(file);
 function boxes(lo,hi){
  const list=[];while(lo+8<=hi){
   let size=buf.readUInt32BE(lo);let h=8;
   if(size===1){h=16;size=Number(buf.readBigUInt64BE(lo+8))}
   if(size===0)size=hi-lo;assert.ok(size>=h&&lo+size<=hi,file);
   list.push({tag:buf.toString('ascii',lo+4,lo+8),start:lo+h,end:lo+size});lo+=size;
  }return list;
 }
 const child=(el,t)=>boxes(el.start,el.end).find(x=>x.tag===t);
 const top=boxes(0,buf.length),moov=top.find(x=>x.tag==='moov');
 assert.ok(moov&&moov.start<top.find(x=>x.tag==='mdat').start,'faststart');
 const tracks=boxes(moov.start,moov.end).filter(x=>x.tag==='trak');
 assert.equal(tracks.length,1,file+' must only carry picture');
 const mdia=child(tracks[0],'mdia'),handler=child(mdia,'hdlr');
 assert.equal(buf.toString('ascii',handler.start+8,handler.start+12),'vide');
 const stsz=child(child(child(mdia,'minf'),'stbl'),'stsz');
 return buf.readUInt32BE(stsz.start+8);
}
assert.equal(inspect('docs/media/film.mp4'),5612);
assert.equal(inspect('docs/media/gallery.mp4'),168);
assert.ok(inspect('docs/media/loop.mp4')>=120);
for(const s of ['src/game.js','src/game.html','src/score.js','docs/index.html','docs/exhibit.js']){
 assert.ok(!/preview\/|topbarry\.m4a|score\/piano\.mp3|\.tools\/web\/node_modules|[a-z]:[\\/]users[\\/]/i.test(str(s)),s);
}
console.log('OK: '+files.length+' web files, internal links, 88 keys, '+Object.keys(assets).length+' assets, 5,612-frame film and two picture-only clips.');
