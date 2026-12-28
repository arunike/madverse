import {clamp,mix,RAD,wrap} from './geo.js';

// Metres from the visitor, and metres above their eyes.
const NEAR=2.7,FAR=6.8,RISE=3.4,LOW=-.1;
// A dinghy and its mast need more room than a person.
const BOAT_SCALE=2.1;
const HOLD=1.3,PULL_BACK=2.4;
// Prefer open space. Settle for a gap the drone can just fit through.
const MARGINS=[1.8,.35];
const BEARINGS=[0,25,-25,50,-50,80,-80,115,-115,150,-150,180];
const SAMPLE_STEP=.3,FIRST_SAMPLE=.9;
const KNEE_HEIGHT=.8;
const AIM_BELOW_EYE=.35;
const OVERHEAD=2;
const STEEPEST=-89;

const ease=t=>{t=clamp(t);return t*t*(3-2*t)};

function open({world,player},x,z,margin){
  const type=world.collide(x,z,margin,player.state.foot+KNEE_HEIGHT);
  return !type||type==='lake'
}

/** Where the drone can hover and look back at the visitor's face, on the
 * clearest side of them. Null where they are hemmed in. */
export function facing(drone){
  const {state,chair,eye}=drone.player;
  const scale=state.mode==='sail'?BOAT_SCALE:1,far=FAR*scale;
  const ahead=chair?.at.yaw??state.yaw;
  for(const margin of MARGINS)for(const bearing of BEARINGS){
    const yaw=ahead+bearing,sin=Math.sin(yaw*RAD),cos=Math.cos(yaw*RAD);
    let clear=true;
    for(let d=FIRST_SAMPLE;clear&&d<=far;d+=SAMPLE_STEP){
      const x=state.x+sin*d,z=state.z-cos*d;
      clear=open(drone,x,z,margin)&&drone.inside(x,z)&&drone.roof(x,z)<eye
    }
    if(clear)return pose(drone,sin,cos,yaw,scale)
  }
  return null
}
function pose(drone,sin,cos,bearing,scale){
  const {state:{x,z},eye}=drone.player;
  const at=(distance,height)=>{
    const spot={x:x+sin*distance,z:z-cos*distance};
    return {...spot,y:Math.max(eye+height,drone.lowest(spot.x,spot.z))}
  };
  return {yaw:(bearing+540)%360,near:at(NEAR*scale,LOW),far:at(FAR*scale,RISE*scale)}
}
export function lookDown({state,eye},{x,y,z}){
  return Math.max(STEEPEST,Math.atan2(eye-AIM_BELOW_EYE-y,Math.hypot(x-state.x,z-state.z))/RAD)
}

/** The drone opens on the visitor and their controller, then backs away
 * until it has the space around them in view. */
export class Takeoff{
  constructor(drone){
    const {state:{x,z,yaw},eye}=drone.player,view=facing(drone);
    this.time=0;
    this.yaw=view?.yaw??yaw;
    this.from=view?.near??{x,z,y:eye+OVERHEAD};
    this.to=view?.far??{x,z,y:Math.max(eye+FAR,drone.lowest(x,z))}
  }
  get done(){return this.time>=HOLD+PULL_BACK}
  finish(drone){this.time=HOLD+PULL_BACK;this.place(drone)}
  tick(dt,drone){this.time+=dt;this.place(drone)}
  place(drone){
    const {from,to}=this,t=ease((this.time-HOLD)/PULL_BACK);
    for(const key of ['x','y','z'])drone[key]=mix(from[key],to[key],t);
    // A slope can bulge above the straight line between the two spots.
    drone.y=Math.max(drone.y,drone.lowest(drone.x,drone.z));
    drone.yaw=this.yaw;drone.pitch=lookDown(drone.player,drone)
  }
}
export const turnTo=(from,to)=>wrap((to-from)*RAD)/RAD;
