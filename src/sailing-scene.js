import {SailingBoat} from './sailing-boat.js';
import {SailingWake} from './sailing-wake.js';
import {makeRoom} from './sailing-traffic.js';

export function updateSailing(game,still){
  const {state,player,weather,scene,light,camera,character:visitor}=game;
  if(state.mode!=='sail'){
    if(game.sailboat?.root.visible){
      game.sailboat.root.visible=false;
      game.sailWake.reset(weather.wake)
    }
    if(state.mode==='kayak')makeRoom(game.lake,state,game.time,camera);
    return
  }
  if(!game.sailboat){
    game.sailboat=new SailingBoat(scene,light,{visitor});
    game.sailWake=new SailingWake()
  }
  if(game.sailboat.id!==visitor)game.sailboat.setVisitor(visitor);
  const s=player.sail,flying=!!game.drone?.flying,helm=!s.chase&&!flying;
  // Photo mode also holds s.time. Seen from outside, the boat keeps her pose.
  if(!helm)still=!!game.settings?.reduce;
  game.sailboat.sync(state,s,s.time,{helm,air:s.air,still,
    piloting:flying&&{drone:game.drone,time:game.time}});
  // Photo mode holds game.time, preserving the existing wake while the
  // camera orbits. Only a reduced-motion preference suppresses the trail.
  game.sailWake.update(weather.wake,state,game.time,!!game.settings?.reduce,game.sailboat);
  makeRoom(game.lake,state,game.time,camera)
}
