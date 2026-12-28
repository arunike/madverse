import {Company} from './room-avatars.js';
import {dist} from './geo.js';

const NEAREST=.7,FARTHEST=185;

/** The visitor's own body, seen from their drone. */
export class DronePilot{
  constructor(game){this.game=game;this.id='pilot'}
  update(camera,time,dt,q){
    const {state,player,drone,character}=this.game;
    // A sailor is already drawn aboard with both hands on the boat.
    const shown=drone.flying&&state.mode!=='sail';
    if(!shown){
      if(this.company?.records.size)this.company.remove(this.id);
      return
    }
    this.company??=new Company(this.game,1);
    const {company,id}=this,{x,z,yaw,foot,mode}=state;
    const d=Math.hypot(dist(x,z,camera.position.x,camera.position.z),camera.position.y-player.eye);
    company.begin();
    if(d<NEAREST||d>FARTHEST)company.hide(id);
    else company.draw({id,name:'You',seat:0},
      {x,z,y:foot,yaw,mode,character,forward:0,side:0,paused:false,interior:0,perched:player.perched,piloting:drone},
      Infinity,time,dt,d,q);
    company.end()
  }
}
