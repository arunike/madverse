import {academicDoors} from './directory-doors.js';

// UW map photographs https://map.wisc.edu/api/v1/map_objects/355.geojson
// and FP&M https://accessibility.fpm.wisc.edu/campus-building-locations-entrances/
// checked against the Dane County 2026 aerial and the mapped ways below.
// Widths and offsets are estimates in metres. First coordinate follows
// the wall from the jamb centre, second faces out towards the sidewalk.
// [OSM outline, point on the connecting walk, local apron outlines...]
const walks=[
  // Educational Sciences (373). Two south doors at nodes 4670095921
  // and 4670095920. Keep the beds between the doors and the corner.
  [153640720,[0,7.3],[-5.98,-.14,1.96,-.14,1.96,2.22,2.87,3.08,
    9.84,3.08,10.76,2.08,10.76,-.14,13.86,-.14,13.86,2.12,14.82,2.85,
    18.94,2.85,20.12,2.11,20.12,-.14,22.98,-.14,22.98,2.26,24.14,3.69,
    26.53,4.84,26.53,6.91,21.48,7.12,21.26,10.03,17.66,10.03,17.66,7.58,
    13.72,7.58,13.72,9.57,10.37,9.57,10.37,7.52,-5.98,7.52]],
  // Engineering Centers (376). Paved forecourt below the stairs on
  // Engineering Drive. Taper the west edge at way 1010834109.
  // https://api.panoramax.xyz/#focus=pic&pic=134d0114-e940-43ad-8faa-a55f7ce7382b
  [56997836,[0,5.46],[-9.74,-.14,10.12,-.14,9.57,4.51,-9.79,6.62]],
  // Atmospheric Sciences (344), east door 4316526611 off the shared
  // walk to Weeks Hall. Leave the rack at the south end of the landing.
  [153660089,[0,2.5],[-1.51,-.14,3.77,-.14,3.77,2.61,-2.02,2.61]],
  // Rust-Schreiner (454). One narrow connection across the lawn.
  // https://api.panoramax.xyz/#focus=pic&pic=d4c3d1dd-21f3-40c8-8b26-effa75cf51e2
  [173499562,[0,7.14],[-1.92,-.14,1.86,-.14,1.86,1.68,1.19,2.38,1.19,7.24,-1.41,7.24,-1.41,2.38,-1.92,1.68]],
  // Air Force ROTC (549). Entrance at the end of the hedge on Monroe,
  // outside the west bay of the covered arcade, way 382198856.
  // https://api.panoramax.xyz/#focus=pic&pic=fe1ddfe4-e61e-4404-a806-7e6d6eef7b21
  [103321356,[0,3.53],[-1.79,-.14,2.65,-.14,2.65,1.58,1.64,3.68,-1.48,3.68,-1.79,2.64]],
  // Wisconsin Institutes for Medical Research (618), north-east door
  // 3801126328 and the bend in way 391316547 beside the bike stands.
  [175079855,[-1.8,8.22],[-6.82,-.14,4.38,-.14,5.47,2.81,1.78,10.34,-.66,10.34,-4.87,3.44]],
  // Animal Science (UW 342). The narrow walk, way 295042224, meets
  // the south jamb. Widen only the landing.
  [37550805,[-1.44,1],[-2.22,-.14,2.12,-.14,2.12,1.25,.45,2.23,-.12,3.65,-2.22,3.65]],
  // Biotron (353). The path to Observatory, way 174361000, bends west.
  [37691896,[0,4.3],[-1.86,-.14,2.05,-.14,2.05,3.82,.96,4.46,-1.23,4.46]],
  // D.C. Smith Greenhouse (464). Wrap the west corner at Babcock and
  // Linden. Stop before the planting and bike racks to the south.
  [38856039,[0,3.3],[-3.66,-.14,2.5,-.14,2.5,1.31,3.82,2.1,3.82,3.48,-3.66,3.48]],
  // Meat Science Lab (426). Paved apron at the north door to way 670944322.
  [38263351,[0,3.8],[-2.58,-.14,3.63,-.14,3.63,3.43,-2.58,3.99]],
  // Meat Science Discovery (703). The inner walk curves under the
  // canopy on way 1289164176. Leave the planting by way 295042215.
  // https://api.panoramax.xyz/#focus=pic&pic=bd7cd929-e2e6-48eb-96d5-2d7f493bbf6c
  [490171328,[0,2.05],[-2.22,-.14,2.22,-.14,2.22,2.24,-2.22,2.01]],
  // Livestock Lab (419). Follow the gap between the window well and the
  // tree, widening out to the shared Linden sidewalk, way 37748536.
  // https://map.wisc.edu/api/v1/map_objects/419.geojson
  [37722267,[0,4.9],[-1.99,-.14,1.98,-.14,1.98,3.23,4.32,3.23,4.32,5,-1.99,5]],
  // Goodnight (392). The covered entrance is on the setback by the
  // southeast corner. Keep the planting along the projecting west wing.
  // https://map.wisc.edu/api/v1/map_objects/392.geojson
  [37862323,[0,7.35],[-2.32,-.14,11.32,-.14,11.32,7.66,-2.32,7.38]],
  // 1910 Linden (538). Capture the separate short west spur, the return
  // beside the door and the joining walk, retaining the central bed.
  [37691885,[0,8.45],[-7.04,-.14,-5.19,-.14,-5.19,4.14,-1.97,4.14,-1.97,-.14,
    1.23,-.14,1.23,2.05,5.67,2.05,5.67,4.63,1.46,4.63,1.46,8.23,-7.04,8.23]],
  // Bock (355). Both sides reach Linden, way 174311672. The tree bed
  // interrupts the direct line from the centre of the doors.
  [38856044,[0,12.1],
    [-5.47,-.14,5,-.14,5,3.51,-5.47,3.51],
    [-5.47,3.3,-1.75,3.3,-2.67,4.21,-2.67,5.97,-1.75,6.86,-5.47,6.86],
    [1.51,3.3,5,3.3,5,6.86,1.51,6.86,2.41,5.97,2.41,4.21],
    [-5.47,6.58,5,6.58,5,10.42,5.6,11.71,-5.84,11.71,-5.47,10.42]
  ]
];

// Reuse the projected wall direction. Skip missing footprints, clipped
// edges and paths not present in a partial campus pack.
export function academicWalks(w,apron){
  if(!w.buildingsGrid||!w.street||!w.roadway)return;
  const [west,north,east,south]=w.bounds;
  for(const [id,tie,...parts] of walks){
    const door=academicDoors[id];
    if(!door)continue;
    const [x,z,wall]=door;
    if(x<west||x>east||z<north||z>south)continue;
    const p=w.buildingsGrid.get(x,z).find(b=>b[0]===id)?.[6]?.[0];
    if(!p)continue;
    const i=2*wall,j=(i||p.length)-2;
    const dx=p[j]-p[i],dz=p[j+1]-p[i+1],n=Math.hypot(dx,dz);
    if(!(n>=3.15))continue;
    const c=dx/n,s=dz/n,u=x-p[i],v=z-p[i+1],t=u*c+v*s;
    if(t<1.55||n-t<1.55||Math.abs(v*c-u*s)>.12)continue;
    const at=(a,d)=>[x+c*a-s*d,z+s*a+c*d];
    const way=w.roadway(...at(...tie));
    if(!way||way[0]!==0&&way[0]!==8)continue;
    const patches=parts.map(part=>{
      const points=[];
      for(let k=0;k<part.length;k+=2)points.push(...at(part[k],part[k+1]));
      return points
    });
    const inside=(a,k)=>k%2?a>=north&&a<=south:a>=west&&a<=east;
    if(patches.every(points=>points.every(inside)))for(const p of patches)apron(p)
  }
}
