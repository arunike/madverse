import {dist,RAD} from './geo.js';

// A message that is still up, or a button to enter, sit down, order or play.
const busy='#toast.visible,#door-actions button:not([hidden])';
// Pillars, banner posts and the ends of handrails count as a wall too. There
// a step aside is enough, and a walker can jump over the rails by the lake.
function wayPast({world:w,base,forward,side,state:{x,z,yaw,mode}},r){
  const a=yaw*RAD+Math.atan2(side,forward),u=Math.sin(a),v=-Math.cos(a);
  const foot=mode==='walk'?base+1.2:undefined;
  const open=(d,ahead)=>!w.collide(x-v*d+u*ahead,z+u*d+v*ahead,r,foot);
  for(const s of [-1,1])for(let d=0;d<1.1;d+=.2){
    // Slightly back from the wall, which is rarely square to the view.
    if(d&&!open(d*s,-.12))break;
    if(open(d*s,.25)&&open(d*s,.5))return true
  }
  return false
}
// True once per push. Only letting go of the keys or moving on starts a new
// one, so nobody reads the same words again and again at the same wall.
export function deadEnd(p,held,pushing,dt,r){
  const {x,z}=p.state;
  if(!pushing||p.told&&dist(...p.told,x,z)>1)p.told=null;
  p.stuck=held&&pushing?p.stuck+dt:0;
  if(p.told||p.stuck<=.3||!(performance.now()>p.lastNotice)||
    globalThis.document?.querySelector(busy)||wayPast(p,r))return false;
  p.told=[x,z];
  return true
}
