// Someone walks and rides down four stairs and back up, over every landing.
// The feet stay on the drawn stone, and nothing stops or drops them.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Campus,RAD,dist} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {courtPoint,stair} from '../src/white-site.js';

const data=id=>gunzipSync(readFileSync(new URL('../public/world/'+id+'.gz',import.meta.url)));
const h=data('height');
const world=new Campus(JSON.parse(data('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const state={},player=new Player(world,state,{step(){}},()=>{});
const frame=(x,z,a)=>(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v];
const bascom=frame(-317.33,184.48,-1.423),seat=frame(-300.52,186.88,-1.423),society=frame(27.926,177.593,-Math.PI/2+.01547);
const {west,east,start,run}=stair,turn=start-run-1.05;
// Each way down begins on a landing. The number of points on landings comes
// before the way. White Hall has an upper and a half landing.
const ways=[
  ['Bascom Hall',-17672451,1,bascom(.6,.5),bascom(.6,5.6)],
  ...[-1,1].map(s=>['seat flight '+s,-17672451,1,seat(s*9.021,-4.1),seat(s*9.021,3.8)]),
  ['Historical Society',37804099,1,society(.6,8.1),society(.6,15.4)],
  ...[-1,1].map(s=>['its side '+s,37804099,1,society(s*30.9,3.1),society(s*35.8,3.1)]),
  ['Helen C. White Hall',37749300,3,courtPoint(east,start+.88),courtPoint(east,turn),courtPoint(west,turn),courtPoint(west,start+1.4)]
];
// Everything drawn within reach of the way.
function stone(id,way){
  const {pos,idx}=drawn(id),faces=[];
  for(let k=0;k<idx.length;k+=3){
    const face=[0,1,2].map(j=>pos.slice(idx[k+j]*3,idx[k+j]*3+3));
    if([0,2].every(i=>{
      const at=face.map(p=>p[i]),on=way.map(p=>p[i/2]);
      return Math.min(...at)<Math.max(...on)+1&&Math.max(...at)>Math.min(...on)-1
    }))faces.push(face)
  }
  return faces
}
const batches=new Map();
function drawn(id){
  if(!batches.has(id)){
    const batch=new Batch();
    building(batch,world.buildings.find(b=>b[0]===id),world,0);
    batches.set(id,batch)
  }
  return batches.get(id)
}
// The highest surface that is not above the knees.
function under(faces,x,z,foot){
  let top=world.altitude(x,z);
  for(const [a,b,c] of faces){
    const area=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
    const s=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/area,t=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/area;
    const y=s*a[1]+t*b[1]+(1-s-t)*c[1];
    if(s>=0&&t>=0&&s+t<=1&&y<foot+.5&&y>top)top=y
  }
  return top
}
let meters=0;
for(const [name,id,level,...way] of ways){
  const faces=stone(id,way),flat=way.slice(0,level);
  for(const mode of ['walk','bike']){
    const [x,z]=way[0];
    player.relocate({x,z,yaw:0,pitch:0,foot:id===37749300?world.floor(...way[1])+stair.h:undefined});
    state.mode=mode;
    assert(dist(state.x,state.z,x,z)<.01,name+' landing is blocked');
    let last=way[0];
    for(const to of [...way.slice(1),...way.slice(0,-1).reverse()]){
      // Between two landings, or beside the start of one, the floor is level.
      const slab=flat.includes(to)&&flat.includes(last)&&Math.abs(world.floor(...to)-world.floor(...last))<.01;
      player.stop();
      player.keys.add('KeyW');
      for(let i=0;i<900&&dist(state.x,state.z,...to)>.12;i++){
        const {foot}=state,gap=under(faces,state.x,state.z,foot)-foot,on=slab||flat.some(p=>dist(state.x,state.z,...p)<.25);
        // The last step by the stone seat is 26 cm high. The ramp ends there.
        assert(on?Math.abs(gap)<.03:gap>-.2&&gap<.12,[name,mode,'feet',gap.toFixed(2),'m below the stone at',state.x,state.z].join(' '));
        state.yaw=Math.atan2(to[0]-state.x,state.z-to[1])/RAD;
        meters+=player.tick(1/60);
        assert(Math.abs(state.foot-foot)<.1,[name,mode,'drops at',state.x,state.z].join(' '))
      }
      assert(dist(state.x,state.z,...to)<.13,[name,mode,'stopped at',state.x,state.z].join(' '));
      last=to
    }
  }
}
console.log({ways:ways.length,meters:Math.round(meters)});
