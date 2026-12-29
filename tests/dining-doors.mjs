import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,RAD} from '../src/geo.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {registerGlazing} from '../src/building-glazing.js';
import {LETTERS,GLASS,IRON_SASH} from '../src/landmark-surfaces.js';
import {visitWindows} from '../src/shop-windows.js';
import {VENUE_BY_ID} from '../src/dining.js';
import {nearbyCounter} from '../src/pocket.js';

const read=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=read('height'),w=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2));
const addresses=[
  [102744378,[['ians',348.15,459.32],['dottys',348.11,461.82]],[1400,300,110]],
  [102737839,[['gritty',360.56,564.85]],[4050,300,90]],
  [425416196,[['globe',796.32,209.18]]],
  [886357869,[['brats',324.83,244.48]]],
  [245018515,[['canes',363.4,245.25],['colectivo',355.29,244.07]]]
];
for(let z=565;z<584;z+=.21){
  for(const x of [343.28,344,344.32]){
    assert(!w.onLawn(x,z),'Grass at Nitty Gritty');
    assert(!w.collide(x,z,.415),'Frances footway blocked near the patio')
  }
  if(z>567&&z<581)assert.equal(w.collide(341.5,z,.11),'furniture')
}
for(let z=450;z<471;z+=.21){
  assert(!w.onLawn(345.2,z),'Grass in front of Ian’s');
  for(const x of [346.7,347.19])assert(!w.collide(x,z,.415),'Pizza shop sidewalk blocked')
}
const windows=new Map();
let rays=0;
for(const [id,shops,limits] of addresses){
  const b=w.buildings.find(p=>p[0]===id);
  for(const lod of [0,1,2]){
    const m=new Batch();m.doors=[];
    building(m,b,w,lod);
    if(limits)assert(m.idx.length/3<=limits[lod],'Geometry budget for '+id+' at '+lod);
    assert(m.tile.length>0&&m.idx.every(i=>i>=0&&i<m.tile.length));
    for(const values of [m.pos,m.ns,m.tile,m.uv,m.col])assert(values.every(Number.isFinite));
    if(!lod)assert(m.tile.includes(LETTERS));
    const mesh=registerGlazing(m.mesh(new T.MeshBasicMaterial({side:T.DoubleSide})));
    const glazing=mesh.geometry.getAttribute('opening');
    for(let i=0;i<m.tile.length;i++){
      const t=m.tile[i],n=Math.round(t);
      if((n!==GLASS&&n!==IRON_SASH)||t===n)continue;
      assert(!lod,'distant window accidentally tagged');
      const tag=(t-n)*16;
      assert(Number.isInteger(tag)&&tag>=1&&tag<=6);
      assert(m.tile.slice(i,i+4).every(k=>k===t));
      if(m.uv[i*2]===0&&m.uv[i*2+1]===0)assert(glazing?.getW(i)>0,'lost pane coordinates');
      windows.set(tag,(windows.get(tag)||0)+1);i+=3
    }
    for(const [key,X,Z] of shops){
      const p=VENUE_BY_ID.get(key);
      assert.equal(nearbyCounter({...p,mode:'walk'}),p);
      // Use the same physical contact point even at a closed HUD and
      // different camera heights. A label in the shop is not a door.
      const d=m.doors.find(d=>Math.hypot(d.x-X,d.z-Z)<.06);
      if(lod&&!limits&&!d)continue;
      assert(d,key+' has no entry at LOD '+lod);
      const yaw=p.yaw*RAD,forward=new T.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
      assert(forward.x*d.facing[0]+forward.z*d.facing[1]<-.998,key);
      for(const f of [.31,.69,1]){
        const x=d.x+f*(p.x-d.x),z=d.z+f*(p.z-d.z);
        assert.equal(w.collide(x,z,.25),null,key+' blocked');
        assert.equal(nearbyCounter({x,z,mode:'walk'}),p,key+' counter mismatch');
      }
      if(!lod)for(const height of [.96,1.49,1.68]){
        const eye=new T.Vector3(p.x,w.floor(p.x,p.z)+height,p.z);
        const hit=new T.Raycaster(eye,forward).intersectObject(mesh,false)[0];
        assert(hit&&Math.hypot(hit.point.x-X,hit.point.z-Z)<.65,key+' missed the entrance');
        rays++
      }
    }
    mesh.geometry.dispose();mesh.material.dispose()
  }
}
assert.deepEqual([...windows.keys()].sort(),[1,2,3,4,5,6]);
const displays=[
  // id, street doors, near triangle ceiling, image tags per pane
  [102291497,3,1200,{'-1':8,'-2':4}],[102376949,3,2500,{'-3':12}],
  [265142749,2,1900],[415152477,1,500],[420979669,2,1600],
  [425410611,3,2500],[425416184,2,1200],[425416188,1,900],[425416189,1,1450],
  [425416190,2,1250],[425416192,1,1100]
];
// The two western shops occupy separate buildings. The angled windows
// flanking the entrance at 318 are narrower than a standard display.
const northRow=new Map([
  [425416184, [['Madison Modern Market','Princess of India'],2]],
  [425416188, [['Ru Yi'],1]],
  [425416189, [['Metric Forrest'],2]],
  [425416190, [['Taiwan Little Eats','Himali Chulo'],4]],
  [425416192, [['Parthenon Gyros'],2]]
]);
const tagged={};
let lanes=0;
for(const [id,doors,budget,want={}] of displays){
  const b=w.buildings.find(p=>p[0]===id);
  for(const lod of [0,1,2]){
    const m=new Batch();m.doors=[];
    building(m,b,w,lod);
    const mesh=registerGlazing(m.mesh(new T.MeshBasicMaterial({side:T.DoubleSide})));
    const opening=mesh.geometry.getAttribute('opening');
    const panes={};
    for(let i=0;i<m.tile.length;i++){
      const t=m.tile[i],material=Math.round(t);
      if((material!==GLASS&&material!==IRON_SASH)||material===t)continue;
      const tag=(t-material)*16;
      assert(m.tile.slice(i,i+4).every(v=>v===t),'split pane '+id);
      assert(opening?.getW(i)>0,'lost display height '+id);
      for(let j=i;j<i+4;j++){
        const [x,y,z]=m.pos.slice(3*j,3*j+3);
        assert(Math.abs(z-(id===102291497?230:243.66))<.34&&y<(id===102291497?11:7.03));
        if(id===102291497)assert.equal(tag,x<575.45?-1:-2,'display crossed tenant boundary');
        // All corners of a pane must project onto the same clothing rack.
        if(id===102376949)assert.equal(Math.floor((m.pos[i*3]-261.80)/8.6+.5),Math.floor((x-261.80)/8.6+.5),'rack seam on glass');
      }
      panes[tag]=(panes[tag]||0)+1;
      tagged[tag]=(tagged[tag]||0)+1;
      i+=3
    }
    assert.deepEqual(panes,lod?{}:want,'tagged windows '+id+' level '+lod);
    if(!lod){
      assert.equal(m.doors.length,doors,'entry count '+id);
      assert(m.idx.length/3<=budget,'window cost '+id);
      for(const {x,y,z,facing:[u,v]} of m.doors){
        // Check the centre and each side of the door at shelf height.
        for(const offset of [-.28,0,.28]){
          const eye=new T.Vector3(x+u*1.4+v*offset,y+1.24,z+v*1.4-u*offset);
          const hit=new T.Raycaster(eye,new T.Vector3(-u,0,-v),0,2).intersectObject(mesh)[0];
          assert(hit&&hit.distance>1.21,'display in doorway '+id+' '+hit?.distance);
          lanes++
        }
      }
    }
    // The north row has an underlying masonry shell. Test the actual
    // line of sight near the head of each dressed display for occlusion.
    if(!lod&&northRow.has(id)){
      const [names,windows]=northRow.get(id);
      assert.deepEqual(m.doors.map(d=>d.name),names,'shop order '+id);
      let clear=0;
      for(let i=0;i<m.tile.length;i++){
        if(m.tile[i]!==IRON_SASH||m.uv[2*i]!==0||m.uv[2*i+1]!==0)continue;
        const a=i*3,n=new T.Vector3().fromArray(m.ns,a),
          lo=new T.Vector3().fromArray(m.pos,a),hi=new T.Vector3().fromArray(m.pos,a+6);
        if(hi.y-lo.y<2.15||Math.hypot(hi.x-lo.x,hi.z-lo.z)<(id===425416184?3.45:1.2))continue;
        // Aim through each light, avoiding the centre mullion at 330.
        const cols=m.uv[2*i+2],inward=n.clone().negate();
        assert(Number.isInteger(cols)&&cols>0);
        for(let col=0;col<cols;col++){
          const eye=lo.clone().lerp(hi,(col+.5)/cols).addScaledVector(n,1.3);
          eye.y=hi.y-.7;
          const hit=new T.Raycaster(eye,inward,0,1.4).intersectObject(mesh)[0];
          assert(hit&&m.tile[hit.face.a]===IRON_SASH&&Math.abs(hit.distance-1.3)<.003,'bricked up shop '+id);
        }
        clear++;
        i+=3
      }
      assert.equal(clear,windows,'missing recessed shop '+id)
    }
    mesh.geometry.dispose();mesh.material.dispose()
  }
}
const requests=[];
globalThis.Image=class{
  async decode(){requests.push(this.src);if(this.src.includes('kitchen'))throw Error('Offline')}
};
const light={};
visitWindows(light,41,29);
assert.equal(requests.length,0);
visitWindows(light,344,457);
visitWindows(light,350,451);
const maps=light.counterMaps;
await Promise.all([maps.tavernMap.value.userData.loading,maps.kitchenMap.value.userData.loading]);
assert.equal(requests.length,2);
assert.equal(maps.tavernReady.value,1);
assert.equal(maps.kitchenReady.value,-1);
assert.equal(maps.galleyReady.value,0);
assert.equal(maps.bayMap.value,maps.kitchenMap.value);
assert.equal(maps.bayPlate.value,1);
visitWindows(light,790,210);
await maps.galleyMap.value.userData.loading;
assert.equal(requests.length,3);
assert.equal(maps.galleyReady.value,1);
visitWindows(light,363,245);
assert.equal(requests.length,3);
assert.equal(maps.libraryReady.value,0);
assert.equal(maps.bayMap.value,maps.galleyMap.value);
assert.equal(maps.bayPlate.value,2);
visitWindows(light,-104.43,41.04);
await maps.libraryMap.value.userData.loading;
assert.equal(maps.libraryReady.value,1);
assert.equal(requests.length,4);
assert.equal(maps.bayMap.value,maps.libraryMap.value);
assert.equal(maps.bayPlate.value,3);
visitWindows(light,344,457);
assert.equal(maps.bayMap.value,maps.kitchenMap.value);
assert.equal(maps.bayPlate.value,1);
assert.equal(maps.kitchenReady.value,-1);
assert.equal(requests.length,4,'Revisiting should not refetch any window');
// Simulate fast travel while the first plate is decoding. The old
// library request may finish after the new storefront becomes visible.
let finish;
globalThis.Image=class{
  decode(){if(this.src.includes('library'))return new Promise(r=>{finish=r})}
};
const trip={};
visitWindows(trip,-104.43,41.04);
visitWindows(trip,363,245);
const active=trip.counterMaps;
await active.galleyMap.value.userData.loading;
assert.equal(active.galleyReady.value,1);
assert.equal(active.libraryReady.value,0);
finish();
await active.libraryMap.value.userData.loading;
assert.equal(active.libraryReady.value,1);
assert.equal(active.bayMap.value,active.galleyMap.value);
assert.equal(active.bayPlate.value,2);
assert.notEqual(active.tavernMap.value,active.bayMap.value);
console.log('Door rays',rays,'shop panes',Object.fromEntries(windows),'lazy requests',requests.length);

// A cookie shop and an ice cream shop share a wall and must be visible
// simultaneously. Cross the whole shopping district before one decodes.
const received=[];
let bakeryDone;
globalThis.Image=class{
  decode(){
    received.push(this.src);
    if(this.src.includes('cookies'))return new Promise(r=>{bakeryDone=r})
  }
};
const stroll={};
visitWindows(stroll,574,235);
const display=stroll.counterMaps;
await display.creamMap.value.userData.loading;
assert.equal(received.length,2);
assert.equal(display.creamReady.value,1);
assert.equal(display.bayMap.value,display.creamMap.value);
assert.equal(display.bayPlate.value,4);
assert.equal(display.sideMap.value,display.cookiesMap.value);
assert.equal(display.cookiesReady.value,0);
assert.equal(display.bakery.value,1);
visitWindows(stroll,263,238);
await display.outfitterMap.value.userData.loading;
assert.equal(display.sideMap.value,display.tavernMap.value);
assert.equal(display.bakery.value,0);
assert.equal(display.outfitterReady.value,1);
assert.equal(display.bayMap.value,display.outfitterMap.value);
assert.equal(display.bayPlate.value,5);
bakeryDone();
await display.cookiesMap.value.userData.loading;
assert.equal(display.cookiesReady.value,1);
assert.equal(display.sideMap.value,display.tavernMap.value);
assert.equal(display.bakery.value,0);
visitWindows(stroll,363,237);
await display.galleyMap.value.userData.loading;
assert.equal(display.bayMap.value,display.galleyMap.value);
assert.equal(display.bayPlate.value,2);
assert.equal(display.sideMap.value,display.tavernMap.value);
visitWindows(stroll,574,235);
assert.equal(display.bayMap.value,display.creamMap.value);
assert.equal(display.sideMap.value,display.cookiesMap.value);
assert.equal(new Set(received).size,5);
assert.equal(received.length,5);
console.log('Display door rays',lanes,'windows',tagged,'lazy requests',received.length);
