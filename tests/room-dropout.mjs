// The real room client and Friends panel against the real room service, in Node.
// Time, the network and WebRTC are stand-ins, so an outage of half a minute
// passes in a moment.
import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {registerHooks} from 'node:module';
import {localRooms} from '../server/local.mjs';
import {roomRequest} from '../server/meeting.js';
import {FriendRoom} from '../src/friend-room.js';
import {roomCode,sample,sessionToken,ROOM_PATH} from '../src/room-wire.js';

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  if(url.endsWith('/src/interface.js'))return {format:'module',source:'export const icon=()=>"",worldPrivacy=""',shortCircuit:true};
  return next(url,context)
}});
const {Friends}=await import('../src/room-ui.js');
hooks.deregister();

const origin='https://campus.example',endpoint=origin+ROOM_PATH,db=localRooms();
const turn=setImmediate,clients=[],timers=new Map();
let now=1000,count=0;
globalThis.performance={now:()=>now};
globalThis.setTimeout=(fn,ms=0)=>{timers.set(++count,{at:now+ms,fn});return count};
globalThis.setInterval=(fn,ms)=>{timers.set(++count,{at:now+ms,fn,ms});return count};
globalThis.clearTimeout=globalThis.clearInterval=id=>timers.delete(id);
globalThis.location=new URL('file:///game.html');
globalThis.addEventListener=globalThis.removeEventListener=()=>{};
const node=()=>({style:{setProperty(key,value){this[key]=value}},classList:{toggle(){}},dataset:{},
  addEventListener(){},append(){},setAttribute(){},removeAttribute(){},remove(){this.gone=true},querySelector:node});
globalThis.document=Object.assign(new EventTarget(),{hidden:false,querySelector:node,getElementById:node,createElement:node});
globalThis.fetch=async(url,{body,signal})=>{
  const data=JSON.parse(body),who=clients.find(c=>c.room.token===data.token);
  who?.posts.push(now);
  if(who?.offline)throw TypeError('Failed to fetch');
  // On a weak signal nothing answers until packets flow again.
  while(who?.weak){
    if(signal.aborted)throw signal.reason;
    await new Promise(turn)
  }
  return roomRequest(new Request(url,{method:'POST',headers:{origin},body}),db,1e6+now)
};
// WebRTC with data only. On a cut path nothing arrives and a goodbye gets lost.
// ICE notices after 5 s and gives up after 20 s, but as in Chrome the channel
// still reads as open.
const ends=[];
let cut=false;
class End{
  iceGatheringState='complete';signalingState='stable';heard=now;
  name=ends.push(this)-1;
  get path(){return !cut&&this.up&&!this.closed&&!this.to.closed}
  get iceConnectionState(){
    const silent=now-this.heard;
    return !this.up?'new':silent>20000?'failed':silent>5000?'disconnected':'connected'
  }
  createDataChannel(label){
    return this.channel={label,readyState:'connecting',bufferedAmount:0,close(){this.readyState='closed'},
      send:data=>{if(this.path)this.to.channel.onmessage?.({data})}}
  }
  describe(type){return {type,sdp:`v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=mid:${this.name}\r\n`}}
  async createOffer(){return this.describe('offer')}
  async createAnswer(){return this.describe('answer')}
  async setLocalDescription(d){this.localDescription=d;this.signalingState=d.type==='offer'?'have-local-offer':'stable'}
  async setRemoteDescription({type,sdp}){
    this.to=ends[sdp.match(/mid:(\d+)/)[1]];
    this.signalingState=type==='offer'?'have-remote-offer':'stable'
  }
  close(){
    if(this.path)this.to.channel.close();
    this.closed=true
  }
  tick(){
    if(this.path&&now-this.heard<20000)this.heard=now;
    if(cut||this.up||this.closed||!this.channel||!this.to||this.to.closed||this.signalingState!=='stable')return;
    const {to}=this;
    to.createDataChannel(this.channel.label);
    for(const end of [this,to]){end.up=true;end.heard=now;end.channel.readyState='open'}
    to.ondatachannel({channel:to.channel})
  }
}
globalThis.RTCPeerConnection=End;
async function run(ms,done){
  const end=now+ms;
  for(;;){
    do await new Promise(turn);while(clients.some(c=>c.room.pending&&!c.weak));
    if(done?.())return true;
    let id,next;
    for(const [key,t] of timers)if(t.at<=end&&(!next||t.at<next.at))id=key,next=t;
    if(!next){now=end;return done?.()}
    now=Math.max(now,next.at);
    for(const e of ends)e.tick();
    if(next.ms)next.at+=next.ms;else timers.delete(id);
    next.fn()
  }
}
function join(code,x,{direct=false,name=''}={}){
  const state={x,z:30,foot:3.55,yaw:0,mode:'walk'},player={forward:0,side:0};
  const me={posts:[],words:[],notes:[],met:[],view:'game',profile:{name,character:''},state,player};
  const read=()=>({state,player,profile:me.profile,paused:me.view!=='game',dance:me.dance});
  const ui=me.ui=new Friends({game:{state,player,world:{}},read,atlas:{setPeers(list){me.pins=list}},
    view:()=>me.view,toast:text=>me.words.push(text)});
  ui.panel.open=false;ui.panel.dataset.name='friends';ui.refresh=()=>{};
  ui.note=text=>me.notes.push(text);ui.meet=async id=>{ui.waiting=null;me.met.push(id)};
  me.room=ui.room=new FriendRoom({code,endpoint,direct,iceServers:[],read,change:r=>ui.changed(r)});
  clients.push(me);me.room.start();
  return me
}
const friend=(me,other)=>me.ui.records.get(other.room.id);
const said=me=>me.words.splice(0);
const lost='Connection lost · Reconnecting…';
function clear(){
  for(const c of clients.splice(0))c.room.end('left');
  timers.clear()
}
async function party(names,direct){
  clear();
  const code=roomCode(),all=[];
  for(const [i,name] of names.entries()){all.push(join(code,40+i,{name,direct}));await run(400)}
  await run(2000);
  for(const c of all){assert.equal(c.room.peers.size,names.length-1);said(c)}
  return all
}
const back=me=>run(12000,()=>me.room.status==='live'&&me.room.peers.size>0);
const drop=me=>{me.offline=true;return run(12000,()=>!me.room.peers.size)};
const show=on=>{document.hidden=!on;document.dispatchEvent(new Event('visibilitychange'))};

{
  // One short failure is not worth a word. Five seconds hide the friends.
  const [a,b]=await party(['','']);
  a.offline=true;await run(1000);a.offline=false;await back(a);
  assert.deepEqual(said(a),[]);
  const {label}=friend(a,b);
  label.hidden=false;a.offline=true;await run(5000);
  assert.equal(a.room.peers.size,0);
  const [hidden,pins]=[label.hidden,a.pins.length];
  a.offline=false;assert(await back(a));await run(15000);
  assert.deepEqual(said(a),[lost]);
  assert.deepEqual(said(b),[],'the other side noticed nothing');
  assert(hidden&&!pins,'name label or map pin of a friend out of reach');
  assert.equal(friend(a,b).label,label);

  // A wave during a short dropout still arrives. After a long one it is old news.
  a.offline=true;await run(2000);b.room.wave();await run(2000);a.offline=false;await back(a);
  assert.deepEqual(said(a),[lost,'Blue Jay waved']);
  a.offline=true;await run(2000);b.room.wave();await run(60000);a.offline=false;await back(a);await run(1000);
  assert.deepEqual(said(a),[lost]);
  b.room.wave();await run(1000);
  assert.deepEqual(said(a),['Blue Jay waved']);
  await run(12000);

  // A friend who really left is announced as soon as the room is back.
  a.offline=true;await run(4000);b.ui.leave();await run(1000);a.offline=false;
  await run(12000,()=>a.room.status==='live');
  assert.deepEqual(said(a),[lost,'Blue Jay left']);
  assert(label.gone&&!a.ui.records.size)
}
{
  // Two friends can share a nickname. One of them leaves.
  const [a,,c]=await party(['','Sam','Sam']);
  a.offline=true;await run(4000);c.ui.leave();a.offline=false;await back(a);
  assert.deepEqual(said(a),[lost,'Sam left'])
}
{
  // A menu, the map, photo mode or another tab hides the message. Say it on the way back.
  const [a,b]=await party(['','']);
  for(const view of ['pause','map','photo','another tab']){
    const away=on=>{show(!on||view!=='another tab');a.view=on&&!document.hidden?view:'game'};
    away(true);assert(await drop(a));
    assert.deepEqual(said(a),[]);
    away(false);a.ui.frame();assert.deepEqual(said(a),[lost]);
    a.ui.frame();await run(4000);assert.deepEqual(said(a),[]);
    a.offline=false;assert(await back(a));
    away(true);assert(await drop(a));a.offline=false;assert(await back(a));
    away(false);await run(2000);
    assert.deepEqual(said(a),[],'no need to mention an outage that is over')
  }

  // A waiting Meet survives, and an invitation to dance goes with the friend.
  a.ui.panel.open=true;a.ui.waiting={id:b.room.id,until:now+6500};
  assert(await drop(a));assert(a.ui.waiting);
  a.offline=false;await back(a);
  assert.deepEqual([a.met,a.notes],[[b.room.id],[]]);
  a.offline=true;a.ui.waiting={id:b.room.id,until:now+6500};await run(16000);
  assert(!a.ui.waiting);assert.deepEqual(a.notes.splice(0),['Still waiting for a location. Try Meet again.']);
  a.offline=false;await back(a);a.ui.panel.open=false;
  b.dance={kind:'groove',started:now};b.room.gesture();await run(700);
  assert.equal(a.ui.gestures.reply,'groove');
  assert(await drop(a));
  assert.equal(a.ui.gestures.reply,null);
  a.offline=false;await back(a);said(a);

  // Leave while offline. Nothing more is said, and a new room starts afresh.
  assert(await drop(a));assert.deepEqual(said(a),[lost]);
  a.ui.leave();await run(20000);
  assert.deepEqual(said(a),[]);assert.equal(a.ui.records.size,0)
}
{
  // The room gives the seats away after 30 s. Friends return one by one, in
  // other seats, under another nickname or after a reload. Only Mallard left.
  const [a,b,c,d]=await party(['','Bo','','Dee']);
  const {label}=friend(a,b),before=label.style['--friend'];
  for(const p of [a,b,c,d])p.offline=true;
  await run(20000);c.ui.leave();d.ui.leave();b.profile={name:'Bea',character:''};
  await run(14000);
  const e=join(a.room.code,44,{name:'Dee'});await run(300);
  a.offline=false;assert(await back(a));
  assert(!a.room.peers.has(b.room.id));
  await run(1000);b.offline=false;assert(await run(9000,()=>a.room.peers.has(b.room.id)));
  assert.equal(friend(a,b).label,label);
  assert.equal(label.textContent,'Bea');
  assert.notEqual(label.style['--friend'],before,'color of the new seat');
  assert.deepEqual(said(a),[lost,'Dee joined']);
  await run(9000);
  assert.deepEqual(said(a),['Mallard left']);
  e.ui.leave();await run(3000);
  assert.deepEqual(said(a),['Dee left'])
}
{
  // A hidden tab asks every 7 s. On the way back friends must move at once, also
  // with a menu open, and switching to and fro must not flood the room.
  clear();
  const code=roomCode(),token=sessionToken(),me=join(code,40);
  let seq=0;
  const step=async()=>{
    const frame=sample(++seq,{x:40+seq,z:30,foot:3.55,yaw:0,mode:'walk'},{forward:0,side:0},0,0,false,false);
    const response=await fetch(endpoint,{method:'POST',body:JSON.stringify({code,token,frame})});
    assert.equal(response.status,200)
  };
  await step();await run(2000);
  const at=()=>[...me.room.peers.values()][0].motion.samples.at(-1).x;
  for(const view of ['game','pause','map','photo']){
    me.view=view;await run(1500);
    show(false);await run(15000);
    await step();
    me.posts.length=0;show(true);await run(200);
    assert.equal(at(),40+seq,view+': friends stand still after a return to the tab');
    assert.equal(me.posts.length,1)
  }
  for(const offline of [false,true]){
    me.offline=offline;me.posts.length=0;
    for(let i=0;i<300;i++){show(i%2>0);await run(20)}
    const gaps=me.posts.slice(1).map((t,i)=>t-me.posts[i]);
    assert(gaps.length>5&&Math.min(...gaps)>=160,'requests '+Math.min(...gaps)+' ms apart')
  }
  me.offline=false;await run(9000);
  assert.equal(getEventListeners(document,'visibilitychange').length,1);
  me.ui.leave();
  assert.equal(getEventListeners(document,'visibilitychange').length,0,'a closed room still listens')
}
{
  // The direct link returns whoever lost the network, or both.
  const all=await party(['',''],true);
  const [leader,follower]=all.sort((a,b)=>a.room.id<b.room.id?-1:1);
  const link=c=>[...c.room.connections.values()][0];
  const direct=()=>all.every(c=>c.room.status==='live'&&c.room.fast===1);
  // Walk, so that every sample has something new to say.
  const walk=setInterval(()=>{for(const c of all){c.state.x+=.05;c.player.forward=1}},100);
  for(const lost of [[leader],[follower],all]){
    assert(await run(20000,direct));await run(20000);
    cut=true;for(const c of lost)c.offline=true;
    await run(5000);
    cut=false;for(const c of lost)c.offline=false;
    assert(await run(9000,direct),(lost.length>1?'both':lost[0]===leader?'leader':'follower')+' lost the network for 5 s: no direct link 9 s later')
  }
  // A weak signal heals by itself, also with a friend on an older page. Leave it alone.
  await run(20000);
  const pcs=all.map(c=>link(c).pc);
  cut=true;for(const c of all)c.weak=true;
  await run(8000);
  assert.equal(pcs[0].iceConnectionState,'disconnected');
  cut=false;for(const c of all)c.weak=false;
  assert(await run(2500,direct));
  assert.deepEqual(all.map(c=>link(c).pc===pcs[all.indexOf(c)]),[true,true],'a link that heals was replaced');
  clearInterval(walk)
}
clear();
console.log('Dropouts of 1, 5 and 34 s, real leaves, menus, Meet, invitations, leaving offline, tab returns and direct links passed.');
