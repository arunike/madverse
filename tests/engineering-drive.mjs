// node tests/engineering-drive.mjs. OSM 944416759 restores a 3.4 m
// service drive beneath UW 376. Check the map route and the actual rider.
// https://www.openstreetmap.org/way/944416759 specifies concrete. Match
// the width and the rounded endpoints of the two existing game roads.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist} from '../src/geo.js';
import {Street} from '../src/street.js';
import {Player} from '../src/player.js';
import {Guide} from '../src/guide.js';
import {oneWay} from '../src/oneway.js';
import {restoreLinks} from '../src/overpasses.js';
import {TEACHING} from '../src/destinations.js';

const loader=registerHooks({load(url,ctx,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,ctx)
}});
const {Atlas}=await import('../src/atlas.js');
loader.deregister();
const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),world=new Campus(JSON.parse(read('campus')),new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
new Street(new T.Scene(),world,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
const links=world.roads.filter(r=>r[3]==='Engineering Drive');
const north=links.find(r=>r[4][0]===-1056.8&&r[4][1]===405.3);
const south=links.find(r=>r[4][0]===-1057&&r[4][1]===450.4);
const link=links.find(r=>r[4][0]===-1057&&r[4][1]===447);
assert.deepEqual(link,[3,4.7,1,'Engineering Drive',[...north[4].slice(-2),...south[4].slice(0,2)]]);
for(const road of [north,link,south])assert.equal(oneWay(road),0);
assert(world.roadsGrid.get(-1057,448.7).includes(link));
assert(!world.overhead.has(link[4]));
const count=world.roads.length;
restoreLinks(world);
assert.equal(world.roads.length,count);
for(let i=0;i<=34;i++){
  const z=447+.1*i;
  for(const x of [-1059,-1057,-1055]){
    assert.equal(world.roadway(x,z)?.[3],'Engineering Drive');
    assert(!world.collide(x,z,.385));
    assert(Math.abs(world.floor(x,z)-9.05)<.081)
  }
}
const atlas=Object.assign(Object.create(Atlas.prototype),{world});
const end=(id,z)=>({id,x:-1057,z,pitch:0,yaw:0,radius:1});
const a=end('north',423),b=end('south',482);
const stop=TEACHING.find(t=>t.mapId===376);
let trips=0;
for(const mode of ['walk','bike','recumbent']){
  for(const [from,to] of [[a,b],[b,a],[b,stop],[stop,b]]){
    const player=new Player(world,{mode},{step(){}},()=>{});
    const guide=new Guide(player,atlas),s=player.state;
    player.relocate(from);s.target=to;
    const route=atlas.routeTo(to,s);
    assert(route.distance<83,'detour on '+mode+' to '+to.id);
    assert(guide.start());
    let crossed=false;
    for(let k=0;k<1024&&guide.active;k++){
      guide.tick(.052);
      if(k%19===0)atlas.follow(s);
      if(s.z>447&&s.z<450.4){
        assert(Math.abs(s.x+1057)<2.35);
        crossed=true
      }
    }
    assert(crossed,'missed bridge');
    assert.equal(guide.reason,'arrived');
    assert(dist(s.x,s.z,to.x,to.z)<.015);
    trips++
  }
}
console.log('Engineering Drive',trips,'short guides through the raised crossing');
