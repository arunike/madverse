import {FLAMINGOS} from './flamingo-trail.js';

const prefix='madverse.flock.v1.';
export const flockReach=3.2;
export const fromBird=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const onLand=mode=>mode==='walk'||mode==='bike'||mode==='recumbent'||mode==='hotdog';

// One independent, write-once check per bird. A second tab finding a
// different bird or returning via Back can't roll progress backwards.
export class FlamingoHunt{
  found=new Set();
  saved=true;
  revealed=false;
  constructor(replay=false){
    this.replay=replay;
    this.sync()
  }
  get complete(){return this.found.size===FLAMINGOS.length}
  get current(){return FLAMINGOS.find(b=>!this.found.has(b.id))??null}
  get count(){return this.found.size}
  get remaining(){return FLAMINGOS.length-this.count}
  sync(){
    if(this.replay)return;
    const previous=this.current;
    try{
      for(const bird of FLAMINGOS){
        if(localStorage.getItem(prefix+bird.id)==='1')this.found.add(bird.id)
      }
    }catch{this.saved=false}
    if(this.current!==previous)this.revealed=false
  }
  near(state){
    if(!onLand(state.mode))return null;
    return FLAMINGOS.find(b=>!this.found.has(b.id)&&fromBird(state,b)<=flockReach)??null
  }
  claim(state){
    this.sync();
    const b=this.near(state);
    if(!b)return null;
    if(this.current===b)this.revealed=false;
    this.found.add(b.id);
    if(!this.replay){
      try{localStorage.setItem(prefix+b.id,'1')}
      catch{this.saved=false}
    }
    return b
  }
}
