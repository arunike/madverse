// Weeks Hall. The map outlines the roof, including the bridge over
// the court. Local u runs west along Dayton and v south from Charter.
export const weeksId=-2071317;
export const daytonAngle=Math.atan2(-1,-58.5);
const c=Math.cos(daytonAngle),s=Math.sin(daytonAngle);
export function dayton(u,v){
  return [-479.4+c*u+s*v,680.8+s*u-c*v]
}

export const museumDoor=dayton(3.02,8.17);
export const museumWest=19.96,museumEast=3.72;

// Walk the outer wall until the opening, loop around the court and
// return along the east side with a deeper recess at the glass doors.
export function weeksBase([p,q]){
  return [
    ...p.slice(0,4),...dayton(museumWest,0),...dayton(museumWest,12.592),
    ...q.slice(2),...q.slice(0,2),...dayton(museumEast,12.434),
    ...dayton(museumEast,9.77),...dayton(3.02,9.77),...dayton(3.02,6.57),
    ...dayton(museumEast,6.57),...dayton(museumEast,0),...p.slice(4)
  ]
}

export const charterBay={l:31.53,r:37.864,depth:1.275};
function charterBase(p,outline){
  const {l,r,depth}=charterBay,len=Math.hypot(p[4]-p[6],p[5]-p[7]);
  const a=(p[4]-p[6])/len,b=(p[5]-p[7])/len;
  const point=(u,d)=>[p[6]+u*a+d*b,p[7]+u*b-d*a];
  outline.splice(36,0,...point(r,0),...point(r,depth),...point(l,depth),...point(l,0));
  return outline
}

// Short concrete light well along the south annex. Its limits follow
// the adjoining sloped wall, measured from the southwest corner.
export const annexWell={l:14.08,r:25.84,d:.957};
function southBase(p){
  const {l,r,d}=annexWell,len=Math.hypot(p[6]-p[8],p[7]-p[9]);
  const a=(p[6]-p[8])/len,b=(p[7]-p[9])/len;
  const point=(u,v)=>[p[8]+u*a-v*b,p[9]+u*b+v*a];
  return [...point(l,0),...point(r,0),...point(r,d),...point(l,d)]
}

// Some canopy peaks coincide with the new passage, the walls or the
// foot of the south annex. Replant them beside the court walks and
// in the beds visible in the orthophoto and on Charter.
export function weeksTrees(trees){
  for(const t of trees){
    if(t[0]===-478&&t[1]===704&&t[2]===19.7)t.splice(0,3,-477.86,703.18,4.44);
    if(t[0]===-506&&t[1]===699&&t[2]===17.9)t.splice(0,3,-508.35,701.85,9.18);
    if(t[0]===-494&&t[1]===694&&t[2]===19.1)t.splice(0,4,-502.03,676.94,6.64,1);
    if(t[0]===-500&&t[1]===706&&t[2]===16.8)t.splice(0,3,-502.58,704.69,10.21);
    if(t[0]===-492&&t[1]===711&&t[2]===16.1)t.splice(0,3,-498.2,707.33,7.92);
    if(t[0]===-495&&t[1]===755&&t[2]===10.1)t.splice(0,4,-509.48,677.15,4.29,1)
  }
}

// The low retaining wall on Charter separates the light well from
// the public walk. The visible coping follows these exact limits.
export const charterWall={x:-477.14,z:680.78,end:701.42,top:7.62};

export function weeksGround(w,b,apron,grade){
  b.groundRings=[charterBase(b[6][0],weeksBase(b[6]))];
  const {x,z,end}=charterWall;
  const well=[-479.65,z,x,z,x,end,-479.79,end];
  const south=southBase(b[6][0]);
  for(const p of [well,south])w.solid.extent({type:'wall',rings:[p]},p,.6);
  // The suspended court has a nearly flat 3DEP return at 8.44 m.
  // The terrain beneath the overhang is missing that whole level.
  // Keep the Dayton sidewalk samples intact. Blend the approach up to
  // the landing, then carry it into the court just past its four sides.
  for(let z=674;z<=720;z+=2){
    if(z<=694){
      const t=Math.min(1,(z-672)/16);
      for(let x=-502;x<=-480;x+=2){
        const foot=7.85-.03*(x+492)-Math.max(0,x+488)*.012;
        grade(x,z,foot+(8.39-foot)*t)
      }
    }
    if(z>=690)for(let x=-524;x<=-488;x+=2){
      if(z>704&&x<z-1230)continue;
      grade(x,z,8.44)
    }
  }
  // On Charter the 2017 raster blends a basement light well with the
  // public walk. Follow the measured descending sidewalk beside the
  // retaining wall. Only the inner three grid columns change.
  for(let z=680;z<=710;z+=2){
    const path=7.115-.0496*(z-680);
    grade(-476,z,path);
    grade(-478,z,path+.124);
    grade(-480,z,path+.212)
  }
  // Separate the narrow Charter landing from the downhill street.
  // The raster smears its inner edge by nearly a metre at the door.
  for(let z=714;z<=726;z+=2){
    const path=5.016-.047*(z-720);
    grade(-476,z,path+.108);
    grade(-478,z,5.391-.038*(z-720));
    for(let x=-482;x<=-480;x+=2)
      grade(x,z,z===726?5.394:5.583)
  }
  apron([-482.74,716.19,-475.08,716.19,-475.08,724.55,-482.74,724.55]);
  // Daylight opening to the interior court. Leave a centre island at
  // the bench, between the straight walks and the diagonal lab wing.
  apron([...dayton(1.95,-10.13),...dayton(20.04,-10.13),
    ...dayton(20.04,16.21),...dayton(11.6,16.21),...dayton(11.6,12.3),
    ...dayton(1.95,12.3)]);
  apron([-521.5,692.57,-491.38,692.78,-491.22,718.09,-495.61,713.74,
    -495.64,696.2,-516.9,696.12,-516.9,701.48,-521.5,703.09]);
  apron([-521.5,703.09,-516.9,701.48,-505.61,713.57,-495.61,713.74,
    -491.22,718.09,-507.32,717.91]);
  apron([-500.68,753.64,-480.48,754.08,-478.98,752.68,-475.06,752.83,
    -475.04,757.75,-499.24,757.94])
}
