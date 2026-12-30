// UW 452. The original outline includes both projecting roofs, including
// most of the west window gallery. All heights are metres above the lake.
export const rennebohmId=107463313;
export const rim=37.18,roof=36.84,ledge=16.19,pond=12.12,labs=12.98;
export const towerAngle=Math.atan2(70.16,31.105),length=Math.hypot(70.16,31.105);
const c=Math.cos(towerAngle),s=Math.sin(towerAngle);
export const point=(u,v)=>[-2343.405+u*c-v*s,-189.96+u*s+v*c];
const corners=(...q)=>q.flatMap(a=>point(...a));
export const inset=4.82,post=.67,step=(length-2*post)/8;
export const shaft=[-2301,-119.3,-2301.2,-127,-2305.2,-126.8,...point(length,-9.51),
  ...point(length,0),...point(0,0),
  ...point(0,-9.61),-2333.9,-192.3,-2331,-193.9,-2332.7,-197.2,-2329.4,-199.3,
  -2325.4,-193.1,-2325.44,-189.78,-2323.09,-190.79,-2296.48,-152.42,-2298.54,-151.53,
  -2296.59,-148.67,-2294.39,-149.62,-2293.17,-147.32,-2292.34,-144.41,-2291.2,-127.9,-2291.1,-119.7];
// The rooftop screen has a nearly straight west face and a splayed east
// edge. The actual air equipment sits in the open space between the two.
export const screen=corners([8.94,-4.77],[10.26,-13.66],[59.71,-23.93],[67.14,-21.12],[67.14,-4.77]);

// Wall below the cantilever. The outer glazing terminates against the
// Highland connector at the existing south corner of the map outline.
export const westWing=[-2342.5,-124.8,...point(60.02,-inset),...point(4.92,-inset),-2342.78,-185.44];
export const basement=[-2340.92,-125.51,...point(60.02,-inset),...point(9.53,-inset),-2341.16,-180.87];
export const garden=[-2315.17,-118.2];
export const galleryPillars=[post,length-post].map(u=>point(u,-.74));

export function rennebohmGround(w,apron){
  const b=w.buildings.find(b=>b[0]===rennebohmId);
  if(b?.[6][0].length!==58)return;
  const p=b[6][0];
  // Wall, shelter and support footprints are separated so walkers can
  // pass beneath the high lounge and around the two round columns.
  b.groundRings=[[-2239.08,-198.245,...p.slice(2,34),...point(length,-9.51),...point(length,-inset),
    ...point(60.02,-inset),...basement.slice(0,2),...basement.slice(-2),
    ...point(9.53,-inset),...point(0,-inset),...point(0,-9.61),...p.slice(46)]];
  for(const [x,z] of galleryPillars)w.circle(x,z,.503,'wall');
  // Fins at the two ends extend down to the ground. The others are
  // enclosed by the window gallery.
  for(const i of [1,6,7]){
    const u=post+i*step;
    const p=corners([u-.5,-inset],[u+.5,-inset],[u+.5,-.17],[u-.5,-.17]);
    w.solid.extent({type:'wall',rings:[p]},p,.57)
  }
  // Door apron and the round end of the Healing Garden walkway.
  apron([-2301.2,-124,-2291.04,-124,-2291.12,-116.93,-2292.48,-116.93,
    -2292.36,-111.51,-2299.49,-111.11,-2299.6,-116.45,-2301.13,-116.39]);
  apron([-2315.3,-120.93,-2301.12,-121.55,-2300.91,-116.35,-2315.1,-115.73]);
  const [x,z]=garden;
  apron(Array.from({length:20},(_,i)=>[x+5.06*Math.cos(i*Math.PI/10),z+5.06*Math.sin(i*Math.PI/10)]).flat());
  w.circle(x,z,1.91,'wall');
  // The short connector beneath the projecting west gallery leads to
  // the service door between the two runs of low planting.
  apron([-2344.35,-134.16,-2340.65,-134.2,-2340.65,-132.03,-2344.35,-132.03]);
  // Pavers in the outer bay beneath the north end of the west tower.
  apron(corners([-.11,-5.12],[9.66,-5.12],[9.66,.5],[-.11,.5]));
  const rail=[...rampPoint(2.068,0),...rampPoint(2.205,0),
    ...rampPoint(2.205,lower.r+.112),...rampPoint(2.068,lower.r+.112)];
  w.solid.extent({type:'wall',rings:[rail]},rail,.57);
  w.circle(...pier,.233,'wall');
  // North stairs and stair-tower entrance front the service walk.
  apron([-2344.34,-195.8,-2332.81,-200.78,-2328.06,-200.87,-2325.22,-193.27,
    -2330.23,-185.61,-2337.78,-183.11,-2342.4,-188.89]);
  apron([-2242.1,-199.65,-2220.23,-199.46,-2218,-186.39,-2239.85,-186.37]);
}

export function rennebohmShadow(m,b,volume){
  volume(m,b.groundRings||b[6],.22,11.83);
  volume(m,[westWing],5.88,pond);
  volume(m,[shaft],ledge,roof,rim);
  volume(m,[screen],roof,39.54)
}

// The exterior metal service stair at the open east tip is set away
// from the north walk. The two short runs have a common flat landing.
export const stairAngle=Math.atan2(-6.9,15.3)-Math.PI/2;
const ca=Math.cos(stairAngle),sa=Math.sin(stairAngle);
export const rampPoint=(x,z)=>[-2235.9+ca*x-sa*z,-191.2+sa*x+ca*z];
export const pier=[-2234.1,-197.58];
export const upper={l:1.6,r:5.11,n:11,h:5.067,g:3.214};
export const lower={l:6.35,r:9.86,n:11,h:3.214,g:1.489};
export function serviceFloor(x,z,ground){
  const a=x+2235.9,b=z+191.2,v=a*ca+b*sa,u=b*ca-a*sa;
  if(v<-.07||v>2.188||u<0||u>lower.r+.32)return ground;
  const f=u<upper.r?upper:lower;
  const t=Math.max(0,(u-f.l)/(f.r-f.l));
  return Math.max(ground,f.h+(f.g-f.h)*t)
}
