/* Local-only static server with byte ranges for the offline film. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=fs.realpathSync(path.resolve(__dirname,'../docs'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.mp4':'video/mp4','.mp3':'audio/mpeg','.ttf':'font/ttf'};
function serve(req,res){
 const fail=code=>{res.writeHead(code);res.end()};
 if(!['GET','HEAD'].includes(req.method))return fail(405);
 try{
  let name=decodeURIComponent(new URL(req.url,'http://localhost/').pathname);
  if(name.includes('\\')||name.includes(':')||name.includes('\0'))return fail(400);
  if(name.endsWith('/'))name+='index.html';
  const file=fs.realpathSync(path.join(root,name));
  if(!file.startsWith(root+path.sep))return fail(403);
  const stat=fs.statSync(file);if(!stat.isFile())return fail(404);
  const size=stat.size;
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Accept-Ranges','bytes');
  let a=0,b=size-1,status=200;
  if(req.headers.range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
   if(!match||(!match[1]&&!match[2]))return fail(416);
   a=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
   b=match[1]&&match[2]?Math.min(size-1,Number(match[2])):b;
   if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>b||a>=size){res.setHeader('Content-Range','bytes */'+size);return fail(416)}
   res.setHeader('Content-Range','bytes '+a+'-'+b+'/'+size);status=206;
  }
  res.setHeader('Content-Length',b-a+1);res.writeHead(status);
  if(req.method==='HEAD'||size===0)return res.end();
  const stream=fs.createReadStream(file,{start:a,end:b});
  stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 }catch{fail(404)}
}
const server=http.createServer(serve);
if(require.main===module)server.listen(Number(process.env.PORT||4317),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
module.exports=server;
