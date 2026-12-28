// Fly the drone over the real campus data without a renderer.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Campus} from '../src/geo.js';
import {Drone,CEILING} from '../src/drone.js';

const read=name=>gunzipSync(readFileSync(new URL(`../public/world/${name}.gz`,import.meta.url)));
const raw=read('height');
const world=new Campus(JSON.parse(read('campus')),
  new Int16Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),new Uint8Array(read('backdrop')));
const pilot=(x,z,yaw=0)=>{
  const player={state:{x,z,yaw},eye:Math.max(0,world.floor(x,z))+1.71,keys:new Set(),pad:[0,0],stickBoost:false};
  return {player,drone:new Drone(world,player)}
};
const fly=(drone,seconds,check=()=>{})=>{for(let t=0;t<seconds;t+=1/30){drone.tick(1/30);check()}};
const terrace=[49.2,6.67];

{
  const {player,drone}=pilot(...terrace),before={...player.state};
  drone.launch();fly(drone,3);
  assert(drone.height>20&&drone.takeoff===null);
  player.keys.add('KeyW');player.keys.add('ShiftLeft');
  fly(drone,5);
  assert(Math.hypot(drone.x-before.x,drone.z-before.z)>100);
  assert.deepEqual(player.state,before,'the visitor stays put');
  drone.land();assert(!drone.flying)
}
{
  const {player,drone}=pilot(...terrace);
  drone.launch(true);player.keys.add('KeyE');fly(drone,20);
  assert(Math.abs(drone.height-CEILING)<.01);
  player.keys.clear();player.keys.add('KeyQ');fly(drone,30);
  assert(drone.height>=1.59&&drone.y>world.floor(drone.x,drone.z))
}
// A tall roof blocks a low approach and is a floor for a high one.
{
  const hall=world.buildings.find(b=>b[1]==='Van Hise Hall'),top=hall[3]+hall[4];
  const {player,drone}=pilot(hall.x-hall.r-25,hall.z,90);
  drone.launch(true);player.keys.add('KeyW');
  fly(drone,12,()=>assert(drone.y>=drone.roof(drone.x,drone.z)+2.39));
  assert(drone.x<hall.x,'the tower stops the drone');
  Object.assign(drone,{x:hall.x,z:hall.z,y:top+20});
  player.keys.clear();player.keys.add('KeyQ');fly(drone,10);
  assert(drone.y>=top+2.39)
}
// At the ceiling every edge of the survey is within reach, and holds.
{
  const [x0,z0,x1,z1]=world.bounds;
  for(const [yaw,distance] of [[0,d=>d.z-z0],[90,d=>x1-d.x],[180,d=>z1-d.z],[270,d=>d.x-x0]]){
    const {player,drone}=pilot(...terrace,yaw);
    drone.launch(true);drone.y=drone.ground(drone.x,drone.z)+CEILING;
    player.keys.add('KeyW').add('ShiftLeft');fly(drone,130);
    assert(distance(drone)<45,`edge at ${yaw}°: ${distance(drone)}`);
    assert(drone.inside(drone.x,drone.z))
  }
}
console.log('Drone flight: launch, ceiling, roofs and all four edges pass');
// Called back, it clears every roof on the way and stops above the visitor.
for(const [x,z] of [[-2200,300],[500,300],[-300,1000],[60,-900],[49.2,6.67]]){
  const {player,drone}=pilot(...terrace);
  drone.launch(true);Object.assign(drone,{x,z,y:Math.max(drone.ground(x,z)+6,drone.roof(x,z)+3)});
  drone.returnHome();
  const {homing}=drone;
  assert(homing.duration<18,`return takes ${homing.duration}`);
  let last=drone.y;
  while(!homing.done){
    drone.tick(1/60);
    assert(drone.y>=Math.max(drone.ground(drone.x,drone.z)+1,drone.roof(drone.x,drone.z)+2),`clear at ${drone.x}, ${drone.z}`);
    assert(Math.abs(drone.y-last)<1.6);last=drone.y
  }
  assert(Math.hypot(drone.x-terrace[0],drone.z-terrace[1])<.01);
  assert(drone.y-player.eye<40)
}
{
  const {player,drone}=pilot(...terrace);
  drone.launch(true);drone.x-=300;player.pad=[0,1];
  drone.returnHome();drone.tick(.1);assert(drone.homing,'a held stick does not cancel');
  player.pad=[0,0];drone.tick(.1);player.pad=[0,1];drone.tick(.1);
  assert(!drone.homing&&drone.flying,'a fresh push takes over')
}
console.log('Drone return: clears roofs, reaches the visitor, can be taken over');
