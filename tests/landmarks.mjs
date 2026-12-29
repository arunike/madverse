// Run with node tests/landmarks.mjs. No browser or network required.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {Campus,RAD} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch,rgb} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {LETTERS,STAIR,ENAMEL} from '../src/landmark-surfaces.js';
import {halls,summitSteps,societySteps} from '../src/hall-steps.js';
import {letterBlend,letterVertex} from '../src/landmark-letters.js';
import {objVert} from '../src/light.js';
import {CustomBlending,DoubleSide,MeshBasicMaterial,NoBlending,Raycaster,Vector3} from 'three';

// Partitions share attributes but have independent indices and alternate
// on one material. An inscription in a neighbor must not enable blending.
{
  const surface={...letterBlend},attributes={tile:{array:[LETTERS,LETTERS,LETTERS,ENAMEL,ENAMEL,ENAMEL]}};
  const part=array=>({attributes,userData:{},index:{array}});
  const shop=part([3,4,5,0,1,2]),plain=part([3,4,5]);
  for(const g of [shop,plain,shop,plain]){
    surface.onBeforeRender(null,null,null,g);
    assert.equal(surface.blending,g===shop?CustomBlending:NoBlending)
  }
  assert(letterVertex(objVert).includes('projectionMatrix*(viewMatrix*p)'))
}

function load(name){
  return gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz', import.meta.url)))
}
const heights=load('height');
const world=new Campus(JSON.parse(load('campus')),new Int16Array(heights.buffer,heights.byteOffset,heights.length/2));

const peaks=new Map([
  [-17672451, [57,62]], // Bascom flag
  [-19355831,[34,36]], // Union fly tower
  [-21128419,[46,49]], // Camp Randall press box
  [37723611,[50,54]], // Science Hall
  [37751417,[45,47]], // Observatory
  [37804098,[32,35]], // Armory
  [37804099,[28,31]], // Wisconsin Historical Society central roof
  [158973590,[53,56]], // Carillon Tower
  [37727228,[82,85]], // Van Hise
  [26720999,[107,110]], // State Capitol finial
]);
for(const id of peaks.keys())assert(world.buildings.some(b=>b[0]===id),'Missing building '+id);
// terrace-level.mjs checks the last two, at the ends of the Terrace stage.
const triangles=[0,0,0],entries=halls.slice(0,13);
let points=0,rails=0,doors=0;
// The highest drawn step at each point of a 10 cm grid.
function treads({pos,idx,ns,tile}){
  const top=new Map();
  for(let k=0;k<idx.length;k+=3){
    const [a,b,c]=idx.slice(k,k+3).map(i=>i*3);
    if(tile[a/3]!==STAIR||ns[a+1]<.9)continue;
    const X=[pos[a],pos[b],pos[c]],Z=[pos[a+2],pos[b+2],pos[c+2]];
    const area=(Z[1]-Z[2])*(X[0]-X[2])+(X[2]-X[1])*(Z[0]-Z[2]);
    for(let i=Math.ceil(Math.min(...X)*10);i<=Math.max(...X)*10;i++)
      for(let j=Math.ceil(Math.min(...Z)*10);j<=Math.max(...Z)*10;j++){
        const x=i/10-X[2],z=j/10-Z[2];
        const s=((Z[1]-Z[2])*x+(X[2]-X[1])*z)/area,t=((Z[2]-Z[0])*x+(X[0]-X[2])*z)/area;
        if(s<0||t<0||s+t>1)continue;
        const y=s*pos[a+1]+t*pos[b+1]+(1-s-t)*pos[c+1],key=i+','+j;
        if(!(top.get(key)?.[1]>y))top.set(key,[i/10,y,j/10])
      }
  }
  return top.values()
}
// Points every 10 cm along the plain iron and enamel drawn from knee to
// chest height at both sides of one stair.
function* handrails({pos,idx,tile},h){
  for(let k=0;k<idx.length;k++){
    const a=idx[k]*3,b=idx[k%3===2?k-2:k+1]*3;
    if(tile[a/3]&&tile[a/3]!==ENAMEL)continue;
    const n=Math.ceil(Math.hypot(pos[b]-pos[a],pos[b+2]-pos[a+2])*10)||1;
    for(let i=0;i<=n;i++){
      const [x,y,z]=[0,1,2].map(j=>pos[a+j]+(pos[b+j]-pos[a+j])*i/n);
      const u=(x-h.x)*h.c+(z-h.z)*h.s-h.u,v=(z-h.z)*h.c-(x-h.x)*h.s;
      const [,half]=h.widths.findLast(([from])=>v>from)??h.widths[0];
      if(Math.abs(Math.abs(u)-half+.25)>.25||v<h.line[1][0]-.6||v>h.foot+.1)continue;
      const up=y-world.floor(x,z);
      if(up>.5&&up<1.15)yield [x,z,u,v]
    }
  }
}
// Everything drawn at the eyes of someone on the top landing, on foot or on
// either bike.
function* fronts({pos,idx},h){
  const turn=i=>{const x=pos[i]-h.x,z=pos[i+2]-h.z;return [x*h.c+z*h.s-h.u,z*h.c-x*h.s]};
  for(const eye of [1.02,1.62,1.71])for(let k=0;k<idx.length;k+=3){
    const cut=[];
    for(let j=0;j<3;j++){
      const a=idx[k+j]*3,b=idx[k+(j+1)%3]*3;
      const [A,B]=[a,b].map(i=>pos[i+1]-h.line[0][1]-eye);
      if((A<0)===(B<0))continue;
      const p=turn(a),q=turn(b),t=A/(A-B);
      cut.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
    }
    if(!cut.length)continue;
    const [p,q]=cut,n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*20)||1;
    for(let i=0;i<=n;i++)yield [p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]
  }
}
const on=(h,u,v)=>[h.x+(u+h.u)*h.c-v*h.s,h.z+(u+h.u)*h.s+v*h.c];
for(const b of world.buildings)for(let lod=0;lod<3;lod++){
  const batch=new Batch();
  building(batch,b,world,lod);
  const n=batch.tile.length,tag=(b[1]||b[0])+' LOD '+lod;
  assert.equal(batch.pos.length,n*3,tag);
  assert.equal(batch.ns.length,n*3,tag);
  assert.equal(batch.col.length,n*3,tag);
  assert.equal(batch.uv.length,n*2,tag);
  assert.equal(batch.idx.length%3,0,tag);
  assert(batch.idx.every(k=>Number.isInteger(k)&&k>=0&&k<n),tag);
  for(const array of [batch.pos,batch.ns,batch.col,batch.uv,batch.tile])assert(array.every(Number.isFinite),tag);
  if(lod===0&&peaks.has(b[0])){
    const [min,max]=peaks.get(b[0]);
    let y=-Infinity;
    for(let i=1;i<batch.pos.length;i+=3)y=Math.max(y,batch.pos[i]);
    assert(y>min&&y<max,tag+' peak '+y)
  }
  // The underside of Camp Randall's west deck faces the street below, not the sky.
  if(b[0]===-21128419){
    let under=0;
    for(let i=0;i<n*3;i+=3)if([0xb7,0xaf,0xa2].every((c,k)=>Math.abs(batch.col[i+k]*255-c)<.01)){
      under++;
      assert(batch.ns[i+1]<-.5,tag+' west deck lit from above')
    }
    assert.equal(under,68,tag)
  }
  triangles[lod]+=batch.idx.length/3;
  if(lod)continue;
  // Wherever someone can stand, a drawn step is under the feet and not
  // around the ankles. The lawn may cover the lowest ones, and a step may
  // end a hair outside its walking surface. Bascom Hall, the Historical
  // Society and Helen C. White Hall keep to half a riser and a little more.
  const middle=[-17672451,37804099,37749300].includes(b[0]),near=middle?.14:.22,gaps=[];
  for(const [x,y,z] of treads(batch)){
    if(world.collide(x,z,.219))continue;
    const feet=[[0,0],[.02,0],[-.02,0],[0,.02],[0,-.02]].map(([a,b])=>world.floor(x+a,z+b));
    const raised=feet[0]>world.altitude(x,z)+.02;
    points++;
    if(y-feet[0]>2)continue; // a stair on the storey above
    gaps.push(y-feet[0]);
    assert(feet.some(f=>y-f<near&&(y-f>-near||!raised)),tag+' step '+(y-feet[0]).toFixed(2)+' m above the feet at '+[x,z])
  }
  if(middle){
    const mean=gaps.reduce((s,d)=>s+d,0)/gaps.length;
    assert(Math.abs(mean)<.02,tag+' feet '+mean.toFixed(3)+' m below the middle of the steps')
  }
  for(const h of entries)if(Math.hypot(h.X-b.x,h.Z-b.z)<b.r+9)for(const [x,z,u,v] of handrails(batch,h)){
    // A mapped walk crosses below the upper flight of Science Hall.
    if(h===halls[0]&&v>6.6&&v<8.1)continue;
    assert(world.collide(x,z,.05),tag+' handrail open at '+[x,z]+' in the stair '+[u,v]);
    rails++
  }
  // The first eleven stairs lead up to doors. Nobody can walk through one
  // that is closed.
  for(const h of entries.slice(0,11))if(Math.hypot(h.X-b.x,h.Z-b.z)<b.r+9)for(const [u,v] of fronts(batch,h)){
    if(Math.abs(u)>h.widths[0][1]-.3||v<h.back||v>h.line[1][0])continue;
    assert(world.collide(...on(h,u,v),.219),tag+' door open at '+on(h,u,v)+' in the stair '+[u,v]);
    doors++
  }
}
assert(triangles[0]>triangles[1]&&triangles[1]>triangles[2]);
assert(points>75000&&rails>30000&&doors>10000,'missing stairs, handrails or doors');
// Check the player surface against the modeled landings and railings.
// The stone seat at Lincoln is on the edge of two survey elevations.
const frame=(x,z,a)=>(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v];
const abe=frame(-300.52,186.88,-1.423);
for(let angle=-1.14;angle<1.16;angle+=.15){
  const point=r=>abe(Math.sin(angle)*r,.528-Math.cos(angle)*r);
  assert(Math.abs(world.altitude(...point(3.09))-31.23)<.07,'terrain through the memorial bench');
  assert(!world.collide(...point(3.032),.169),'forecourt blocked');
  assert.equal(world.collide(...point(3.784),.169),'wall')
}
function descent(frame,x,a,b){
  let old=world.floor(...frame(x,a));
  for(let i=0;i<=80;i++){
    const p=frame(x,a+(b-a)*i/80),y=world.floor(...p);
    assert(!world.collide(...p,.291),'blocked stair at '+p);
    assert(Math.abs(old-y)<.065,'height jump at '+p);
    old=y
  }
}
for(const s of [-1,1])descent(abe,s*9.01,-4.241,2.031);
descent(frame(-317.33,184.48,-1.423),0,.788,4.004);
descent(frame(27.926,177.593,-Math.PI/2+.01547),0,8.872,14.342);
// Every stair is clear from its door to the path, whichever way someone
// travels. Nobody drops off an open side or behind the top step.
for(const h of [...entries,...summitSteps,...societySteps]){
  for(let v=h.line[1][0];v<h.foot-.45;v+=.1){
    const p=on(h,0,v);
    assert(!world.collide(...p,.33),'blocked stair at '+p)
  }
  const n=Math.ceil(h.r*10);
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    const p=[h.X+i*.1,h.Z+j*.1],y=world.floor(...p);
    if(world.collide(...p,.219))continue;
    for(const q of [[p[0]+.1,p[1]],[p[0],p[1]+.1]])
      assert(Math.abs(world.floor(...q)-y)<.11||world.collide(...q,.219),'ledge at '+p)
  }
}
// The Law School steps have no handrails. Their open side is solid.
for(let v=.1;v<4.95;v+=.05)assert.equal(world.collide(...on(halls[8],-5.86,v),.05),'wall');
// Humbucker's blue panel shows its number to the street on the south side.
// The digits differ in their strokes: four for a 1, six for a 2, nine for a 6.
for(const lod of [0,1]){
  const batch=new Batch(),panel=[],ink=[];
  building(batch,world.buildings.find(b=>b[0]===159530353),world,lod);
  const at=(list,tint)=>{
    for(let i=0;i<batch.col.length;i+=3)
      if(rgb(tint).every((c,k)=>c===batch.col[i+k]))list.push(batch.pos.slice(i,i+3))
  };
  at(panel,0x2f5f8c);at(ink,0xe8e6df);
  const [x0,x1,y0,y1,front]=[[0,-1],[0,1],[1,-1],[1,1],[2,1]]
    .map(([k,s])=>s*Math.max(...panel.map(p=>s*p[k])));
  const digits=[0,0,0,0];
  for(const [x,y,z] of ink)if(x>x0&&x<x1&&y>y0&&y<y1&&Math.abs(z-front)<.1)
    digits[Math.round((x-(x0+x1)/2)/.421+1.5)]+=.25;
  assert.deepEqual(digits,[4,6,4,9],'address on Humbucker, LOD '+lod)
}
// The mapped walks still cross at Science Hall, the Observatory and the
// Union, with room for a bike.
for(const [i,v,from,to] of [[0,7.35,-5,5],[1,.875,-4,0],[11,-3.63,-7.5,7.5]])
  for(let u=from;u<=to;u+=.1){
    const p=on(halls[i],u,v);
    assert(!world.collide(...p,.385),'crossing blocked at '+p)
  }
// The walls of Van Hise's south wing go into the ground all the way around.
for(let lod=0;lod<3;lod++){
  const batch=new Batch(),{pos,col}=batch;
  building(batch,world.buildings.find(b=>b[0]===37727228),world,lod);
  const corners=new Map();
  for(let i=0;i<pos.length;i+=3)if([0xd0,0xbe,0xb0].every((c,k)=>Math.abs(col[i+k]*255-c)<.01)){
    const key=pos[i].toFixed(1)+','+pos[i+2].toFixed(1);
    if(!(corners.get(key)?.[1]<=pos[i+1]))corners.set(key,pos.slice(i,i+3))
  }
  assert.equal(corners.size,4);
  for(const [a,y,b] of corners.values())for(const [c,,d] of corners.values()){
    if(Math.hypot(c-a,d-b)>45)continue; // across the building
    for(let t=0;t<=1;t+=.005){
      const x=a+(c-a)*t,z=b+(d-b)*t;
      assert(y<world.altitude(x,z)-.1,'daylight under Van Hise at '+[x,z])
    }
  }
}
// The Union's landing is a paved slab, not a step. The feet stay on it to
// both ends.
for(let u=-5.75;u<5.76;u+=.1){
  const y=world.floor(...on(halls[11],u,-3.63));
  assert(Math.abs(y-5.201)<.01,'feet at '+y.toFixed(2)+' m on the Union landing')
}
// Look at Camp Randall from the street at both ends. The brick and the white
// band above it face the viewer, and only one of them is drawn at any height.
for(let lod=0;lod<3;lod++){
  const batch=new Batch(),ray=new Raycaster();
  building(batch,world.buildings.find(b=>b[0]===-21128419),world,lod);
  const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}));
  for(const [n,z,way] of [[16,638,1],[14,903,-1]])for(let i=0;i<n;i++){
    if(way<0&&i>1&&i<12)continue; // the south club
    for(const y of [25.1,25.6,26]){
      const x=-1032+78*((i+.5)*2/n-1);
      ray.set(new Vector3(x,y,z),new Vector3(0,0,way));
      const [wall,behind]=ray.intersectObject(mesh,false),at='Camp Randall at '+[x,y,lod];
      assert(wall.face.normal.z*way<0,at+' faces the field');
      assert(!behind||behind.distance-wall.distance>.05,at+' is drawn twice')
    }
  }
  mesh.geometry.dispose()
}
// A closed door or a handrail says that there is no way through. Nothing does
// while someone slides along a handrail or lets go of the key beside it, nor
// at a post or the end of a handrail, where a step aside is enough.
{
  const said=[],state={},player=new Player(world,state,{step(){}},text=>said.push(text));
  const hold=(mode,h,u,v,turn,seconds=2)=>{
    const [x,z]=on(h,u,v);
    player.stop();said.length=0;
    Object.assign(state,{mode,x,z,yaw:Math.atan2(h.s,h.c)/RAD+turn,pitch:0,foot:world.floor(x,z)});
    player.lastNotice=0;player.keys.add('KeyW');
    for(let t=0;t<seconds;t+=1/60)player.tick(1/60);
    const text=said.join();
    player.keys.clear();said.length=0;player.lastNotice=0;
    for(let t=0;t<1;t+=1/60)player.tick(1/60);
    assert.deepEqual(said,[],'a message after letting go');
    return text
  };
  const words='No way through here';
  for(const mode of ['walk','bike','recumbent']){
    for(const h of entries.slice(0,11))assert.equal(hold(mode,h,0,h.line[1][0],0),words,'closed door by '+mode+' at '+[h.x,h.z]);
    const science=halls[0];
    assert.equal(hold(mode,science,2.2,4,90),words,'handrail by '+mode);
    const moved=(h,u,v)=>Math.hypot(...on(h,u,v).map((p,i)=>p-[state.x,state.z][i]));
    assert.equal(hold(mode,science,2.5,6,40,1),'','sliding by '+mode);
    assert(moved(science,2.5,6)>.9,'not sliding by '+mode);
    // From the lawn below Birge Hall, this handrail is no wider than a post.
    const birge=halls[6];
    assert.equal(hold(mode,birge,5.714,4.7,0),'','the end of a handrail by '+mode);
    assert(moved(birge,5.714,4.7)<.4,'nothing in the way by '+mode)
  }
  // One push, one message, also while looking around. The next push may say
  // it again. It never covers another message or a button for something to do.
  const birge=halls[6],push=seconds=>{
    said.length=0;player.keys.add('KeyW');
    for(let i=0;i<seconds*60;i++){player.lastNotice=0;state.yaw+=i%60<30?.4:-.4;player.tick(1/60)}
    return said.length
  };
  hold('walk',birge,0,birge.line[1][0],0);
  assert.equal(push(20),1,'one message in one long push');
  player.keys.clear();player.tick(1/60);
  assert.equal(push(2),1,'and one in the next');
  player.keys.clear();player.tick(1/60);
  let offer=true;
  globalThis.document={querySelector:list=>offer&&/#door-actions/.test(list)&&/#toast/.test(list)||null};
  assert.equal(push(2),0,'a message over a button');
  offer=false;
  assert.equal(push(1),1,'no message after the button is gone');
  delete globalThis.document;
  player.stop()
}
console.log({buildings:world.buildings.length,triangles});
