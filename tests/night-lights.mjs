// Street lamps, their map of light, and the lamps on traffic signals. No browser.
import assert from 'node:assert/strict';
import test from 'node:test';
import {CELL,paintLamps} from '../src/lamp-field.js';
import {postRoadLamps,HEAD} from '../src/road-lamps.js';
import {STREET_LAMPS} from '../src/street-lamps.js';
import {lampHeads,windowSpill} from '../src/night-lights.js';
import {litLenses} from '../src/signals.js';
import {Grid} from '../src/geo.js';

const lamp={x:60,z:62,y:5,height:8,power:1};
const sample=({pixels,width},x,z)=>{
  const at=4*(Math.floor(z/CELL)*width+Math.floor(x/CELL));
  return [...pixels.slice(at,at+4)]
};

test('a pool of light is brightest under its lamp and points back at it',()=>{
  const field=paintLamps([lamp],[0,0,120,120],()=>5);
  const under=sample(field,61,61),aside=sample(field,76,61),away=sample(field,110,61);
  assert.ok(under[1]>aside[1]&&aside[1]>0);
  assert.equal(away[1],0);
  assert.ok(aside[0]<100,'The light comes from the west');
  assert.ok(Math.abs(aside[2]-127)<12);
  assert.ok(Math.abs(under[3]*63.75/255-5)<.3,'The ground height is kept');
  const pair=paintLamps([lamp,{...lamp,x:75}],[0,0,120,120],()=>5);
  assert.ok(sample(pair,67,61)[1]>sample(field,67,61)[1])
});

test('no lamp lights the horizon past the edge of the map',()=>{
  const {pixels,width,depth}=paintLamps([{...lamp,x:2,z:2},{...lamp,x:118,z:118}],[0,0,120,120],()=>5);
  assert.ok(pixels[4*(width+1)+1]>0,'Light just inside the edge');
  for(let k=0;k<width*depth;k++){
    const column=k%width,row=Math.floor(k/width);
    if(!column||!row||column===width-1||row===depth-1)assert.equal(pixels[4*k+1],0)
  }
});

// A straight street along x, 10 m wide.
const street=z=>({street:{get:()=>[[2,10,null,'Test Street',[-5000,z,5000,z]]]}});
const post=(tiles,z=0)=>{
  const placed=[];
  postRoadLamps(street(z),tiles,(kind,x,z,a)=>{const o={kind,x,z,a,y:0};tiles.insert(o,x,z);placed.push(o);return o},()=>true);
  return placed
};
test('lamps stand off the road, reach over it and never double up',()=>{
  const near=post(new Grid(52)).filter(o=>Math.abs(o.z)<17);
  assert.ok(near.length>3);
  for(const o of near){
    assert.ok(Math.abs(o.z)>=5.7,'A post in the road at '+o.x);
    if(o.kind==='road-lamp')assert.ok(o.z*Math.cos(o.a)<0,'An arm away from the road')
  }
  for(const [i,o] of near.entries())for(const other of near.slice(0,i))
    assert.ok(Math.hypot(o.x-other.x,o.z-other.z)>5.5)
});
test('a lamp on a signal corner shares the pole',()=>{
  const [x,z]=STREET_LAMPS.find(l=>!l[2]),middle=z-7;
  const tiles=new Grid(52),signal={kind:'traffic_signals',x:x+1,z,y:2,a:0};
  tiles.insert(signal,signal.x,z);post(tiles,middle);
  assert.ok(Number.isFinite(signal.lamp));
  const head=lampHeads(tiles).find(o=>o.y===2);
  assert.equal(head.height,HEAD.height);
  assert.ok(head.z<z&&head.z>middle,'The head hangs over the road')
});
test('the glow follows the lit lens',()=>{
  const lens=(o,stage)=>litLenses(o,stage,0);
  const east={a:Math.PI/2,arm:0};
  assert.ok(lens(east,0)[0].y>lens(east,2)[0].y,'Red is above green');
  assert.equal(lens({...east,arm:-6},0).length,2);
  assert.equal(litLenses({a:0,arm:0},2,1)[0].stage,1,'A north-south head follows its own street')
});
test('large buildings light the ground outside their walls, houses do not',()=>{
  const ring=[0,0,40,0,40,20,0,20],building=kind=>[1,'',kind,0,10,3,[ring]];
  const spill=windowSpill({buildings:[building('university')]});
  assert.ok(spill.length>6);
  for(const {x,z} of spill)assert.ok(x<0||x>40||z<0||z>20,'Light inside the walls');
  assert.equal(windowSpill({buildings:[building('house')]}).length,0)
});
