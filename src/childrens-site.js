// Covered drop-off on the west side of the children's hospital. Coordinates
// are in the campus grid. The 2017 survey puts the top of the fan 5–7 m
// above the roundabout. Register the footprint before trees and collision.
export const childrensId=107463303;
export const hub=[-2739.1,76.49];
export const doorWall=12;
export const polar=(degrees,r)=>{
  const a=degrees*Math.PI/180;
  return [hub[0]+r*Math.cos(a),hub[1]+r*Math.sin(a)]
};

export function childrensApproach(w,apron,grade){
  // Way 666662597 curves around the planter. 666664234 is the short
  // walk from the service lane to main entrance node 1234984053.
  apron([-2746.7,49.92,-2741.8,49,-2734,52.7,-2723,64.4,
    -2708.4,69.7,-2709.65,73.3,-2716.32,78.4,-2725.36,86.4,-2734.27,92.15,
    -2744.61,86.4,-2749.79,84.3,-2745.53,76.29,-2743.8,67.55,-2746.66,64]);
  highland(w,apron,grade);
  w.circle(...hub,2.37,'furniture',{height:.39});
  w.circle(...hub,1.34,'wall');
}

// Lot 63 has a lower vehicle opening on Highland and a second one at
// the level of the hospital approach. OSM nodes 2410229793, 8109848265.
// The intervening walls follow ways 1124884205/6/7. Their inner edges
// mask a single 2 m terrain cell between the two measured grades.
export const deckY=15.94;
export const dropWall=[-2753.96,20.09,-2753.78,68.16,-2751.91,68.16,
  -2751.7,23.34,-2745.61,23.34,-2745.61,20.03,-2751.54,20.03];
export const trenchEnd=[-2759.91,66.21,-2759.91,68.47,-2751.97,68.47,-2751.97,66.21];
export const bank=[-2758.09,29.75,-2758.21,43.21,-2759.38,66.29,-2755.95,66.29,
  -2755.81,29.75];
const cheek=[-2759.62,68.34,-2760.2,76.4,-2760.62,76.4,-2760.04,68.34];
export const canopyPosts=[[-2734.62,59.97],[-2722.42,79.06]];
// Red guards by the columns and short pairs at the curb in the UW
// photo. Set them back from the mapped footway and turning lane.
export const posts=[
  [-2735.09,60.58],[-2734.34,60.87],[-2723.46,79.07],[-2723.24,78.51],
  [-2725.55,71.46],[-2724.61,71.85],[-2731.88,65.32],[-2732.61,64.36]
];
export const receptacle=[-2721.82,72.612];
const treeMoves=[
  [-2735,76,5.2,-2750.31,36.21],[-2752,41,8.9,-2750.62,42.33],
  [-2751,32,8.7,-2750.39,30.18],[-2754,68,7.9,-2750.52,60.29],
  [-2757,60,8.9,-2750.76,53.51]
];
export function clearHospital(w){
  // The low peak in the fan is a canopy return. The others were against
  // or inside the lower ramp. Move them to the planted strips before
  // indexing for collision, foliage, sunlight and reflections.
  for(const t of w.trees){
    if(t[0]>-2735||t[0]<-2757||t[1]>76||t[1]<32)continue;
    for(const [x,z,h,u,v] of treeMoves)if(t[0]===x&&t[1]===z&&t[2]===h){
      t[0]=u;t[1]=v;break
    }
  }
}

function highland(w,apron,grade){
  // The bare-earth raster drops through the deck above the garages.
  // The building returns are level from x=-2751 through the arcade.
  for(let z=22;z<=68;z+=2)for(let x=-2752;x<=-2742;x+=2)
    grade(x,z,deckY-.024*Math.cos((z-22)*.207)-.011*(x+2746));
  for(let z=20;z<=66;z+=2){
    const ramp=Math.min(1,Math.max(0,(z-26)/10));
    const base=10.32+.036*Math.min(7,z-20);
    for(const x of [-2756,-2754])grade(x,z,base+(9.24-base)*ramp)
  }
  grade(-2758,68,15.133);
  for(let x=-2756;x<=-2754;x+=2)grade(x,68,15.85+.041*(x+2756));
  // Continue the slope to the service road under the north return.
  // The surrounding 3DEP cells are beneath an overhang at the opening.
  for(let z=6;z<16;z+=2)for(let x=-2756;x<=-2746;x+=2){
    const blend=Math.min(1,(z-4)*.113,(x+2758)*.215);
    grade(x,z,9.994+(z-16)*.162+(x+2756)*.009,blend)
  }
  // Keep the lower parking mouth and its zebra crossing at road grade.
  for(let x=-2756;x<=-2746;x+=2)for(let z=16;z<=20;z+=2)
    grade(x,z,9.994+(z-16)*.072+(x+2756)*.009);
  for(const x of [-2744,-2742])grade(x,20,deckY-.011*(x+2746));
  apron([-2751.81,21.09,-2742.12,21.09,-2742.12,51.11,-2740.17,54.84,
    -2742.84,70.91,-2747.63,77.6,-2750.34,76.81,-2749.41,62.38,
    -2748.48,59.95,-2748.57,23.77,-2751.81,23.77]);
  apron([-2758.14,14.97,-2745.49,14.97,-2745.49,21.04,-2751.63,21.08,
    -2753.37,24.32,-2757.33,24.32]);
  apron([-2756.4,20.8,-2752.91,20.83,-2752.75,66.46,-2757.4,66.34]);
  for(const p of [dropWall,trenchEnd,bank,cheek])w.solid.extent({type:'wall',rings:[p]},p,.82);
  for(const [x,z] of posts)w.circle(x,z,.136,'furniture',{height:1.036});
  w.circle(...receptacle,.38,'furniture',{height:1.109});
  for(const [x,z] of canopyPosts)w.circle(x,z,.337,'wall')
}
