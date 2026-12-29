// Reuse the district test's existing building meshes. A joined wall
// keeps the separate opening seeds and the original metric weathering.
import assert from 'node:assert/strict';
import {registerGlazing} from '../src/building-glazing.js';
import {CUT_STONE,ENAMEL,TERRACOTTA} from '../src/landmark-surfaces.js';

// Registered openings and the number of individual lights within them.
const apertures=new Map([
  [-17899257,[126,623]],[56997838,[78,423]],[107463303,[237,1745]],
  [37748615,[37,1108]],[38856039,[15,618]],[39201160,[28,538]],[1543013592,[26,787]]
]);

export function checkStrips(id,m,lod){
  const smithClose=!lod&&id===38856039;
  if(!smithClose&&(lod!==1||!apertures.has(id)))return;
  const g=registerGlazing(m.mesh(null,false)).geometry;
  const data=g.attributes.opening.array;
  const {uv,idx,tile,pos}=m;
  let count=0,lights=0;
  for(let i=0;i<tile.length;i++){
    if(!data[4*i+3]||data[4*i]||data[4*i+1])continue;
    count++;lights+=uv[2*i+2]*uv[2*i+5]
  }
  assert.deepEqual([count,lights],smithClose?[16,618]:apertures.get(id),'window grid '+id);
  g.dispose();

  // Count the actual continuous spans. Check both UV directions and V
  // phase at the lower edge, including the non-zero terracotta origin.
  const near=(a,b)=>Math.abs(a-b)<.0001;
  const span=(t,width,height,u,v,base,n,offset=0)=>{
    let seen=0;
    for(let k=0;k+5<idx.length;k+=3){
      const i=idx[k],p=i*3;
      if(tile[i]!==t||idx[k+1]!==i+1||idx[k+2]!==i+2||idx[k+3]!==i||
        idx[k+4]!==i+2||idx[k+5]!==i+3)continue;
      const w=Math.hypot(pos[p+3]-pos[p],pos[p+5]-pos[p+2]);
      if(!near(w,width)||!near(pos[p+10]-pos[p+1],height)||!near(uv[2*i+1],base))continue;
      assert(near(uv[2*i],offset)&&near(uv[2*i+2],offset+u)&&near(uv[2*i+5],base+v),
        'UV scale or phase '+[id,t,width]);
      if(!height)assert(m.ns[p+1]>.99,'exposed cap must face up');
      seen++
    }
    assert.equal(seen,n,'wall span '+[id,t,width,height])
  };
  if(id===-17899257){
    const w=Math.hypot(.41,67.2);
    span(TERRACOTTA,w,9.56,w/.588,9.56/.588,5.18/.588,1)
  }
  if(id===107463303)span(CUT_STONE,78.1,1.444,78.1/3.25,1.444/3.25,4.406/3.25,1);
  if(id===56997838)for(const y of [9.29,13.61])
    span(ENAMEL,62.767,.76,62.767/3.25,.76/3.25,(y+3.15)/3.25,1,4.32/3.25);
  if(id===37748615)span(CUT_STONE,79.776,2.96,79.776/2.8,1,0,2);
  if(id===38856039){
    // The near model splits the range at the bay nearest the culling boundary.
    for(const w of smithClose?[17.667,11.778]:[29.445])span(7,w,3.6,w/2.8,1,0,2)
  }
  if(id===39201160)span(CUT_STONE,19.062,2.522,19.062/2.8,1,0,1);
  if(id===1543013592){
    for(const w of [.056,.057])span(ENAMEL,w,.862,1,1,0,36);
    span(ENAMEL,.056,0,1,1,0,4)
  }
}
