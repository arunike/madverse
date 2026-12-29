// Educational Sciences, UW 373. North wall coordinates run west along
// Johnson. The tower portal runs east from its southwest corner. Positive
// depth is inside both facades. See tests/educational-sciences.md.
export const educationId=153640720;
const northAngle=Math.atan2(-2.2,-101.1),towerAngle=Math.atan2(.5,29.8);

function frame(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u,d)=>[x+u*c+d*s,z+u*s-d*c]
}
const north=frame(-213.1,553.8,northAngle),tower=frame(-251.8,591,towerAngle);

export function educationWalls(p){
  const west=[...p.slice(14,38),...north(97.55,0),...north(97.55,1.58),
    ...north(56.11,1.58)];
  const east=[...p.slice(0,10),...tower(20.21,0),...tower(20.21,2.1),
    ...tower(4.21,2.1),...tower(2.1,4.21),...tower(2.1,20.18),...tower(0,20.18),
    ...p.slice(12,14),...north(38.05,3.12),...north(20.19,3.12),
    ...north(20.19,0),...p.slice(38)];
  return [west,east]
}

// Leave the centre line of way 1564547880 open between the two rows.
// The drawing and collision tests share these exact column positions.
export const educationPiers=[
  ...[24.48,32.94,41.4,49.86,58.32,66.78,75.24,83.7,92.16].map(
    u=>[...north(u,.54),northAngle]),
  ...[41.4,49.86].map(u=>[...north(u,9.47),northAngle+Math.PI]),
  ...[2.56,7.8,13.04,18.28].flatMap(u=>[
    [...tower(u,.56),towerAngle],[...tower(.56,u),towerAngle+Math.PI/2]])
];
export const pierWidth=.84;
export const beds=[6.17,10.41].map(x=>[...north(x,-.56),northAngle]);
export const lawnSign=[-248.1,595.7,.276];

export function educationGround(w,b,apron){
  const walls=educationWalls(b[6][0]);
  // Store both outlines for contact shading. A second ring normally
  // describes a hole, so register the detached east wing as a solid too.
  b.groundRings=walls;
  w.solid.extent({type:'building',rings:[walls[1]],b},walls[1],.6);
  for(const [x,z,angle] of educationPiers){
    const at=frame(x,z,angle),r=pierWidth/2;
    const p=[...at(-r,-r),...at(r,-r),...at(r,r),...at(-r,r)];
    w.solid.extent({type:'wall',rings:[p],x,z,r},p,.6)
  }
  for(const [x,z,angle] of beds){
    const at=frame(x,z,angle),height=.568,top=w.altitude(x,z)+height;
    for(const u of [-.518,0,.518])w.circle(...at(u,0),.448,'furniture',{height,top})
  }
  const post=frame(...lawnSign);
  const board=[...post(-.87,-.082),...post(.87,-.082),...post(.87,.082),...post(-.87,.082)];
  w.solid.extent({type:'wall',rings:[board]},board,.6);
  // Johnson arcade, the two bike stands and the west accessible door.
  apron([...north(0,-2.35),...north(101.31,-2.35),...north(101.31,1.86),
    ...north(56.26,1.86),-268.72,563.6,-266.66,563.7,-266.8,570.1,
    -251.16,570.37,...north(37.98,3.31),...north(0,3.31)]);
  apron([-317.27,556.4,-314.05,556.48,-314.1,560.4,-315.72,560.36]);
  // Keep the two trees and table islands in lawn. Extend just the
  // covered through-path and the edge walk to the two court doors.
  apron([-260.78,569.85,-258.2,569.86,-258.39,580.62,-260.97,580.6]);
  apron([-268.56,569.78,-265.61,569.77,-266.08,598.64,-269.02,598.59]);
  apron([...tower(-1.31,-2.01),...tower(3.24,-2.01),...tower(3.24,-.03),
    ...tower(20.34,-.03),...tower(20.34,2.25),...tower(4.39,2.25),
    ...tower(2.28,4.36),...tower(2.28,20.23),...tower(-.08,20.23),...tower(-.08,3.18),...tower(-1.31,3.18)])
}
