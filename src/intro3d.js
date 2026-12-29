// Camera, two fully articulated hands and ribbed sleeves from the original take.
// Interpolate the low-rank vertex poses in joint space, independently of the display rate.
export function createIntro(T,scene,assets){
 const source=assets['Intro.bin'],bytes=typeof source==='string'?(Uint8Array.fromBase64?Uint8Array.fromBase64(source):Uint8Array.from(atob(source),c=>c.charCodeAt(0))):source;
 const head=new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true),offset=bytes.byteOffset+head+4;
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,head+4)));
 const read=([pos,n],Type=Float32Array)=>new Type(bytes.buffer,offset+pos,n);
 const seq=read(meta.camera),group=new T.Group();group.name='First person · 06:17';group.visible=false;scene.add(group);
 const material=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const skin=material(0xdba38b,.53),rib=material(0x4c6374,.9),knit=material(0x677e8b,.86),seam=material(0x92a0a4,.89);
 const mesh=(positions,tri,m)=>{
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setIndex(new T.BufferAttribute(read(tri,Uint16Array),1));
   geo.computeVertexNormals();const obj=new T.Mesh(geo,m);obj.receiveShadow=obj.castShadow=true;obj.frustumCulled=false;return obj;
 };
 const clothes=meta.fabric.map(f=>mesh(read(f.positions),f.tri,f.material==='Sleeves'?knit:f.positions[1]<1000?seam:rib));
 const clips=meta.clips.map(d=>{
   const basis=read(d.basis,Int16Array),weights=read(d.weights),wrist=read(d.wrist),p=new Float32Array(basis.length/d.rank);
   const hand=mesh(p,d.tri,skin),arm=new T.Group();
   hand.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
   for(const c of clothes)arm.add(c.clone());
   group.add(hand,arm);hand.visible=arm.visible=false;
   return {...d,basis,weights,wrist,p,hand,arm};
 });
 const temp=new T.Quaternion(),mix=T.MathUtils.lerp;
 function interp(obj,arr,a,b,u){
   obj.position.set(mix(arr[a],arr[b],u),mix(arr[a+1],arr[b+1],u),mix(arr[a+2],arr[b+2],u));
   obj.quaternion.fromArray(arr,a+3).slerp(temp.fromArray(arr,b+3),u);
 }
 const bedding=[];
 // Deform the striped fabric and its stitched bands together, also while scrubbing.
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
   if(!o.isMesh||!(/Rumpled.duvet|Dark.linen|Piping/.test(o.name))||o.geometry.morphAttributes.position)return;
   const g=o.geometry,a=g.attributes.position,n=a.count,p=new T.Vector3();
   const maps=Array.from({length:4},()=>new Float32Array(n*3));
   for(let i=0;i<n;i++){
     p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
     const x=p.x+1.279,y=-p.z+1.237;
     if((o.name.startsWith('Room')&&p.z>1.815&&p.x< -1.14&&p.y>.665)||Math.abs(x)>.69||y<-.635||y>1.14||p.y<.16||p.y>.93)continue;
     const chest=Math.exp(-(((x-.086)/.38)**2+((y+.233)/.538)**2)),grab=Math.exp(-(((x-.255)/.274)**2+((y+.184)/.255)**2)),slide=Math.exp(-(((x-.237)/.415)**2+((y+.238)/.493)**2)),wave=Math.exp(-(((x-.128)/.46)**2+((y-.16)/.29)**2));
     maps[0].set([-.013*chest,.151*chest,-.008*chest],i*3);
     maps[1].set([-.021*grab,.216*grab,-.052*grab],i*3);
     maps[2].set([-.131*slide,slide*(.072+.03*Math.cos(26*y+3*x)),-.208*slide],i*3);
     maps[3].set([-.017*wave,.044*wave*Math.sin(18*x+7*y),-.072*wave],i*3);
   }
   g.morphTargetsRelative=true;g.morphAttributes.position=maps.map(v=>new T.BufferAttribute(v,3));o.updateMorphTargets();bedding.push(o);
 });
 const clamp=v=>Math.min(1,Math.max(0,v));
 function update(cam,t){
   group.visible=true;
   const f=Math.min(499,Math.max(0,t*24)),lo=Math.floor(f),a=lo*15,b=a+15;
   // Preserve three intentional lens cuts, including on high-refresh displays.
   const u=lo===181||lo===241||lo===429?0:f-lo;
   const val=j=>mix(seq[a+j],seq[b+j],u);
   interp(cam,seq,a,b,u);
   cam.fov=2*Math.atan(val(7)/Math.max(.91,Math.min(16/9,cam.aspect)))*180/Math.PI;cam.updateProjectionMatrix();
   for(const o of bedding)for(let k=0;k<4;k++)o.morphTargetInfluences[k]=val(11+k);
   for(const c of clips){
     const {hand,arm,wrist,basis,p,weights,rank}=c;
     hand.visible=arm.visible=f>=c.start&&f<c.end;
     if(!hand.visible)continue;
     const i=lo-c.start,j=Math.min(c.end-c.start-1,i+1);
     interp(hand,wrist,i*11,j*11,u);
     arm.position.copy(hand.position);arm.quaternion.fromArray(wrist,11*i+7).slerp(temp.fromArray(wrist,11*j+7),u);
     p.fill(0);
     for(let k=0;k<rank;k++){
       const w=mix(weights[i*rank+k],weights[j*rank+k],u),off=k*p.length;
       for(let h=0;h<p.length;h++)p[h]+=w*basis[off+h];
     }
     hand.geometry.attributes.position.needsUpdate=true;hand.geometry.computeVertexNormals();
   }
   return {windowAmount:clamp(val(8)),lidAmount:clamp(val(9)),waterAmount:clamp(val(10))};
 }
 function hide(){if(!group.visible)return;group.visible=false;for(const o of bedding)o.morphTargetInfluences.fill(0)}
 return {update,hide};
}

