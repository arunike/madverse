// Exercise the real input mixer and collision substeps without a renderer.
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {Bicycle} from '../src/bicycle.js';
import {wrap} from '../src/geo.js';
import {Player} from '../src/player.js';
import {travelSpeed} from '../src/travel-speeds.js';

const mph=.44704;
for(const [mode,cruise,sprint] of [['bike',16,23],['recumbent',14,20]]){
  assert.equal(travelSpeed(mode),cruise*mph);
  assert.equal(travelSpeed(mode,true),sprint*mph);
  for(const input of ['keys','stick','both','tap']){
    for(const slope of [-.12,0,.12]){
      const world={collide:()=>false,floor:(x,z)=>slope*z};
      const s={mode};
      const p=new Player(world,s,{step(){}},()=>{});
      p.relocate({x:240,z:310,yaw:0,pitch:-5});
      if(input==='tap')p.goal=[240,-200];
      if(input==='keys'||input==='both')p.keys.add('KeyW');
      if(input==='stick'||input==='both')p.pad[1]=1;
      const ride=(target,boost=false)=>{
        if(input==='stick')p.stickBoost=boost;
        else if(boost)p.keys.add('ShiftLeft');
        else p.keys.delete('ShiftLeft');
        for(let i=0;i<160;i++){
          const dt=[1/90,1/60,.043,.104][i%4];
          const before=s.z,moved=p.tick(dt);
          assert(moved<=sprint*mph*dt+1e-9,mode+' travelled too far');
          assert(Math.abs(before-s.z-moved)<1e-8);
          assert(s.speed<=sprint*mph+1e-8,mode+' exceeded the speed limit')
        }
        assert(Math.abs(s.speed/mph-target)<.005,[mode,input,slope,target,s.speed/mph].join(' '))
      };
      ride(cruise);ride(sprint,true);ride(cruise);
      p.keys.add('Space');ride(0)
    }
  }
  console.log(mode,cruise,'mph cruising,',sprint,'mph sprint, brakes OK')
}
for(const [mode,slow,fast] of [['walk',2.23,4.54],['kayak',4.2,6.7],['sail',3.67,5.5]]){
  assert.equal(travelSpeed(mode),slow);
  assert.equal(travelSpeed(mode,true),fast)
}
// The front wheel follows the road both ways, also on the turn from W to S.
// The odometer only counts up, so compare it with the ground covered.
{
  const s={mode:'bike',x:0,z:0,yaw:0,pitch:-3,foot:0};
  const p=new Player({collide:()=>null,floor:()=>0},s,{step(){}},()=>{});
  const bike=new Bicycle({u:{}}),{rolling}=bike.bars.material.uniforms;
  const renderer={clearDepth(){},render(){}},camera=new PerspectiveCamera();
  const draw=()=>bike.render(renderer,camera,p,1/60,false,false);
  draw();
  for(const [key,way] of [['KeyW',1],['KeyS',-1],['KeyW',1]]){
    p.keys.clear();p.keys.add(key);
    let rolled=0,moved=0;
    for(let i=0;i<150;i++){
      const angle=rolling.value,z=s.z;
      p.tick(1/60);draw();
      const roll=.37*wrap(rolling.value-angle);
      assert(Math.abs(roll)<.2,'the wheel jumps '+roll.toFixed(2)+' m');
      rolled+=roll;moved+=z-s.z
    }
    assert(way*p.forward>1);
    assert(Math.abs(rolled-moved)<.01,`wheel rolled ${rolled.toFixed(2)} m over ${moved.toFixed(2)} m of road`)
  }
  bike.render(renderer,camera,p,1/60,false,true);
  assert.equal(rolling.value,0,'Reduce motion keeps the wheel still');
  console.log('the wheel follows the road ahead and in reverse')
}
