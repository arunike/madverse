// node tests/english-garden.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import {Campus,dist} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {districtSeed,openDistrict} from '../src/district-packets.js';
import {gx,gz,angle,point,arbor,posts,rows,stairs,urns,seats,paving,houseId} from '../src/garden-site.js';
import {gardenPond} from '../src/garden-pond.js';
import {englishGarden} from '../src/english-garden.js';

const unpack=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=unpack('height');
const w=new Campus(JSON.parse(unpack('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const env=openDistrict(structuredClone(districtSeed(w)));
const house=w.buildings.find(b=>b[0]===houseId);
assert(house);
const counts=[];
for(let lod=0;lod<3;lod++){
  const a=new Batch(),b=new Batch(),g=new Batch();
  englishGarden(g,w,lod);
  building(a,house,w,lod);building(b,house,env,lod);
  for(const k of ['pos','tile','uv','col','ns','idx']){
    assert(a[k].every(Number.isFinite),k);
    assert.deepEqual(a[k],b[k]);
  }
  // The southern pond has its own budget in garden-pond.mjs.
  const pond=new Batch();
  gardenPond(pond,w,lod);
  counts.push((a.idx.length-pond.idx.length)/3);
  assert(a.idx.length>g.idx.length);
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<g.tile.length;i++){
    if(![41,42,43,75].includes(g.tile[i]))continue;
    const x=g.pos[i*3]-gx,z=g.pos[i*3+2]-gz,y=g.pos[i*3+1];
    const u=x*c+z*s,v=z*c-x*s;
    assert(Math.abs(u-arbor.u)>1.33||Math.abs(v-arbor.v)>1.37||y>arbor.floor+2.25,
      'plant inside summerhouse '+[u,v,y]);
    assert(Math.abs(u)>9.28||Math.abs(v)>.54||y>9.14,'vine in walk '+[u,v,y])
  }
  // Both raised centre and low wings, and the summerhouse peak.
  for(const y of [10.427,11.443,11.418]){
    assert(g.pos.some((v,i)=>i%3===1&&Math.abs(v-y)<.163),'missing roof '+y+' at LOD '+lod)
  }
  // Legibility of the pergola depends on daylight through the slats.
  for(const [l,r,y] of [[-9.51,-3.31,10.426],[-2.41,3.46,11.442],[4,9.61,10.426]]){
    let members=0;
    for(let i=0;i<g.pos.length;i+=3){
      const x=g.pos[i],z=g.pos[i+2];
      if(Math.abs(g.pos[i+1]-y)>.012)continue;
      const [u,v]=point((l+r)*.5,0);
      if(Math.abs(x-u)<(r-l)*.48&&Math.abs(z-v)>1.333)members++
    }
    assert(members>=4)
  }
}
assert(counts[0]<14400&&counts[1]<3300&&counts[2]<900,'garden and residence cost '+counts);

for(const u of posts)for(const v of rows)assert.equal(w.collide(...point(u,v),.1),'wall');
for(const u of seats)assert.equal(w.collide(...point(u,-1.36),.1),'wall');
for(const [u,v] of urns)assert.equal(w.collide(...point(u,v),.1),'furniture');
assert.equal(w.collide(...point(arbor.u,arbor.v-1.1),.1),'wall');
assert.equal(w.collide(...point(0,1.93),.17),'wall');
const {u,half,run,start,top,bottom,count}=stairs;
for(const side of [-1,1])assert.equal(w.collide(...point(u+side*(half+.09),start+.47),.1),'wall');

let samples=0,err=0;
const surface=(u,v,y)=>{
  const [x,z]=point(u,v);
  assert(w.altitude(x,z)<y-.002,'terrain through paving '+[u,v,y]);
  assert.equal(w.onLawn(x,z),false);
  err=Math.max(err,Math.abs(y-w.floor(x,z)));samples++
};
for(let x=-10.24;x<=10.34;x+=.13)
  for(let z=-1.695;z<=1.94;z+=.085)surface(x,z,paving(x,z));
for(let i=0;i<count;i++)for(let j=0;j<18;j++){
  for(const side of [-.99,-.485,0,.51,.99])
    surface(u+half*side,start+(i+(j+.5)/18)*run/count,top+(i+.5)*(bottom-top)/count)
}
assert(err<.077,'vertical offset '+err);

// Follow actual mapped centre lines in both directions, including
// the diagonal path at the east corner of the summerhouse.
const lines=[
  [-11.99,.52,11.9,.853],[-7.17,.56,-6.82,-10.52],[-7.17,.56,-6.84,12.48],
  [7.52,.77,7.59,-15.31],[7.52,.77,7.94,12.58],[7.94,12.58,12.3,12.44],
  [.79,-20.29,.58,-25.23],[1.86,-22.8,4.01,-23.41],[3.65,4.45,-3.39,4.42],
  [-3.39,4.42,-3.03,12.32],[3.65,4.45,4.1,12.35]
];
let step=0,trips=0;
const state={mode:'walk'},player=new Player(w,state,{step(){},ring(){}},()=>{});
for(const [a,b,c,d] of lines){
  const [x,z]=point(a,b),[u,v]=point(c,d);
  const n=Math.ceil(dist(x,z,u,v)*20);
  for(let j=0;j<=n;j++){
    const U=x+(u-x)*j/n,V=z+(v-z)*j/n;
    assert.equal(w.collide(U,V,.58),null,'clearance '+[U,V]);
    assert.equal(w.onLawn(U,V),false,'missing path '+[U,V])
  }
  for(const mode of ['walk','bike','recumbent']){
    state.mode=mode;
    for(const [X,Z,U,V] of [[x,z,u,v],[u,v,x,z]]){
      player.relocate({x:X,z:Z,pitch:0,yaw:Math.atan2(U-X,Z-V)*180/Math.PI});
      player.keys.add('KeyW');
      for(let j=0;j<1400&&dist(state.x,state.z,U,V)>.38;j++){
        const y=state.foot;
        player.tick(1/90,true);
        step=Math.max(step,Math.abs(state.foot-y))
      }
      assert(dist(state.x,state.z,U,V)<.39,mode+' blocked '+[state.x,state.z,U,V]);
      player.stop();trips++
    }
  }
}
assert(step<.073,'height change '+step);

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,context)
}});
const {Atlas}=await import('../src/atlas.js');
hooks.deregister();
const atlas=Object.assign(Object.create(Atlas.prototype),{world:w});
let routes=0;
for(const [a,b,c,d,max] of [
  [-11.99,.52,11.9,.853,30],[-7.17,.56,-6.84,12.48,15],[7.52,.77,7.94,12.58,15],
  [-6.84,12.48,7.94,12.58,21],[-6.82,-10.52,7.59,-15.31,34]
]){
  const [x,z]=point(a,b),[u,v]=point(c,d);
  for(const mode of ['walk','bike','recumbent'])for(const [X,Z,U,V] of [[x,z,u,v],[u,v,x,z]]){
    const {path,distance}=atlas.routeTo({x:U,z:V},{x:X,z:Z,mode});
    assert(path.length>=2&&distance<max,'Detour '+[a,b,c,d,mode,distance]);
    const points=path.map(([x,z])=>({x,z}));
    for(let i=1;i<points.length;i++)assert(atlas.paths.clear(points[i-1],points[i]));
    routes++
  }
}
console.log({counts,samples,err,trips,step,routes});
