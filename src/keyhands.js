// Interpolated hand poses. Coordinates in the piano's local frame, in metres.
export function createPlayer(T,scene,bytes,performance,tailoring){
 const size=new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true);
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+size)));
 const read=([offset,n],Type)=>new Type(bytes.buffer,bytes.byteOffset+4+size+offset,n);
 const group=new T.Group();scene.add(group);group.visible=false;
 const skin=tailoring?tailoring.skinLight(T):new T.MeshStandardMaterial({color:0xd5987a,roughness:.56,side:T.DoubleSide});
 const blue=tailoring?tailoring.jersey(T,false):new T.MeshStandardMaterial({color:0x647889,roughness:.94});
 const rim=tailoring?tailoring.jersey(T,true):new T.MeshStandardMaterial({color:0x536776,roughness:.92});
 const path=[[0,.026],[.006,.035],[.048,.038],[.053,.039],[.061,.049],[.09,.051],[.22,.062],[.37,.069],[.62,.08]];
 const arms=meta.map((hand,index)=>{
  const shapes=hand.shapes.map(p=>read(p,Int16Array));
  const pos=new T.BufferAttribute(new Float32Array(hand.count*3),3);
  const geo=new T.BufferGeometry();geo.setIndex(new T.BufferAttribute(read(hand.faces,Uint16Array),1));geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
  const mesh=new T.Mesh(geo,skin);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
  // x/y/z of the hand map to keyboard span, depth and elevation.
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)));
  const arm=new T.Group();group.add(arm);
  for(const [rows,material] of [[path.slice(0,5),rim],[path.slice(4),blue]]){
   const m=new T.Mesh(new T.LatheGeometry(rows.map(([h,r])=>new T.Vector2(r,h)),96),material);
   m.receiveShadow=true;m.castShadow=true;arm.add(m)
  }
  return {mesh,arm,shapes,pos,events:hand.timeline,index,scratch:new Float32Array(pos.array.length)};
 });
 const up=new T.Vector3(0,1,0),v=new T.Vector3();
 const ramp=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 // Fingers first meet the key, then follow its travel. Chords retain the
 // recording's staggered onsets, including the individual release times.
 const pressure=(t,a,b)=>ramp((t-a+.048)/.048)*(1-ramp((t-b+.041)/.049));
 const contact=(t,a,b)=>ramp((t-a+.119)/.071)*(1-ramp((t-b-.008)/.073));
 const amounts=new Map();
 function pose(out,shape,event,t){
  const n=out.length;out.set(shape.subarray(0,n));
  let offset=n;
  for(const [pitch,a,b] of event[6]){
   const touch=contact(t,a,b),push=pressure(t,a,b);
   if(touch>0)for(let k=0;k<n;k++)out[k]+=shape[k+offset]*touch+shape[k+offset+n]*push;
   offset+=2*n;
  }
 }
 function update(t,visible){
  group.visible=visible;amounts.clear();
  if(!visible)return amounts;
  for(const [a,n,vel,d] of performance.notes){
   if(a>t+.05)break;if(t>a+d+.01)continue;
   amounts.set(n,Math.max(amounts.get(n)||0,pressure(t,a,a+d)))
  }
  for(const {index,events,mesh,pos,shapes,arm,scratch} of arms){
   let i=0;while(i+1<events.length&&events[i+1][0]<=t)i++;
   const a=events[i],b=events[Math.min(i+1,events.length-1)];
   const start=Math.max(a[1]+.008,b[0]-.38),end=b[0]-.048;
   const u=a===b?0:ramp((t-start)/Math.max(.001,end-start));
   const lift=Math.sin(Math.PI*u);
   const x=T.MathUtils.lerp(a[3],b[3],u),y=T.MathUtils.lerp(a[4],b[4],u);
   pose(pos.array,shapes[a[2]],a,t);
   if(u>0)pose(scratch,shapes[b[2]],b,t);
   for(let k=0;k<pos.array.length;k++)pos.array[k]=.00001*((1-u)*pos.array[k]+u*scratch[k]);
   const arc=.007+Math.min(.014,Math.hypot(b[3]-a[3],b[4]-a[4])*.12);
   mesh.position.set(1.877+y,T.MathUtils.lerp(a[5],b[5],u)+lift*arc,x-.944);
   pos.needsUpdate=true;mesh.geometry.computeVertexNormals();
   arm.position.copy(mesh.position);
   arm.quaternion.setFromUnitVectors(up,v.set(.82,.69,index?-.706:-1.235).sub(mesh.position).normalize());
  }
  return amounts;
 }
 return {update,group};
}

