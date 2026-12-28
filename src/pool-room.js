import {inside,poolTables,poolLength,poolDepth} from './rathskeller-plan.js';

// Check the same three rails drawn by the room, in Memorial Union coordinates.
export function nearTable(room,p){
  if(room?.slug!=='union')return false;
  const [x,z]=inside(p.x,p.z);
  if(x>=-9.151||z<4.15)return false;
  return poolTables.some(([u,v,angle])=>{
    const w=angle?poolDepth:poolLength,d=angle?poolLength:poolDepth;
    return Math.hypot(Math.max(0,Math.abs(x-u)-w),Math.max(0,Math.abs(z-v)-d))<1.62
  })
}
