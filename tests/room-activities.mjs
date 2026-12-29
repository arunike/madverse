// In-memory SQLite room and two real FriendRoom clients on an in-page
// data channel. No browser, live endpoint or external STUN requests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {localRooms} from '../server/local.mjs';
import {roomRequest} from '../server/meeting.js';
import {FriendRoom} from '../src/friend-room.js';
import {roomCode,ROOM_PATH,TIMEOUT,validSample} from '../src/room-wire.js';
import {danceMs} from '../src/presence.js';

const schema=name=>readFileSync(new URL('../drizzle/'+name+'.sql',import.meta.url),'utf8');
{
  const old=new DatabaseSync(':memory:');
  old.exec(schema('0000_rooms'));old.exec(schema('0001_room_profiles'));
  old.exec(`INSERT INTO room_members VALUES('room',2,'peer',700,3,'[3,0,0,0,0,0,0,0,0,0,0,0,0]',
    '{"name":"Ada","character":""}')`);
  old.exec(schema('0002_room_activities'));
  const row=old.prepare('SELECT * FROM room_members').get();
  assert.equal(row.activity,0);assert.equal(row.dance_until,null);
  assert(row.seat===2&&row.sequence===3&&validSample(JSON.parse(row.frame)));
  assert.equal(JSON.parse(row.profile).name,'Ada');old.close()
}

const db=localRooms(),code=roomCode(),origin='https://campus.example',endpoint=origin+ROOM_PATH;
let now=100000,lastBody,lastSnapshot,legacy=false;
const post=body=>roomRequest(new Request(endpoint,{method:'POST',headers:{origin},body:JSON.stringify(body)}),db,now);
const clock=globalThis.performance,previous=globalThis.fetch;
globalThis.performance={now:()=>now};
globalThis.document=Object.assign(new EventTarget(),{hidden:false});
globalThis.removeEventListener=()=>{};
globalThis.fetch=async(url,init)=>{
  assert.equal(url,endpoint);
  lastBody=JSON.parse(init.body);
  const response=await post(legacy?{...lastBody,activity:undefined}:lastBody);
  if(response.ok&&response.status===200){
    lastSnapshot=await response.clone().json();
    const {members,activities}=lastSnapshot;
    assert(members.every(row=>row.length===4&&validSample(row[3])));
    assert(Object.keys(activities).every(id=>members.some(m=>m[0]===id)));
    if(legacy)return Response.json({...lastSnapshot,activities:undefined})
  }
  return response
};
function client(){
  const data={state:{x:41,z:30,foot:3.552,yaw:42,mode:'walk'},player:{forward:0,side:0}};
  const room=new FriendRoom({endpoint,code,iceServers:[],read:()=>data});
  room.direct=true;room.schedule=ms=>{room.delay=ms};
  return room
}
async function sync(room){
  now+=220;await room.sync();assert.equal(room.status,'live');
  return lastSnapshot
}
const host=client(),guest=client();
try{
  await sync(host);
  assert.deepEqual(lastSnapshot.activities,{});
  const old=await sync(guest);await sync(host);
  const peer=guest.peers.get(host.id),input=host.read();
  const from=host.connections.get(guest.id),to=guest.connections.get(host.id);
  const messages=[];
  let drop=false;
  const channel={label:'poses-v1',readyState:'open',bufferedAmount:0,send(){},close(){}};
  to.accept(to.pc,{...channel});
  from.accept(from.pc,{...channel,send(data){
    const value=JSON.parse(data);
    if(Array.isArray(value))assert(validSample(value));else messages.push(value);
    if(!drop||Array.isArray(value))to.channel.onmessage({data})
  }});
  host.send();assert(host.delay>0);
  // A hold and clear both fit between two HTTP requests. Repair the
  // dropped clear without waiting for a pose change or six-second refresh.
  input.snack={kind:'corn',bite:0};host.send();
  drop=true;input.snack=undefined;host.send();drop=false;
  assert(peer.snack);
  await sync(host);await sync(guest);assert.equal(peer.snack,undefined);
  messages.length=0;

  input.snack={kind:'beer',bite:0};
  host.send();assert.equal(host.delay,0);
  assert.deepEqual(peer.snack,input.snack);
  host.send();host.send();assert.equal(messages.length,1);
  guest.links(old);assert.deepEqual(peer.snack,input.snack,'late poll cannot undo the direct item');
  await sync(host);assert.equal(lastBody.activity,1025);
  const one=await sync(guest);
  assert.equal(guest.fast,1);
  const stored=()=>db.db.prepare('SELECT * FROM room_members WHERE peer=?').get(host.id);
  const seat=stored();
  await sync(host);assert(!('activity' in lastBody));
  assert.equal(stored().touched,seat.touched,'unchanged activity does not touch the seat');
  input.snack.bite++;drop=true;host.send();
  assert.equal(peer.snack.bite,0);
  await sync(host);assert.equal(lastBody.activity,1026);
  await sync(guest);assert.deepEqual(peer.snack,input.snack,'a lost sideband update heals on poll');
  guest.links(one);assert.equal(peer.snack.bite,1);
  drop=false;input.snack=undefined;host.send();
  assert.equal(peer.snack,undefined);
  // A pre-activity worker can acknowledge the pose without the reset.
  legacy=true;input.state.x+=.1;await sync(host);legacy=false;
  await sync(host);assert.equal(lastBody.activity,0);
  await sync(guest);assert.deepEqual(lastSnapshot.activities,{});

  // A portrait can take longer to draw than a dance on a software GPU.
  // Start the write on the click and coalesce a stop while it is pending.
  // The guest replied 12 ms after an ordinary poll.
  await sync(host);now+=12;
  input.dance={kind:'step',started:now};
  const sent=host.gesture();
  assert(host.pending&&lastBody.activity>3072,'missed the first write before rendering');
  input.dance=undefined;host.gesture();
  await sent;
  assert.equal(host.delay,0,'stop queued behind a stale gesture');
  host.gesture();assert(!host.pending,'minimum request interval');
  await sync(host);await sync(guest);assert.equal(peer.dance,undefined);
  input.dance={kind:'twist',started:now};
  host.send();
  const first=peer.dance;
  assert.deepEqual(first,input.dance);
  await sync(host);
  const dance=lastBody.activity,until=stored().dance_until;
  const snapshot=await sync(guest);assert.equal(peer.dance,first);
  // Duplicate gesture and an unrelated profile change cannot extend a dance.
  const credentials={code,token:host.token};
  now+=220;
  const result=await post({...credentials,frame:host.frame(),activity:dance,profile:{name:'Ada',character:''}});
  assert.equal(result.status,200);
  assert.equal(stored().dance_until,until);
  for(const activity of [-1,65536,52225,0.1,'1',null,[],{}]){
    assert.equal((await post({...credentials,activity,frame:host.frame()})).status,400)
  }
  now=first.started+danceMs;guest.send();assert.equal(peer.dance,undefined);
  guest.links(snapshot);assert.equal(peer.dance,undefined);
  now=until;await sync(guest);assert.deepEqual(lastSnapshot.activities,{});
  assert.equal(peer.dance,undefined);
  assert.equal(peer.name,'Ada');
  // If a background tab wakes up after a complete token cycle, a new
  // gesture may reuse the same code. Its old deadline must not suppress it.
  now=first.started+16384;
  const repeated=await (await post({...credentials,frame:host.frame(),activity:dance})).json();
  assert.equal(repeated.activities[host.id],dance);
  assert.equal(stored().dance_until,now+danceMs);
  await sync(guest);assert.equal(peer.dance.kind,'twist');
  input.dance={kind:'step',started:now};host.send();assert.equal(peer.dance.kind,'step');
  await sync(host);assert(stored().activity>3072);
  // A moving pose clears a dance even if the explicit clear was lost.
  drop=true;input.player.forward=1;host.send();assert.equal(peer.dance,undefined);
  now+=220;
  const moved=await (await post({...credentials,frame:host.frame()})).json();
  assert.deepEqual(moved.activities,{});
  const send=value=>to.channel.onmessage({data:JSON.stringify(value)});
  send({seq:host.seq-1,activity:dance});assert.equal(peer.dance,undefined);
  send({seq:host.seq,activity:65536});send({seq:host.seq,activity:1,extra:2});
  assert.equal(peer.snack,undefined);
  input.dance=undefined;input.snack={kind:'pizza',bite:255};
  await sync(host);await sync(guest);assert.deepEqual(peer.snack,input.snack);
  input.state.mode='bike';await sync(host);await sync(guest);assert.equal(peer.snack,undefined);
  const previousSnapshot=lastSnapshot;
  guest.links({...previousSnapshot,activities:undefined});
  guest.read().snack={kind:'coffee',bite:2};guest.send();
  await sync(guest);assert(!('activity' in lastBody),'old service fallback');
  input.state.mode='walk';await sync(host);assert.equal(stored().activity,3072);
  now+=TIMEOUT+1;
  await sync(guest);assert.equal(guest.peers.size,0);assert.equal(stored(),undefined);
  await sync(host);await host.leave();assert.equal(stored(),undefined);
  console.log('Room migration, held items, bites, timing, movement, direct delivery, fallback and expiry passed.')
}finally{
  host.end('left');guest.end('left');
  globalThis.fetch=previous;globalThis.performance=clock;
  delete globalThis.document;delete globalThis.removeEventListener;db.close()
}
