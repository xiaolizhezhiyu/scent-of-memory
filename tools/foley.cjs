// Deterministic non-musical effects. Run with Node and a local FFmpeg installation.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
process.chdir(path.join(__dirname,'..'));
const hz=44100, tau=2*Math.PI, out='docs/sounds';fs.mkdirSync(out,{recursive:true});
let state=317;
function noise(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/2147483648-1}
const exp=Math.exp,sin=Math.sin,shape=(x)=>Math.max(0,Math.min(1,x));
function soft(f){let z=0;const k=1-exp(-tau*f/hz);return x=>z+=(x-z)*k}
function make(name,seconds,peak,fn,loop=false){
  const n=Math.round(seconds*hz),tail=loop?Math.round(.42*hz):0, samples=new Float32Array(n*2);
  for(let c=0;c<2;c++){
    const a=soft(340),b=soft(2100),d=soft(5900),e=soft(53),h=soft(8400), arr=new Float32Array(n+tail);
    for(let i=0;i<arr.length;i++){
      const x=noise(),low=a(x),mid=b(x),top=d(x),deep=e(x),high=h(x);
      arr[i]=fn(i/hz,low-deep,mid-low,top-mid,high-top,c);
    }
    for(let i=0;i<n;i++){
      const k=i<tail?.5-.5*Math.cos(Math.PI*i/tail):1;
      samples[i*2+c]=loop?k*arr[i]+(1-k)*(arr[i+n]||0):arr[i]*shape(i/110)*shape((n-i)/550);
    }
  }
  let max=0;for(const s of samples)max=Math.max(max,Math.abs(s));
  for(let i=0;i<samples.length;i++)samples[i]*=peak/max;
  const code=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(hz),'-ac','2','-i','pipe:0','-map_metadata','-1','-acodec','libmp3lame','-b:a','128k',out+'/'+name+'.mp3'],{input:Buffer.from(samples.buffer),stdio:['pipe','ignore','inherit']});
  if(code.status)throw Error(name);
}
function tick(t,start,freq,decay,grain=.12){const x=t-start;return x<0?0:exp(-x*decay)*(sin(tau*freq*x)+grain*noise())}
function chirp(t,start,span,f,fall){
  let x=t-start;if(x<0||x>span)return 0;
  return .042*sin(Math.PI*x/span)**2*sin(tau*(f*x+fall*x*x/(2*span)+.3*sin(39*x)));
}
make('ambient',16.2,.16,(t,a,b,c,d,i)=>(a*.33+b*.064+c*.014)*(.81+.08*sin(1.6*t)+.12*sin(t*.8+i))+
  chirp(t,2.4,.164,2950,-800)+chirp(t,2.64,.115,2680,-450)+chirp(t,11.24,.15,3430,-1140)*.5,true);
make('wind',11.8,.29,(t,a,b,c,d,i)=>(a*.64+b*.11+c*.077+d*.032)*(.68+.14*sin(t*.72)+.08*sin(1.71*t+i*.13)+.046*sin(6*t))+
  chirp(t,4.03,.185,2680,480)+chirp(t,4.29,.154,2970,-960)+chirp(t,4.51,.132,2790,-610),true);
make('water',6.72,.4,(t,a,b,c,d)=>(a*.11+b*.52+c*.36+d*.34)*(.8+.06*sin(t*29)+.08*sin(13*t))+.032*sin(2*Math.PI*(810*t+2.1*sin(29*t)+.38*sin(173*t)))*(.5+.5*sin(19*t)),true);
make('step',.49,.46,(t,a,b)=>a*exp(-t*11)+.37*b*exp(-t*20)+.09*tick(t,.016,79,24)+.055*tick(t,.124,104,37)+.1*b*exp(-Math.abs(t-.14)*18));
make('lid',1.02,.51,(t,a,b)=>.16*tick(t,.04,114,22)+.19*tick(t,.04,233,36)+.21*tick(t,.72,84,20)+.062*tick(t,.719,327,33)+.055*(a+b)*sin(Math.PI*t)**2);
make('slide',1.92,.45,(t,a,b,c)=>.21*tick(t,.04,315,28)+.061*tick(t,.064,860,47)+.18*tick(t,1.59,94,22)+(.36*a+.13*b+.052*c)*sin(Math.PI*shape((t-.11)/1.46))**.8*(.7+.12*sin(55*t)));
make('key',.135,.37,(t,a,b,c)=>.072*tick(t,.008,821,132)+.112*tick(t,.013,287,100)+.36*(b+c)*exp(-t*110)+.064*tick(t,.065,509,125));
make('vinyl',7.2,.28,(t,a,b,c)=>a*.12+b*.101+c*.056+(noise()>.99968?.09*noise():0)+tick(t%1.8,.03,110,155,.7)*.032,true);
console.log('Eight room sounds written to',out);
