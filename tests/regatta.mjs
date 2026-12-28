// Exercise the real chart, sail controller and timer without a renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,RAD,clamp,wrap} from '../src/geo.js';
import {Lake} from '../src/lake.js';
import {Player} from '../src/player.js';
import {lakeDepth} from '../src/mendota-depth.js';
import {sailingWater} from '../src/sailing-chart.js';
import {bearing,boatClearance,breezeFrom,closeHauled} from '../src/sailing-rules.js';
import {COURSES,Regatta} from '../src/regatta.js';

const point=(g,along,side=0)=>({mode:'sail',x:g.x+along*g.u-side*g.v,z:g.z+along*g.v+side*g.u});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const close=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' != '+y);
const single=new Regatta(),first=single.next;
for(const [along,side,extra] of [[0,0,5],[2.8,-6,5],[-2.9,5,5],[4,0,4],[-8,1,-8],[0,12,0]]){
  const {x,z}=point(first,along,side),tap=[x,z];
  single.aimThrough(tap);
  close(dist({x:tap[0],z:tap[1]},point(first,extra,side)),0)
}
for(const [state,dt] of [[point(first,0),.1],[point(first,0),100],[{...COURSES[0].start,mode:'kayak'},.1],
  [{x:NaN,z:0,mode:'sail'},.1],[COURSES[0].start,-.2],[COURSES[0].start,NaN]]){
  const r=new Regatta();
  assert.equal(r.step(state,dt),0);
  assert(r.invalid&&!r.finished&&!r.next);
  assert.equal(r.step(r.course.start,.2),0);
  assert.equal(r.elapsed,0)
}
// Move at ordinary speed. Crossing outside, clipping either buoy, sailing
// backwards, or crossing a future gate early must never advance the race.
function move(run,to){
  const {x,z}=run,n=Math.ceil(dist(run,to));
  for(let i=1;i<=n;i++)run.step({mode:'sail',x:x+(to.x-x)*i/n,z:z+(to.z-z)*i/n},.3);
  assert(!run.invalid)
}
single.step(single.course.start,33);
assert(!single.started&&single.elapsed===0);
for(const side of [-1,1]){
  for(const a of [-1,1])move(single,point(first,a,side*(first.width/2-.9)));
  assert(single.missed);
  move(single,point(first,2));
  move(single,point(single.course.gates[1],3));
  move(single,point(first,-2));
  assert(!single.missed&&single.index===0)
}
const elapsed=single.elapsed;
single.step(point(first,-2),1);
close(single.elapsed,elapsed+1);
for(const g of single.course.gates){
  move(single,point(g,-.3));
  const before=single.elapsed;
  assert.equal(single.step(point(g,.7),.3),g.number);
  close(single.splits.at(-1),before+.09)
}
assert(single.finished&&!single.next&&!single.missed&&!single.invalid);
assert.equal(single.step(single.course.start,.1),0);
close(single.elapsed,single.splits.at(-1));
assert(!single.invalid);

const load=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=load('height');
const world=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2));
const light={solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}};
const frame=[.014,.049,.076,.217,.011,.38,.054,.006,.029];
let races=0,checks=0,gap=Infinity,depth=Infinity;
const times={};
for(const summer of [false,true]){
  world.setPiers(summer);
  const lake=new Lake(new T.Scene(),world,light);
  world.moorings=lake.moored;world.sailFleet=lake.fleet;
  const chart=sailingWater(world),camera={position:{x:-80,z:-200}};
  const marks=COURSES.flatMap(c=>c.gates.flatMap(g=>[g.left,g.right]));
  // Sample a complete orbit of each nearby ambient sailboat.
  for(let t=0;t<220;t+=.5){
    lake.update(t,camera);
    for(const {open,boat,L} of lake.fleet)if(open&&boat.visible)
      for(const p of marks)gap=Math.min(gap,dist(p,boat.position)-.51*L)
  }
  assert(gap>5);
  for(const c of COURSES){
    let prev=c.start,length=0;
    for(const g of c.gates){
      close(dist(g.left,g.right),g.width);
      close(dist(g.left,point(g,0,-g.width/2)),0);
      close(dist(g.right,point(g,0,g.width/2)),0);
      // Allow the full 4.5 degree shift of the simulated lake breeze.
      assert(Math.abs(wrap(g.yaw*RAD-breezeFrom))>closeHauled+4.5*RAD);
      const d=dist(prev,g);
      length+=d;prev=g;
      for(let t=-d;t<=4;t+=1.5)for(let side=-g.width/2-1;side<=g.width/2+1;side++){
        const {x,z}=point(g,t,side);
        assert(!chart.collideWater(x,z,boatClearance));
        depth=Math.min(depth,lakeDepth(world,x,z));checks++
      }
      for(let t=0;t<=35;t++){
        const {x,z}=point(g,t);
        assert(!chart.collideWater(x,z,boatClearance))
      }
    }
    close(c.distance,length);
    // Tap on the line itself. A new tap after each crossing should
    // complete a whole course, including turns through the wind.
    {
      const s={mode:'sail'},run=new Regatta(c);
      const p=new Player(world,s,{},message=>assert.fail(message));
      assert(p.relocate(c.start));
      let gate=null;
      for(let i=0;i<4000&&!run.finished;i++){
        if(gate!==run.next){
          gate=run.next;
          p.goal=[gate.x,gate.z];run.aimThrough(p.goal)
        }
        p.tick(.1);run.step(s,.1);
        assert(!run.invalid)
      }
      assert(run.finished,c.id+' stalled before gate '+run.next?.number)
    }
    for(const [wind,period,touch] of [[0,.1],[12,.2],[81,.31],[515,.27],[45,.37,true]]){
      const s={mode:'sail'},run=new Regatta(c);
      const p=new Player(world,s,{},message=>assert.fail(message));
      p.sail.time=wind;
      assert(p.relocate(c.start));
      close(dist(s,c.start),0);close(s.yaw,c.start.yaw);
      // One press of W, then pulse A/D every few tenths of a second.
      // Also try hiking out with touch controls and crossing off-center.
      let i=0,next=0;
      while(!run.finished&&run.elapsed<300){
        const g=run.next;
        if(run.elapsed>=next){
          const aim=point(g,5,touch?(g.number%2?2.4:-2.4):0);
          const err=wrap(bearing(aim.x-s.x,aim.z-s.z)-s.yaw*RAD);
          if(touch){
            p.pad[0]=Math.abs(err)>5*RAD?clamp(err/(23*RAD),-1,1):0;
            p.pad[1]=i?0:.8;p.stickBoost=true
          }else{
            p.keys.clear();if(!i)p.keys.add('KeyW');
            if(Math.abs(err)>5*RAD)p.keys.add(err<0?'KeyA':'KeyD')
          }
          next=run.elapsed+period
        }
        const dt=frame[i++%frame.length];
        p.tick(dt);
        const line=run.step(s,dt);
        assert(!run.invalid&&!p.sail.pilot&&!p.goal&&i<10000);
        if(line){assert.equal(line,g.number);assert(dist(s,g)<g.width/2-2)}
      }
      assert(run.finished&&run.index===c.gates.length);
      assert(run.splits.every((n,i)=>n>(run.splits[i-1]||0)));
      assert(c.id==='terrace'?run.elapsed>60&&run.elapsed<120:run.elapsed>160&&run.elapsed<260);
      (times[c.id]??=[]).push(+run.elapsed.toFixed(2));races++
    }
  }
  lake.dispose()
}
assert(depth>2);
console.log({races,times,checks,depth:+depth.toFixed(2),trafficGap:+gap.toFixed(2)});
