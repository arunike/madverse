import {clamp,dist,mix,RAD,TAU,wrap} from './geo.js';

const HOVER_HEIGHT=9;
const CLIMB_RATE=34,DESCENT_RATE=24;
const LONGEST_CRUISE=7,CRUISE_RATE=170;
const TURN_TIME=.9;
const SAMPLE_STEP=3;
// Start down early only over the last part of the way.
const APPROACH=.62;
const CRUISE_PITCH=-24,LANDING_PITCH=-52;

const ease=t=>{t=clamp(t);return t*t*(3-2*t)};

/** The drone's own way home: climb clear of everything on the line back,
 * cross at that height, then sink to just above the visitor. */
export class ReturnFlight{
  constructor(drone,clearance){
    const {x,z}=drone.player.state;
    this.from={x:drone.x,y:drone.y,z:drone.z,yaw:drone.yaw,pitch:drone.pitch};
    this.to={x,z,y:Math.max(drone.player.eye+HOVER_HEIGHT,clearance(x,z))};
    this.distance=dist(drone.x,drone.z,x,z);
    const count=Math.max(1,Math.ceil(this.distance/SAMPLE_STEP));
    let highest=Math.max(drone.y,this.to.y),approach=this.to.y;
    for(let i=0;i<=count;i++){
      const t=i/count,y=clearance(mix(drone.x,x,t),mix(drone.z,z,t));
      highest=Math.max(highest,y);
      if(t>=APPROACH-.01)approach=Math.max(approach,y)
    }
    this.cruise=highest;this.approach=approach;
    this.climb=(highest-drone.y)/CLIMB_RATE;
    this.cross=this.distance<1?0:clamp(1.3+this.distance/CRUISE_RATE,0,LONGEST_CRUISE);
    this.sink=(approach-this.to.y)/DESCENT_RATE;
    // Directly overhead there is no crossing in which to lose height.
    if(!this.cross){this.approach=highest;this.sink=(highest-this.to.y)/DESCENT_RATE}
    this.sink=this.sink>0?Math.max(.5,this.sink):0;
    this.climb=this.climb>0?Math.max(.4,this.climb):0;
    this.duration=Math.max(.6,this.climb+this.cross+this.sink);
    this.heading=this.distance<4?drone.yaw*RAD:Math.atan2(x-drone.x,drone.z-z);
    this.time=0
  }
  remaining({x,z}){return dist(x,z,this.to.x,this.to.z)}
  get done(){return this.time>=this.duration}
  tick(dt,drone){
    this.time=Math.min(this.duration,this.time+dt);
    const {from,to,time}=this;
    const across=this.cross?ease((time-this.climb)/this.cross):ease(time/this.duration);
    drone.x=mix(from.x,to.x,across);drone.z=mix(from.z,to.z,across);
    const down=time-this.climb-this.cross;
    drone.y=time<this.climb?mix(from.y,this.cruise,ease(time/this.climb)):
      down<0?mix(this.cruise,this.approach,ease((across-APPROACH)/(1-APPROACH))):
      this.sink?mix(this.approach,to.y,ease(down/this.sink)):to.y;
    const turn=wrap(this.heading-from.yaw*RAD)/RAD;
    drone.yaw=(from.yaw+turn*ease(time/TURN_TIME)+3600)%360;
    const settling=ease((time/this.duration-.6)/.4);
    drone.pitch=mix(mix(from.pitch,CRUISE_PITCH,ease(time/TURN_TIME)),LANDING_PITCH,settling)
  }
}
