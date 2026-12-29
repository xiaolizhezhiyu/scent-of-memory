// A second, walkable-scale layer below the photographic skyline. Coordinates are in metres.
export function addCampus(T,scene) {
  const V=T.Vector3, grid=new T.Group();grid.name='Quad | cycle lane';scene.add(grid);
  let seed=317894;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),rng=(a,b)=>a+rand()*(b-a);
  const Y=-5.76, boxes=[], tubes=[], blobs=[], wheels=[], faces=[];
  const white=new T.Color(),up=new V(0,1,0),dummy=new T.Object3D(),N=Math.PI;
  const C=(s,br=1)=>new T.Color(s).multiplyScalar(br),color=(s,br=1)=>C(s,br).lerp(C(0x55768a),.115);
  function put(bank,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0){
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    bank.push([dummy.matrix.clone(),c]);
  }
  function line(a,b,r,c){
    let p=new V(...a),v=new V(...b).sub(p);dummy.position.copy(p).addScaledVector(v,.5);dummy.scale.set(r,v.length,r);
    dummy.quaternion.setFromUnitVectors(up,v.normalize());dummy.updateMatrix();tubes.push([dummy.matrix.clone(),c]);
  }
  function box(x,y,z,w,h,d,c,ry=0){put(boxes,x,y,z,w,h,d,c,0,ry)}
  function oval(x,y,z,w,h,d,c,ry=0){put(blobs,x,y,z,w,h,d,c,0,ry)}
  const grass=color(0x243f3c),kerb=color(0x7a8989),road=color(0x526877),edge=color(0x425964),silver=color(0x65777d),metal=color(0x203340);
  // Arriving from the left, a curved vehicular lane and a much narrower walking path.
  function lane(x){return -9.65+1.25*Math.sin(x*.166+.19)+.114*x}
  function band(x0,x1,w0,w1,alt,c){
    let p=[[x0,Y+alt,lane(x0)+w0],[x1,Y+alt,lane(x1)+w0],[x1,Y+alt,lane(x1)+w1],[x0,Y+alt,lane(x0)+w1]];
    for(const i of [0,2,1,0,3,2])faces.push([...p[i],c.r,c.g,c.b]);
  }
  for(let i=-66;i<66;i++){
   let x=i*.49,X=x+.49;
   band(x,X,-22,-3.22,-.06,grass);band(x,X,-3.22,-3.09,.011,kerb);band(x,X,-3.09,1.44,.001,road);
   band(x,X,1.44,1.55,.04,kerb);band(x,X,1.55,3,.031,color(0x61737a,rng(.93,1.04)));band(x,X,3,7.8,-.072,grass);
   for(let j=0;j<2;j++)band(x,X,[-2.82,1.22][j],[-2.79,1.25][j],.016,color(0x849399));
   if(i%5===0)band(x,X,-.85,-.814,.012,color(0xc0ae80));
   for(let j=0;j<4;j++){
    let z=lane(x)+rng(-3.05,2.8);oval(x+rng(0,.45),Y+.056,z,.045,.003,.018,color(0xb28a58,rng(.64,1)),rng(0,3.14));
   }
  }
  const surf=new T.BufferGeometry();let a=[],b=[];
  for(let f of faces){a.push(...f.slice(0,3));b.push(...f.slice(3))}
  surf.setAttribute('position',new T.Float32BufferAttribute(a,3));surf.setAttribute('color',new T.Float32BufferAttribute(b,3));
  const paving=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,transparent:true,depthWrite:false});
  paving.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 gardenCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gardenCoord=position;');
   s.fragmentShader='varying vec3 gardenCoord;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 q=gardenCoord.xz;
    float grain=fract(sin(dot(floor(q*97.),vec2(23.74,11.67)))*27315.2);
    float shadow=sin(q.x*1.81+sin(q.y*1.44))*.19+cos(q.y*2.2-q.x*.72)*.2+sin(q.x*5.3+q.y*2.6)*.06;
    outgoingLight*=.8+.11*grain+.19*smoothstep(-.17,.26,shadow);
    outgoingLight=mix(outgoingLight,vec3(.035,.071,.086),smoothstep(12.,22.,length(q)));
    diffuseColor.a*=1.-smoothstep(14.,23.,length(q));
    #include <opaque_fragment>
   `);
  };
  let ground=new T.Mesh(surf,paving);ground.renderOrder=-4;grid.add(ground);
  // Contact shadows soften away from the trunk. A printed, blurry circle is generated only once.
  let cv=document.createElement('canvas');cv.width=cv.height=96;
  let ctx=cv.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#ffffff');g.addColorStop(.48,'#ffffff72');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  const haze=new T.CanvasTexture(cv),shade=new T.MeshBasicMaterial({map:haze,color:0x0b2026,transparent:true,opacity:.67,depthWrite:false,toneMapped:false});
  let shads=[];
  function shadow(x,z,w,d){put(shads,x,Y+.065,z,w,d,1,white,-N/2)}
  function lamp(x,off){
    let z=lane(x)+off,H=3.1;
    line([x,Y,z],[x,Y+H,z],.034,metal);line([x,Y+.018,z],[x,Y+.4,z],.095,metal);
    line([x,Y+2.85,z],[x,Y+3.08,z],.083,silver);
    oval(x,Y+3.12,z,.17,.084,.17,C(0xffde9b,2.8));oval(x,Y+3.19,z,.215,.041,.215,metal);
    const m=new T.SpriteMaterial({map:haze,color:0xffbc75,transparent:true,opacity:.41,blending:T.AdditiveBlending,toneMapped:false,depthWrite:false});
    let glow=new T.Sprite(m);glow.position.set(x,Y+3.102,z);glow.scale.setScalar(1.17);grid.add(glow);shadow(x,z,.58,.46);
  }
  for(let i=-4;i<5;i++)lamp(i*6.9+2.68,i%2===0?1.69:-3.3);
  for(let i=0;i<20;i++){
   let x=i*.605-8.9,z=lane(x)+3.52,dir=-.93+.14*Math.cos(i),c=color([0x5a7784,0x8f7a58,0x243b4c,0x7d5541,0x346e73][i%5]);
   const pt=(p,h)=>([x+p*Math.cos(dir),Y+h,z+p*Math.sin(dir)]);
   for(let s of [-1,1]){
    let [a,y,b]=pt(.501*s,.341);put(wheels,a,y,b,.34,.34,.34,metal,0,-dir,0);
    line(pt(.51*s,.34),pt(.08*s,.34),.018,silver);
    line(pt(.51*s,.34),pt(s*.26,.797),.021,c);
   }
   for(let path of [[-.26,.794,0,.34],[0,.34,.26,.797],[-.26,.794,.26,.797],[.26,.797,.316,.981],[-.26,.794,-.28,.907]])line(pt(path[0],path[1]),pt(path[2],path[3]),.022,c);
   let saddle=pt(-.28,.914);box(...saddle,.203,.043,.114,metal,-dir);
   let bar=pt(.316,.979);box(...bar,.04,.041,.435,silver,-dir);shadow(x,z,.76,1.975);
  }
  // Brown trunks with forks, layers of individual leafy sprays and a large number of small leaflets.
  const foliage=[],greens=[0x1b3833,0x20433e,0x274b43,0x3c5544,0x1e3a37,0x456250];
  function tree(x,z,H,width){
    let y=Y-.064,dx=rng(-.43,.43),dz=rng(-.14,.36),bark=color(0x3e4740),top=new V(x+dx,y+H*.68,z+dz);
    line([x,y,z],top.toArray(),.124,bark);shadow(x+.46,z+.19,width*3.3,width*2.64);
    for(let k=0;k<9;k++){
      let ang=k*2.402+1.11,rad=k===0?.03:width*rng(.45,.927),xx=x+dx+Math.cos(ang)*rad,zz=z+dz+Math.sin(ang)*rad,yy=y+H-rng(.41,1.65);
      line([x+dx*.7,y+H*.49,z+dz*.7],[xx,yy,zz],.042,bark);
      // broad foam of irregular sprays, with open spaces under each bough
      for(let j=0;j<7;j++){
        let ax=xx+rng(-.48,.48)*width,az=zz+rng(-.49,.49)*width,ay=yy+rng(-.45,.43),r=rng(.28,.527)*width;
        let col=color(greens[Math.floor(rand()*greens.length)],rng(.7,1.13));
        for(let l=0;l<9;l++){
          let angle=l*2.399,dr=Math.sqrt(rand()),u=Math.cos(angle)*dr,v=Math.sin(angle)*dr;
          let sz=rng(.31,.56)*width;
          const h=ay+r*(rng(-.36,.24)+.46*(1-dr));
          let tint=col.clone().multiplyScalar(rng(.86,1.42)*(.94+.26*(h-yy)));
          tint.lerp(C(0x607687),Math.min(.39,Math.max(.035,(-az-3)*.026)));
          put(foliage,ax+r*u,h,az+r*v,sz,sz*rng(.78,1.16),sz,tint,rng(-1.5,.42),rng(-1.3,1.3),angle)
        }
      }
    }
  }
  [[-4.42,-5.32,6.87,1.41],[3.84,-5.62,6.49,1.36],[-1.48,-4.46,4.71,1.263],[1.83,-6.27,4.16,1.12],[-7,-10.7,7.35,2.01],[7.94,-11.81,7.3,1.81],[-.88,-14,4.69,1.68],[-6.51,-14.67,6.02,1.81],[4.3,-15.03,5.94,1.98],[-10,-5.31,6.96,2.24],[11.61,-5.9,6.11,1.95]].forEach(args=>tree(...args));
  // Shrub borders break the far edge of the tarmac.
  for(let i=-58;i<59;i++){
    let x=i*.4,z=lane(x)-3.77;
    for(let j=0;j<11;j++)put(foliage,x+rng(-.25,.25),Y+rng(.13,.61),z+rng(-.24,.24),.77,.69,.72,color(greens[(i+j+60)%6]),rng(-1.3,0),rng(-1,1),rng(-3,3));
  }
  const mk=(geo,bank,mat=null)=>{
   if(!bank.length)return;
   let obj=new T.InstancedMesh(geo,mat||new T.MeshBasicMaterial({toneMapped:false}),bank.length);
   for(let i=0;i<bank.length;i++){obj.setMatrixAt(i,bank[i][0]);obj.setColorAt(i,bank[i][1])}
   obj.computeBoundingSphere();obj.name='Campus geometry';grid.add(obj);return obj;
  };
  mk(new T.PlaneGeometry(1,1),shads,shade);mk(new T.BoxGeometry(1,1,1),boxes);mk(new T.CylinderGeometry(.92,1,1,7),tubes);
  mk(new T.SphereGeometry(1,9,5),blobs);mk(new T.TorusGeometry(1,.056,4,18),wheels);
  // Individual leaf shadows, stems, backlit tips and a faint midrib on each spray.
  const tile=document.createElement('canvas');tile.width=tile.height=512;
  const c=tile.getContext('2d');
  for(let k=0;k<14;k++){
    const a=k*2.39996,dx=Math.cos(a),dy=Math.sin(a),len=rng(90,202);
    const x=256+rng(-29,29),y=256+rng(-32,32);
    c.lineWidth=2;c.strokeStyle='#868580';c.beginPath();c.moveTo(x,y);c.lineTo(x+len*dx,y+len*dy);c.stroke();
    for(let j=0;j<9;j++){
      const u=.08+.11*j,L=rng(41,79),w=L*rng(.18,.32);
      c.save();c.translate(x+len*u*dx,y+len*u*dy);c.rotate(a+(j%2?-1:1)*rng(.37,1.15));
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.24*L,-w*1.25,.55*L,-w,L,-.12*w);
      c.bezierCurveTo(.72*L,.78*w,.31*L,1.3*w,0,0);
      const g=c.createLinearGradient(0,-w,0,w);
      const b=Math.round(rng(94,155)+58*u);
      g.addColorStop(0,'rgb('+[b+50,b+52,b+34]+')');g.addColorStop(.5,'rgb('+[b+16,b+20,b+15]+')');
      g.addColorStop(.55,'rgb('+[b-7,b,b+6]+')');g.addColorStop(1,'rgb('+[b-24,b-14,b]+')');
      c.fillStyle=g;c.fill();c.strokeStyle='rgba(255,247,191,.32)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,0);c.lineTo(L*.84,0);c.stroke();c.restore();
    }
  }
  const spray=new T.CanvasTexture(tile);spray.anisotropy=4;
  const leaf=new T.PlaneGeometry(1,1,2,2),lt={value:0},lm=new T.MeshBasicMaterial({map:spray,side:T.DoubleSide,alphaTest:.34,alphaToCoverage:true,toneMapped:false});
  lm.onBeforeCompile=s=>{
   s.uniforms.tBreeze=lt;
   s.vertexShader='uniform float tBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 p=instanceMatrix[3].xyz;
    transformed.z+=.17*(.5-position.x*position.x-position.y*position.y);
    transformed.x+=.036*sin(p.z*1.3+tBreeze*1.72)+.011*sin(tBreeze*5.12+3.1*p.x);
    transformed.y+=.031*cos(p.x*.92+tBreeze*2.12+p.y*1.29);
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=outgoingLight*1.21+vec3(.004,.009,.016);
    #include <opaque_fragment>
   `)
  };
  mk(leaf,foliage,lm);
  return t=>{lt.value=t};
}
