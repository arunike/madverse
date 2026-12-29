// Reuse the stadium meshes, original survey and camera from stadium-south.
import assert from 'node:assert/strict';
import {inPolygon} from '../src/geo.js';
import {PICKETS} from '../src/landmark-surfaces.js';
import * as T from 'three';

export function checkBreese(lod,mesh,world,stadium,drone){
  // OSM 1542802020–31, north shared path to Chadbourne. The five
  // tunnel segments run beneath the seating and press box.
  if(lod===0){
    const walk=[
      [-1123.73,656.85],[-1123.73,661.52],[-1123.68,728.79],
      [-1123.67,737.38],[-1123.66,747.19],[-1123.65,751.95],
      [-1123.71,758.28],[-1123.68,810.62],[-1123.6,821.42],
      [-1123.64,826.48],[-1123.59,831.05],[-1123.55,840.99],[-1123.95,918.91]
    ];
    function clear(x,z){
      assert(!world.collide(x,z,.385),'cycle clearance '+[x,z]);
      assert(!world.onLawn(x,z),'missing paving '+[x,z])
    }
    for(let i=1;i<walk.length;i++){
      const [a,b]=walk[i-1],[A,B]=walk[i],n=Math.ceil((B-b)/.25);
      for(let j=0;j<=n;j++)clear(a+(A-a)*j/n,b+(B-b)*j/n)
    }
    for(const z of [656.9,736.25,751.95,918.91]){
      for(let x=-1128;x< -1123.96;x+=.25)clear(x,z)
    }
    for(const [x,z] of [[-1125,799],[-1123,817],[-1128,833]])clear(x,z);
    assert(!world.collide(-1146,826,.385),'stadium arrival');
    assert(inPolygon(stadium[6],-1123.68,784),'upper deck survey');
    assert(!inPolygon(stadium.groundRings,-1123.68,784),'under the overhang');
    assert.deepEqual(stadium.groundRings.slice(1),stadium[6].slice(1),'bowl');
    for(let z=666;z<=897;z+=.5)assert.equal(world.collide(-1121.5,z,.13),'building','fence '+z)
  }

  const ray=new T.Raycaster();
  function hits(x,y,z,dx,dy){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(dx,dy,0);
    return ray.intersectObject(mesh,false)
  }
  for(const z of [693,708.4,721,731,745,767,781.1,802,825,837,865,879.3]){
    const x=-1123.68,y=world.floor(x,z)+1.68;
    const hit=hits(x,y,z,1,0)[0];
    assert(hit&&hit.point.x> -1122.97&&hit.point.x< -1121.58,'gate face '+[z,lod]);
    if(z===708.4||z===781.1||z===879.3){
      assert.equal(mesh.geometry.attributes.tile.getX(hit.face.a),PICKETS,'gate at '+z)
    }
    const overhead=hits(x,y,z,0,1)[0];
    assert(!overhead||overhead.distance>2,'walk headroom '+[z,lod])
  }
  for(const [x,z] of [[-1114.1,699],[-1112.5,870.2],[-1123.68,774]]){
    const levels=hits(x,52,z,0,-1).map(h=>h.point.y);
    if(z===774)assert(levels[0]>46&&levels[0]<48,'press box');
    else{
      assert(levels[0]>27&&levels[0]<29.5,'top landing '+[z,lod]);
      if(lod<2)for(let j=1;j<=4;j++)assert(levels.some(y=>Math.abs(levels[0]-y-3.19*j)<.05),'ramp '+[z,lod,j])
    }
    assert(drone.lowest(x,z)>levels[0]+2.39,'flight clearance '+[z,lod])
  }
}
