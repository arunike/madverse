// The public campus has no room code or peer connections. One socket owns
// one temporary identity. The server picks the visible set on every tick.
import {identities} from './friend-room.js';
import {FriendMotion} from './room-motion.js';
import {sample,validSample,WAVES} from './room-wire.js';

export const WORLD_NEARBY=100;
export const CHAT_LIMIT=160;
function validChat(text){
  return typeof text==='string'&&text.trim()&&Array.from(text).length<=CHAT_LIMIT&&
    !/[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(text)
}
// Allow 210 bytes per pose plus ID, delimiters and header.
const snapshotLimit=128+WORLD_NEARBY*232;
export function worldEndpoint(location){
  const host=import.meta.env?.VITE_WORLD_URL;
  if(!host||location.protocol==='file:')return null;
  try{
    const url=new URL('/api/world/v1',host);
    if(url.protocol==='https:')url.protocol='wss:';
    if(url.protocol==='http:')url.protocol='ws:';
    if(url.protocol==='wss:'||url.protocol==='ws:'&&location.protocol==='http:')return url.href
  }catch{}
  return null
}
// A title screen check must never reserve a seat or send a player pose.
export async function worldAvailable(endpoint){
  const url=new URL('/healthz',endpoint);
  url.protocol=url.protocol==='wss:'?'https:':'http:';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4000);
  try{
    const response=await fetch(url,{signal:controller.signal,cache:'no-store',
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    return response.status===204
  }catch{return false}
  finally{clearTimeout(timer)}
}
export function worldIdentity(seat){
  if(!seat)return;
  const bird=identities[seat%identities.length];
  return {...bird,name:bird.name+' '+seat}
}
const positive=n=>Number.isSafeInteger(n)&&n>0;
function validSnapshot({self,online,nearby}){
  if(!positive(self)||!positive(online)||!Array.isArray(nearby)||
    nearby.length>WORLD_NEARBY||nearby.length>=online)return false;
  const seen=new Set([self]);
  for(const row of nearby){
    if(!Array.isArray(row)||row.length!==2||!positive(row[0])||seen.has(row[0])||
      !validSample(row[1])||row[1][11])return false;
    seen.add(row[0])
  }
  return true
}

export class World{
  public=true;
  status='joining';
  peers=new Map();
  attempts=0;
  greeting=0;
  seq=0;
  constructor({endpoint,read,change}){
    Object.assign(this,{endpoint,read,change});
    this.onHide=()=>this.leave()
  }
  start(){
    if(this.started||this.closed)return;
    this.started=true;
    addEventListener('pagehide',this.onHide);
    this.connect()
  }
  connect(){
    let ws;
    try{ws=this.socket=new WebSocket(this.endpoint)}
    catch{this.retry();return}
    this.previous=null;
    this.received=performance.now();
    ws.onopen=()=>this.send();
    ws.onmessage=event=>{
      let data;
      try{
        if(typeof event.data!=='string'||event.data.length>snapshotLimit)return this.retry();
        data=JSON.parse(event.data);
        if(data.chat!==undefined||data.chatError!==undefined){
          if(!(positive(data.from)&&validChat(data.chat))&&!['rate','invalid'].includes(data.chatError))return this.retry()
        }else if(!validSnapshot(data))return this.retry()
      }catch{this.retry();return}
      if(data.chat!==undefined||data.chatError!==undefined)this.onChat?.(data);
      else this.receive(data)
    };
    ws.onclose=e=>e.code===1013?this.leave('full'):this.retry();
    this.clock=setInterval(()=>{
      if(performance.now()-this.received>(this.status==='joining'?6000:15000))this.retry();
      else this.send()
    },100)
  }
  chat(text){
    if(this.status!=='live'||!validChat(text)||this.socket?.readyState!==WebSocket.OPEN||
      this.socket.bufferedAmount>1024)return false;
    this.socket.send(JSON.stringify({chat:text.trim()}));
    return true
  }
  wave(){
    this.greeting=(this.greeting+1)%WAVES;
    this.send()
  }
  send(){
    const ws=this.socket;
    if(ws?.readyState!==WebSocket.OPEN||ws.bufferedAmount>1024)return;
    const {state,player,interior,paused,fishing,character}=this.read();
    const frame=sample(++this.seq,state,player,interior,this.greeting,paused||document.hidden,false,fishing,character);
    if(!validSample(frame))return;
    const now=performance.now();
    if(this.previous&&now-this.lastSend<4000&&frame.length===this.previous.length&&
      frame.every((n,i)=>!i||n===this.previous[i]))return;
    ws.send(JSON.stringify(frame));
    this.previous=frame;this.lastSend=now
  }
  receive({self,online,nearby}){
    const now=this.received=performance.now();
    this.id=String(self);this.seat=self;this.online=online;
    this.status='live';this.attempts=0;
    const next=new Map();
    for(const [seat,frame] of nearby){
      const id=String(seat);
      const peer=this.peers.get(id)??{id,seat,...worldIdentity(seat),motion:new FriendMotion()};
      peer.motion.receive(frame,now,true);
      peer.age=now-peer.motion.samples.at(-1).at;
      next.set(id,peer)
    }
    this.peers=next;
    this.change(this)
  }
  disconnect(){
    clearInterval(this.clock);clearTimeout(this.timer);
    const ws=this.socket;
    if(ws){
      ws.onopen=ws.onmessage=ws.onclose=null;
      ws.close();this.socket=null
    }
    this.peers.clear();
    this.id=this.seat=undefined
  }
  retry(){
    // Only reconnect an established session. The first attempt can fail
    // even after a successful health check if a proxy blocks upgrades.
    if(this.status==='joining')return this.leave('unavailable');
    this.disconnect();
    this.status='reconnecting';
    const delay=Math.min(8000,500*2**Math.min(4,this.attempts++));
    this.timer=setTimeout(()=>this.connect(),delay*(1+Math.random()*.25));
    this.change(this)
  }
  leave(status='left'){
    if(this.closed)return;
    this.closed=true;this.status=status;
    removeEventListener('pagehide',this.onHide);
    this.disconnect();this.change(this)
  }
}
