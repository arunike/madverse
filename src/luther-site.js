// Local metres east and south of the University Avenue portal (OSM 412588608).
// Keep walking, flying and the district worker in the same coordinate frame.
export const lutherId=412588608;
const x0=-281.2,z0=426.5,a=Math.atan2(.2,12),c=Math.cos(a),s=Math.sin(a);
export const portal={base:11.14,top:1.11,rise:.15,run:.297,steps:7,edge:2.43,half:5.74,rail:1.64};
export const tower={u:-11.62,v:44.12,top:36.4};
export const nave={u:.48,peak:26.12,eave:15.94,r:7.76};
export const crossing={v:36.51,peak:23.07,eave:15.82,r:5.7};

export function elevation(m,u,v,angle=0){
  return m.at(x0+u*c-v*s,portal.base,z0+u*s+v*c,a+angle)
}
function east(x,z){return (x-x0)*c+(z-z0)*s}
function south(x,z){return (z-z0)*c-(x-x0)*s}

export function lutherFloor(x,z,ground){
  const u=Math.abs(east(x,z)),v=south(x,z);
  const {edge,half,steps,run,rise,top,base}=portal;
  if(v>0||v< -edge-.2||u>half+.2)return ground;
  // The steps return on both sides. Run a continuous walking / cycling
  // surface through the tread centres in all three approach directions.
  const n=Math.max(0,steps-.5-Math.min(edge+v,half-u)/run);
  return Math.max(ground,base+top-n*rise)
}
export function lutherWall(x,z,r){
  const u=Math.abs(east(x,z)),v=south(x,z);
  if(Math.abs(u-portal.rail)<r+.029&&v> -portal.edge+.09-r&&v<r)return true;
  // Door surrounds, shorter pier bases and the pair of hanging lamps.
  return v<r&&(v>-.39-r&&u>1.419-r&&u<3.332+r||
    v>-.672-r&&Math.abs(u-2.918)<.259+r||v>-.23-r&&Math.abs(u-5.054)<1.121+r)
}

// The packed roof is a single 16.54 m height. The lidar also sees a 28.8 m
// cross, the 36.4 m tower pinnacles, and a low addition east of the nave.
// Take the highest point under the drone body, keeping the street open.
export function lutherRoof(x,z,r){
  const u=east(x,z),v=south(x,z),d=Math.abs(u);
  if(u< -15.4-r||u>26+r||v< -portal.edge-r||v>48.5+r)return -Infinity;
  if(Math.abs(u-tower.u)<3.02+r&&Math.abs(v-tower.v)<3.23+r)return tower.top;
  if(d<.73+r&&Math.abs(v-1.18)<.54+r)return 28.8;
  let top=-Infinity;
  if(v> -.25-r&&v<48.5+r&&Math.abs(u-nave.u)<8.6+r){
    const slope=(nave.peak-nave.eave)/nave.r;
    top=Math.max(16.3,nave.peak+.06-slope*Math.max(0,Math.abs(u-nave.u)-r));
    if(v<3.1+r)top=Math.max(21.12,27.03-1.28*Math.max(0,d-r))
  }
  if(d<15.4+r&&Math.abs(v-crossing.v)<6.23+r){
    top=Math.max(top,16.4,23.86-1.24*Math.max(0,Math.abs(v-crossing.v)-r))
  }
  if(u> -10.3-r&&u<11.74+r&&v>2-r&&v<8+r)top=Math.max(top,15.6);
  if(u> -10.3-r&&u<15+r&&v>2-r&&v<25.5+r||
     u>7.7-r&&u<19.1+r&&v>5.6-r&&v<11.5+r||
     v>11-r&&v<41.5+r&&u>7.7-r||v>25-r&&u<15.6+r)top=Math.max(top,10.2);
  if(v<0&&d<portal.half+r)top=Math.max(top,2.19);
  if(v>-.72-r&&v<0&&d<3.48+r)top=Math.max(top,7.51);
  if(v> -1.95-r&&v<.1+r&&Math.abs(d-5.12)<.18+r)top=Math.max(top,13.36);
  return top
}
