// DeLuca Biochemistry Laboratories, 433 Babcock. See tests/deluca.md.
// Local a follows wall 17 east. d points out across Babcock Drive.
// The *lower* stair also wraps the west end, perpendicular to the ramp.
import {eastLabGround,streetTrees} from './deluca-east.js';
export const labId=37516023;
export const corner=[-1013.2,321.3],axis=Math.atan2(3.7,8.4);
const c=Math.cos(axis),s=Math.sin(axis);
export function labPoint(a,d){return [corner[0]+c*a-s*d,corner[1]+s*a+c*d]}

export const level=9.72,rise=.148,run=.32,upper=3.76,lower=6.85;
export const turn=325.03,east=9.47;
const wing=atTurn(upper+4*run)[0],wallEnd=atTurn(upper)[0];
export function atTurn(d){return [corner[0]+((turn-corner[1])*c-d)/s,turn]}
export function lip(i){
  const d=lower+run*i,x=wing-run*i;
  return [[x,turn],[x,corner[1]+(d+(x-corner[0])*s)/c],labPoint(east,d)]
}

// OSM 299404794. Retain a clear turning space at each end.
export const ramp={west:-1022.76,east:-1020.19,base:290.52,top:321.32};
export const rampY=z=>7.407+(level-7.407)*Math.max(0,Math.min(1,(z-ramp.base)/(ramp.top-ramp.base)));

// Clamp each flight through tread centres. This keeps wheels and the
// first-person camera continuous over 5 + 5 visible stone risers.
const drops=t=>Math.min(5,Math.max(0,t+.5));
export function delucaFloor(x,z,ground){
  if(z<ramp.base)return ground;
  if(z<ramp.top){
    if(x<ramp.west||x>ramp.east)return ground;
    return Math.max(ground,rampY(z))
  }
  if(x<ramp.west)return ground;
  if(z<=turn&&x<=wallEnd)return Math.max(ground,level);
  const a=(x-corner[0])*c+(z-corner[1])*s,d=(z-corner[1])*c-(x-corner[0])*s;
  if(a>east||d<0)return ground;
  const u=Math.max(d-lower,wing-x);
  if(u>4*run+1.67)return ground;
  const y=level-rise*(drops((d-upper)/run)+drops(u/run));
  return Math.max(ground,y-Math.max(0,u-5*run)*.183)
}

export const handrails=[3.07,6.83,9.215];
export const upramp=[
  [ramp.west,291.95,ramp.west,turn],
  [ramp.west,turn,wallEnd,turn],
  [ramp.east,291.95,ramp.east,ramp.top],
  [ramp.east,ramp.top,-1017.86,ramp.top]
];

const lab=b=>b[0]===labId&&b[6][0].length===44;
export function labTrees(w){
  if(w.bounds[2]< -933||w.bounds[3]<368||!w.buildingsGrid.get(...corner).some(lab))return;
  for(const [x,z,h] of streetTrees){
    if(!w.onLawn(x,z)||w.collide(x,z,.71))continue;
    // The young trees have clear gaps even at the closest wells.
    const t=[x,z,h,0];t.crownScale=.54;t.standAnchor=streetTrees[0];
    w.appendTree(t)
  }
}

export function delucaGround(w,apron,grade){
  const [ox,oz,ex,ez]=w.bounds;
  if(ox> -1036||oz>290||ex< -1002||ez<336||
    !w.buildings.some(lab))return;
  const {west,base,top}=ramp;
  apron([west,base,ramp.east,base,ramp.east,top,...corner,...labPoint(east,0),
    ...labPoint(east,9.56),-1021.75,328.43,-1025.86,324.62,west,turn]);
  // The two-metre raster averages landings into flights. Leave the
  // sidewalk and street pitches intact beyond the apron.
  for(let z=292;z<=334;z+=2)for(let x=-1022;x<=-1004;x+=2){
    if(z<322){
      if(x<=-1020)grade(x,z,rampY(z)-.083);
      continue
    }
    const a=(x-corner[0])*c+(z-corner[1])*s,d=(z-corner[1])*c-(x-corner[0])*s;
    if(x===-1006&&z===332){grade(x,z,8.29);continue}
    if(x===-1006&&z===334){grade(x,z,8.27);continue}
    if(x===-1004&&z===334){grade(x,z,8.47);continue}
    if(a>10.78||d<-.78||d>9.95||x< -1020&&z>turn)continue;
    if(x<=-1018&&z===324){grade(x,z,8.23);continue}
    if(x<= -1018&&z===322){grade(x,z,9.16);continue}
    if(x< -1017&&z>turn){grade(x,z,8.19);continue}
    const y=d<2.1?9.62:d<4.6?9.62-(d-2.1)*.33:d<5.4?8.795:Math.max(8.19,8.795-(d-5.4)*.507);
    grade(x,z,y)
  }

  const guard=([x,z,X,Z],r=.049,type='railing')=>{
    const k=r/Math.hypot(X-x,Z-z),u=(Z-z)*k,v=(x-X)*k;
    const ring=[x+u,z+v,X+u,Z+v,X-u,Z-v,x-u,z-v];
    w.solid.extent({type,rings:[ring]},ring,.6)
  };
  for(const edge of upramp)guard(edge,.138);
  for(const a of handrails)guard([...labPoint(a,3.42),...labPoint(a,8.46)]);
  guard([...labPoint(-.708,6.513),...labPoint(-.708,8.46)]);

  // A raised bed separates this stair from the bike parking.
  const bed=[...labPoint(east-.128,3.254),...labPoint(east+2.704,3.254),
    ...labPoint(east+2.704,8.442),...labPoint(east-.128,8.442)];
  w.solid.extent({type:'wall',rings:[bed]},bed,.6);
  for(const a of [2.012,7.16])guard([...labPoint(a,0),...labPoint(a,1.44)],.278,'wall');
  eastLabGround(w,apron,grade,guard)
}
