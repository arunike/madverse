// The glazed connector slopes down from the Health Sciences Learning
// Center in the west to Rennebohm in the east. Measured stations are
// metres along the bridge, with 0 at the old west footprint.
export const highlandLink=391316022;
const c=.809198768,s=-.587534981;
export const turn=Math.atan2(s,c);
export const axis=(u,v=0)=>[-2406.85+u*c-v*s,-80.45+u*s+v*c];
// Bounds follow the roof edge returns. Each end terminates flush with
// its own wall, with the skew absorbed in the closed expansion panel.
export const middle=u=>-.161-.00153*u;
export const crown=u=>14.216-.04895*u+.00418*Math.max(0,u-32.2);
export const underside=u=>crown(u)-4.26;
export const supports=[42.626,71.924];
export const half=2.147;
export const start=v=>-.162-.47*v;
export const end=v=>79.855-.728*v;
const rect=(u,h,w)=>[...axis(u-h,middle(u)-w),...axis(u+h,middle(u)-w),
  ...axis(u+h,middle(u)+w),...axis(u-h,middle(u)+w)];

export function underHighland(w){
  const b=w.buildings.find(b=>b[0]===highlandLink);
  if(!b||b[6][0].length!==8)return;
  // Retain the upper volume in the building and drone grids. Only the
  // concrete supports reach the ground on this side of the hall walls.
  b.groundRings=[];
  for(const u of supports){
    const p=rect(u,.451,1.523);
    w.solid.extent({type:'wall',rings:[p]},p,.72)
  }
}

// Approximate the slope by short segments in the offline illumination
// grid. Keep the whole carriageway open underneath them.
export function linkVolumes(add){
  const next=(u,d)=>axis(u,middle(u)+d*half);
  let a=start(0);
  for(const b of [8,18,28,38,48,58,68,end(0)]){
    const l=a<0?start:()=>a,r=b>78?end:()=>b;
    add([[...next(l(-half),-1),...next(r(-half),-1),...next(r(half),1),...next(l(half),1)]],
      underside((a+b)*.5),crown((a+b)*.5)+.194);
    a=b
  }
  for(const u of supports)add([rect(u,.47,1.568)],0,underside(u))
}
