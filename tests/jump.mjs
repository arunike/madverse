// Jump with the real player and the real obstacles, without a renderer.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Campus} from '../src/geo.js';
import {Player} from '../src/player.js';

const read=name=>gunzipSync(readFileSync(new URL(`../public/world/${name}.gz`,import.meta.url)));
const raw=read('height');
const world=new Campus(JSON.parse(read('campus')),
  new Int16Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),new Uint8Array(read('backdrop')));
const stand=(x,z,yaw=90,mode='walk')=>{
  const state={mode};
  const player=new Player(world,state,{step(){}},()=>{});
  player.relocate({x,z,yaw,pitch:0});player.tick(1/60);
  return player
};
const run=(player,seconds,check=()=>{})=>{for(let t=0;t<seconds;t+=1/60){player.tick(1/60);check(player)}};

// Open lawn on Bascom Hill, with test objects added on flat footing.
const x=-190,z=190;
{
  const p=stand(x,z),foot=p.state.foot;let peak=0;
  assert(p.jump()&&!p.jump(),'one jump at a time');
  run(p,1.3,()=>{peak=Math.max(peak,p.state.foot-foot)});
  assert(peak>1.15&&peak<1.3,`peak ${peak}`);
  assert(!p.raised&&Math.abs(p.state.foot-foot)<.01&&Math.abs(p.eye-foot-1.71)<.02)
}
{
  world.circle(x+3,z,.6,'table',{height:.77});
  const top=world.floor(x+3,z)+.77,p=stand(x,z);
  p.keys.add('KeyW');run(p,4);
  assert(p.state.x<x+2.3,'a table still stops a walker');
  p.jump();run(p,.55);p.keys.clear();p.forward=0;run(p,1);
  assert(p.perched&&Math.abs(p.state.foot-top)<.01,'stands on the table');
  assert(!p.makeRoomForCycle('bike'),'no bike on a table');
  p.keys.add('KeyW');run(p,2);
  assert(!p.raised&&p.state.x>x+4&&Math.abs(p.state.foot-world.floor(p.state.x,p.state.z))<.01,'walks off the far side')
}
{
  for(let d=-1.5;d<=1.5;d+=.2)world.circle(x+3,z-12+d,.07,'railing',{height:1});
  const p=stand(x,z-12);p.keys.add('KeyW');run(p,1.2);p.jump();run(p,1.6);
  assert(p.state.x>x+3.3,'clears a railing')
}
{
  world.circle(x+3,z+12,.6,'monument');
  const p=stand(x,z+12);p.keys.add('KeyW');
  for(let i=0;i<4;i++){p.jump();run(p,1.2)}
  assert(p.state.x<x+2.3,'tall things stay solid')
}
{
  const p=stand(x,z,90,'bike');assert(!p.jump(),'only on foot')
}
// Jumping on the Park Street bridge never drops through its deck.
{
  const p=stand(-60,249.75),s=p.state;
  s.foot=p.base=13;
  const {bridgeDeck}=await import('../src/park-bridge.js');
  s.foot=p.base=bridgeDeck(s.x,s.z);
  p.jump();run(p,1.5);
  assert(Math.abs(s.foot-bridgeDeck(s.x,s.z))<.01)
}
// Indoors a hop lifts the view only. Floors and stairs keep their level.
{
  const state={},p=new Player({},state,{step(){}},()=>{});
  p.enter({floor:0,blocked:()=>false},{x:0,z:0,yaw:0});
  let peak=0;p.jump();run(p,1,()=>{assert.equal(state.foot,0);peak=Math.max(peak,p.eye)});
  assert(peak>1.9&&peak<2.05&&!p.raised&&Math.abs(p.eye-1.65)<.01)
}
console.log('Jumping: height, table, railing, solid objects, bridge and indoors pass');
