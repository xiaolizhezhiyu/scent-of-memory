import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Classroom in Three.js metres. Y is up, the board faces +Z, windows face +X.
// All motion is evaluated at absolute shot time, including jumps and reverse seeks.
export function createClassroom(T, assets = {}) {
  const scene=new T.Scene(), M=Math, {sin,cos,PI}=M, V=T.Vector3, tau=2*PI;
  scene.background=new T.Color(0xffefd3);
  scene.fog=new T.FogExp2(0xffe3c4,.061);
  let seed=120317;
  const R=()=>((seed=(M.imul(seed,1664525)+1013904223)>>>0)/4294967296), U=(a,b)=>a+(b-a)*R();
  const clamp=x=>M.min(1,M.max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  function texture(w,h,paint) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
  }
  function grain(c,w,h,n){
    const a=c.getImageData(0,0,w,h),d=a.data;
    for(let i=0;i<d.length;i+=4){const b=U(-n,n);d[i]+=b;d[i+1]+=b;d[i+2]+=b}
    c.putImageData(a,0,0);
  }
  const woodMap=texture(1024,512,(c,w,h)=>{
    c.fillStyle='#daa36f';c.fillRect(0,0,w,h);
    for(let k=0;k<590;k++){
      let y=R()*h,x=U(-360,970),d=U(85,1070);
      c.strokeStyle=k%3?'rgba(91,48,22,'+U(.032,.17)+')':'rgba(255,221,156,.24)';
      c.lineWidth=U(.5,3);c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+d*.36,y+U(-9,9),x+d*.74,y+U(-5,5),x+d,y+U(-2,2));c.stroke();
    }
    // Cathedral grain in the veneer, hairline scratches and wax burnishing.
    c.save();const original=seed;
    for(let k=0;k<360;k++){
      const y=U(-60,550),a=U(.036,.17),x=U(-120,580);
      c.strokeStyle='rgba(80,38,11,'+a+')';c.lineWidth=U(.34,1.36);c.beginPath();
      for(let i=0;i<1100;i+=5){
        const t=i+x,falloff=Math.exp(-(((t-653)/246)**2+((y-171)/122)**2));
        const q=y+13*sin(.007*t+.01*y)+37*falloff*sin(.028*y)+.74*sin(t*.047+y*.91);
        c.lineTo(t,q)
      }
      c.stroke();
    }
    for(let k=0;k<140;k++){
      let x=R()*w,y=R()*h;c.lineWidth=U(.32,1.13);c.strokeStyle=k%3?'rgba(255,235,183,.42)':'rgba(68,40,25,.28)';
      c.beginPath();c.moveTo(x,y);c.lineTo(x+U(-86,86),y+U(-29,29));c.stroke();
    }
    c.restore();seed=original;grain(c,w,h,9);
  });
  const plasterMap=texture(256,256,(c,w,h)=>{c.fillStyle='#f9f3ea';c.fillRect(0,0,w,h);
    const st=seed;
    for(let i=0;i<1800;i++){
      c.fillStyle=i%3?'rgba(82,76,59,.025)':'rgba(252,252,236,.21)';
      c.beginPath();c.ellipse(U(0,w),U(0,h),U(1,13),U(.5,7),U(-1,1),0,tau);c.fill();
    }
    seed=st;grain(c,w,h,16)});
  plasterMap.wrapS=plasterMap.wrapT=T.RepeatWrapping;plasterMap.repeat.set(5,2);
  const shadeMap=texture(128,128,(c,w,h)=>{
    let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#412718');g.addColorStop(.55,'rgba(58,35,22,.65)');g.addColorStop(1,'rgba(55,32,19,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.76,...opt});
  const wall=mat(0xe9dfcb,{map:plasterMap,bumpMap:plasterMap,bumpScale:.028}),trim=mat(0xf0d8aa),teal=mat(0x639089,{map:plasterMap,bumpMap:plasterMap,bumpScale:.035});
  const walnut=mat(0x845535,{map:woodMap}),oak=mat(0xffe7ca,{map:woodMap,roughness:.395,bumpMap:woodMap,bumpScale:.007});
  const dark=mat(0x384945,{metalness:.3,roughness:.46}),metal=mat(0x80928a,{metalness:.25,roughness:.43});
  const honey=mat(0xdfc4a6,{map:woodMap,roughness:.54,bumpMap:woodMap,bumpScale:.006}),paper=mat(0xffebbd),clay=mat(0xb15d3a);
  const colors=[0x315258,0x94392b,0x45605b,0xcb8d42,0x596375].map(c=>mat(c));
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),rod=new T.CylinderGeometry(1,1,1,14);
  const add=(geo,m,x,y,z,parent=scene,cast=true)=>{
    let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
  };
  // Group all rigid furniture by finish. A full row costs the same draw calls as one desk.
  const batches=new Map(),tmp=new T.Object3D();
  function box(m,x,y,z,w,h,d,ry=0,rz=0,rx=0){
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
    if(!batches.has(m))batches.set(m,[]);batches.get(m).push(tmp.matrix.clone());
  }
  function flat(m,x,y,z,w,h,rotX=0,rotY=0){
    const o=add(plane,m,x,y,z,scene,false);o.scale.set(w,h,1);o.rotation.set(rotX,rotY,0,'YXZ');return o;
  }
  function tube(m,x,y,z,r,l,rz=0,rx=0){
    const o=add(rod,m,x,y,z);o.scale.set(r,l,r);o.rotation.set(rx,0,rz);return o;
  }
  const ao=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.57,depthWrite:false});
  const contact=(x,y,z,w,h)=>flat(ao,x,y,z,w,h,-PI/2);
  // Shell, scrubbed floorboards and green dado.
  box(wall,0,3.57,0,8,.15,9.2);
  for(let z of [-4.47,4.47]){
    box(wall,0,2.32,z,7.82,2.38,.16);box(teal,0,.57,z,7.82,1.15,.16);
    box(walnut,0,1.145,z,7.81,.055,.208);box(walnut,0,.061,z,7.81,.122,.203);
  }
  box(wall,3.88,1.77,0,.16,3.54,9);box(teal,3.784,.56,0,.035,1.12,9);
  const floors=[0xba956d,0xcdab82,0xc19c77,0xb39475].map(c=>mat(c,{map:woodMap,roughness:.62}));
  box(walnut,0,-.077,0,7.8,.078,9);
  for(let j=0;j<51;j++){
    let x=-3.88;
    while(x<3.85){let w=M.min(3.88-x,U(1.18,2.4));box(floors[M.floor(R()*4)],x+w/2,-.021,j*.18-4.47,w-.002,.041,.178);x+=w}
  }
  const chalk=texture(1792,624,(c,w,h)=>{
    c.fillStyle='#173f39';c.fillRect(0,0,w,h);
    for(let k=0;k<170;k++){
      c.fillStyle='rgba(205,213,185,.022)';c.save();c.translate(R()*w,R()*h);c.rotate(U(-.27,.27));c.fillRect(-90,-18,U(104,367),U(15,72));c.restore();
    }
    const st=seed;c.lineCap='round';
    for(let i=0;i<740;i++){
      let x=R()*w,y=R()*h;c.lineWidth=U(.5,16);
      c.strokeStyle='rgba(213,227,201,'+U(.013,.047)+')';
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+73,y-34,x+U(128,300),y+U(-82,26));c.stroke();
    }
    seed=st;const wash=c.createLinearGradient(0,0,w,h);wash.addColorStop(0,'rgba(201,221,198,.26)');wash.addColorStop(.49,'rgba(116,138,113,.025)');wash.addColorStop(1,'rgba(8,34,35,.38)');c.fillStyle=wash;c.fillRect(0,0,w,h);
    c.fillStyle='#e4e1c5';c.font='56px KaiTi,STKaiti,serif';c.fillText('九月二十一日',85,97);
    c.font='italic 41px Georgia';c.fillText('Andante',109,212);
    for(const top of [258,432]){
      c.lineWidth=2;c.strokeStyle='#d0d5bc';
      for(let k=0;k<5;k++){c.beginPath();c.moveTo(97,top+k*20);c.lineTo(1245,top+k*20+1);c.stroke()}
      for(let k=0;k<23;k++){
        const x=131+k*48,y=top+40+M.round(3*sin(k*.88+top))*10;
        c.beginPath();c.ellipse(x,y,12,8,-.4,0,tau);c.fill();c.fillRect(x+10,y-54,2,52);
        if(k%6===5)c.fillRect(x+21,top,2,80);
      }
    }
    c.fillRect(1318,64,2,508);c.fillStyle='#ecc179';c.font='48px KaiTi,serif';c.fillText('值日',1401,133);
    c.fillStyle='#e5e4c6';c.font='42px KaiTi,serif';['擦黑板','关窗','浇花'].forEach((s,i)=>c.fillText(s,1417,245+97*i));
    grain(c,w,h,17);
  });
  box(walnut,0,1.955,-4.317,5.24,1.89,.121);
  flat(mat(0xffffff,{map:chalk,roughness:.69,bumpMap:chalk,bumpScale:.004}),0,1.955,-4.251,5.095,1.762);
  box(honey,0,1.025,-4.198,5.32,.043,.213);
  for(let i=0;i<7;i++)box(i%3?paper:clay,U(-2.2,1.97),1.059,-4.156,.086,.016,.016,U(-.32,.32));
  box(dark,.64,1.084,-4.173,.23,.072,.092);box(walnut,.64,1.128,-4.173,.24,.018,.1);
  box(honey,.23,.485,-3.38,1.47,.933,.65);box(oak,.23,.971,-3.38,1.63,.058,.758);
  box(walnut,.23,.525,-3.043,1.29,.691,.02);box(honey,.23,.525,-3.022,1.2,.605,.02);
  for(const z of [-2.7,0,2.7]){
    box(wall,0,3.426,z,7.66,.166,.23);
    for(const x of [-1.63,1.63]){
      for(const dz of [-.48,.48])box(metal,x,3.27,z+dz,.018,.334,.018);
      box(metal,x,3.096,z,.22,.079,1.45);
      for(let dx of [-.055,.055])box(trim,x+dx,3.047,z,.044,.046,1.375);
    }
  }
  const dial=texture(384,384,(c,w,h)=>{
    c.fillStyle='#f6ecd0';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.fillStyle='#283833';
    for(let i=0;i<60;i++){c.fillRect(-2,-177,i%5?3:7,i%5?9:23);c.rotate(PI/30)}
    for(let [a,l,b] of [[.262,101,10],[PI,146,6]]){c.save();c.rotate(a);c.fillRect(-b/2,-l,b,l+15);c.restore()}
  });
  tube(dark,0,3.177,-4.285,.209,.082,0,PI/2);
  add(new T.CircleGeometry(.191,56),mat(0xffffff,{map:dial}),0,3.177,-4.239);
  // A genuinely open wall. Window bars and foliage project shadows into the room.
  box(teal,-3.864,.434,0,.16,.869,9);box(wall,-3.864,3.362,0,.16,.35,9);
  for(let z of [-4.31,-2.15,0,2.15,4.31]){
    box(wall,-3.864,2.021,z,.167,2.346,.225);
    box(walnut,-3.746,2.021,z,.095,2.38,.091);
  }
  for(const z of [-3.23,-1.075,1.075,3.23]){
    box(honey,-3.744,2.016,z,.075,2.35,.044);
    for(let y of [.899,2.589,3.167])box(honey,-3.752,y,z,.095,.064,2.086);
    box(oak,-3.704,.88,z,.338,.071,2.154);
  }
  box(dark,-3.556,3.215,0,.033,.033,8.81);
  const far=mat(0xf3dcb8,{emissive:0x7e6447}),blue=mat(0x708e8d,{emissive:0x304553});
  box(far,-12.08,1,-2,.5,13,32);
  for(let j=-5;j<=5;j++)for(let k=-1;k<3;k++){
    const z=j*2.8,y=1.5+k*3;box(blue,-11.756,y,z,.038,1.934,2.187);
    for(const dz of [-.56,0,.56])box(trim,-11.709,y,z+dz,.065,1.953,.055);
    box(trim,-11.666,y-.934,z,.22,.095,2.413);
  }
  const leaves=texture(768,768,(c,w,h)=>{
    for(let i=0;i<42;i++){
      let x=U(58,710),y=U(70,691);
      for(let j=0;j<39;j++){
        const a=R()*tau,d=R()*99;
        c.fillStyle=['#c6b648','#a8b744','#617e36','#8a9c39','#59783d','#c9c969'][M.floor(R()*6)];
        c.beginPath();c.ellipse(x+cos(a)*d,y+sin(a)*d, U(7,14),U(13,30),a,0,tau);c.fill();
      }
    }
  });
  const leafM=mat(0xffffff,{map:leaves,alphaTest:.47,side:T.DoubleSide,emissive:0x4d561b,emissiveMap:leaves});
  const boughs=[];
  for(let i=0;i<24;i++){
    const o=flat(leafM,U(-7.85,-4.69),U(.19,4.97),U(-7.5,5.9),U(2.63,4.52),U(2.21,3.43),U(-.31,.31),PI/2+U(-.64,.64));
    o.castShadow=i%3!==0;o.rotation.z=U(-.68,.68);boughs.push([o,o.rotation.z]);
  }
  for(let z of [-4.4,-1.72,2.8])tube(walnut,-6.656,1.32,z,.133,9,.08,.16);
  const voile=texture(256,512,(c,w,h)=>{
    c.fillStyle='#fff8e8';c.fillRect(0,0,w,h);
    c.fillStyle='rgba(109,95,79,.23)';
    for(let i=0;i<w;i+=3)c.fillRect(i,0,.61,h);
    for(let j=0;j<h;j+=3)c.fillRect(0,j,w,.58);
    c.strokeStyle='#c8b699';c.lineWidth=1.2;c.strokeRect(6,10,w-12,h-24);c.strokeRect(8,12,w-16,h-29);
  });
  const gauze=mat(0xfff3da,{map:voile,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false,emissive:0xb5a18a,vertexColors:true,roughness:.93});
  gauze.forceSinglePass=true;
  const curtains=[];
  for(let z of [-3.66,-2.29,-.38,1.973,3.69]){
    const g=new T.PlaneGeometry(1,1,42,26),color=[];
    for(let j=0;j<=26;j++)for(let i=0;i<=42;i++){
      const s=(j===25||i===1||i===41?.84:1)*(.9+.09*cos(i*.649));color.push(s,s,s);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    const d=add(g,gauze,-3.524,3.185,z,scene,false);d.frustumCulled=false;curtains.push(g);
    for(let j=0;j<=6;j++)box(trim,-3.536,3.197,z+(j/6-.5)*.63,.035,.048,.011);
  }
  const heroX=-2.53,heroZ=.59;
  function book(x,y,z,a,m,w=.208,l=.271){
    box(m,x,y+.014,z,w,.028,l,a);
    box(paper,x,y+.014,z,w+.001,.019,l-.008,a);
  }
  const tops=new T.InstancedMesh(new RoundedBoxGeometry(.92,.044,.566,3,.009),oak,25);
  const backs=new T.InstancedMesh(new RoundedBoxGeometry(.46,.159,.032,3,.012),honey,25);
  for(const o of [tops,backs]){o.castShadow=true;o.receiveShadow=true;scene.add(o)}
  const pins=new T.InstancedMesh(new T.CylinderGeometry(.007,.007,.005,12),metal,50);
  scene.add(pins);
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){
    const x=heroX+col*1.272,z=heroZ+(row-2)*1.214;
    const y=.783;
    const id=5*row+col;
    tops.setMatrixAt(id,new T.Matrix4().makeTranslation(x,y-.022,z));
    tops.setColorAt(id,new T.Color([0xefe8d7,0xfff8eb,0xf8efde,0xe6dbc9][(id*3+row)%4]));
    box(walnut,x,.757,z+.277,.886,.007,.006);
    box(honey,x,.745,z+.264,.882,.008,.021);
    box(walnut,x,y-.055,z,.89,.027,.536);
    box(honey,x,.579,z,.81,.023,.454);
    box(honey,x,.664,z-.218,.83,.158,.026);
    for(let s of [-1,1]){
      box(honey,x+s*.398,.668,z,.024,.166,.45);
      for(let b of [-1,1])box(dark,x+s*.362,.362,z+b*.184,.034,.707,.036,0,s*.031);
      box(metal,x+s*.371,.238,z,.027,.026,.391);
    }
    contact(x,.002,z+.172,1.47,1.37);
    const zz=z+.468+U(-.039,.065),xx=x+U(-.044,.044);
    box(honey,xx,.444,zz,.448,.037,.413);
    for(let s of [-1,1]){
      box(dark,xx+.183*s,.237,zz-.153,.025,.462,.027,0,.056*s);
      box(dark,xx+.183*s,.416,zz+.177,.025,.81,.027,0,0,.085);
    }
    backs.setMatrixAt(id,new T.Matrix4().makeRotationX(.085).setPosition(xx,.766,zz+.216));
    for(let s of [-1,1])pins.setMatrixAt(id*2+(s>0?1:0),new T.Matrix4().makeRotationX(PI/2+.085).setPosition(xx+.184*s,.771,zz+.234));
    if(row===2&&col===0)continue;
    if(R()<.52){
      const bx=x+U(-.239,.21),bz=z+U(-.052,.051);
      for(let n=0,nm=1+M.floor(R()*3);n<nm;n++)book(bx,y+n*.028,bz,U(-.219,.219),colors[M.floor(R()*5)]);
    }
    if(R()<.55)book(x-.077,.592,z+.066,U(-.12,.12),colors[(col+row)%5]);
  }
  // A notebook bound in faded indigo. Each page deforms around its actual spine.
  const inkTexture=texture(864,1152,(c,w,h)=>{
    c.fillStyle='#fff2d3';c.fillRect(0,0,w,h);c.fillStyle='#504c3e';c.font='italic 63px Georgia';c.fillText('Andante',76,119);
    c.font='26px Georgia';c.fillText('9. 21',691,115);
    for(let j=0;j<6;j++){
      const y=216+j*146;c.fillStyle='#888675';
      for(let k=0;k<5;k++)c.fillRect(70,y+k*14,724,1.8);
      c.fillStyle='#3a4240';
      for(let i=0;i<19;i++){
        let x=91+i*37.4,h=y+28+M.round(3.4*sin(i*.684+j*1.43))*7;
        c.beginPath();c.ellipse(x,h,8.5,5.8,-.39,0,tau);c.fill();c.fillRect(x+7,h-36,2.2,36);
        if(i%5===4)c.fillRect(x+17,y,2,56);
      }
    }
    grain(c,w,h,9);
  });
  const pageMat=mat(0xfff8e8,{map:inkTexture,side:T.DoubleSide,roughness:.93});
  // The reverse is independently printed, so the score remains readable after the turn.
  const reverseInk=texture(864,1152,(c,w,h)=>{
    c.drawImage(inkTexture.image,0,0);c.fillStyle='#fff1d2';c.fillRect(0,0,w,178);
    c.fillStyle='#404343';c.font='italic 53px Georgia';c.fillText('Poco rit.',83,117);
    c.font='28px Georgia';c.fillText('II',752,115);
    c.strokeStyle='#9c4b32';c.lineWidth=4;c.beginPath();c.ellipse(377,517,104,66,-.23,0,tau);c.stroke();
    c.font='italic 39px Georgia';c.fillStyle='#91412e';c.fillText('p',493,468);
  });
  const turnMat=mat(0xfff8e8,{map:inkTexture,side:T.DoubleSide,roughness:.92});
  turnMat.customProgramCacheKey=()=> 'ClassroomTwoSidedInk';
  turnMat.onBeforeCompile=shader=>{
    shader.uniforms.reverseInk={value:reverseInk};
    shader.fragmentShader='uniform sampler2D reverseInk;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= !gl_FrontFacing ? texture2D(reverseInk,vec2(1.0-vMapUv.x,vMapUv.y)) : texture2D(map,vMapUv);');
  };
  const pageBase=.813;
  box(colors[0],heroX,.788,heroZ,.467,.01,.328);
  for(let s of [-1,1]){
    box(paper,heroX+s*.114,.802,heroZ,.221,.019,.312);
    for(let i=0;i<4;i++)box(honey,heroX+s*.114,.796+i*.004,heroZ+.156,.219,.00062,.0005);
  }
  contact(heroX,.784,heroZ,.683,.479);
  const pages=[];
  for(let side of [-1,1,0]){
    const geo=new T.PlaneGeometry(1,1,32,10);
    const m=add(geo,side===0?turnMat:pageMat,heroX,pageBase,heroZ);m.frustumCulled=false;
    const uv=geo.attributes.uv;
    if(side===-1)for(let k=0;k<uv.count;k++)uv.setX(k,1-uv.getX(k));
    pages.push([geo,side]);
  }
  const pencil=add(rod,colors[3],heroX+.314,.792,heroZ+.031);
  pencil.scale.set(.007,.205,.007);pencil.rotation.set(PI/2,.205,0,'YXZ');
  tube(dark,heroX+.335,.792,heroZ+.133,.0073,.019,0,PI/2).rotation.set(PI/2,.205,0,'YXZ');
  const tip=add(new T.ConeGeometry(.007,.024,8),walnut,heroX+.29,.792,heroZ-.08);tip.rotation.set(-PI/2,.205,0,'YXZ');
  book(heroX-.341,.784,heroZ-.038,-.126,colors[1],.154,.239);
  const bookmark=texture(384,164,(c,w,h)=>{
    c.fillStyle='#e1d1aa';c.fillRect(0,0,w,h);c.strokeStyle='#963f31';c.lineWidth=5;c.strokeRect(9,9,w-18,h-18);
    c.fillStyle='#54483c';c.font='58px KaiTi,serif';c.fillText('随 笔',87,102);
  });
  flat(mat(0xffffff,{map:bookmark}),heroX-.339,.813,heroZ-.091,.103,.048,-PI/2,-.126);
  for(const [x,z,w,d] of [[heroX-.341,heroZ-.038,.247,.336],[heroX+.314,heroZ+.031,.044,.27]]){
    const f=contact(x,.7841,z,w,d);f.rotation.y=.19;
  }
  const terracotta=mat(0xc17b4f),leavesM=[0x618637,0x9ca546,0x3e663c].map(c=>mat(c,{side:T.DoubleSide}));
  const leafShape=new T.Shape();leafShape.moveTo(0,0);leafShape.bezierCurveTo(-.13,.35,-.46,.69,0,1);leafShape.bezierCurveTo(.32,.75,.24,.43,0,0);
  const leafGeo=new T.ShapeGeometry(leafShape,6);
  for(const z of [-2.96,-1.31,1.056]){
    const x=-3.615;
    add(new T.CylinderGeometry(.095,.063,.146,24),terracotta,x,.99,z);
    tube(clay,x,1.051,z,.102,.032);tube(walnut,x,1.07,z,.087,.013);
    for(let j=0;j<16;j++){
      const f=j*2.4,v=U(.121,.347),a=U(-1.42,-.21);
      const o=add(leafGeo,leavesM[j%3],x,1.075,z);
      o.rotation.set(a,f,.16,'YXZ');o.scale.set(v*.82,v,v);
    }
  }
  for(const [m,transforms] of batches){
    const o=new T.InstancedMesh(cube,m,transforms.length);
    transforms.forEach((mx,i)=>o.setMatrixAt(i,mx));o.castShadow=true;o.receiveShadow=true;
    scene.add(o);
  }
  const sun=new T.DirectionalLight(0xffdfab,5.75);
  sun.position.set(-9,5.96,3.56);sun.target.position.set(-.86,.48,.4);
  sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);
  Object.assign(sun.shadow.camera,{left:-6.65,right:6.65,top:6.45,bottom:-6.45,near:.16,far:24});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00019;sun.shadow.normalBias=.004;
  scene.add(sun,sun.target,new T.HemisphereLight(0xd9e5f9,0xb59b85,1.10));
  const sky=new T.DirectionalLight(0xc8e4ff,.74);sky.position.set(-3,1.44,1.3);scene.add(sky);
  // Project a second, soft canopy across every surface using world coordinates.
  // The aperture masks are evaluated at the actual window plane. This keeps the
  // patches in register as the camera tracks past the furniture and turning page.
  const breeze={value:0};
  const canopy=texture(768,768,(c,w,h)=>{
    c.fillStyle='white';c.fillRect(0,0,w,h);c.filter='blur(5px)';c.drawImage(leaves.image,0,0,w,h);
    c.filter='none';
  });
  canopy.wrapS=canopy.wrapT=T.RepeatWrapping;
  const seen=new Set();
  scene.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||seen.has(m)||m===leafM||m===far||m===blue)return;
    seen.add(m);
    const old=m.onBeforeCompile,cloth=m===gauze,wood=m===oak||m===honey;
    const key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'classSun'+Number(cloth)+Number(wood);
    m.onBeforeCompile=function(b,renderer){
      old.call(this,b,renderer);b.uniforms.sunClock=breeze;b.uniforms.canopyClass={value:canopy};
      b.vertexShader='varying vec3 roomPoint;\n'+b.vertexShader.replace('#include <project_vertex>',`
        vec4 localPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          localPoint=instanceMatrix*localPoint;
        #endif
        roomPoint=(modelMatrix*localPoint).xyz;
        #include <project_vertex>`);
      b.fragmentShader='varying vec3 roomPoint; uniform float sunClock; uniform sampler2D canopyClass;\n'+b.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 w=roomPoint;
        float run=max(0.,w.x+3.74);
        vec2 aperture=w.zy+run*vec2(.388,.673);
        float paneDist=abs(fract(aperture.x/2.15)-.5)*2.15;
        float lightMask=(1.-smoothstep(.875,1.05,paneDist))*smoothstep(.85,1.01,aperture.y)*(1.-smoothstep(3.01,3.21,aperture.y));
        vec2 l=aperture*.34+.018*vec2(sin(sunClock*1.54+aperture.x*2.),cos(sunClock*1.33+aperture.y*3.));
        float leafLight=smoothstep(.085,.88,texture2D(canopyClass,l).r);
        float air=exp(-run*.44);
        float pool=leafLight*lightMask*air;
        float edge=min(3.5-w.y,min(3.81-abs(w.x),4.4-abs(w.z)));
        float occlusion=mix(.61,1.,smoothstep(-.06,.42,edge));
        outgoingLight*=mix(vec3(.74,.82,.94),vec3(1.06,.99,.88),air)*occlusion;
        outgoingLight+=diffuseColor.rgb*vec3(1.42,.928,.42)*pool;
        outgoingLight+=vec3(.102,.079,.045)*air*(.26+leafLight*.74);
        ${cloth?'outgoingLight+=vec3(.91,.76,.54)*(.2+.8*leafLight)*(.54+.46*abs(normal.z)); diffuseColor.a*=.84+.16*abs(normal.z);':''}
        ${wood?'outgoingLight+=vec3(.23,.16,.083)*pow(1.-abs(normal.z),3.)*(.18+pool);':''}
        #include <opaque_fragment>`);
    };
  });
  const dustMap=texture(32,32,(c,w,h)=>{
    let g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'white');g.addColorStop(.33,'rgba(255,249,199,.73)');g.addColorStop(1,'rgba(255,220,151,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const dustGeo=new T.BufferGeometry(),base=[];
  for(let i=0;i<270;i++)base.push(U(-3.5,.64),U(.43,2.87),U(-3.16,3.11));
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(base,3));
  const dust=new T.Points(dustGeo,new T.PointsMaterial({map:dustMap,size:.009,opacity:.42,transparent:true,depthWrite:false,color:0xffedbc,blending:T.AdditiveBlending}));
  scene.add(dust);
  const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>new V(...p)),false,'centripetal');
  const eye=curve([[-.28,1.548,3.953],[-.945,1.493,3.167],[-1.588,1.407,2.352],[-2.022,1.306,1.65],[-2.282,1.241,1.149]]);
  const gaze=curve([[-.924,1.426,-2.778],[-1.694,1.292,-1.684],[-2.234,1.078,-.476],[-2.475,.904,.366],[heroX,.838,heroZ]]);
  function update(cam,u){
    u=clamp(Number.isFinite(u)?u:0);const t=u*5.1,q=u*.63+smooth(u)*.37;
    breeze.value=t;cam.position.copy(eye.getPoint(q));cam.up.set(0,1,0);cam.lookAt(gaze.getPoint(q));
    cam.fov=47-14*smooth((u-.25)/.75);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(let [i,g] of curtains.entries()){
      const pos=g.attributes.position;
      for(let j=0;j<=26;j++)for(let k=0;k<=42;k++){
        const v=j/26,r=k/42,a=2.41*t+i*1.46+r*1.55-v*2.36;
        // Hem stays on the room side of the plants and above the desks.
        const billow=v*v*(.497+.193*sin(a)+.058*sin(1.61*a));
        pos.setXYZ(j*43+k,.054*sin(r*27+v*2.1+.53*v*sin(a))*smooth(7*v)+billow+.098*sin(v*PI),
          -2.222*v+.34*billow*billow+.032*v*sin(27*r+sin(a)),(r-.5)*(.63+.246*v)+v*v*.107*cos(a));
      }
      pos.needsUpdate=true;g.computeVertexNormals();
    }
    const flip=smooth((u-.586)/.365);
    for(let [g,s] of pages){
      const p=g.attributes.position;
      for(let j=0;j<=10;j++)for(let k=0;k<=32;k++){
        const r=k/32,v=j/10,angle=s===-1?PI:s===1?0:PI*flip+sin(PI*flip)*(.55*(r-.47)+.227*(v-.5));
        const lift=.011*sin(r*PI)+.002*sin(v*PI)*r+(!s?.0018+.0038*r*r*(1+sin(t*6.3+v*2.45))+.013*sin(PI*flip)*r:0);
        p.setXYZ(j*33+k,.221*r*cos(angle),lift+.221*r*sin(angle),.308*(v-.5)+(!s?.014*r*sin(PI*flip)*sin(PI*v):0));
      }
      p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
    }
    boughs.forEach(([o,z],i)=>o.rotation.z=z+.026*sin(t*1.85+i));
    const d=dustGeo.attributes.position;
    for(let i=0;i<d.count;i++)d.setXYZ(i,base[3*i]+t*.043+.058*sin(t*1.25+i),base[3*i+1]+.053*cos(t*1.53+i),base[3*i+2]+.071*sin(i*1.5+t*.7));
    d.needsUpdate=true;
  }
  // Refresh cached shadows at shot time so foliage and paper remain in sync on seeks.
  let shadowFrame=-1;
  scene.onBeforeRender=(renderer)=>{if(renderer.shadowMap&&scene.userData.refresh){renderer.shadowMap.needsUpdate=true;scene.userData.refresh=false}};
  return {scene,update(cam,u){update(cam,u);let frame=M.round(clamp(u)*63);scene.userData.refresh=frame!==shadowFrame;shadowFrame=frame}};
}



