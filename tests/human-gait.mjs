// At 120 Hz, track the same piece of rubber across each stance. Comparing
// the ankle or averaging the entire sole hides sliding during heel/toe roll.
import assert from 'node:assert/strict';
import * as T from 'three';
import {People,lanePoint} from '../src/people.js';

const dt=1/120,sun=new T.Vector3(.76,.715,.114).normalize();
const camera=new T.PerspectiveCamera(65,1.65,.073,10000);
const world={walls:[],street:{near:()=>[]},collide:()=>false};
const people=new People(new T.Scene(),world,{u:{},sun});
const V=T.Vector3;
const point=(actor,key,x=0,y=0,z=0)=>new V(x,y,z)
  .applyMatrix4(actor.matrices[key]).applyMatrix4(actor.mesh.matrix);
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const norm=v=>Number(v.toFixed(4));
function measure(grade,crossfall,kink) {
  const a=grade,b=crossfall;
  world.floor=(x,z)=>a*(z-50)+b*(x+72);
  const line=[{x:-72,z:0,s:0},{x:-72,z:50,s:50},
    {x:-72+50*Math.sin(kink),z:50+50*Math.cos(kink),s:100}];
  const path={line,length:100};
  people.routes=[path];people.lastX=-72;people.lastZ=50;
  let samples=0,planted=0,deepest=0,highest=0,slip=0,total=0,
    stretch=0,width=0,steps=0,bounce=0,jerk=0,knee=0,air=0;
  for(let i=0;i<8;i++) {
    const speed=i%2===0?1.388:1.23;
    const agent={ride:false,style:i,seed:106007+i*317,scale:.94+.016*i,
      start:50-speed*1.3,lane:.51,speed};
    path.agents=[agent];
    const prior={};
    let checkedGrip=false;
    let previous,rate;
    for(let j=0;j<326;j++){
      const t=j*dt,{x,z,dx,dz}=lanePoint(path,agent,agent.start+t*speed);
      camera.position.set(x+dz*4,world.floor(x,z)+1.63,z-dx*4);
      camera.lookAt(x,world.floor(x,z)+.84,z);
      people.update(camera,t,dt,2);
      const actor=people.active.get(agent);
      assert.ok(actor?.mesh.visible);
      assert.ok(length(actor.mesh.position,{x,z})<1e-6,'changed center path');
      if(actor.walk.grip&&!checkedGrip){
        const k=actor.walk.grip;
        const arm=k>0?'rfore':'lfore',hand=k>0?'rear':'front';
        const wrist=point(actor,arm,0,.279);
        assert.ok(wrist.distanceTo(point(actor,hand,0,.279))<.001,'wrist detached');
        const palm=point(actor,hand,0,.329);
        assert.ok(palm.distanceTo(point(actor,'body',k*.123,.425,.144))<.085,'strap hand');
        checkedGrip=true
      }
      for(const key of ['larm','lfore','rarm','rfore']){
        const axis=new V().setFromMatrixColumn(actor.matrices[key],1);
        assert.ok(Math.abs(axis.length()-1)<.001,'arm stretched while reaching');
      }
      const y=point(actor,'head',0,.113).y-actor.mesh.position.y;
      if(previous!=null){
        const v=(y-previous)/dt;
        bounce=Math.max(bounce,Math.abs(v));
        if(rate!=null)jerk=Math.max(jerk,Math.abs(v-rate)/dt);
        rate=v
      }
      previous=y;
      let contact=0;
      for(const side of ['l','r']){
        const shoe=side+'shoe',heel=point(actor,shoe,0,-.082,-.069);
        const toe=point(actor,shoe,0,-.082,.193),ankle=point(actor,shoe);
        const prev=prior[side];
        const shin=point(actor,side+'shin'),hip=point(actor,side+'thigh');
        stretch=Math.max(stretch,Math.abs(hip.distanceTo(shin)/actor.scale-.459),
          Math.abs(ankle.distanceTo(shin)/actor.scale-.447));
        if(prev)knee=Math.max(knee,prev.shin.distanceTo(shin)/dt);
        const gaps=[heel,toe].map(p=>p.y-world.floor(p.x,p.z));
        const gap=Math.min(...gaps);
        deepest=Math.min(deepest,gap);highest=Math.max(highest,gap);
        const grounded=gap<.003;
        let distance=0;
        if(grounded){
          contact++;planted++;
          if(prev?.grounded){
            const ds=gaps[0]<gaps[1]?length(heel,prev.heel):length(toe,prev.toe);
            distance=prev.distance+ds;
            slip=Math.max(slip,distance);total+=ds
          }else {
            const p=actor.mesh.position;
            width+=Math.abs((ankle.x-p.x)*dz-(ankle.z-p.z)*dx)*2/actor.scale;
            steps++
          }
        }
        prior[side]={grounded,heel,toe,distance,shin};
        samples++
      }
      if(!contact)air++
    }
  }
  return {grade,crossfall,kink,samples,duty:norm(planted/samples),
    width:norm(width/steps),height:norm(highest),gap:norm(deepest),
    worstSlip:norm(slip),meanSlip:norm(total/steps),air,
    stretch:norm(stretch),headSpeed:norm(bounce),headAcc:norm(jerk),kneeSpeed:norm(knee)}
}
const results=[[0,0,0],[.086,0,0],[-.09,.014,0],[0,.024,.253]].map(v=>measure(...v));
console.table(results);
for(const row of results){
  assert.equal(row.air,0,'no double flight while walking');
  assert.ok(row.duty>.56&&row.duty<.64);
  assert.ok(row.width>.095&&row.width<.16);
  assert.ok(row.height>.03&&row.height<.1);
  assert.ok(row.gap>-.002);
  assert.ok(row.worstSlip<.006&&row.meanSlip<.002);
  assert.ok(row.stretch<.001&&row.kneeSpeed<4);
  assert.ok(row.headSpeed<.65&&row.headAcc<19)
}
// The same shirt can appear twice on one street. Timing should differ
// between students, but unloading and reloading one must not reset it.
const base={scale:1,speed:1.388,style:4,ride:false};
const [a,b,c]=[1711,1712,1711].map(seed=>people.outfit({...base,seed},0));
assert.equal(a.walk.phase,c.walk.phase);
assert.equal(a.manner.blink,c.manner.blink);
assert.notEqual(a.walk.phase,b.walk.phase);
assert.notEqual(a.manner.blink,b.manner.blink);

// A student yielding to a stationary observer keeps a planted shoe still.
// Track the side-to-side reach separately from progress along the path.
world.floor=()=>0;
camera.position.set(-72.96,1.63,50);
camera.rotation.set(0,0,0,'YXZ');
const passer={lane:.51,speed:1.388,start:43,scale:1,seed:7912,style:1,ride:false};
people.routes=[{line:[{x:-72,z:0,s:0},{x:-72,z:100,s:100}],length:100,agents:[passer]}];
people.lastX=-72;people.lastZ=50;
let slip=0,offset=0;
const previous={};
for(let j=0;j<540;j++){
  const t=j/60;
  people.update(camera,t,1/60,1);
  const person=people.active.get(passer);
  assert.ok(person?.mesh.visible);
  assert.ok(Math.abs(person.mesh.position.z-passer.start-passer.speed*t)<1e-6);
  offset=Math.max(offset,person.mesh.position.x+72.51);
  for(const id of ['lshoe','rshoe']){
    const heel=point(person,id,0,-.082,-.069),toe=point(person,id,0,-.082,.193);
    const grounded=Math.min(heel.y,toe.y)<.002;
    const old=previous[id];
    if(grounded&&old?.grounded)slip+=heel.y<toe.y?length(heel,old.heel):length(toe,old.toe);
    previous[id]={heel,toe,grounded}
  }
}
assert.ok(offset>.52&&offset<.64);
assert.ok(slip<.075,'gliding through an evasive sidestep');

// In photo mode time stands still and the camera walks. Stop in the middle of
// a pass, look from near, far and the other side, then let time go on.
const line=[{x:-72,z:0,s:0},{x:-72,z:400,s:400}];
function pass(extra,far,photo=true,aside=.45){
  const agent={lane:.51,speed:1.388,start:43,scale:1,seed:7912,style:1,ride:false,...extra};
  const path={line,length:400,agents:[agent]},home=-72-agent.lane;
  if(agent.ride)path.circuit={at:t=>({x:home,z:43+t*agent.speed,dx:0,dz:1,travel:43+t*agent.speed,
    speed:agent.speed,steering:0,lean:0})},agent.begin=0;
  people.routes=[path];
  let t=0,last,step=0,turn=0,most=0;
  const show=(x,z,dt)=>{
    t+=dt;people.lastX=x;people.lastZ=z;
    camera.position.set(x,1.63,z);camera.lookAt(home,1,43+t*agent.speed);
    people.update(camera,t,dt,1);
    const actor=people.active.get(agent),seen=actor?.mesh.visible;
    const now=seen&&{x:actor.mesh.position.x,yaw:actor.mesh.rotation.y,
      pose:[actor.mesh.position,actor.mesh.quaternion,...Object.values(actor.matrices)].flatMap(v=>v.toArray())};
    if(now&&last){step=Math.max(step,Math.abs(now.x-last.x));turn=Math.max(turn,Math.abs(now.yaw-last.yaw))}
    if(now)most=Math.max(most,Math.abs(now.x-home));
    return last=now
  };
  const x=home-.25,z=agent.ride?75:51;
  do{show(x,z,1/60);assert(t<9,'never stepped aside')}while(aside&&!(Math.abs(agent.slide)>aside));
  const held=last;
  if(photo)for(const [a,b] of [[x,z],[x,z+2],[x,z+5],[x,z+8],[x-20,z+30],[x+9,z],[x+1.6,z-3],[x,z+far]]){
    const now=show(a,b,0);
    if(now)now.pose.forEach((v,i)=>assert(Math.abs(v-held.pose[i])<1e-9,'moved while time stood still'))
  }
  step=turn=0;
  for(let i=0;i<150;i++)show(x,z+far,1/60);
  return {step,turn,most,agent,left:last&&Math.abs(last.x-home)}
}
for(const far of [9,20,40])for(const photo of [true,false]){
  const {step,left}=pass({},far,photo);
  assert(step<.03,'jumped back by '+step+' m');
  assert(left<1e-6,'stayed beside the path')
}
// A cyclist holds the bars still too, and does not twist when time goes on.
for(const far of [0,20,40]){
  const {step,turn,left}=pass({ride:true,lane:.9,speed:4.58,start:43},far);
  assert(step<.03&&left<1e-6,'cyclist jumped back');
  assert(turn<.04,'cyclist turned by '+turn+' in one frame')
}
// You may walk right up to someone in photo mode, to 1 m in front of them. When
// time goes on they step aside, but do not dart away in the first frame.
for(const [extra,far] of [[{},-7],[{ride:true,lane:.9,speed:4.58},-31]]){
  const {step,most}=pass(extra,far,true,0);
  assert(step<.04,'darted aside by '+step+' m in one frame');
  assert(most>.3,'did not step aside')
}
// Someone you left far behind is on the path when you return.
assert.equal(pass({},150).agent.slide,0);
// Nor does anyone turn the head in a bend when you step back for the picture.
const bend={...passer,start:49.3,passSide:0,slide:0};
people.routes=[{line:[{x:-72,z:0,s:0},{x:-72,z:50,s:50},{x:-32,z:80,s:100}],length:100,agents:[bend]}];
const heads=[9,14,17,25].map((d,i)=>{
  camera.position.set(-72,1.63,49-d);camera.lookAt(-72,1,50);
  people.lastX=-72;people.lastZ=49-d;
  people.update(camera,0,i?0:1/60,1);
  return people.active.get(bend).matrices.head.toArray()
});
for(const head of heads)head.forEach((v,i)=>assert(Math.abs(v-heads[0][i])<1e-9,'head turned while time stood still'));
