// node tests/food-carts.mjs — scenery only on the pedestrian mall.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,closest,inPolygon,Grid} from '../src/geo.js';
import {Batch} from '../src/mesh.js';
import {Street} from '../src/street.js';
import {foodCart,placeCarts,cartPrint} from '../src/food-carts.js';
import {Player} from '../src/player.js';
import {nearbyCounter} from '../src/pocket.js';
const file=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const height=file('height');
const world=new Campus(JSON.parse(file('campus')),new Int16Array(height.buffer,height.byteOffset,height.length/2));
const bare=new Grid(52);
placeCarts({buildings:[]},bare);
assert.equal(bare.cells.size,0);
const street=new Street(new T.Scene(),world,{u:{}});
const carts=[...street.tiles.cells.values()].flat().filter(o=>o.kind==='food-cart');
assert.equal(carts.length,9);
assert.equal(new Set(carts.map(o=>o.paint)).size,carts.length);
assert.equal(carts.filter(o=>o.gable).length,3);
assert.equal(carts.filter(o=>!o.hitch).length,1);
assert(carts.every(o=>Math.cos(o.a)*(231-o.z)>2));
const shader=street.surface;
assert.equal(shader.uniforms.cartPrint.value,null);
assert(shader.fragmentShader.match(/uniform\s+sampler/g).length<=10);

const totals=[0,0,0],glass=[0,0,0];
let gap=100,lowest=100,highest=0,trips=0;
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(const o of carts){
  const {x,y,z,a,i,half,depth,wheels,jack}=o,c=Math.cos(a),s=Math.sin(a);
  const point=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  const paved=(X,Z)=>[...world.paved.get(X,Z)].some(area=>area[0]===1&&inPolygon(area[1],X,Z));
  const roads=[...world.street.near(x,z,8)];
  const circles=[...world.solid.near(x,z,8)].filter(t=>!t.rings&&
    !wheels.some(([u,v])=>Math.hypot(t.x-point(u,v)[0],t.z-point(u,v)[1])<.001));
  // City of Madison local vending envelope. Include the drip edges
  // in the body rectangle, and all operating gear in the site.
  assert(4*(half+.05)*(depth+.05)<=56*.3048**2);
  assert.equal(world.collide(x,z,.01),'furniture');
  assert.equal(world.collide(...point(0,depth+.149),.06),'furniture');
  assert.equal(world.collide(...point(0,depth+.753),.344),null);
  for(const side of [-1,0,1]){
    const [x,z]=point(side*.79,depth+.713);
    assert.equal(nearbyCounter({x,z,mode:'walk'}),null,'counter prompt on cart '+i)
  }
  for(const [u,v,h] of [...wheels,jack]){
    const [X,Z]=point(u,v);
    assert.equal(world.collide(X,Z,.04),'furniture');
    assert(paved(X,Z));
    assert(Math.abs(h-world.floor(X,Z))<.001)
  }
  for(let level=0;level<3;level++){
    const m=new Batch(),p=new Batch();
    foodCart(m,o,level,p);
    totals[level]+=m.idx.length/3;glass[level]+=p.idx.length/3;
    assert.equal(p.idx.length,level===2?0:6);
    assert.equal(m.tile.includes(-27),level!==2);
    let X=1000,Z=1000,U=-1000,V=-1000,bottom=100;
    const contacts=[100,100,100];
    for(let k=0;k<m.pos.length;k+=3){
      const u=m.pos[k],h=m.pos[k+1],v=m.pos[k+2];
      assert(Math.abs(Math.hypot(m.ns[k],m.ns[k+1],m.ns[k+2])-1)<1e-6);
      const A=c*(u-x)+s*(v-z),B=c*(v-z)-s*(u-x);
      X=Math.min(X,A);U=Math.max(U,A);Z=Math.min(Z,B);V=Math.max(V,B);
      const b=world.floor(u,v);
      bottom=Math.min(bottom,b);
      highest=Math.max(highest,h-b);
      lowest=Math.min(lowest,h-b);
      if(level)continue;
      for(const road of roads)gap=Math.min(gap,closest(road[4],u,v).dist-road[1]*.5);
      if(h<y+.104)for(const [j,[L,R,g]] of [...wheels,jack].entries()){
        if(Math.hypot(A-L,B-R)<.142)contacts[j]=Math.min(contacts[j],h-g)
      }
      for(const t of circles){
        assert(Math.hypot(t.x-u,t.z-v)>t.r+.24,'cart '+i+' meets '+t.type)
      }
    }
    assert(Math.max(U-X,V-Z)<12*.3048&&Math.min(U-X,V-Z)<10*.3048);
    assert(Math.max(...m.pos.filter((_,k)=>k%3===1))-bottom<10*.3048);
    if(level===0){
      for(const h of contacts)assert(h<=0&&h>=-.013);
      const mesh=m.mesh(mat);
      // Look past the counter into a real recess at the walk-up window.
      const [u,v]=point(.148,depth+1);
      const trace=new T.Raycaster(new T.Vector3(u,y+1.43,v),new T.Vector3(s,0,-c));
      const hit=trace.intersectObject(mesh)[0];
      assert(hit&&hit.distance>1.8,'sealed hatch on cart '+i);
      for(let k=0;k<p.pos.length;k+=3){
        const dx=p.pos[k]-x,dz=p.pos[k+2]-z;
        assert(Math.abs(-s*dx+c*dz-depth)<.026);
        assert(p.pos[k+1]>y+1&&p.pos[k+1]<y+2.3)
      }
      mesh.geometry.dispose()
    }
  }
}
assert(gap>.52,'clipped path by a site, minimum '+gap);
assert(lowest>-.039&&highest<3.048);
assert(totals[0]<15500&&totals[1]<3050&&totals[2]<960);
street.update(140,230,1,1);
const glassTiles=[...street.visible.values()].filter(t=>!t.lod&&t.items.some(o=>o.kind==='food-cart'));
assert(glassTiles.length>0);
const sha=street.contact.mesh.geometry.attributes;
for(const o of carts){
  const c=Math.cos(o.a),s=Math.sin(o.a);
  if(street.visible.get(street.tiles.key(o.x,o.z))?.lod!==0)continue;
  const [u,v]=o.jack,x=o.x+c*u-s*v,z=o.z+s*u+c*v;
  let points=0;
  for(let i=0;i<sha.position.count;i++){
    if(Math.hypot(sha.position.getX(i)-x,sha.position.getZ(i)-z)>.15)continue;
    if(Math.abs(sha.spot.getW(i)-.53)<.001&&Math.abs(sha.spot.getZ(i)+.32)<.001)points++;
  }
  assert.equal(points,4,'no support contact on '+o.i)
}
for(const {mesh} of glassTiles){
  assert(mesh.layers.isEnabled(1));
  assert(mesh.children.some(m=>m.material.transparent&&!m.material.depthWrite&&!m.layers.isEnabled(1)))
}
// Keep the two short pavement repairs off the library steps, grass
// and bed. These checks deliberately sample outside the cart colliders.
for(const p of [[97,221],[103,222],[152,235],[168,235],[182,234],[201,236]]){
  assert(!world.onLawn(...p),'lawn on the mall '+p)
}
for(const p of [[93,219],[95.4,219.12],[101,216.5],[195,237]])assert(world.onLawn(...p),'lost border '+p);
assert.equal(world.collide(150.5,217.2,.34),null);
assert.equal(world.collide(120.8,179.034,.219),'wall');
assert.equal(world.floor(122.28,181.544),4.94);
// Use real held-forward movement. Include the spine, both walks
// and the two routes past the Memorial Library entrance.
const segments=[
  [[99.1,226.9],[110.4,229.7]],[[110.4,229.7],[206,231.3]],
  [[120.6,221.4],[205,223]],[[105,238.5],[205.8,240.6]],
  [[150.3,230.4],[150.5,217.2]],[[146.6,230.3],[146.5,239.3]]
];
for(const mode of ['walk','bike','recumbent'])for(const pair of segments)for(const j of [0,1]){
  const [[x,z],[X,Z]]=[pair[j],pair[1-j]];
  const state={mode},player=new Player(world,state,{step(){}},()=>{});
  player.relocate({x,z,yaw:Math.atan2(X-x,z-Z)*180/Math.PI,pitch:0});
  assert(Math.hypot(state.x-x,state.z-z)<.001);
  player.keys.add('KeyW');
  const near=()=>Math.hypot(state.x-X,state.z-Z)<.12;
  for(let f=0;!near()&&f<6100;f++)player.tick(1/90);
  assert(near(),mode+' stopped on '+[x,z,X,Z]+' at '+[state.x,state.z]);
  trips++
}
// Reuse one sheet for the whole street. At 4 bytes per texel,
// 256 by 512 with the full mip chain stays under 700,000 bytes.
let made=0,disposed=0;
const pen=new Proxy({createRadialGradient:()=>({addColorStop(){}})},
  {get:(target,key)=>target[key]??((...v)=>assert(v.every(Number.isFinite)))});
globalThis.document={createElement:()=>{made++;return {getContext:()=>pen}}};
const sheet=shader.uniforms.cartPrint;
cartPrint(shader,false);
sheet.value.addEventListener('dispose',()=>disposed++);
for(let n=0;n<carts.length;n++)cartPrint(shader,false);
assert.equal(made,1);
assert.equal(sheet.value.image.width,512);
cartPrint(shader,true);
assert.equal(made,2);assert.equal(disposed,1);
assert.equal(sheet.value.image.width,256);
assert.equal(sheet.value.image.height,512);
sheet.value.dispose();
delete globalThis.document;

console.log({carts:carts.length,totals,glass,gap,lowest,highest,trips})
