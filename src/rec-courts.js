// Cole, Witte and Nielsen. See tests/rec-courts.md and tests/nielsen-courts.md.
// Coordinates in metres in the game's east/south frame. Each net shares
// the origin and rotation of the court paint.
export const west={x:-1229.61,z:4.09,a:.0095,width:86.09,depth:35.49,centres:[-34.74,-21.12,-7.46,7.46,21.12,34.74]};
// The three blue courts and two blacktops share a fence. Locate the
// north slab relative to that edge so the two surfaces meet exactly.
export const east={x:-1157.48,z:28.22,a:.016,width:45.22,depth:36.62,centres:[-14.62,0,14.62]};
const [bx,bz]=at(east,0,-east.depth/2-18.19);
export const hoops={x:bx,z:bz,a:east.a,width:east.width,depth:36.38,centres:[-10.68,10.68],post:14.16,mid:.55};
export const sand={x:-1232.74,z:36.89,a:.0079,width:57.97,depth:22.84};
export const witte={x:303.16,z:649.44,a:.0158,width:27.54,depth:24.56};

// The net is offset from the footprint centre. Keep v=0 at the net
// so the 8 pairs of posts and the stripes agree. North is the only
// opening on the perimeter with a mapped approach and a visible gate.
export const nielsen={
  x:-2467.43,z:-367.62,a:.01335,width:134.1,depth:36.52,mid:.82,gate:-27.77,
  centres:[-57.4,-41,-24.6,-8.2,8.2,24.6,41,57.4]
};
export function at(site,u,v){
  const c=Math.cos(site.a),s=Math.sin(site.a);
  return [site.x+c*u-s*v,site.z+s*u+c*v]
}
function rectangle(site,w=site.width/2,d=site.depth/2){
  return [...at(site,-w,-d),...at(site,-w,d),...at(site,w,d),...at(site,w,-d)]
}

// The 2017 elevation peaks are centred over the lamps, not their feet.
// First three columns identify the original records. The last three
// locate the mast base and point the beam into the fenced court.
export const lights=[
  [-1271,-16,15.1,-1271.91,-15.53,-.82],
  [-1230,-15,15.2,-1229.99,-14.96,west.a],
  [-1187,-14,15.1,-1187.55,-14.46,.82],
  [-1272,24,14.8,-1272.29,23.44,-2.1],
  [-1233,24,15.2,-1233.28,23.86,Math.PI+west.a],
  [-1188,25,14.8,-1187.75,24.52,2.1]
];
// Keep all subsequent tree IDs and canopy seeds stable. These small
// evergreens and the line south of the east courts appear in 2024/26
// county imagery but were not picked up by the older survey.
const trees=[
  [-1160.61,-28.91,4.23,1],[-1156.87,-28.94,4.84,1],
  [-1152.69,-29.29,4.77,1],[-1139.91,-29.73,4.03,1],
  [-1153.63,49.98,5.13,0],[-1140.61,50.18,5.69,0]
];

export function markCourts(w){
  // Packed pitch polygons have no IDs. Check all six blue courts
  // together with the sand instead of changing every grass pitch.
  const spots=new Set([-1269.9,-1256,-1242.6,-1227.8,-1214.1,-1200.3]);
  const eastSpots=new Map([[-1147.6,41.8],[-1162.2,41.6],[-1176.8,41.3],[-1153.2,7.4],[-1174.7,7.1]]);
  const outdoor=new Map([[-2519.2,-355.6],[-2502.8,-355.4],[-2486.4,-355.1],[-2469.8,-354.9],
    [-2453.4,-354.6],[-2437,-354.5],[-2420.5,-354.4],[-2404,-354]]);
  let cole,pits;
  for(const area of w.areas){
    const [k,ring]=area,p=ring[0];
    if(p.length!==8)continue;
    if(k===0&&p[0]===-1261.8&&p[1]===48.1&&p[4]===-1203.7)cole=area;
    if(k===0&&p[0]===289.2&&p[1]===661.5&&p[4]===317.1)pits=area;
    if(k===7&&p[1]>15&&p[1]<17&&p[3]< -6)spots.delete(p[0]);
    if(k===7&&p[1]===eastSpots.get(p[0]))eastSpots.delete(p[0]);
    if(k===7&&p[1]===outdoor.get(p[0])&&p[5]< -377.5)outdoor.delete(p[0])
  }
  if(!outdoor.size&&w.buildings?.some(b=>b[0]===38064535)){
    const {mid,depth,width}=nielsen;
    const pad=(u,v,r,h)=>[...at(nielsen,u-r,v-h),...at(nielsen,u-r,v+h),
      ...at(nielsen,u+r,v+h),...at(nielsen,u+r,v-h)];
    w.nielsenCourts=[7,[pad(0,mid,width/2,depth/2)]];
    // Narrow concrete apron under the grandstand and the double gate
    // at the end of the parking aisle. The west verge remains grass.
    w.areas.push(w.nielsenCourts,[1,[pad(0,23.98,67.05,4.92)]],
      // Path between the eastern screen and the garage, turning
      // north toward the covered landing. No east court gate.
      [1,[[-2395.6,-394.12,-2396.12,-387.12,-2396.29,-385.4,-2398.18,-383.12,
        -2398.71,-381.82,-2399.77,-337.59,-2397.55,-337.59,-2396.52,-381.52,
        -2396.18,-382.18,-2394.37,-384.41,-2394.05,-386.65,-2393.52,-394.12]]],
      [1,[[-2497.28,-389.21,-2497.28,-385.22,-2493.19,-385.17,
        -2493.19,-387.72,-2491.96,-387.72,-2491.96,-389.21]]],
      [2,[[-2505.2,-390.1,-2505.2,-385.45,-2497.28,-385.35,
        -2497.28,-389.12,-2491.86,-389.12,-2491.86,-390]]])
  }
  if(pits){
    pits[0]=8;w.wittePits=pits
  }
  if(!cole||spots.size)return;
  cole[0]=8;
  // Keep the whole pad in the athletic category so a car cannot
  // be assigned a spot on the asphalt between the blue rectangles.
  const slab=[7,[rectangle(west)]];
  w.coleSurfaces=[slab,cole];
  if(!eastSpots.size){
    w.eastCourts=[east,hoops].map(site=>[7,[rectangle(site)]]);
    w.areas.push(...w.eastCourts)
  }
  // Extend the path on the southwest corner to the gate. Preserve
  // its centreline, which already meets the sidewalk on Walnut.
  w.areas.push(slab,[1,[[-1277.9,16.5,-1277.9,22.55,-1271.4,22.55,-1271.4,16.5]]]);
  for(const t of w.trees){
    if(t[0]<-1273||t[0]>-1186||t[1]<-16||t[1]>25)continue;
    const i=lights.findIndex(([x,z,h])=>t[0]===x&&t[1]===z&&t[2]===h);
    if(i>=0)t.splice(0,4,...trees[i])
  }
}

// Give the sand a clear footprint even where another mapped area
// covers the entire residence hall lawn. Smooth the gridded ground
// across each court, then ease back into the surveyed grade at edges.
export function gradeCourts(w){
  const [ox,oz,X,Z]=w.bounds;
  const bed=(site,area,height,gx,gz)=>{
    if(area[0]===8)w.paved.extent(area,area[1][0]);
    const x=site.x,z=site.z,width=site.width*.5,depth=site.depth*.5;
    const l=Math.floor((x-width)/2)*2-4,r=Math.ceil((x+width)/2)*2+4;
    const n=Math.floor((z-depth)/2)*2-4,s=Math.ceil((z+depth)/2)*2+4;
    if(ox>l||oz>n||X<r||Z<s)return;
    for(let a=l;a<=r;a+=2)for(let b=n;b<=s;b+=2){
      const d=Math.max(Math.abs(a-x)-width,Math.abs(b-z)-depth);
      // Keep the south court edge on its own datum. The grid row
      // between the windscreen and sand belongs to both approaches.
      const blend=site===sand?(b-22)*.25:1;
      const t=Math.max(0,Math.min(1,blend,(4.3-d)*.36));
      const i=(a-ox)*.5+(b-oz)*.5*w.cols;
      const y=height+gx*(a-x)+gz*(b-z);
      w.elevation[i]=Math.round(w.elevation[i]*(1-t)+y*100*t)
    }
  };
  // 2024 USGS ground returns, tile 16TCN302772. A single plane
  // rising 0.975% to the south fits all eight baselines.
  if(w.nielsenCourts){
    // Continue the surveyed plane beneath the bleachers. The packed
    // surface drops by almost a metre under the eastern switchback.
    const site={x:nielsen.x+2,z:nielsen.z+5.5,width:139.6,depth:47.95};
    bed(site,w.nielsenCourts,1.873+5.5*.00975-2*.000096,-.000096,.00975);
    // The garage passage continues south past the switchback. Ease
    // into the lower ground here over 12 m instead of one grid cell.
    bed({x:-2401,z:-331,width:12,depth:6},w.nielsenCourts,1.688,0,-.07)
  }
  if(w.coleSurfaces){
    bed(west,w.coleSurfaces[0],3.75,.00367,.01028);
    bed(sand,w.coleSurfaces[1],3.952,.00555,-.00146)
  }
  if(w.eastCourts){
    bed(east,w.eastCourts[0],3.933,.00037,.00494);
    bed(hoops,w.eastCourts[1],3.764,.00075,.0047)
  }
  if(w.wittePits){
    bed(witte,w.wittePits,1.826,-.00068,-.00156);
    // The 2017 grid still includes two mounds from the Witte
    // renovation. Rejoin the south sidewalk on the 2024 grade.
    if(ox<=278&&oz<=658&&X>=322&&Z>=670){
      for(let a=278;a<=322;a+=2)for(let b=660;b<=668;b+=2){
        const fall=Math.max(0,b-664);
        const y=1.836-.044*fall-.0026*Math.abs(a-300)-.012*Math.max(0,a-312);
        const t=Math.min(1,(b-658)*.3,(a-276)*.164,(324-a)*.222);
        const i=(a-ox)*.5+(b-oz)*.5*w.cols;
        w.elevation[i]=Math.round(w.elevation[i]*(1-t)+100*y*t)
      }
    }
  }
}

export function recTile(w,x,z){
  if(!w.coleSurfaces&&!w.wittePits)return false;
  const a=w.areasGrid.get(x,z);
  return !!(w.coleSurfaces?.some(area=>a.includes(area))||
    w.eastCourts?.some(area=>a.includes(area))||w.wittePits&&a.includes(w.wittePits))
}

// Aisles around the nets are guide connections, not extra strips of
// concrete. A route out of the fenced court must go through a gate.
export function courtPaths(w,add){
  const cross=(site,lanes,north,south)=>{
    const pt=(u,v)=>at(site,u,v);
    for(const v of [north,south])add(0,lanes.flatMap(u=>pt(u,v)));
    for(const u of lanes)add(0,[...pt(u,north),...pt(u,0),...pt(u,south)])
  };
  if(w.nielsenCourts){
    const pt=(u,v)=>at(nielsen,u,v);
    // Leave space for the benches beside each umpire position.
    cross(nielsen,[-65.97,-48.1,-31.7,-15.3,1.1,17.5,33.9,50.3,65.6],-14.26,15.12);
    add(0,[-2495,-391.3,-2494.3,-388.5,...pt(nielsen.gate,-18.89),
      ...pt(nielsen.gate,-14.26),...pt(-31.7,-14.26)]);
    // Reach the gate around the outside of the west wall. Only the
    // service lane and footway are paved, not the grass shortcut.
    add(0,[-2544.3,-388.2,-2534.38,-389.64,-2509.5,-388.35,-2494.3,-388.5])
  }
  if(w.wittePits){
    cross(witte,[-13.43,0,13.43],-7.6,7.6);
    add(0,[...at(witte,13.43,-7.6),319.24,640.6,320.79,629.8,320.84,621.14,325.2,621]);
    add(0,[...at(witte,-13.43,-7.6),282.81,633.43,279.56,628.4,278.62,626.97]);
    add(0,[...at(witte,-13.43,7.6),275.3,657.9,265.3,663.88,265.38,667.27,272.49,669.09])
  }
  if(!w.coleSurfaces)return;
  if(w.eastCourts){
    // The two tennis gates face the path. The basketball sideline
    // is open to the same walk along its full length.
    cross(east,[-21.91,-7.31,7.31,21.91],-16.95,16.95);
    add(0,[...at(east,-21.91,-16.95),-1181.07,10.96,-1181.06,8.49]);
    add(0,[...at(east,-21.91,16.95),-1181.41,44.18]);
    cross(hoops,[-20.1,0,20.1],-16.48,16.48);
    add(0,[-1180.88,-9.36,...at(hoops,-20.1,0),...at(hoops,0,0),...at(hoops,20.1,0)]);
    add(0,[-1181.06,8.49,...at(hoops,-20.1,16.48)])
  }
  cross(west,[-42.12,-27.93,-14.29,0,14.29,27.93,42.12],-15.65,15.89);
  add(0,[-1272.9,19.8,...at(west,-42.12,15.89)]);
  add(0,[...at(west,42.12,-15.65),-1184.4,-11.38,-1180.88,-9.36]);
  add(0,[...at(west,42.12,15.89),-1184.6,21,-1181.14,17.41]);
  cross(sand,[-30.1,-17.68,-2.81,13.3,26.33],-8.4,8.4);
  add(0,[-1272.9,19.8,-1274.03,25.84,...at(sand,-30.1,-8.4)]);
  add(0,[...at(sand,26.33,-8.4),-1181.23,26.33]);
  add(0,[...at(sand,26.33,8.4),-1198.8,46.12,-1196.1,53])
}
