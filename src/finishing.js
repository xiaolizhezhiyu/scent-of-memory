// World-space corrections for the merged furniture meshes. The original buffers
// are kept intact on disk. Select entire tendrils, never truncate a leaf triangle.
export function trimPlant(g){
 const p=g.attributes.position,ix=g.index.array,uf=Int32Array.from({length:p.count},(_,i)=>i);
 function root(i){while(i!==uf[i]){uf[i]=uf[uf[i]];i=uf[i]}return i}
 for(let i=0;i<ix.length;i+=3){
  const a=root(ix[i]);uf[root(ix[i+1])]=a;uf[root(ix[i+2])]=a;
 }
 const parts=new Map();
 for(let i=0;i<p.count;i++){
  const k=root(i);let a=parts.get(k);
  if(!a)parts.set(k,a=[0,0,0,0]);
  a[0]+=p.getX(i);a[1]+=p.getY(i);a[2]+=p.getZ(i);a[3]++;
 }
 const omit=new Set();
 for(const [k,[x,y,z,n]] of parts)
   if((n===65||n===427)&&x/n>1.43&&x/n<1.78&&z/n< -1.32&&z/n> -1.78&&y/n<1.345&&y/n>.65)omit.add(k);
 if(omit.size){
  const kept=[];for(let i=0;i<ix.length;i+=3)if(!omit.has(root(ix[i])))kept.push(ix[i],ix[i+1],ix[i+2]);
  g.setIndex(kept);
 }
 return omit.size;
}
export function settleCloth(o,name){
 if(o.name==='Pillowcase'){o.position.z-=.025;o.position.y+=.016;return}
 if(!o.name.startsWith('Room')||!['Dark linen','Saffron','Washed flax'].includes(name))return;
 const p=o.geometry.attributes.position;
 for(let j=0;j<p.count;j++){
  let x=p.getX(j),y=p.getY(j),z=p.getZ(j);
  if(name==='Dark linen'&&x< -1.14&&z>1.815&&y>.66&&y<1.025){
   x=-1.54+(x+1.54)*.865;y=.915+(y-.84)*.80;z=2.039+(z-2.07)*.827;
  }else if(name==='Saffron'&&x<-.74&&x> -1.22&&z>1.77&&z<2.25&&y>.57&&y<.92){
   x=-.936+(x+.98)*.866;y=.794+(y-.744)*.87;z=2.027+(z-2.01)*.893;
  }else if(name==='Dark linen'&&x>-.65&&x<-.39&&z> -1.22&&z<-.86&&y>.495&&y<1.08){
   y+=.040*Math.max(0,Math.min(1,(.705-y)/.16));
  }else if(name==='Washed flax'&&x>1.18&&x<1.34&&z>.95&&z<1.26&&y>.38&&y<.814){
   x-=.037*Math.max(0,Math.min(1,(.772-y)/.103));
  }else continue;
  p.setXYZ(j,x,y,z);
 }
 p.needsUpdate=true;
}
