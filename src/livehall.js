// Realtime counterpart to Memory.blend. Coordinates stay in Blender metres.
export function createHall(T,assets){
 const scene=new T.Scene(),g=new T.Group(),V=T.Vector3,P=Math.PI,{sin,cos}=Math;
 scene.background=new T.Color(0xffefd2);scene.fog=new T.FogExp2(0xffebce,.045);
 g.rotation.x=-P/2;scene.add(g);
 let seed=317,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),U=(a,b)=>a+(b-a)*rand();
 const clock={value:0}, loader=new T.TextureLoader();
 function picture(n){let m=loader.load('data:image/jpeg;base64,'+assets['Hall'+n+'.jpg']);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
 // Moving projected canopy is kept separate from the cached architectural shadow.
 const pad=document.createElement('canvas');pad.width=pad.height=768;let c=pad.getContext('2d');
 c.fillStyle='white';c.fillRect(0,0,768,768);
 for(let i=0;i<74;i++){let x=rand()*768,y=rand()*768;for(let j=0;j<37;j++){
  let a=U(0,P*2),d=U(0,63),X=x+cos(a)*d,Y=y+sin(a)*d;
  c.fillStyle='rgba(12,19,28,'+U(.36,.8)+')';for(let u of [-768,0,768])for(let v of [-768,0,768]){
   c.beginPath();c.ellipse(X+u,Y+v,U(5,12),U(12,27),a,0,P*2);c.fill()
  }
 }}
 c.filter='blur(3px)';c.drawImage(pad,0,0);c.filter='none';
 const leafShadow=new T.CanvasTexture(pad);leafShadow.wrapS=leafShadow.wrapT=T.RepeatWrapping;
 function mat(color,extra={},p=.52){
  const m=new T.MeshStandardMaterial({color,roughness:.7,...extra});
  if(!p)return m;
  m.customProgramCacheKey=()=>('garden'+p);
  m.onBeforeCompile=s=>{
   s.uniforms.canopy={value:leafShadow};s.uniforms.gardenClock=clock;
   s.vertexShader='varying vec3 arcadeW;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 arcadePos=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    arcadePos=instanceMatrix*arcadePos;
    #endif
    arcadeW=(modelMatrix*arcadePos).xyz;`);
   s.fragmentShader='varying vec3 arcadeW; uniform sampler2D canopy; uniform float gardenClock;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvG=vec2(arcadeW.x-.61*arcadeW.y,arcadeW.z+1.07*arcadeW.y)*.28;
   uvG+=.008*vec2(sin(2.28*gardenClock+uvG.y*9.),cos(1.93*gardenClock+uvG.x*6.));
   float direct=texture2D(canopy,uvG).r;
   float pores=fract(sin(dot(floor(arcadeW*770.),vec3(12.989,78.233,37.71)))*43758.5453);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.27,.34,.42)+vec3(.84,.72,.53)*direct,${p.toFixed(3)})*(.977+.046*pores);`);
  };return m
 }
 function mesh(geo,m,par=g,cast=true){let o=new T.Mesh(geo,m);o.castShadow=cast;o.receiveShadow=true;par.add(o);return o}
 function group(x,y,z,a=0){const t=new T.Group();g.add(t);t.position.set(x,y,z);t.rotation.z=a;return t}
 const boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,14),cube=new Map(),dummy=new T.Object3D();
 function box(m,x,y,z,w,h,d,par=g,ang=0){
  if(par!==g){let o=mesh(boxGeo,m,par);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=ang;return o}
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,ang);dummy.updateMatrix();
  if(!cube.has(m))cube.set(m,[]);cube.get(m).push(dummy.matrix.clone())
 }
 function rod(m,a,b,r,par=g){let v=new V(...a),u=new V(...b).sub(v),o=mesh(cylGeo,m,par);o.position.copy(v).addScaledVector(u,.5);o.scale.set(r,u.length(),r);o.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize());return o}
 const stone=mat(0xd2bc9f),wall=mat(0xeadfc8),wood=mat(0x784730),dark=mat(0x43291c),pane=mat(0x34443f,{roughness:.21}),rail=mat(0x3d695d,{roughness:.32,metalness:.22}),grout=mat(0x9e9686),gold=mat(0xb99a54,{metalness:.36,roughness:.28});
 let tiles=[0x79a79b,0x71998d,0x86a89c,0x75a79b].map(k=>mat(k,{roughness:.38})),floor=[0xb59e89,0xb09883,0xac9783].map(k=>mat(k));
 box(grout,8,-1.12,-.048,35,3,.078);box(wall,8,-1.1,3.185,35,3.2,.2);
 box(grout,8,-2.52,.5,35,.15,1);box(grout,8,.098,.39,35,.2,.78);
 for(let i=-14;i<=41;i++)for(let j=0;j<4;j++)box(floor[Math.floor(rand()*3)],i*.6+.3,-.304-j*.6,-.01,.596,.596,.02);
 for(let i=-46;i<140;i++)for(let j=0;j<5;j++){
  const m=tiles[Math.floor(rand()*4)],x=(i+.5)*.18;
  box(m,x,-2.441,.18*j+.18,.176,.019,.177);
  if(j<4)box(m,x,-.012,.18*j+.17,.176,.023,.177)
 }
 for(let i=-3;i<9;i++){
  let x=i*3.12;
  box(wall,x+1.56,-1.09,2.98,.23,3.1,.25);box(wall,x+1.56,.145,1.45,.31,.34,2.9);
  box(stone,x,.088,.78,3.118,.262,.046);
  for(let z of [.965,1.115])box(rail,x,.158,z,3.12,.035,.037);
  for(let dx of [-.88,.88])box(rail,x+dx,.158,.95,.033,.034,.3);
  box(wall,x+1.413,-2.526,2.03,.37,.166,2.12);box(wall,x,-2.526,2.97,3.12,.19,.28);
  box(pane,x-.14,-2.526,1.91,2.77,.022,1.87);
  for(let j=0;j<=4;j++){let xx=x-1.513+j*.688;box(wood,xx,-2.47,1.92,.069,.095,1.86);box(dark,xx,-2.414,1.92,.036,.015,1.845)}
  for(let z of [1.014,1.86,2.457,2.818])box(wood,x-.14,-2.465,z,2.81,.089,.066);
  box(stone,x-.14,-2.414,1.006,2.86,.25,.046);
  if(i%2)rod(dark,[x,-1.22,3.018],[x,-1.22,3.09],.14);
  if((i+3)%3===1){
   box(wood,x,-2.337,1.21,1.02,.11,2.41);
   for(let a of [-1,1])box(dark,x+a*.521,-2.35,1.231,.085,.212,2.462);
   box(pane,x,-2.27,1.61,.79,.031,1.17);box(dark,x,-2.27,.51,.79,.03,.701);
   for(let z of [1.42,1.84])box(wood,x,-2.249,z,.85,.036,.033);
   rod(gold,[x-.36,-2.29,.91],[x-.36,-2.19,.91],.031)
  }
 }
 box(wall,24.85,-1.2,.41,.18,3,.82);box(stone,0,-.118,.818,2.84,.597,.067);box(stone,0,-.374,.777,2.82,.048,.036);
 box(wall,8,11,1,49,2,12);
 for(let i=-5;i<13;i++)for(let j=-1;j<2;j++){
  let x=i*2.86,z=j*3.04+1.37;box(pane,x,9.97,z,2.26,.13,1.968);
  for(let k=-1;k<=1;k++)box(stone,x+.53*k,9.84,z,.075,.13,2.08);
  box(stone,x,9.816,z-.95,2.53,.29,.095);box(stone,x,9.84,z+.33,2.29,.133,.086)
 }
 const foliage=[],bark=mat(0x594331);
 const leafData=assets['HallLeaf.png']||assets['Leaf.png'],leafMap=leafData?loader.load('data:image/png;base64,'+leafData):null;
 if(leafMap){leafMap.colorSpace=T.SRGBColorSpace;leafMap.anisotropy=4}
 const leafM=mat(0xffffff,{map:leafMap,alphaTest:.43,vertexColors:true,side:T.DoubleSide,emissive:0x232409},.24);
 for(let x of [-6,-2.9,1.28,5.26,9.41,14.2,19,23,27]){
  let y=x===27?-1:U(2.15,3.81);rod(bark,[x-.24,y,-4],[x+.13,y,2.36],.129);rod(bark,[x+.13,y,2.36],[x+.84,y,5.61],.072);rod(bark,[x+.13,y,2.36],[x-.78,y+.38,5.46],.055);
  const pos=[],idx=[],cols=[],uv=[];
  for(let h=0;h<19;h++){
   let a=h*2.4,r=U(.67,2.53),z=U(-.8,2.46),q=[cos(a)*r,sin(a)*r*.68,z+U(.38,1.4)];
   if(h>15){q[0]=[.81,-.76,-.13][h-16];q[1]=.19;q[2]=[5.54,5.4,4.37][h-16]}
   if(x===1.28&&h<4){q[0]=[-.65,-1.78,-1.23,-.31][h];q[1]=-.95;q[2]=[1.22,.79,1.79,.52][h]}
   if(x===-2.9&&h<4){q[0]=[.2,-.4,1.45,-.92][h];q[1]=-.4;q[2]=[4.2,4.3,3.7,4.7][h]}
   rod(bark,[x,y,z],[q[0]+x,q[1]+y,q[2]],U(.013,.032));
   for(let i=0;i<135;i++){
    const X=q[0]+U(-.87,.87),Y=q[1]+U(-.8,.8),Z=q[2]+U(-.58,.58),u=U(0,2*P),l=U(.064,.159),dx=cos(u)*l,dy=sin(u)*l,dz=U(-.07,.078);
    const n=pos.length/3,co=leafMap?new T.Color(U(1.06,3.45),U(.83,2.65),U(.63,1.8)):new T.Color(0x728d46);
    const wx=-dy*.64,wy=dx*.64,wz=U(-.045,.044);
    for(const [l,w]of [[-1,-1],[-1,1],[1,1],[1,-1],[0,0]]){pos.push(X+dx*l+wx*w,Y+dy*l+wy*w,Z+dz*l+wz*w+(l===0?.015:0));uv.push((1+w)*.5,(1+l)*.5)}
    for(let j=0;j<5;j++)cols.push(co.r,co.g,co.b);for(let j=0;j<4;j++)idx.push(n+4,n+j,n+(j+1)%4)
   }
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();
  let tree=mesh(geo,leafM,g,false);tree.position.set(x,y,0);foliage.push(tree)
 }
 const leafMat=mat(0xc68730,{side:T.DoubleSide}),leafGeo=new T.CircleGeometry(1,7);
 for(let i=0;i<66;i++){let o=mesh(leafGeo,leafMat,g,false);o.scale.set(U(.021,.061),U(.009,.022),1);o.rotation.z=U(-3,3);o.position.set(U(-4,11),U(-2.31,-.18),.002)}
 const linen=mat(0xffefcf,{side:T.DoubleSide,transparent:true,opacity:.80,depthWrite:false,emissive:0x534c3e},.21);
 // Keep the cloth within its own window bay and in front of the sill.
 const bays=[-2.37,.748,7.01,13.18,.796];
 const drapes=bays.map((x,k)=>{
  const y=k===4?-.139:-2.167;
  rod(rail,[x-.452,y,2.827],[x+.452,y,2.827],.012);
  for(let end of [-.427,.427]){
   rod(rail,[x+end,y,2.827],[x+end,y,3.086],.008);
   box(rail,x+end,y,3.076,.073,.047,.018);
  }
  for(let j=-3;j<=3;j++)rod(gold,[x+j*.117,y,2.826],[x+j*.117,y,2.79],.006);
  const d=mesh(new T.PlaneGeometry(1,1,42,18),linen,g,false);d.frustumCulled=false;return d;
 });
 const contact=document.createElement('canvas');contact.width=contact.height=128;
 const ctx=contact.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64);
 grad.addColorStop(0,'rgba(29,14,6,.79)');grad.addColorStop(.52,'rgba(55,32,12,.36)');grad.addColorStop(1,'rgba(58,38,14,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadowTex=new T.CanvasTexture(contact);
 function patch(x,y,z,w,h,a=0){
  let m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadowTex,toneMapped:false});
  let o=mesh(new T.PlaneGeometry(w,h),m,g,false);o.position.set(x,y,z);o.rotation.z=a;return o
 }
 patch(.008,-.153,.8521,.59,.39,-.12);
 const cardShadow=patch(.012,-.19,.901,.252,.17,.04);
 const tea=mat(0x9d4b0f,{roughness:.16,metalness:.09}),glass=mat(0xffeace,{roughness:.09,transparent:true,opacity:.18,depthWrite:false}),wrap=mat(0xffffff,{map:picture('Tea')},.12);
 for(let [x,y,s,m,a]of [[-.239,-.098,1.18,rail,-.44],[-.338,.003,1.23,gold,.31]]){
  let p=group(x,y,.8515,a);p.scale.setScalar(s);
  patch(x-.009,y-.018,.8525,.126,.154,-.37);patch(x,y,.8528,.107,.105);
  const glint=mat(0xffdfad,{transparent:true,opacity:.16,emissive:0x906f58},0);
  for(let m of [1,-1]){
   const ang=m*.61;
   rod(glint,[sin(ang)*.0337,-cos(ang)*.0337,.123],[sin(ang)*.029,-cos(ang)*.029,.134],.00089,p);
   rod(glint,[sin(ang)*.034,-cos(ang)*.034,.012],[sin(ang)*.034,-cos(ang)*.034,.038],.00066,p)
  }
  for(let [ma,pts]of [[tea,[[0,.001],[.029,.001],[.033,.005],[.033,.122],[.028,.13],[.021,.139],[0,.138]]],[glass,[[0,.002],[.034,.006],[.034,.123],[.032,.131],[.02,.147],[.017,.155],[.017,.175]]]]){
   let o=mesh(new T.LatheGeometry(pts.map(x=>new T.Vector2(...x)),48),ma,p);o.rotation.x=P/2
  }
  let lab=mesh(new T.CylinderGeometry(.0342,.0342,.079,48,1,true),wrap,p);lab.rotation.x=P/2;lab.rotation.y=-P/2;lab.position.z=.0805;
  for(let [z,r,h]of [[.156,.0186,.003],[.162,.021,.004],[.173,.021,.015]])rod(m,[0,0,z-h/2],[0,0,z+h/2],r,p);
  for(let i=0;i<29;i++)box(m,.021*cos(i*.2167),.021*sin(i*.2167),.173,.001,.001,.012,p)
 }
 const sheet=mat(0xfdf3d9),score=mat(0xffffff,{map:picture('score')},.25);
 for(let [x,y,z,w,h,d,a,colour] of [[.024,-.149,.8515,.326,.235,.028,-.134,0x294d46],[.01,-.158,.8795,.313,.208,.019,.047,0xaa4f32]]){
  const p=group(x,y,z,a),cover=mat(colour);
  box(sheet,0,0,d/2,w-.009,h-.006,d-.006,p);for(let Z of [.0015,d-.0015])box(cover,0,0,Z,w,h,.003,p);
  box(cover,-w*.5+.003,0,d/2,.009,h,d,p);
  if(z>.86){
   for(let s of [-1,1]){let o=mesh(new T.PlaneGeometry(.151,.2),score,p);o.position.set(s*.076,0,d+.001)}
   box(cover,0,-.012,d+.0016,.004,.218,.001,p)
  }
 }
 for(let [m,arr] of cube){
  const ob=new T.InstancedMesh(boxGeo,m,arr.length);arr.forEach((a,i)=>ob.setMatrixAt(i,a));ob.castShadow=ob.receiveShadow=true;g.add(ob)
 }
 const pivot=group(.012,-.142,.9047),cards=['Print','Ink'].map(n=>mesh(new T.PlaneGeometry(.161,.101,20,14),mat(0xffffff,{map:picture(n),side:T.DoubleSide},.11),pivot,false));
 const sun=new T.DirectionalLight(0xffdda8,3.8);sun.position.set(4,5.2,-6);sun.target.position.set(0,.7,.8);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-6.8,right:6.8,top:5,bottom:-5,near:.2,far:21});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.007;
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff1d8,0x9e8067,1.95));
 const motion=[[1,.6,0,0,0],[64,.6,0,0,0],[76,8,0,0,1],[82,3,0,0,0],[90,19,0,.001,1],[98,54,.003,.004,-1],[107,103,.011,.013,-4],[116,121,.023,.021,-6],[127,111,.031,.014,-2],[140,119,.041,.024,3],[149,124,.052,.031,1],[157,127,.063,.042,5],[168,153,.091,.065,12]];
 const wide=[[1,-5.43,-1.44,1.408,4.69,-.853,1.254,26],[27,-3.721,-1.393,1.347,3.362,-.789,1.213,27],[48,-2.51,-1.264,1.274,1.52,-.49,1.126,30],[68,-1.255,-.935,1.24,.275,-.139,1.011,36]];
 const close=[[69,-.402,-.825,1.208,-.116,-.111,.951,45],[84,-.242,-.675,1.161,-.076,-.118,.941,49],[106,-.132,-.529,1.087,-.003,-.104,.958,56],[132,-.061,-.471,1.049,.012,-.087,.968,54],[168,.054,-.417,1.031,.016,-.039,.987,54]];
 function sample(a,t){
  let i=0;while(i+2<a.length&&a[i+1][0]<t)i++;
  let b=a[i],c=a[i+1],l=a[Math.max(i-1,0)],r=a[Math.min(i+2,a.length-1)],u=Math.min(1,Math.max(0,(t-b[0])/(c[0]-b[0]))),h=c[0]-b[0];
  return b.map((v,j)=>v+(c[j]-v)*u*u*(3-2*u)+u*(1-u)*h*((1-u)*(c[j]-l[j])/(c[0]-l[0])-u*(r[j]-v)/(r[0]-b[0])))
 }
 function update(cam,t){
  clock.value=t;const fr=Math.min(168,1+24*t);
  const [,x,y,z,ax,ay,az,lens]=sample(fr<69?wide:close,fr);
  cam.position.set(x,z,-y);cam.lookAt(ax,az,-ay);cam.fov=360/P*Math.atan(18/lens/Math.max(fr<69?.91:.36,Math.min(1.78,cam.aspect)));cam.updateProjectionMatrix();
  for(let [i,o]of foliage.entries()){o.rotation.x=.026*sin(2.1*t+i);o.rotation.y=.023*cos(2.72*t+i)}
  for(let [k,o]of drapes.entries()){
   const pos=o.geometry.attributes.position,ph=k*1.8,ext=k===4;
   for(let i=0;i<pos.count;i++){
    const u=(i%43)/42,v=Math.floor(i/43)/18,w=sin(t*2.7+ph+1.61*u-v*2.65);
    const a=u*28+ph+v*2.4+v*w*.6,b=(.308+.218*sin(2.02*t+ph+u*1.57-v*2.22))*v**1.65;
    const folds=(.063*sin(a)+.012*sin(a*2.17))*Math.min(1,v*6);
    const X=bays[k]+(u-.5)*(.713+.147*v)+v*v*.106*w;
    const Y=(ext?-.139:-2.167)+(ext?-1:1)*(folds+b+.085*sin(P*v));
    const Z=2.793-1.667*v+.49*b*b+v*v*(.022*sin(a)+.061*w);
    pos.setXYZ(i,X,Y,Z)
   }
   pos.needsUpdate=true;o.geometry.computeVertexNormals();o.frustumCulled=false
  }
  const [,a,dy,dz,r]=sample(motion,fr);
  cardShadow.position.y=-.19+.032*Math.sin(P*a/180);cardShadow.material.opacity=.23+.51*Math.exp(-a/24);
  pivot.position.set(.012+dy*.12+.006*sin(4.4*t)*Math.min(1,Math.max(0,(fr-100)/30)),-.142+dy,.9047+dz);pivot.rotation.set(-a*P/180,r*.59*P/180,(r+4)*P/180,'ZYX');
  for(let [k,o] of cards.entries()){
   const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i++){let u=i%21/20,v=Math.floor(i/21)/14;if(k)v=1-v;
    p.setXYZ(i,(u-.5)*.161,-v*.101,(k?-.00019:.00019)+v*v*(.0014+.0034*sin(4.42*t+u*2.1)+.0023*cos(t*3.7-3.8*u))+.0011*(u-.56)**2)
   }
   p.needsUpdate=true;o.geometry.computeVertexNormals()
  }
 }
 return {scene,update}
}
