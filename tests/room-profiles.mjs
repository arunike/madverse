// Run with node tests/room-profiles.mjs. No browser or external endpoint.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {localRooms} from '../server/local.mjs';
import {roomRequest} from '../server/meeting.js';
import {FriendRoom,identities} from '../src/friend-room.js';
import {blankProfile} from '../src/profile.js';
import {roomCode,sessionToken,ROOM_PATH,TIMEOUT,validSample} from '../src/room-wire.js';

// Apply the additive migration to an occupied legacy database.
const schema=name=>readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8');
{
  const old=new DatabaseSync(':memory:');
  old.exec(schema('0000_rooms'));
  old.exec("INSERT INTO room_members VALUES('room',2,'peer',700,3,'[3,0,0,0,0,0,0,0,0,0,0,0,0]')");
  old.exec(schema('0001_room_profiles'));
  const row=old.prepare('SELECT * FROM room_members').get();
  assert.equal(row.profile,null);
  assert(row.seat===2&&row.sequence===3&&validSample(JSON.parse(row.frame)));
  old.close()
}

const db=localRooms(),code=roomCode(),origin='https://campus.example',endpoint=origin+ROOM_PATH;
let now=100000;
const post=body=>roomRequest(new Request(endpoint,{method:'POST',headers:{origin},body}),db,now);
const state={mode:'walk',x:41,z:30,foot:3.552,yaw:42};
const player={forward:0,side:0};
function client(profile){
  const room=new FriendRoom({endpoint,code,read:()=>({state,player,profile})});
  room.direct=true;
  room.schedule=ms=>{room.delay=ms};
  return room
}
const sync=async room=>{
  now+=220;
  await room.sync();
  assert.equal(room.status,'live')
};
const frames=[];
function direct(room,id){
  room.connections.set(id,{open:true,last:performance.now(),close(){},
    send:text=>frames.push(JSON.parse(text))})
}
const previous=globalThis.fetch;
globalThis.document=Object.assign(new EventTarget(),{hidden:false});
globalThis.removeEventListener=()=>{};
globalThis.fetch=async(url,init)=>{
  assert.equal(url,endpoint);
  const response=await post(init.body);
  if(response.status===200){
    const {members,profiles}=await response.clone().json();
    assert(members.every(row=>row.length===4&&validSample(row[3])));
    assert(Object.keys(profiles).every(id=>members.some(m=>m[0]===id)))
  }
  return response
};
try{
  const chosen={name:'Oak 2',character:'m20'},host=client(chosen),other=client();
  await sync(host);
  assert.deepEqual(host.profile,chosen);
  direct(other,host.id);await sync(other);
  direct(host,other.id);await sync(host);
  const peer=other.peers.get(host.id);
  assert.equal(host.fast,1);
  assert.equal(peer.name,chosen.name);
  assert.equal(peer.character,'m20');
  assert.equal(host.peers.get(other.id).name,identities[1].name);
  assert.deepEqual(other.profile,blankProfile);

  // The fast channel sends only numeric poses. A stationary edit must
  // wake the room poll and bypass unchanged-pose suppression in SQLite.
  host.send();assert(host.delay>0);
  chosen.name='桨 3';chosen.character='f14';
  host.send();assert.equal(host.delay,0);
  assert(frames.length&&frames.every(validSample));
  await sync(host);await sync(other);
  assert.equal(other.peers.get(host.id),peer);
  assert.deepEqual([peer.name,peer.character],['桨 3','f14']);
  assert.deepEqual(host.profile,chosen);

  const frame=host.posted,body={code,token:host.token,frame};
  for(const profile of [null,{},[],{...chosen,extra:true},{...chosen,name:'Test\nName'},
    {...chosen,name:'A'.repeat(21)},{...chosen,character:'unknown'}]){
    assert.equal((await post(JSON.stringify({...body,profile}))).status,400)
  }
  now+=200;
  // Neither an older edit nor an omitted profile can undo a rename.
  for(const packet of [{...body,profile:blankProfile},{...body,frame:host.frame().with(1,4101)}]){
    const value=await (await post(JSON.stringify(packet))).json();
    assert.deepEqual(value.profiles[host.id],chosen)
  }
  const isolated=await (await post(JSON.stringify({...body,code:roomCode(),token:sessionToken()}))).json();
  assert.deepEqual(isolated.profiles,{});
  const snapshot=await (await post(JSON.stringify({code,token:other.token,frame:other.frame()}))).json();
  for(const profiles of [undefined,null,{[host.id]:{...chosen,extra:true}}]){
    other.links({...snapshot,profiles});
    assert.equal(peer.name,identities[0].name);
    assert.equal(peer.character,undefined);
    if(!profiles)assert.equal(other.profile,undefined)
  }
  other.links(snapshot);
  assert.equal(peer.character,'f14');

  // Only one override is needed. Sailing keeps the original 18 values.
  chosen.name='';
  state.mode='sail';
  player.sail={pose:()=>({boom:0,heel:0,rudder:0,load:0,crew:1})};
  await sync(host);await sync(other);
  assert.equal(host.posted.length,18);
  assert.equal(peer.name,identities[0].name);
  assert.equal(peer.character,'f14');
  Object.assign(chosen,blankProfile);
  await sync(host);await sync(other);
  assert.equal(peer.name,identities[0].name);
  assert.equal(peer.character,undefined);
  chosen.name='Lake';await sync(host);await sync(other);
  assert.equal(peer.name,'Lake');
  assert.equal(peer.character,undefined);
  assert.equal(db.db.prepare('SELECT count(*) n FROM room_members WHERE profile IS NOT NULL').get().n,1);
  now+=TIMEOUT+1;
  await sync(other);
  assert.equal(other.peers.size,0);
  assert.equal(db.db.prepare('SELECT count(*) n FROM room_members WHERE profile IS NOT NULL').get().n,0);
  await sync(host);await host.leave();
  assert.equal(host.profile,undefined);
  assert.equal(db.db.prepare('SELECT count(*) n FROM room_members WHERE profile IS NOT NULL').get().n,0);
  console.log('Migration, direct and stationary profiles, fallback, reset, isolation, leave and expiry passed.')
}finally{
  globalThis.fetch=previous;
  delete globalThis.document;delete globalThis.removeEventListener;
  db.close()
}
