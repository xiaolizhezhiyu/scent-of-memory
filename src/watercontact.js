// Rasterise the two live palm surfaces in faucet space. The main jet stops
// at its nearest contact. Runoff follows the hands and falls from their edges.
export function createContact(T,tap,scene){
 const jet=tap.children[0],oldSpray=tap.children.slice(6),group=new T.Group();
 group.name='Water · palm contact';group.visible=false;tap.add(group);
 const N=100,cell=.00165,H=new Float32Array(N*N),half=N/2;
 const P=new T.Vector3(),M=new T.Matrix4(),inv=new T.Matrix4();
 let rig=null,xyz=new Float32Array(0);
 function raster(mesh){
  const g=mesh.geometry,a=g.attributes.position,ix=g.index.array;
  if(xyz.length<a.count*3)xyz=new Float32Array(a.count*3);
  M.multiplyMatrices(inv,mesh.matrixWorld);
  for(let k=0;k<a.count;k++){
   P.fromBufferAttribute(a,k).applyMatrix4(M);const i=k*3;xyz[i]=P.x/cell+half;xyz[i+1]=P.z/cell+half;xyz[i+2]=P.y;
  }
  for(let i=0;i<ix.length;i+=3){
   const ia=ix[i]*3,ib=ix[i+1]*3,ic=ix[i+2]*3,ax=xyz[ia],ay=xyz[ia+1],bx=xyz[ib],by=xyz[ib+1],cx=xyz[ic],cy=xyz[ic+1];
   const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(N-1,Math.floor(Math.max(ax,bx,cx)));
   if(left>right)continue;
   const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(N-1,Math.floor(Math.max(ay,by,cy)));
   if(top>bottom)continue;
   const u=bx-ax,v=by-ay,r=cx-ax,s=cy-ay,det=u*s-v*r;
   if(Math.abs(det)<.00001)continue;
   const h=xyz[ia+2],dh=xyz[ib+2]-h,dk=xyz[ic+2]-h;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const b=((x-ax)*s-(y-ay)*r)/det,c=((y-ay)*u-(x-ax)*v)/det;
    if(b>=-.0001&&c>=-.0001&&b+c<=1.0001){
     const j=y*N+x;H[j]=Math.max(H[j],h+dh*b+dk*c);
    }
   }
  }
 }
 const floor=-.234;
 function sample(x,z){
  const i=Math.round(x/cell)+half,j=Math.round(z/cell)+half;
  return i<0||i>=N||j<0||j>=N?floor:H[j*N+i];
 }
 const foam=new T.MeshStandardMaterial({color:0xc5edf2,metalness:.36,roughness:.08,transparent:true,opacity:.64,depthWrite:false});
 const film=new T.MeshStandardMaterial({color:0xc4e2e9,metalness:.24,roughness:.05,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide});
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,8,5),foam,92);beads.frustumCulled=false;group.add(beads);
 const place=new T.Object3D(),tau=Math.PI*2;
 function bead(i,x,y,z,w,h){
  place.position.set(x,y,z);place.scale.set(w,h,w);place.updateMatrix();beads.setMatrixAt(i,place.matrix);
 }
 // Five irregular, independent runnels leave a low crown on the palm.
 const paths=5,steps=36,segs=6,points=new Float32Array(paths*steps*segs*3),idx=[];
 for(let c=0;c<paths;c++)for(let i=0;i<steps-1;i++)for(let j=0;j<segs;j++){
  const row=(c*steps+i)*segs,a=row+j,b=row+(j+1)%segs;idx.push(a,b,b+segs,a,b+segs,a+segs)
 }
 const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 const spill=new T.Mesh(geo,film);spill.frustumCulled=false;group.add(spill);
 const crown=new T.Mesh(new T.SphereGeometry(1,20,12),foam);group.add(crown);
 let modified=false;
 function clear(){
  if(!modified)return;
  group.visible=modified=false;jet.scale.set(1,1,1);jet.geometry.setDrawRange(0,Infinity);for(const d of oldSpray)d.visible=true;
 }
 return function update(t){
  if(!(t>=7.58&&t<10.084&&tap.visible&&tap.scale.y>.54)){clear();return}
  if(!rig)rig=scene.getObjectByName('First person · 06:17');
  if(!rig?.visible){clear();return}
  tap.updateWorldMatrix(true,false);inv.copy(tap.matrixWorld).invert();rig.updateWorldMatrix(true,true);H.fill(floor);
  for(const child of rig.children)if(child.visible&&child.isMesh)raster(child);
  // Perspective slant of the jet is preserved by testing against its centre at each height.
  let hit=floor,hx=0,hz=0;
  for(let j=-8;j<=8;j++)for(let i=-10;i<=7;i++){
   const x=i*cell,z=j*cell,y=H[(half+j)*N+half+i];
   if(y>hit&&Math.hypot(x-y*.007/.239,z)<.0125){hit=y;hx=x;hz=z}
  }
  if(hit<=floor+.004){clear();return}
  group.visible=modified=true;for(const d of oldSpray)d.visible=false;
  const end=Math.min(-.006,hit+.0006);
  const rows=Math.min(90,Math.ceil(-end/.239*90));
  jet.geometry.setDrawRange(0,rows*28*6);
  jet.scale.y=-end/.239*90/rows;
  // Centre the wet highlight on the actual impact, not the stream axis.
  const x0=.52*hx+.48*end*.007/.239,z0=.52*hz;
  crown.position.set(x0,end,z0);crown.scale.set(.010+.001*Math.sin(23*t),.0037,.0108+.0006*Math.sin(29*t));
  for(let c=0;c<paths;c++){
   const angle=c*tau/paths+.27*Math.sin(t*4+c),u=Math.cos(angle),v=Math.sin(angle);
   let x=x0,y=end,z=z0,fall=0,alive=true;
   for(let j=0;j<steps;j++){
    const r=j/(steps-1),w=.00065*Math.sin(21*t+j*.48+c),d=(.0023+.0009*Math.cos(c*11))*(1-r*.78);
    if(y>floor&&alive){
     const speed=.0021/(1+fall*110);
     x+=u*speed-v*w*.54;z+=v*speed+u*w*.54;
     const terrain=sample(x,z);
     fall=Math.min(.013,fall+.00034);y=Math.max(floor,y-fall);
     if(y<terrain-.0048)alive=false;
     else if(y<terrain+.0012){y=terrain+.0012;fall=.0005}
    }
    const radius=y<=floor||!alive?0:d*(.87+.12*Math.sin(39*t-j*.78+c))*Math.max(0,1-fall*92);
    for(let k=0;k<segs;k++){
     const q=tau*k/segs,a=Math.cos(q)*radius,b=Math.sin(q)*radius,p=((c*steps+j)*segs+k)*3;
     const curve=Math.min(1,fall*210);
     points[p]=x-v*a+u*b*curve;points[p+1]=y+b*(1-curve);points[p+2]=z+u*a+v*b*curve;
    }
   }
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
  for(let i=0;i<92;i++){
   const angle=i*2.39996+.26*Math.cos(t*3+i),seed=.5+.5*Math.cos(i*31.71),p=(t*(4.9+seed*4.7)+.618034*i)%1;
   const dist=(.007+p*(.015+.029*seed)),x=x0+Math.cos(angle)*dist,z=z0+Math.sin(angle)*dist;
   const y=Math.max(sample(x,z)+.0006,end+(.009+.022*seed)*4*p*(1-p)-p*p*(i%3===0?.149:.06));
   const w=.00032+.00079*(.5+.5*Math.sin(i*17.2));bead(i,x,y,z,w,w*(1.05+p*.88));
  }
  beads.instanceMatrix.needsUpdate=true;
 };
}
