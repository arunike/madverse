// Allen Centennial Garden. The long axis runs east with a slight turn
// south. Measurements and controls are in tests/english-garden.md.
export const houseId=37965202;
export const angle=.095,gx=-1109.21,gz=-.78;
const c=Math.cos(angle),s=Math.sin(angle);
export const point=(u,v)=>[gx+c*u-s*v,gz+s*u+c*v];
export const level=(u,v)=>7.392+.0096*u-.0101*v;
export const posts=[-9.66,-4.96,-1.45,2.64,5.9,9.72];
export const rows=[-1.38,1.715];
export const paving=(u,v)=>level(u,v)+.034;
export const seats=[-3.27,4.24];
export const urns=[[-4.33,1.59],[5.12,1.67],[-8.99,-1.31],[9.01,-1.31]];
export const hedges=[[-10.92,-18.71,-1.04,9.46],[11.45,-17.88,-1.08,9.79]];
export const arbor={u:.58,v:-25.23,floor:7.391,post:1.454};
export const stairs={u:7.87,half:1.02,start:9.51,run:1.54,top:7.313,bottom:6.573,count:5};
const clamp=t=>Math.min(1,Math.max(0,t));

// The ground grid is coarser than the east steps. The landing and treads
// are solid, with a continuous riding surface shared by walkers and bikes.
export function gardenFloor(x,z,h){
  const u=(x-gx)*c+(z-gz)*s,v=(z-gz)*c-(x-gx)*s;
  if(Math.abs(u-arbor.u)<1.917&&Math.abs(v-arbor.v)<1.926){
    const edge=Math.max(Math.abs(u-arbor.u),Math.abs(v-arbor.v));
    return h+(arbor.floor-h)*clamp((1.926-edge)/.236)
  }
  if(Math.abs(u)<11.13&&v> -2&&v<2.13){
    const t=clamp(Math.min((11.13-Math.abs(u))*.91,(v+2)*3.54,(2.13-v)*5));
    return h+t*(paving(u,v)-h)
  }
  const {u:axis,half,start,run,top,bottom}=stairs;
  const d=Math.abs(u-axis)-half;
  if(d>.26||v<start-1.89||v>start+run+.72)return h;
  const t=clamp(Math.min((.26-d)/.26,(v-start+1.89)/.86,(start+run+.72-v)/.72));
  return h+t*(top+(bottom-top)*clamp((v-start)/run)-h)
}

export function gradePergola(w){
  const [ox,oz,right,south]=w.bounds;
  if(ox> -1124||oz> -30||right< -1094||south<16||!w.buildings.some(b=>b[0]===houseId))return;

  // Restore the level brick walk above the sunken bed. Keep the lower
  // flower path and the two side approaches on their own slopes.
  for(let x=-1124;x<=-1094;x+=2)for(let z=-30;z<=16;z+=2){
    const u=(x-gx)*c+(z-gz)*s,v=(z-gz)*c-(x-gx)*s;
    const i=(x-ox)*.5+(z-oz)*.5*w.cols;
    const blend=(h,t)=>{if(t>0)w.elevation[i]=Math.round(w.elevation[i]*(1-clamp(t))+100*h*clamp(t))};
    blend(level(u,v),Math.min((14.15-Math.abs(u))*.433,(v+6.54)*.42,(5.15-v)*.42));
    blend(6.704+.004*u,Math.min((v-.395)*.497,(5.51-Math.abs(u))*.71,(7.19-v)*.45));
    // Only the centre is a retaining wall. Carry both side returns
    // to the same datum before feathering out into the lower paths.
    blend(level(u,v),Math.min((Math.abs(u)-4.78)*1.23,
      (14.12-Math.abs(u))*.433,(v+6.54)*.42,(5.87-v)*.43));
    blend(7.356+.003*u,(5.26-Math.max(Math.abs(u-arbor.u),Math.abs(v-arbor.v)))*.46);
    // Carry the level approach to the head of the east flight. Keep the
    // underlying triangles just under its stepped surface.
    const {u:axis,start,run,top,bottom}=stairs;
    const t=clamp((v-start+1.45)/(run+.98));
    blend(top+.017*Math.max(-1,7.26-v)+(bottom-top-.049)*t,Math.min(
      (3.84-Math.abs(u-axis))*.62,(v-2.56)*.46,(14.18-v)*.44))
  }
  const rect=(u,v,a,b)=>[...point(u,v),...point(a,v),...point(a,b),...point(u,b)];
  const patch=(ring,kind)=>{
    const surface=[kind,[ring]];
    w.paved.extent(surface,ring);
    w.areasGrid.extent(surface,ring,2)
  };
  const block=ring=>w.solid.extent({type:'wall',rings:[ring]},ring,.75);
  patch(rect(-10.35,-1.78,10.43,1.99),4);
  patch(rect(-1.21,-26.91,2.42,-20.39),1);
  patch(rect(6.67,7.17,9.08,11.77),1);
  for(const u of posts)for(const v of rows)w.circle(...point(u,v),.209,'wall');
  for(const u of seats)block(rect(u-.94,-1.64,u+.94,-1.018));
  for(const [u,v] of urns)w.circle(...point(u,v),.246,'furniture',{height:.978});
  for(const [u,north,end] of hedges)block(rect(u-.785,north,u+.785,end));
  block(rect(-5.965,1.767,6.166,2.157));
  for(const side of [-1,1]){
    const a=stairs.u+side*(stairs.half+.097);
    block(rect(a-.121,stairs.start-.46,a+.121,stairs.start+stairs.run+.22))
  }
  w.circle(...point(2.58,-24.083),.321,'furniture',{height:.772});
  w.circle(...point(-1.319,-22.897),.321,'furniture',{height:.772});
  const {u,v,post}=arbor;
  block(rect(u-post,v-post-.065,u+post,v-post+.07));
  block(rect(u-.94,v-1.36,u+.94,v-.847));
  for(const a of [u-post,u+post])block(rect(a-.093,v-post,a+.093,v+post+.086))
}
