/* Recover the actual baked GLB from the standalone viewer, without executing its JavaScript. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
process.chdir(path.join(__dirname,'..'));
const text=fs.readFileSync('docs/room/data/model.js','utf8').trim();
const match=/^window\.MODEL="([a-z0-9+/=]+)";$/i.exec(text);
if(!match)throw Error('Invalid model envelope');
const data=zlib.gunzipSync(Buffer.from(match[1],'base64'),{maxOutputLength:96*1024*1024});
if(data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(8)!==data.length)throw Error('Invalid GLB');
fs.mkdirSync('output',{recursive:true});
fs.writeFileSync('output/Room-lit.glb',data);
console.log('output/Room-lit.glb', data.length, 'bytes');
