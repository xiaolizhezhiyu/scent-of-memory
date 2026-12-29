// Original Room.glb meshes are already in world coordinates. Keep the rod and
// loops fixed. The left stack fits between the two plants, the right stack
// falls in front of the low bookcase. Each material has its own fold envelope.
export const curtainMotion = `
  #ifdef ROOM_DRAPE
    const float drape317=1.0;
  #else
    const float drape317=0.0;
  #endif
  float right317=step(0.0,wp.x);
  float gather317=1.0-smoothstep(1.37,2.51,wp.y);
  float free317=1.0-smoothstep(0.25,2.59,wp.y);
  float outer317=smoothstep(1.35,1.59,abs(wp.x));
  float base317=mix(-2.420,-2.288,drape317);
  float hem317=mix(mix(-2.294,-2.237,drape317),mix(-2.131,-2.019,drape317),right317);
  float folds317=mix(.765,mix(mix(.282,.219,drape317),.48,right317),gather317);
  folds317=mix(folds317,1.0,smoothstep(2.54,2.61,wp.y));
  float gust317=.48+.31*sin(tRoom*1.56+wp.x*2.03+wp.y*1.91)+.19*cos(tRoom*2.73+wp.y*3.1);
  float force317=free317*(.16+.84*clamp(windRoom,0.,1.));
  float range317=mix(mix(.062,.011,outer317),.076,right317);
  float lean317=force317*range317*gust317;
  float depth317=mix(base317,hem317,gather317)+(wp.z-base317)*folds317+lean317;
  transformed.z+=depth317-wp.z;
  transformed.x+=force317*(.021-.013*outer317)*sin(1.67*tRoom+wp.y*2.17+wp.x*2.61);
  transformed.y+=lean317*lean317*.42;
`;

// Same mapping for geometry checks and CPU light baking. Apply once to a
// temporary copy and leave the original mesh intact for runtime animation.
export function curtainPoint(x,y,z,isDrape,time=0,wind=0){
  const sat=x=>Math.max(0,Math.min(1,x)),S=(a,b,t)=>(t=sat((t-a)/(b-a)),t*t*(3-2*t));
  const right=x>=0,gather=1-S(1.37,2.51,y),free=1-S(.25,2.59,y),outer=S(1.35,1.59,Math.abs(x));
  const base=isDrape?-2.288:-2.42,hem=right?(isDrape?-2.019:-2.131):(isDrape?-2.237:-2.294);
  let folds=.765+((right ? .48 : (isDrape ? .219 : .282))-.765)*gather;
  folds+=(1-folds)*S(2.54,2.61,y);
  const gust=.48+.31*Math.sin(time*1.56+x*2.03+y*1.91)+.19*Math.cos(time*2.73+y*3.1);
  const force=free*(.16+.84*sat(wind)),lean=force*(right ? .076 : .062-.051*outer)*gust;
  return [x+force*(.021-.013*outer)*Math.sin(1.67*time+y*2.17+x*2.61),y+lean*lean*.42,base+(hem-base)*gather+(z-base)*folds+lean];
}
