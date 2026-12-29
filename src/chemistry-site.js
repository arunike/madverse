// OSM 153060482. The mapped outline includes the porticoes. Pull only
// the ground floor back at both doors, keeping the upper floors and map.
// Paired east doors face University at the end of OSM way 1461422472.
// See tests/chemistry.md for the evidence and the estimated recesses.
export const chemistryId=153060482;
export const shainDoor=[-451.376,499.5,53];
export const mills={x:-350.57,z:437.2,front:427.9,piers:[-348.14,-355.17,-362.2],row:430.03,width:1.28};
export const west={x:-414.27,z:435.14,pier:-412.39,row:430.98,r:.546};

export function chemistryBase(p){
  return [...p.slice(4,156),-416.68,west.z,-409.5,west.z,...p.slice(158,174),
    -365.1,mills.z,-346.2,mills.z]
}

// Keep the sidewalk levels at the curb and carry them past the new
// doors. The 2017 grid still rises by 2.5 m over the old west lawn.
export function chemistryCourt(w,b,apron,grade){
  b.groundRings=[chemistryBase(b[6][0])];
  for(const x of mills.piers){
    const z=mills.row,d=mills.width/2;
    const p=[x-d,z-d,x+d,z-d,x+d,z+d,x-d,z+d];
    w.solid.extent({type:'wall',rings:[p]},p,.65)
  }
  w.circle(west.pier,west.row,west.r,'wall');
  apron([-366.3,423.51,-350.8,423.11,-350.8,420.2,-342.41,422.51,
    -342.49,443.62,-348,443.62,-348,438,-366.3,438]);
  apron([-418.8,419,-414.13,420.59,-413.51,424.57,-411.14,426.71,
    -409.27,428.66,-409.27,435.74,-417.68,435.74,-419.54,426.22]);
  for(let x=-424;x<=-394;x+=2)for(let z=420;z<=444;z+=2){
    const mix=Math.min(1,(x+426)/6,(-392-x)/8,(446-z)/10);
    grade(x,z,11.244+.008*(x+412)+.028*Math.min(0,z-428),mix)
  }
  for(let x=-364;x<=-344;x+=2)for(let z=430;z<=440;z+=2){
    const mix=Math.min(1,(x+366)/4,(-342-x)/6,(442-z)/4,(z-428)/6);
    grade(x,z,11.24-.003*(x+350),mix)
  }
  // Two canopy peaks from the old lawn would grow through the new
  // windows. Keep low planting in those beds and the five mapped trees
  // in the separate strip next to the bicycle lane.
  for(const t of w.treesGrid.near(-395,426,14)){
    if(t[1]===426&&(t[0]===-407||t[0]===-383))t[2]=1.61
  }
}
