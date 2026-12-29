// Static bounds generated with scripts/drone-roofs.mjs from the three
// render meshes. They work even before that district has been streamed.
import {inflateSync} from 'three/addons/libs/fflate.module.js';
import {Grid,inPolygon} from './geo.js';
import {lutherId,lutherRoof} from './luther-site.js';
import entries from './drone-roofs.json' with {type:'json'};

const raised=new Set(),tiles=new Grid();
const pad=3; // Includes the drone body and the return planner's sweep.

// Index the mesh bounds, including projecting canopies outside the
// original footprint. Each visited roof is decoded once on first use.
for(const [id,x,z,base,w,h,step,code] of entries){
  raised.add(id);
  tiles.insert({x,z,base,w,h,step,code,values:null},x-pad,z-pad,x+w*step+pad,z+h*step+pad)
}

function decode(tile){
  const packed=atob(tile.code),bytes=new Uint8Array(packed.length);
  for(let i=0;i<packed.length;i++)bytes[i]=packed.charCodeAt(i);
  return inflateSync(bytes,{out:new Uint8Array(tile.w*tile.h)})
}

// Every intersected cell counts. Values are local quarter metres, rounded
// upwards. A zero leaves air over a courtyard or beside a setback.
function sampled(tile,x,z,r,top){
  const {w,h,step,base}=tile;
  const u=x-tile.x,v=z-tile.z;
  if(u< -r||v< -r||u>w*step+r||v>h*step+r)return top;
  const values=tile.values??=decode(tile);
  const left=Math.max(0,Math.floor((u-r)/step)),right=Math.min(w-1,Math.floor((u+r)/step));
  const start=Math.max(0,Math.floor((v-r)/step)),end=Math.min(h-1,Math.floor((v+r)/step));
  let high=0;
  for(let j=start;j<=end;j++)for(let i=left;i<=right;i++){
    high=Math.max(high,values[j*w+i])
  }
  return high?Math.max(top,base+high*.25):top
}

// Same edge test as closest(...,true) without allocating a point at
// every ring during normal flight or the longer return-home scan.
function touches(rings,x,z,r){
  if(inPolygon(rings,x,z))return true;
  for(let k=0;k<rings.length;k++){
    const p=rings[k];
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const dx=p[i]-p[j],dz=p[i+1]-p[j+1],u=x-p[j],v=z-p[j+1];
      const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
      if((u-t*dx)**2+(v-t*dz)**2<r*r)return true
    }
  }
  return false
}

export function roofHeight(world,x,z,r,top){
  const nearby=tiles.get(x,z);
  for(let i=0;i<nearby.length;i++)top=sampled(nearby[i],x,z,r,top);
  const buildings=world.buildingsGrid.get(x,z);
  for(let i=0;i<buildings.length;i++){
    const b=buildings[i],id=b[0];
    if(Math.abs(x-b.x)>b.r+pad||Math.abs(z-b.z)>b.r+pad||raised.has(id))continue;
    if(id===lutherId){
      top=Math.max(top,b[3]+lutherRoof(x,z,r));
      continue
    }
    const height=b[3]+b[4];
    if(height>top&&touches(b[6],x,z,r))top=height
  }
  return top
}
