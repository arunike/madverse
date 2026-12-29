// Babcock Drive approach at the east end of the paired bays. A is
// distance along the building from the corner, D toward the street.
export const along=Math.atan2(20.4,48.8),rise=.139,run=.34,high=.65,low=3.62;
export const top=9.72;
const c=Math.cos(along),s=Math.sin(along);
export const terrace=(a,d)=>[-1006.1+c*a-s*d,328.1+s*a+c*d];
const entry=(u,d)=>{
  const b=Math.atan2(3.2,6.3),x=Math.cos(b),z=Math.sin(b);
  return [-955.9+x*u-z*d,345.8+z*u+x*d]
};
export const side=-950.05,head=-947.45,tail=-937.19,inner=352.1,outer=355.18;
export const half=top-4*rise,foot=top-8*rise;
export const edge=(d,x=side)=>[x,328.1+(d+(x+1006.1)*s)/c];
export function nose(i){
  const x=side+run*i,d=low+run*i;
  return [terrace(bank,d),edge(d,x),[x,outer]]
}
export const rails=[50.28,54.371,58.476];
export const bank=49.96;
export const descent=x=>top-.0944*Math.max(0,x-head);
export const sides=[
  [side,outer,head,outer],[head,outer,tail,outer],[head,inner,tail,inner],
  [side,inner,side,outer],[-941.79,349,-941.79,inner]
];
const drop=t=>Math.min(4,Math.max(0,t+.5));
export function eastLabFloor(x,z,y){
  if(x>=side&&z>=inner&&z<=outer&&x<tail+.46)return Math.max(y,descent(x));
  if(x>side&&z<=outer)return x<=-941.79&&z>=348.39&&z<=inner?Math.max(y,top):y;
  const a=c*(x+1006.1)+s*(z-328.1),d=c*(z-328.1)-s*(x+1006.1);
  const e=z>outer?Math.max(d-low,x-side):d-low;
  if(a<bank-.68||d< -3.06||e>run*6)return y;
  if(a<bank)return Math.max(y,foot-.275*(bank-a)-.237*Math.max(0,e-run*4))
  const h=top-rise*(drop((d-high)/run)+drop(e/run));
  return Math.max(y,h-.237*Math.max(0,e-run*4))
}

// Young deciduous trees at the six western pits. Estimated heights
// and 2026 county orthophoto offsets in tests/deluca.md. The seventh
// tree already has an entry in the survey, relocated in geo.js.
export const streetTrees=[
  [-1002.8,339.17,4.08],[-997.27,341.5,4.01],[-991.55,343.91,4.31],
  [-985.79,346.33,4.15],[-980.27,348.66,4.1],[-974.75,351.02,4.14]
];

// Preserve the crown of the road and the sloping junction. Shift
// the steep bank off OSM 174311672 and under its retaining wall.
export function eastLabGround(w,apron,grade,guard){
  if(w.bounds[2]< -933||w.bounds[3]<368)return;
  // The street edge turns slightly away from the wall. Trace the
  // seven tree pits from east to west, clear of the through path.
  const curb=a=>terrace(a,9.86+.00784*a);
  const walk=[...terrace(.04,4.85),...terrace(bank,4.85),...terrace(bank,0),
    -957.3,348.5,-955.9,345.8,-949.6,349,-941.8,349,-936.01,349.12,
    -935.84,368.99];
  const pits=streetTrees.map(([x,z])=>c*(x+1006.1)+s*(z-328.1));
  pits.push(44.05);
  for(const a of pits.reverse()){
    const well=[...curb(a+.67),...terrace(a+.67,8.46),...terrace(a-.67,8.46),...curb(a-.67)];
    // Same dark tree-well surface as State Street. Keep grass out
    // of the square opening without raising the ground beneath it.
    w.areasGrid.extent([5,[well]],well,2);
    walk.push(...well)
  }
  apron([...walk,...curb(.04)]);
  for(let z=326;z<=364;z+=2)for(let x=-1008;x<=-936;x+=2){
    const a=c*(x+1006.1)+s*(z-328.1),d=c*(z-328.1)-s*(x+1006.1);
    if(x===-938&&z>=350&&z<=356){
      grade(x,z,z===350?8.758:8.738);
      continue
    }
    // Stay on the building side of the two vehicle lanes, which
    // turn slightly away from the main wall as the street runs east.
    if(a<.58||a>74||x>=-938||d>8.36+.00784*a)continue;
    const border=8.147+.00642*a-.017*(d-7);
    if(a<48.2){
      // Keep all vertices behind the wall below the mulch, including
      // the strip of raster immediately inside the window wall.
      if(d> -2.12)grade(x,z,d>3.01?border:9.475);
    }else if(x===-950&&z>=352&&z<=356){
      grade(x,z,z===352?9.342:z===354?8.865:8.486)
    }else if(x>=side-.47&&z>=350&&z<=356){
      const u=Math.min(descent(x)-.118,x===-948&&z===354?8.944:9.51);
      grade(x,z,z>=356?Math.min(u,x===-948?8.472:border):u)
    }else if(x<=side&&d> -3.1){
      const h=9.418-.245*Math.max(0,d+.391);
      grade(x,z,d<3.91?h:d<5.24?border-.021:border)
    }else if(x>side&&z>356)grade(x,z,border)
  }
  const bed=[...terrace(2.58,-.05),...terrace(bank,-.05),...terrace(bank,5.12),...terrace(2.58,5.12)];
  w.solid.extent({type:'wall',rings:[bed]},bed,.6);
  for(const a of rails)guard([...terrace(a,high-.17),...terrace(a,low+run*3.51)]);
  for(const u of [.959,6.107])guard([...entry(u,0),...entry(u,1.436)],.278,'wall');
  for(const r of sides)guard(r,.134)
}
