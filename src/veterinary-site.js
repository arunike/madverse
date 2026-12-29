// Veterinary Medicine North, UW building 0793. The two high-level
// pedestrian links are separate from this ground plan. See tests/veterinary.md.
export const vetNorth=-17899257;
export const hospital=[-1724.024,144.4,6];
export const emergency={door:-1723.25,center:81.57,edge:-1725.92,run:1.52,top:2.52,base:1.8,
  north:77.12,south:86.27,start:65.8,half:1.28};
export const markers=[
  [-1731.79,140.8,Math.PI/2,2.734,false],
  [-1717.86,71.23,Math.PI,3.115,true]
];
export const lights=[[-1732.29,143.41],[-1712.57,67.52],[-1669.52,67.44]];
export const galleryPosts=[96.78,103.13,109.48,115.83,122.18,128.53];
export const galleryX=z=>-1725.65-.032*(z-96.78);

// Step back the lower west wall only. The porch and its approach fit
// between the original wall and the through path, without moving the path.
export function hospitalBase(p){
  const {door,north}=emergency;
  return [...p.slice(0,16),door,95.64,door,north,...p.slice(20)]
}

// Approach on the north end of the platform. The steps from the drop-off
// use a smooth player slope between sidewalk and landing.
export function emergencyFloor(x,z,ground){
  const {door,center,edge,run,top,base,north,south,start,half}=emergency;
  if(x<edge||x>door||z<start||z>south)return ground;
  if(z<north)return Math.max(ground,base+(top-base)*(z-start)/(north-start));
  if(x>=edge+run||Math.abs(z-center)>half)return top;
  return Math.max(ground,base+(top-base)*(x-edge)/run)
}

// The old survey predates the building. Place the former canopy peaks
// in the adjacent planted beds before indexing trunks and shadows.
export function hospitalTrees(trees){
  for(const t of trees){
    if(t[0]===-1726&&t[1]===149&&t[2]===12)t.splice(0,3,-1721.8,158.6,4.33);
    if(t[0]===-1735&&t[1]===82&&t[2]===8.8)t.splice(0,3,-1732.2,75.9,2.64);
    if(t[0]===-1655&&t[1]===174&&t[2]===11)t.splice(0,3,-1667.23,163.32,3.52);
    // The north lawn has young trees, under the emergency-room canopy
    // line in the 2025 frontage view.
    if(t[0]===-1670&&t[1]===69&&t[2]===8.8)t[2]=3.86;
    if(t[0]===-1685&&t[1]===69&&t[2]===7)t[2]=3.43
  }
}

export function hospitalCourt(w,b,apron,grade){
  b.groundRings=[hospitalBase(b[6][0])];
  const {door,center,edge,run,base,north,south,start,half}=emergency;
  const wall=(l,r,a,c)=>{
    const p=[l,a,r,a,r,c,l,c];
    w.solid.extent({type:'wall',rings:[p]},p,.63)
  };
  // Curbs, stair cheek walls and the back of the landing.
  wall(edge-.09,edge+.02,start+.35,center-half);
  wall(door-.03,door+.09,start+.35,north);
  wall(edge-.05,edge+.02,center+half,south);
  wall(edge,edge+run,center-half-.341,center-half);
  wall(edge,edge+run,center+half,center+half+.341);
  wall(edge,door,south-.145,south);
  for(const z of galleryPosts)w.circle(galleryX(z),z,.137,'wall');
  for(const [x,z,a,width] of markers){
    const u=.113+Math.abs(Math.cos(a))*width/2,v=.113+Math.abs(Math.sin(a))*width/2;
    wall(x-u,x+u,z-v,z+v)
  }
  for(const [x,z] of lights)w.circle(x,z,.143,'wall');
  wall(-1678.34,-1664.77,71.57,71.94);

  // Emergency approach and the two parking crosswalks at Easterday.
  apron([edge-.18,64,door+.2,64,door+.2,south,edge-.18,south]);
  apron([-1739.8,79.9,door+.2,79.9,door+.2,83.17,-1739.8,83.17]);
  apron([-1733,95.41,-1726.6,95.41,-1726.6,98.35,-1733,98.35]);
  // Paved turn-in to the main lobby, with access around the corner
  // continuing south to the existing bicycle parking.
  apron([-1730.4,132.1,-1723.8,131.88,-1722.4,143.8,-1715.1,144,
    -1715.1,154.32,-1723.7,155.22,-1724.7,174.6,-1732.8,174.6,
    -1732.8,159.14,-1738.8,149.43,-1736.8,144.62,-1730.6,144.28]);
  // Colwood walk, garage bridge landing and the courtyard paths to
  // Veterinary Medicine South. Keep the drive aisle on its old line.
  apron([-1648.92,64.4,-1646.27,64.4,-1646.77,148.84,-1649.55,148.84]);
  apron([-1653.51,91.74,-1642,91.74,-1642,97.88,-1653.51,97.88]);
  apron([-1654.3,136.82,-1641.7,136.82,-1641.72,151.92,-1639.41,158.5,
    -1638.37,165.56,-1640.7,167.55,-1653.68,165.51,-1663.6,173.9,
    -1666.1,172.2,-1657,161.2,-1655.2,156.8,-1695.8,155.8,-1696.4,151.1,-1654.5,151]);
  apron([-1656.98,152,-1652.23,152,-1651.92,178.45,-1656.91,178.28]);
  apron([-1697.1,152,-1691.64,152,-1691.2,166.47,-1678,168.9,
    -1665.13,169.7,-1660.79,173.09,-1686.9,172.85,-1697.51,171]);

  for(let x=-1734;x<=-1718;x+=2)for(let z=62;z<=92;z+=2){
    const t=Math.min(1,(x+1736)/8,(-1716-x)/6,(z-60)/4,(94-z)/6);
    grade(x,z,base,t)
  }
  for(let x=-1738;x<=-1714;x+=2)for(let z=132;z<=176;z+=2){
    const t=Math.min(1,(x+1740)/6,(-1712-x)/6,(z-130)/6,(178-z)/6);
    grade(x,z,2.01+.024*Math.max(0,z-153),t)
  }
  for(let x=-1704;x<=-1642;x+=2)for(let z=140;z<=176;z+=2){
    const t=Math.min(1,(x+1706)/8,(-1640-x)/9,(z-138)/6);
    grade(x,z,2.35+.044*Math.max(0,z-152),t)
  }
}
