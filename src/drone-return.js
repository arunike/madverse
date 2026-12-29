import {facing,lookDown,turnTo} from './drone-launch.js';
import {clamp,dist,mix,RAD,wrap} from './geo.js';

const HOVER_HEIGHT=9;
const CLIMB_RATE=34,DESCENT_RATE=24;
const LONGEST_CRUISE=7,CRUISE_RATE=170;
const TURN_TIME=.9;
const SAMPLE_STEP=1;
// Start down early only over the last part of the way.
const APPROACH=.62;
const CRUISE_PITCH=-24;
const SLOWEST_SINK=1.6;

const ease=t=>{t=clamp(t);return t*t*(3-2*t)};

/** The drone's own way home: climb clear of everything on the line back,
 * cross at that height, then come down in front of the visitor, facing them.
 * Where nothing around them is open, it stops overhead instead. */
export class ReturnFlight{
  constructor(drone){
    const {player}=drone,view=facing(drone),{x,z}=view?.near??player.state;
    const hover=Math.max(player.eye+HOVER_HEIGHT,drone.lowest(x,z));
    this.from={x:drone.x,y:drone.y,z:drone.z,yaw:drone.yaw,pitch:drone.pitch};
    this.to={x,z,y:view?.near.y??hover};
    this.player=player;
    this.distance=dist(drone.x,drone.z,x,z);
    const count=Math.max(1,Math.ceil(this.distance/SAMPLE_STEP));
    // Cover the full distance between samples, even over a very thin
    // spire or the corner of a high parapet. Include the transition
    // sample in both the level and descending parts of the flight.
    const margin=this.distance/(2*count);
    let highest=Math.max(drone.y,hover),approach=hover;
    for(let i=0;i<=count;i++){
      const t=i/count,y=drone.lowest(mix(drone.x,x,t),mix(drone.z,z,t),margin);
      highest=Math.max(highest,y);
      if(t+.5/count>=APPROACH)approach=Math.max(approach,y)
    }
    this.cruise=highest;this.approach=approach;
    this.climb=(highest-drone.y)/CLIMB_RATE;
    // Even a sub-metre crossing can pass a vertical roof edge. Hold
    // position until the climb has finished before crossing that gap.
    this.cross=this.distance<1?Math.min(.6,this.distance):clamp(1.3+this.distance/CRUISE_RATE,0,LONGEST_CRUISE);
    this.sink=(approach-this.to.y)/DESCENT_RATE;
    // Directly overhead there is no crossing in which to lose height.
    if(!this.cross){this.approach=highest;this.sink=(highest-this.to.y)/DESCENT_RATE}
    this.sink=this.sink>0?Math.max(SLOWEST_SINK,this.sink):0;
    this.climb=this.climb>0?Math.max(.4,this.climb):0;
    this.duration=Math.max(.6,this.climb+this.cross+this.sink);
    this.heading=this.distance<4?drone.yaw*RAD:Math.atan2(x-drone.x,drone.z-z);
    this.facing=view?.yaw??this.heading/RAD;
    this.time=0
  }
  remaining({x,z}){return dist(x,z,this.to.x,this.to.z)}
  get done(){return this.time>=this.duration}
  tick(dt,drone){
    this.time=Math.min(this.duration,this.time+dt);
    const {from,to,time}=this;
    const across=this.cross?ease((time-this.climb)/this.cross):0;
    drone.x=mix(from.x,to.x,across);drone.z=mix(from.z,to.z,across);
    const down=time-this.climb-this.cross;
    drone.y=time<this.climb?mix(from.y,this.cruise,ease(time/this.climb)):
      down<0?mix(this.cruise,this.approach,ease((across-APPROACH)/(1-APPROACH))):
      this.sink?mix(this.approach,to.y,ease(down/this.sink)):to.y;
    const turn=wrap(this.heading-from.yaw*RAD)/RAD;
    const settling=ease((time/this.duration-.5)/.4);
    const heading=from.yaw+turn*ease(time/TURN_TIME);
    drone.yaw=(heading+turnTo(this.heading/RAD,this.facing)*settling+3600)%360;
    drone.pitch=mix(mix(from.pitch,CRUISE_PITCH,ease(time/TURN_TIME)),lookDown(this.player,drone),settling)
  }
}
