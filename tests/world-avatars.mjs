// Exercise the actual snapshot, animation and shadow paths with no socket or renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {FriendRoom} from '../src/friend-room.js';
import {World} from '../src/world.js';
import {sample} from '../src/room-wire.js';
import {Campus} from '../src/geo.js';
import {People} from '../src/people.js';
import {PLACES} from '../src/places.js';
import {swim} from '../src/waterfront.js';

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  if(url.endsWith('/src/interface.js'))return {format:'module',source:'export const icon=()=>"",worldPrivacy=""',shortCircuit:true};
  return next(url,context)
}});
const {Friends}=await import('../src/room-ui.js');
hooks.deregister();

const load=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=load('height'),world=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const scene=new T.Scene(),light={solid:new T.ShaderMaterial(),u:{},sun:new T.Vector3(.654,.602,.458)};
const game={world,scene,light,life:{people:new People(scene,world,light)}};
const {x,z}=PLACES[0],spawn={x,z,foot:world.floor(x,z),yaw:359,mode:'walk'};
const state={...spawn,z:z-3},player={forward:0,side:0};
const camera=new T.PerspectiveCamera();
camera.position.set(x,spawn.foot+1.71,z-3);
camera.lookAt(x,spawn.foot+1.71,z);
camera.updateMatrixWorld();
let now=5000,seq=0;
globalThis.performance={now:()=>now};
globalThis.innerWidth=900;globalThis.innerHeight=600;
globalThis.location=new URL('file:///game.html');
globalThis.document={
  querySelector:()=>({classList:{toggle(){}},querySelector:()=>({}),setAttribute(){}}),
  getElementById:()=>({addEventListener(){},append(){}}),
  createElement:()=>({style:{setProperty(){}},remove(){}})
};
const atlas={setPeers(all){this.peers=all}};
const read=()=>({state,player,interior:game.interior?.id});
const ui=new Friends({game,read,atlas,toast(){},view:()=>'game'});
const room=ui.room=new World({read,change:r=>ui.changed(r)});
function draw(photo=false){
  now+=200;
  ui.frame(camera,.2,now*.001,1,photo)
}
function publish(rows){
  seq++;
  const nearby=rows.map(([id,pose,wave=0])=>[id,sample(seq,pose,player,game.interior?.id,wave,false,false)]);
  room.receive({self:90,online:rows.length+1,nearby});
  draw()
}
const visible=()=>[...ui.company.records.values()].filter(r=>r.actor.mesh.visible);
const labels=()=>[...ui.records.values()].filter(r=>!r.label.hidden).map(r=>r.label.textContent);

// Same arrival, eight identities. Changing packet order must not change
// the visible person. A wave from a hidden player needs an actual gesture.
const crowd=Array.from({length:8},(_,i)=>[18-i,spawn]);
publish(crowd);
assert.equal(ui.records.size,8);
assert.equal(atlas.peers.length,8);
assert.deepEqual(visible().map(r=>r.seat),[11]);
assert.deepEqual(labels(),[room.peers.get('11').name+' +7']);
publish(crowd.toReversed());
assert.deepEqual(visible().map(r=>r.seat),[11]);
crowd[0][2]=1;
publish(crowd.toReversed());
assert.deepEqual(visible().map(r=>r.seat),[18]);
assert(visible()[0].actor.wave>0);
assert.deepEqual(labels(),[room.peers.get('18').name+' +7 · Waving']);
crowd[0][1]={...spawn,x:x+1};
publish(crowd);
assert.equal(visible().length,2);
assert.equal(labels().length,2);
draw(true);
assert.equal(visible().length,2);
assert.deepEqual(labels(),[]);

// The same location is deck in summer and open water in fall. Changing
// local settings needs no new packet and must retain the other map pin.
const [X,Z]=swim.point(0,32);
for(const summer of [true,false]){
  world.setPiers(summer);
  publish([[11,{...spawn,x:X,z:Z,foot:summer?swim.level:0,mode:summer?'walk':'kayak'}]]);
  assert.equal(visible().length,1);
  world.setPiers(!summer);
  draw();
  assert.equal(visible().length,0);
  assert.equal(labels().length,0);
  assert.equal(atlas.peers.length,1);
  const detail={},list={children:[{dataset:{member:'11'},querySelector:()=>detail}]};
  const box={querySelector:()=>box};
  ui.panel={open:true,dataset:{name:'friends'},querySelector:q=>q==='#friend-roster'?list:box};
  ui.refresh();
  assert.match(detail.textContent,/pier layout/);
  ui.panel.open=false;
  world.setPiers(summer);
  draw();
  assert.equal(visible().length,1)
}

ui.cleanup();
game.interior={id:1,floor:3,scene:new T.Scene()};
publish(crowd.map(([id],i)=>[id,{...spawn,x:x+i,foot:3}]));
const contacts=ui.company.shadows.mesh;
assert.equal(visible().length,8);
assert.equal(contacts.count,24);
publish([]);
assert.equal(ui.company.records.size,0);
assert.equal(contacts.count,0);
assert(!contacts.visible);
ui.cleanup();

// Switching to a private room keeps the separate invited avatars.
game.interior=null;
const priv=ui.room=new FriendRoom({code:'23456789ABCDEFGH',endpoint:'local',read});
const members=[0,1,2].map(i=>[String(i).repeat(24),i,0,sample(1,spawn,player,0,0,false,false)]);
priv.links({peer:members[0][0],members,incoming:[],now});
ui.changed(priv);
draw();
assert.equal(visible().length,2);
assert.deepEqual(labels(),['Blue Jay','Mallard']);
ui.cleanup();
console.log('Public spawn groups, waves, pier visibility, indoor contacts and private avatars passed');
