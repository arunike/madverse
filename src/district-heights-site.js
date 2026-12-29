// UW 1299 at 611 Eagle Heights. Use the southwest gym corner and long
// north wall of OSM 36969789 as the local frame. Positive v faces the
// drop-off. https://map.wisc.edu/api/v1/map_objects/690.geojson
export const heightsId=36969789;
export const angle=.440464;
const c=Math.cos(angle),s=Math.sin(angle);
export const point=(u,v)=>[-3005.18+c*u-s*v,-1261.92+s*u+c*v];
const ring=p=>p.flatMap(([u,v])=>point(u,v));
export const entry=38.42;
export const racks=[31.51,32.32,44.58,45.39];
export const posts=[entry-2.27,entry+2.27],row=16.61;

// The corner of the childcare wing is round in UW Housing's rear view.
// The door sits in a recess between the two front walls. Preserve the
// map outline for the atlas and roof audit, use this one only at grade.
export const eastEnd=[[62.4,-28.26],[63.43,-28.05],[64.26,-27.49],
  [64.81,-26.64],[65,-25.62],[65,-5.89],[64.81,-4.88],
  [64.26,-4.05],[63.43,-3.48],[62.4,-3.28]];
export const front=[[52.86,13.15],[40.19,13.15],[40.19,11.87],
  [36.65,11.87],[36.65,13.15],[19.45,13.15]];

// OSM 37018844 is the original rectangular play surface. The 2026
// county imagery shows a larger rounded yard and a separate garden.
// Model individual fence runs, not a solid courtyard. Leave the access
// beside the western trees open where the boundary is obscured.
export const runs=[
  [[17.8,-32.85],[17.8,-38.3]],
  [[17.8,-40.32],[17.19,-57],[18.91,-62],[21.64,-66.48],[27.75,-70.59],
    [32.7,-71.94],[38.6,-72.69],[43.22,-72.42],[47.49,-71.24],
    [51.07,-68.81],[53.22,-65.62],[54.13,-61.53],[54.13,-57.23],
    [56.8,-57.23],[56.8,-43.66],[55.35,-43.66],[55.35,-33.28],[53.56,-33.28],[53.56,-32.85]],
  [[42.11,-57.23],[54.13,-57.23]],
  [[42.11,-57.23],[42.11,-52.17]],
  [[42.11,-50.66],[42.11,-45.13]],
  [[42.11,-43.66],[42.11,-32.85]],
  [[42.11,-43.66],[43.48,-43.66]],
  [[45.14,-43.66],[55.35,-43.66]]
];
export const shades=[[32.66,-55.55,7.92,5.45,3.19],[24.04,-63.72,2.94,2.99,2.39],[27.32,-62.94,2.94,2.99,2.39]];
export const hut=[51.23,-47.42];

export function heightsGround(w,apron){
  const b=w.buildings.find(b=>b[0]===heightsId);
  if(!b)return;
  b.groundRings=[ring([[0,-32.85],[53.57,-32.85],[53.57,-28.26],...eastEnd,
    [52.86,-3.28],...front,[19.45,0],[0,0]])];
  function solid(points,type){
    const p=ring(points);
    w.solid.extent({type,rings:[p]},p,.57)
  }
  const rect=(u,v,r,t)=>[[u-r,v-t],[u+r,v-t],[u+r,v+t],[u-r,v+t]];
  // OSM 36970104 runs at v=18.5–19.2. Keep the through path clear.
  for(const u of posts)solid(rect(u,row,.392,.392),'wall');
  for(const u of racks)solid(rect(u,14.31,.066,.428),'furniture');
  // The service stair, screen and cooling cabinet are not public entries.
  solid(rect(11.246,-33.617,2.453,.72),'wall');
  solid(rect(43.83,-34.614,1.407,1.708),'wall');
  solid(rect(55.176,-28.937,1.014,.57),'wall');
  for(const u of [13.614,17.394,20.992,24.849])w.circle(...point(u,-34.77),.152,'wall');
  apron(ring(rect(entry,15.88,8.66,4.27)));
  apron(ring(rect(36.1,-35.57,6.17,3.47)));
  apron(ring([[42.94,-43.89],[44.72,-43.89],[44.72,-41.73],[43.94,-40.97],
    [42.93,-40.97],[42.94,-39.19],[42.02,-39.19],[42.02,-41.98],[42.94,-41.98]]));
  // Split the granular surface on either side of the dark path.
  // The garden walk goes around a central island of grass.
  function patch(kind,...paths){
    const p=paths.map(ring),area=[kind,p];
    w.paved.extent(area,p[0]);w.areasGrid.extent(area,p[0],2)
  }
  patch(2,rect(30.81,-47.57,11.3,9.65));
  patch(4,[[19.95,-56.21],[31.76,-56.21],[31.63,-49.38],[31.75,-46.69],
    [28.31,-38.64],[19.95,-38.64]]);
  patch(4,[[33.46,-56.21],[40.87,-56.21],[40.87,-38.64],[29.93,-38.64],
    [33.42,-46.38],[33.34,-49.64]]);
  patch(1,[[41.86,-45.07],[43.39,-45.07],[43.45,-54.12],[44.88,-55.09],
    [49.38,-55.09],[51.08,-53.12],[53.07,-53.12],[53.07,-51.94],
    [51.09,-51.94],[47.4,-46.95],[44.63,-43.95],[41.86,-43.95]],
    [[44.67,-46.25],[49.86,-52.67],[48.74,-53.91],[45.18,-53.91],[44.67,-53.36]]);
  for(const run of runs)for(let i=1;i<run.length;i++){
    const [x,z]=run[i-1],[u,v]=run[i],f=.053/Math.hypot(u-x,v-z);
    const dx=(z-v)*f,dz=(u-x)*f;
    solid([[x+dx,z+dz],[u+dx,v+dz],[u-dx,v-dz],[x-dx,z-dz]],'railing')
  }
  for(const [x,z,width,depth] of shades){
    for(const a of [-1,1])for(const d of [-1,1])
      w.circle(...point(x+a*width/2,z+d*depth/2),.07,'furniture')
  }
  for(let i=0;i<6;i++){
    const a=Math.PI*i/3;
    w.circle(...point(hut[0]+2.63*Math.cos(a),hut[1]+2.63*Math.sin(a)),.093,'furniture')
  }
}
