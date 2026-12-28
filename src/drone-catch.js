import {Group,Vector3,Euler} from 'three';
import {Batch} from './mesh.js';
import {clamp,mix,RAD,TAU} from './geo.js';

const ARRIVE=1.7,PUT_AWAY=.55;
const FARTHEST=7,NEAREST=1.3;
// Right, up and forward of the eye, in metres.
const HAND=[.12,-.2,.72],POCKET=[.2,-.72,.5];
const SHELL=0xd9dadb,DARK=0x25282b,LENS=0x0c0f12;
const ARM=.155;
const corners=[[-1,-1],[1,-1],[-1,1],[1,1]];
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};

function buildDrone(light){
  const root=new Group(),body=new Batch();
  body.box(0,0,0,.105,.05,.2,SHELL);
  body.box(0,.029,.012,.074,.016,.13,DARK);
  body.box(0,-.032,-.082,.044,.036,.044,DARK);
  body.oval(0,-.032,-.108,.015,.015,.01,LENS,10,6);
  for(const [i,j] of corners){
    body.tube([i*.04,.004,j*.07],[i*ARM,.014,j*ARM],.011,.009,DARK,7,0,0,true);
    body.cyl(i*ARM,.02,j*ARM,.019,.036,SHELL,10);
    body.cyl(i*ARM,-.022,j*ARM,.006,.055,DARK,6)
  }
  root.add(body.mesh(light.solid,false));
  const rotors=corners.map(([i,j])=>{
    const blade=new Batch();
    for(const side of [-1,1])blade.box(side*.047,0,0,.088,.003,.014,DARK);
    const mesh=blade.mesh(light.solid,false);
    mesh.position.set(i*ARM,.044,j*ARM);
    root.add(mesh);
    return mesh
  });
  root.name='Returning drone';root.visible=false;
  return {root,rotors}
}

/** Seen through the visitor's own eyes: the drone comes in, stops at arm's
 * length and is put away. It follows the view, so looking or walking off
 * never leaves it hanging in the air. */
export class DroneCatch{
  constructor(scene,light){Object.assign(this,{scene,light,active:false});this.offset=new Vector3();this.tilt=new Euler()}
  begin({world,state}){
    if(!this.model){this.model=buildDrone(this.light);this.scene.add(this.model.root)}
    let room=NEAREST;
    const sin=Math.sin(state.yaw*RAD),cos=Math.cos(state.yaw*RAD);
    while(room<FARTHEST&&!['building','wall','tree'].includes(world.collide(state.x+sin*room,state.z-cos*room,.3)))room+=.3;
    this.start=[room*.24,room*.3,room];
    this.time=0;this.active=true
  }
  stop(){this.active=false;if(this.model)this.model.root.visible=false}
  update(camera,dt,hidden){
    if(!this.active)return;
    const {root,rotors}=this.model;
    root.visible=!hidden;
    if(hidden)return;
    // The first frame back can be slow. Do not let it swallow the approach.
    this.time+=Math.min(dt,.05);
    if(this.time>=ARRIVE+PUT_AWAY)return this.stop();
    const near=ease(this.time/ARRIVE),away=ease((this.time-ARRIVE)/PUT_AWAY);
    const [right,up,forward]=HAND.map((v,i)=>mix(mix(this.start[i],v,near),POCKET[i],away));
    const sway=(1-near)*.05*Math.sin(this.time*5.2);
    this.offset.set(right+sway,up,-forward).applyQuaternion(camera.quaternion);
    root.position.copy(camera.position).add(this.offset);
    // It backs in with its lens facing away, tipped to brake as it nears.
    this.tilt.setFromQuaternion(camera.quaternion,'YXZ');
    const braking=Math.sin(Math.PI*clamp(this.time/ARRIVE));
    root.rotation.set(braking*.24,this.tilt.y,-sway*1.6,'YXZ');
    const spin=this.time<ARRIVE?this.time*47:ARRIVE*47+(1-(1-away)**2)*4;
    rotors.forEach((rotor,i)=>{rotor.rotation.y=(i===0||i===3?spin:-spin)%TAU})
  }
}
