// Objects in the set carry the type. An orbit can make it disappear behind the prop.
export function createInk(T,scene){
 const g=new T.Group();scene.add(g);g.visible=false;
 const cells=[],glyphs=new Map(),quad=new T.PlaneGeometry(1,1);
 const placements={
  // horizontal/vertical distance from optical axis, focus depth, font height, tilt
  4:[.25,.24,.46,.043,.14],5:[-.18,-.22,.56,.041,-.16],12:[-.37,.19,.42,.065,-.24],
  17:[-.38,.22,.42,.042,-.18],28:[.21,-.18,.41,.046,.16],6:[-.18,-.18,.55,.049,.18],
  32:[-.31,.17,.38,.056,-.16]
 };
 const glyph=letter=>{
  if(glyphs.has(letter))return glyphs.get(letter);
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d');ctx.font='163px "STSong","SimSun",serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor='#17101b';ctx.shadowBlur=16;ctx.shadowOffsetY=5;ctx.fillStyle='#fff4dc';ctx.fillText(letter,128,135);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;glyphs.set(letter,tex);return tex;
 };
 const cloud=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(90*3),3);
 cloud.setAttribute('position',points);
 const dust=new T.Points(cloud,new T.PointsMaterial({size:.001,color:0xffdeb1,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
 dust.frustumCulled=false;g.add(dust);
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 return function ink(cam,pose,lens,line,u=0){
  g.visible=false;
  const spec=placements[lens];
  if(!spec||!pose||!line||cam.aspect<1.17)return false;
  const [dx,dy,d,h,tilt]=spec;
  const height=d*2*Math.tan(pose.fov*Math.PI/360),size=height*h;
  g.position.set(dx*height,dy*height,-d).applyQuaternion(pose.q).add(pose.eye);
  g.quaternion.copy(pose.q);g.rotateY(tilt);g.rotateZ(tilt*.15);
  g.visible=true;
  for(let j=0;j<Math.max(line.length,cells.length);j++){
   let cell=cells[j];
   if(!cell){cell=new T.Mesh(quad,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));
    cell.renderOrder=32;cells[j]=cell;g.add(cell)}
   cell.visible=j<line.length;if(!cell.visible)continue;
   const after=ease((u-.71-j*.009)*4.65),before=1-ease((u-j*.014)*5.7),off=before+after;
   cell.material.map=glyph(line[j]);cell.material.opacity=.98*(1-off);
   const x=(j-(line.length-1)/2)*1.13;
   cell.position.set(size*(x+after*(1.4+.15*j)),size*(after*(1+.73*Math.sin(j*3.7))-.61*before+.03*x*x),size*(.17*Math.sin(u*4+j)+off*.86));
   cell.rotation.y=-.75*before+after*.96;cell.rotation.z=after*.3*Math.cos(j*2.3);
   cell.scale.setScalar(size*1.55);
  }
  for(let i=0;i<90;i++){
   const f=(i*.6180339+u*.75)%1,x=(i%line.length)-(line.length-1)/2;
   points.setXYZ(i,size*(x+f*f*2.17+.43*Math.sin(i*7.12)),size*(-.25+1.55*f*f+.47*Math.cos(i*4.26+u*2)),size*(.6*Math.cos(i*3.98)+.82*f));
  }
  points.needsUpdate=true;dust.material.size=size*.027;
  dust.material.opacity=.59*Math.sin(Math.PI*u)**2*(.5+.5*ease((u-.45)*5));
  return true;
 };
}
