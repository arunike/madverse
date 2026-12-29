// The lower steps lead from Linden Drive to a level terrace. A narrower
// second run reaches the shop doors. See tests/babcock.md for the survey.
export const dairyX=-1117.51,dairyEnd=226.43;
export const flights=[
  {z:213.58,base:5.26,top:7.26,run:.329,n:12,rail:2.53},
  {z:221.26,base:7.26,top:8.74,run:.339,n:9,rail:1.69}
];

export function gradeDairy(w){
  const [a,b,c,d]=w.bounds;
  if(a> -1120||b>214||c< -1114||d<222)return;
  // The 2 m survey blends the garden and staircase, pushing grass up
  // through the sidewalk and nosings. Trim just the cells below the run.
  const caps=[530,618,698,707,717];
  for(let i=0;i<caps.length;i++)for(let x=-1120;x<=-1114;x+=2){
    const j=((214+i*2-b)*w.cols+x-a)*.5;
    w.elevation[j]=Math.min(caps[i],w.elevation[j])
  }
  const {rail}=flights[0],l=dairyX-rail-.15,r=dairyX+rail+.15;
  // Both landings meet the Linden sidewalk. The north stop also has
  // a paved apron below the ribbon windows and the bicycle overhang.
  for(const p of [
    [l,213.18,r,213.18,r,dairyEnd,l,dairyEnd],
    [-1092.86,213.03,-1087.58,213.03,-1087.58,219.39,-1092.86,219.39],
    [-1112.6,215.42,-1092.86,215.67,-1092.86,219.39,-1112.6,219.14],
    [-1166.19,213.04,-1160.1,213.04,-1160.1,223.71,-1166.19,223.71]
  ]){
    const patch=[1,[p]];
    w.paved.extent(patch,p);w.areasGrid.extent(patch,p,2)
  }
}

export function dairyFloor(x,z,ground){
  const u=Math.abs(x-dairyX);
  if(z<flights[0].z-.32||z>dairyEnd||u>flights[0].rail+.15)return ground;
  const [lower,upper]=flights;
  const f=z<upper.z-upper.run*.5?lower:upper;
  // Through tread centres, with a short blend over the toe. Pale
  // front edges are drawn proud of the supporting concrete.
  const t=Math.min(1,Math.max(0,((z-f.z)/f.run+.5)/f.n));
  const y=f.base+t*(f.top-f.base);
  return Math.max(ground,ground+(y-ground)*Math.min(1,(z-lower.z+.32)/.151))
}

export function dairyWall(x,z,r){
  const u=Math.abs(x-dairyX),[lower,upper]=flights;
  if(x>dairyX-16.52-r&&x<dairyX-2.62+r&&Math.abs(z-213.867)<.17+r)return true;
  if(z<lower.z-r||z>dairyEnd+r||u>lower.rail+.15+r)return false;
  if(u>lower.rail-.115-r)return true;
  return z>upper.z-.1-r&&u>upper.rail-.115-r
}
