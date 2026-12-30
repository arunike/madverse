// Run node tests/guide.mjs for a mixed-step tour, or add --all for every pair.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Campus, dist, wrap, RAD } from '../src/geo.js';
import { PLACES } from '../src/places.js';
import { TEACHING } from '../src/destinations.js';
import { Terrace } from '../src/terrace.js';
import { Street } from '../src/street.js';
import { Player } from '../src/player.js';
import { travelSpeed } from '../src/travel-speeds.js';
import { Guide } from '../src/guide.js';
import * as T from 'three';

// Load the real routing methods in Node without the canvas UI.
const loader=registerHooks({load(url,context,next) {
  if (url.endsWith('.css')) return {format:'module',source:'',shortCircuit:true};
  return next(url,context);
}});
const {Atlas}=await import('../src/atlas.js');
loader.deregister();
const asset=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=asset('height');
const world=new Campus(JSON.parse(asset('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2));
const scene=new T.Scene(),light={solid:new T.ShaderMaterial(),u:{}};
new Terrace(scene,world,light);
new Street(scene,world,light);
const atlas=Object.assign(Object.create(Atlas.prototype),{world});
const state={mode:'walk',target:null};
let steps=0;
const player=new Player(world,state,{step(){steps++}},()=>{});
const guide=new Guide(player,atlas);
const all=process.argv.includes('--all');
const times=[.011,.03,.062,.139,.015,.217,.378,.016,.088,.032];
let trips=0,total=0,topYawRate=0;
function begin(a,b,mode) {
  state.mode=mode;
  player.relocate(a);
  state.target=b;
  const route=atlas.routeTo(b,state);
  assert(guide.start(),a.id+' to '+b.id+' failed to start');
  return route.distance;
}
function simulate(a,b,mode,change=false,clock) {
  const label=a.id+' to '+b.id+' by '+mode;
  const length=begin(a,b,mode);
  let elapsed=0,moved=0,n=0;
  const before=steps,medical=a.id==='uw-429'||b.id==='uw-429';
  while (guide.active) {
    if (change && n===70) state.mode=state.mode==='walk'?'bike':'walk';
    const dt=clock?clock(n++):times[n++%times.length],{x,z,yaw}=state;
    const delta=guide.tick(dt);
    moved+=delta;
    elapsed+=dt;
    if (change || n%17===0) atlas.follow(state);
    if (medical&&world.onLawn(state.x,state.z)) throw Error(label+' crossed the grass');
    if (world.collide(state.x,state.z,state.mode==='recumbent'?.33:state.mode==='bike' ? .302 : .219)) throw Error(label+' hit an obstacle');
    if (!Number.isFinite(delta) || delta>dt*travelSpeed(state.mode)+.00001) throw Error(label+' too fast');
    if (dist(x,z,state.x,state.z)>delta+.00001) throw Error(label+' jumped');
    if (elapsed>length*1.2+40) throw Error(label+' stalled');
    topYawRate=Math.max(topYawRate,Math.abs(wrap((state.yaw-yaw)*RAD)/RAD)/dt);
  }
  assert.equal(guide.reason,'arrived',label+' stopped by '+guide.reason+' near '+state.x+', '+state.z);
  assert(dist(state.x,state.z,b.x,b.z)<.015,label+' missed the viewpoint');
  assert(Math.abs(wrap((state.yaw-b.yaw)*RAD))<.001,label+' missed final heading');
  assert(Math.abs(state.pitch-b.pitch)<.001,label+' missed final pitch');
  assert.equal(state.speed,0);
  if (!change) assert.equal(steps>before,mode==='walk',label+' footstep mismatch');
  total+=moved;
  trips++;
}

assert.equal(guide.start(),false);
for (const mode of (process.env.TRAVEL||'walk bike recumbent').split(' ')) {
  for (let i=0;i<PLACES.length;i++) {
    const a=PLACES[i];
    const targets=all ? PLACES : [PLACES[(i+1)%PLACES.length]];
    for (const b of targets) if (a!==b) simulate(a,b,mode);
    if (all) console.log(mode,a.id,'complete');
  }
}
simulate(PLACES[0],PLACES[1],'walk',true);
// Steady frames on a rounded clock often end in a slice of time too short to
// move. Those must not add up to an obstacle on a clear road.
for (const [mode,frame,round] of [['recumbent',25,.1],['recumbent',1000/60,.005],['walk',1000/60,.02]]) {
  const now=n=>Math.floor(n*frame/round+1e-6)*round/1000;
  for (let i=0;i<PLACES.length;i+=4)
    simulate(PLACES[i],PLACES[(i+3)%PLACES.length],mode,false,n=>now(n+1)-now(n));
}
// The Medical Sciences stair is divided by center rails. Follow must
// reach either side and the Avenue. Both cycles take the curving walks.
{
  const entrance=TEACHING.find(p=>p.id==='uw-429');
  const stops=[['University Avenue',-601.56,391.92],['foot',-601.69,386.43],
    ['west lane',-602.94,385.99],['east lane',-600.49,385.99]];
  for(const [id,x,z] of stops){
    const p={id,x,z,yaw:.8,pitch:0};
    for(const [a,b] of [[p,entrance],[entrance,p]])for(const mode of ['walk','bike','recumbent']){
      const before=total;
      simulate(a,b,mode);
      const d=total-before;
      assert(mode==='walk'?d<27:d>88&&d<123,mode+' via '+id+' traveled '+d+' m')
    }
  }
}
assert(topYawRate<110,'Abrupt turn of '+topYawRate+' degrees per second');
// The street graph cannot use a raised stage as a shortcut. A visitor
// already up there must be able to leave via either staircase.
{
  const c=Math.cos(.129),s=Math.sin(.129);
  const at=(u,v)=>({x:26.54+u*c-v*s,z:10.483+u*s+v*c});
  const along=()=>c*(state.x-26.54)+s*(state.z-10.483);
  const across=()=>c*(state.z-10.483)-s*(state.x-26.54);
  state.mode='walk';
  for(const [side,goal] of [[1,PLACES[0]],[-1,PLACES[1]]]){
    // Enter through the opposite side. A pin chosen on the approach
    // must keep giving directions after reaching the deck.
    player.relocate({...at(-side*7,1.32),yaw:side>0?97.4:277.4,pitch:0});
    state.target=goal;
    atlas.routeTo(goal,state);
    player.keys.add('KeyW');
    for(let k=0;k<270;k++)player.tick(1/90);
    player.stop();
    assert(player.perched&&Math.abs(state.foot-2.952)<.001);
    const route=atlas.follow(state);
    assert(route.path.length&&atlas.nav.exit?.stage===side);
    assert(player.jump());
    player.tick(.18);
    assert(guide.start()&&!player.airborne);
    let flight=false;
    for(let i=0;guide.active&&i<3500;i++){
      guide.tick(.13);
      if(i%3===0)assert(atlas.follow(state).path.length);
      if(!flight&&side*along()>5.55){
        assert(Math.abs(across()-1.32)<.92&&state.foot>2.45&&state.foot<2.9);
        flight=true
      }
    }
    assert(flight&&guide.reason==='arrived'&&!atlas.nav.exit);
    assert(dist(state.x,state.z,goal.x,goal.z)<.015)
  }
}
// Hold W until a door, a tree or a handrail stops the walker. The map still
// has a way on from there, and Follow takes it. Every listed door counts.
{
  const goal=PLACES.find(p=>p.id==='carillon');
  const leave=(label,x,z,yaw)=>{
    state.mode='walk';
    player.relocate({x,z,yaw:yaw??0,pitch:0});
    if(yaw!==undefined){
      player.keys.add('KeyW');
      for(let i=0,still=0;i<1500&&still<9;i++)still=player.tick(1/60)<1e-4?still+1:0;
      player.stop()
    }else Object.assign(state,{x,z,foot:world.floor(x,z)});
    const from={x:state.x,z:state.z,mode:'walk'};
    assert(!world.collide(from.x,from.z,.219)&&world.collide(from.x,from.z,.385),label+' is not close to anything');
    state.target=goal;
    const {path}=atlas.routeTo(goal,state);
    assert(path.length,'no clear path from '+label+' at '+[from.x,from.z]);
    // Only the first step is closer to things than routes usually are.
    path.slice(1,9).forEach(([X,Z],i)=>{
      const [u,v]=path[i],n=Math.ceil(dist(u,v,X,Z)/.05);
      for(let j=0;j<=n;j++){
        const p=[u+(X-u)*j/n,v+(Z-v)*j/n];
        assert(dist(...p,from.x,from.z)<.9||!world.collide(...p,.38),'little room on the way from '+label+' at '+p)
      }
    });
    assert(guide.start(),label);
    for(let i=0;guide.active&&dist(from.x,from.z,state.x,state.z)<3&&i<900;i++)guide.tick(.02);
    assert(dist(from.x,from.z,state.x,state.z)>=3,'Follow stays at '+label);
    guide.stop();
    return from
  };
  for(const p of TEACHING)leave(p.name,p.x,p.z,p.yaw);
  for(const [label,x,z,yaw] of [
    ['a tree',-58.7,60.4,3],['a corner of a building',-218.4,261.2,157],['the corner by the doors of Birge Hall',-308.5,252.6,154],
    ['two bike racks',-32.6,208.3,19],['a handrail of Science Hall',-65.9,113.4,160],['the end of that handrail',-67.886,128.668]
  ])leave(label,x,z,yaw);
  // Cycles keep the full distance, also from the same place.
  const spot=leave('the doors of Birge Hall',-303.7,253.7,164),next={x:spot.x-.3,z:spot.z-2.5};
  assert(atlas.paths.clear(spot,next));
  for(const mode of ['bike','recumbent'])assert(!atlas.paths.clear({...spot,mode},next))
}
begin(PLACES[1],PLACES[2],'bike');
player.keys.add('KeyW');
guide.stop();
assert(player.keys.has('KeyW'));
assert.equal(guide.tick(.2),0);
begin(PLACES[2],PLACES[1],'walk');
const start={...state};
player.world=Object.create(world);
player.world.collide=(x,z,r)=>dist(start.x,start.z,x,z)>2?'obstacle':world.collide(x,z,r);
for(let i=0;i<90 && guide.active;i++) guide.tick(.21);
assert.equal(guide.reason,'blocked');
assert(dist(start.x,start.z,state.x,state.z)<=2);
console.log({trips,meters:Math.round(total),steps,topYawRate});

