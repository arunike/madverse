// Service exits only. The four pairs on University Avenue are at grade.
// Sections along the passage are [station, left edge, right edge, height].
// A final short run tucks into the sloping ground on the walk below.
const west=[[346.94,135.69,138.81,4.771],[348.38,135.66,138.77,5.67],
  [350,135.63,138.74,5.67],[352.95,135.57,138.66,5.539],
  // At the planted bed, the walk narrows against the drive-side wall.
  [352.95,135.57,137.38,5.539],[356.51,135.49,137.24,5.381],[360.7,135.41,137,5.157]];
const north=[[175.91,337.61,339.78,3.791],[179,337.687,340.19,4.87],
  [192.31,338.02,340.19,4.87],[194.48,338.074,340.19,3.595]];
const lake=[[340.19,190.64,192.31,4.87],[353.37,192.34,194.03,4.115],
  [358.77,192.27,193.93,3.888],[360.7,192.23,193.89,3.847]];

function profile(rows,s,t,ground){
  if(s<rows[0][0])return ground;
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(s>b[0]||b[0]===a[0])continue;
    const q=(s-a[0])/(b[0]-a[0]);
    if(t<a[1]+q*(b[1]-a[1])||t>a[2]+q*(b[2]-a[2]))return ground;
    return Math.max(ground,a[3]+q*(b[3]-a[3]))
  }
  return ground
}

export function musicFloor(x,z,ground){
  if(x<139)return profile(west,z,x,ground);
  return z<340.19?profile(north,x,z,ground):profile(lake,z,x,ground)
}

// The north and west cast walls separate the steps from the service drive.
// The two guard rails flare out with the descending walk on N Lake Street.
export function musicWall(x,z,r){
  if(x<139+r){
    if(z>346.79-r&&z<356.51+r&&Math.abs(x-135.69+.0204*(z-346.94))<r+.085)return true;
    if(z<352.95-r||z>358.72+r)return false;
    const edge=137.38-.046*(z-352.95);
    return x>edge-r&&(x<edge+r+.158||z<353.07+r)
  }
  if(z<338.1+r&&x>175.91-r&&x<194.48+r&&Math.abs(z-337.61-.025*(x-175.91))<r+.085)return true;
  if(z<340.19-r||z>358.77+r)return false;
  if(x>192.31-r&&x<194.48+r&&z<340.19+r+.05)return true;
  const d=z-340.19;
  const u=x-(d<13.18?190.64+.129*d:192.34-.013*(d-13.18));
  return Math.abs(u)<r+.054||Math.abs(u-1.68)<r+.054
}

// Draw exact treads over the smooth motion profile. Only the broad planes
// of the landings and rise remain in the intermediate mesh.
export function musicWalks(m,paving){
  m.at();
  const close=!m.buildingLod,stone=0xb7b3ab,edge=0x9a9489,iron=0x474442;
  for(const rows of [west,north,lake]){
    const along=rows===north;
    const point=(p,k,h=p[3])=>along?[p[0],h,p[k]]:[p[k],h,p[0]];
    const apron=(a,b,high,low,i)=>{
      const l=along?2:1,r=3-l;
      m.quad(point(a,l,high),point(b,l,low),point(b,r,low),point(a,r,high),stone,paving);
      for(const k of [l,r]){
        if(rows===west&&(k===2||i<rows.length-1)||along&&(k===1||i===2))continue;
        const u=k===l?a:b,v=k===l?b:a;
        m.quad(point(u,k,2.99),point(v,k,2.99),point(v,k,v===a?high:low),point(u,k,u===a?high:low),edge)
      }
    };
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      // The low kerb turns the corner of the planted bed. Its outer
      // cheek continues down to the ground below the ramp.
      if(close&&rows===west&&i>=4){
        const u=point(a,2),v=point(b,2);
        const outer=([x,y,z],h=y)=>[x+(x<138?.121:0),h,z+(z<353?.121:0)];
        const P=point(a,2,a[3]+.113),Q=point(b,2,b[3]+.113);
        const p=outer(P),q=outer(Q);
        m.quad(u,v,Q,P,edge);
        m.quad(P,Q,q,p,stone);
        m.quad(outer(v,3),outer(u,3),p,q,edge)
      }
      if(a[0]===b[0])continue;
      const n=rows===west&&i===1?5:along&&i===1?7:along&&i===3?8:1;
      if(!close||n===1)apron(a,b,a[3],b[3],i);
      else{
        const start=a[3]<b[3]?a:b,end=start===a?b:a;
        let u=start;
        for(let j=1;j<=n;j++){
          const v=start.map((x,k)=>x+(end[k]-x)*j/n);
          const l=along&&start===a?1:2;
          m.quad(point(u,l),point(u,3-l),point(u,3-l,v[3]),point(u,l,v[3]),edge);
          apron(start===a?u:v,start===a?v:u,v[3],v[3],i);
          u=v
        }
      }
      if(rows!==lake&&(along||i!==rows.length-1)){
        const u=point(a,1,a[3]+.157),v=point(b,1,b[3]+.157);
        const p=q=>[q[0]-(along?0:.148),q[1],q[2]-(along?.148:0)];
        const base=q=>[q[0],3,q[2]];
        const L=along?p(u):p(v),R=along?p(v):p(u);
        m.quad(base(R),base(L),L,R,edge);
        const l=along?u:v,r=along?v:u;
        m.quad(R,L,l,r,stone);
        m.quad(base(l),base(r),r,l,edge);
        if(i===1||i===(along?3:rows.length-2)){
          const A=along===(i===1)?L:r,B=along===(i===1)?l:R;
          m.quad(base(A),base(B),B,A,edge)
        }
      }
      if(!close||i===rows.length-1&&!along)continue;
      for(const k of rows===lake||along&&i===3?[1,2]:[1]){
        const u=point(a,k),v=point(b,k),count=Math.ceil((b[0]-a[0])/1.73);
        const post=(q,h)=>[u[0]+q*(v[0]-u[0]),u[1]+q*(v[1]-u[1])+h,u[2]+q*(v[2]-u[2])];
        const last=along?i===3:i===rows.length-2;
        for(let j=k===2&&along?1:0;j<count+(last?1:0);j++)
          m.tube(post(j/count,-.032),post(j/count,.941),.027,.027,iron,4);
        for(const h of [.458,.943])m.tube(post(0,h),post(1,h),.025,.025,iron,5)
      }
    }
  }
}
