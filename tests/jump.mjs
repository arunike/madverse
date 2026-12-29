// Jump with the real player and the real obstacles, without a renderer.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Guide} from '../src/guide.js';
import {Terrace} from '../src/terrace.js';
import {PLACES} from '../src/places.js';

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
// A jump clears the rails by the lake, so only a bike reads that there is no
// way through.
{
  for(let d=-2.5;d<=2.5;d+=.14)world.circle(x+3,z+24+d,.068,'wall',{height:1});
  for(const mode of ['walk','bike']){
    const p=stand(x,z+24,90,mode),said=[];p.notice=text=>said.push(text);
    p.keys.add('KeyW');run(p,4);
    assert(p.state.x<x+2.8,'the rail stops '+mode);
    assert.deepEqual(said,mode==='bike'?['No way through here']:[],mode)
  }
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
// Fishing or drone launch may settle a jump before the first physics
// tick at a new location. Never use an undefined or previous ground level.
for(const p of [new Player(world,{mode:'walk'},{step(){}},()=>{}),stand(x,z)]){
  p.relocate({x:145.38,z:-35.6,yaw:0,pitch:0});
  assert(p.jump());p.settle();
  assert.equal(p.state.foot,.86);
  assert(Math.abs(p.eye-2.57)<.001)
}
// Sailing has its own physics loop. A jump must not stay suspended
// on board and then resume when the visitor disembarks.
for(const mode of ['sail','kayak']){
  const p=stand(145.38,-35.6,0),s=p.state;
  p.jump();run(p,.13);assert(p.airborne);
  s.mode=mode;assert(p.launchWater());
  assert(!p.raised);
  run(p,1.3);
  s.mode='walk';assert(p.landShore());
  const ground=world.floor(s.x,s.z);
  run(p,.5,()=>assert.equal(s.foot,ground))
}
// The stage is walkable between its four steel posts and two cabinets.
{
  new Terrace(new T.Scene(),world,{solid:new T.ShaderMaterial(),u:{}});
  const a=.129,c=Math.cos(a),s=Math.sin(a),deck=2.952;
  const at=(x,z)=>[26.54+x*c-z*s,10.483+x*s+z*c];
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const post=at(side*5.14*.909,end*3.51*.817);
      assert.equal(world.collide(...post,.219,deck+1.25),'stage');
      assert.equal(world.collide(...at(side*2,end),.219,deck),null)
    }
    const box=at(side*3.56,-1.898);
    assert.equal(world.collide(...box,.219,deck),'stage');
    assert(Math.abs(world.support(...box,.219,deck+1.25)-4.064)<.002)
  }
  const p=stand(...at(0,4.37),a*180/Math.PI);
  p.jump();p.keys.add('KeyW');run(p,1.8);p.stop();
  assert(p.perched&&Math.abs(p.state.foot-deck)<.001);
  assert(Math.hypot(p.state.x-26.54,p.state.z-10.483)<.7)
}
// Jumping on the Park Street bridge never drops through its deck.
{
  const p=stand(-60,249.75),s=p.state;
  s.foot=p.base=13;
  const {bridgeDeck}=await import('../src/park-bridge.js');
  s.foot=p.base=bridgeDeck(s.x,s.z);
  p.jump();run(p,1.5);
  assert(Math.abs(s.foot-bridgeDeck(s.x,s.z))<.01);
  // A route chosen at the apex must still leave via the west landing.
  const hook=registerHooks({load(url,context,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)
  }});
  const {Atlas}=await import('../src/atlas.js');
  hook.deregister();
  const atlas=Object.assign(Object.create(Atlas.prototype),{world});
  const guide=new Guide(p,atlas);
  p.jump();run(p,.37);
  s.target=PLACES.find(q=>q.id==='terrace');
  atlas.routeTo(s.target,s);
  assert(guide.start()&&atlas.nav.exit);
  for(let i=0;guide.active&&i<1500;i++)guide.tick(.2);
  assert.equal(guide.reason,'arrived')
}
// Indoors a hop lifts the view only. Floors and stairs keep their level.
{
  const state={},p=new Player({},state,{step(){}},()=>{});
  p.enter({floor:0,blocked:()=>false},{x:0,z:0,yaw:0});
  let peak=0;p.jump();run(p,1,()=>{assert.equal(state.foot,0);peak=Math.max(peak,p.eye)});
  assert(peak>1.9&&peak<2.05&&!p.raised&&Math.abs(p.eye-1.65)<.01)
}
console.log('Jumping: height, table, railing, solid objects, bridge and indoors pass');
