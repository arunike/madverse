// UW map 434. OSM 38855412 outlines the upper storeys, not the inset
// lobby. The south entrance is at the high end of the garden. The
// directory uses its projection on the mapped edge of the upper floor.
export const middletonId=38855412;
export const entrance=[-683.04,259.3,2];
export const lobby={west:-685.58,east:-649.82,north:236.34,south:255.56};
export const returnX=-675.84,returnZ=241.88;
export const supports=[];
for(let i=0;i<=5;i++)for(const z of [233.77,258.13])
  if(z<240||i<2)supports.push([-687.8+i*8.04,z]);
for(const z of [241.89,250.01])supports.push([-687.8,z]);

// Planters follow the two brick returns at Linden and the retaining
// wall beside way 1289164184. Levels in metres above the lake.
export const benches=[-683.72,-677.11];
export const rack={x:-680.49,z:224.19,length:17.85,depth:.83};
export const gardenWalls=[
  [-690.02,219.68,-687.14,220.11,16.23],
  [-690.02,220.11,-689.59,224.68,16.23],
  [-687.57,220.11,-687.14,221.28,16.23],
  [-687.57,221.28,-673.26,221.71,16.23],
  [-673.69,220.29,-673.26,221.28,16.23],
  [-673.69,219.86,-644.74,220.29,16.23],
  [-645.17,220.29,-644.74,225.83,16.23],
  [returnX,259.3,-675.37,267.57,14.92],
  [-675.37,263.81,-672.36,264.15,13.98]
];
const rect=(x,z,X,Z)=>[x,z,X,z,X,Z,x,Z];
export function middletonGround(w,b,apron,grade){
  const {west,east,north,south}=lobby;
  b.groundRings=[[west,north,east,north,east,returnZ,-646.2,returnZ,
    -646.2,259.3,returnX,259.3,returnX,south,west,south]];
  const obstacle=(x,z,X,Z,type='wall')=>{
    const p=rect(x,z,X,Z);
    w.solid.extent({type,rings:[p]},p,.57)
  };
  for(const [x,z] of supports)obstacle(x-.742,z-.742,x+.742,z+.742);
  for(const [x,z,X,Z] of gardenWalls)obstacle(x,z,X,Z);
  const {x,z,length,depth}=rack;
  obstacle(x-length/2,z-depth/2,x+length/2,z+depth/2,'furniture');
  for(const x of benches)obstacle(x-1.28,219.69,x+1.28,220.31,'furniture');

  // The raw 2 m surface blends the high west landing into the lower
  // planting. Keep this drop behind its wall, away from the public walk.
  for(let x=-690;x<=-646;x+=2){
    for(let z=232;z<=236;z+=2)grade(x,z,13.98);
    if(x<=-686)for(let z=238;z<=254;z+=2)grade(x,z,13.98);
    if(x<=-676)for(let z=254;z<=260;z+=2)grade(x,z,13.98)
  }
  for(let z=262;z<=266;z+=2)grade(-676,z,13.98-(z-260)*.025);
  // The north planter is high at the curb. Keep the cycle rack just
  // below it level with the 14 m sidewalk rather than on the bank.
  for(let x=-690;x<=-672;x+=2)grade(x,224,14.07);
  apron(rect(-689.69,218.59,-674.78,220.92));
  apron(rect(-690.21,221.7,-670.81,237.2));
  apron(rect(-671.47,226.5,-645.57,237.2));
  apron(rect(-690.21,232.43,-685.35,255.61));
  apron(rect(-649.91,233.14,-645.57,241.89));
  apron(rect(-697.41,255.5,-675.61,267.47));
  apron(rect(-694.4,266.42,-675.61,275.62));

  // Reuse the landscape's existing near-only planting for the sheltered
  // beds. Keep the two tree lawns open and the cycle rack on concrete.
  for(const p of [rect(-670.36,222.19,-646.59,226.27),
    rect(-681.86,218.74,-678.87,221.07),rect(-686.87,218.74,-685.63,221.07),
    rect(-675.09,264.31,-672.4,272.87),rect(-673.93,260.38,-668.01,261.91)])
    w.gardensGrid.extent(p,p,1)
}
