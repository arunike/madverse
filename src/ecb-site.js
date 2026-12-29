// UW 376, Engineering Centers Building. The directory projection on the
// north arc is a stop in the open air. The glass is behind that drip line.
export const ecbId=56997836,skywalkId=295278461;
export const bridgeFloor=16.4,bridgeTop=20.68;
export const eastDoor=[-1070.53,514.75];
// End the planter on the terrain grid so the uphill grade stays inside.
export const planterX=-1090;
const n=Math.atan2(.7,16);
const c=Math.cos(n),s=Math.sin(n);
export function porchPoint(u,v){
  return [-1065.2-u*c-v*s,426.4-u*s+v*c]
}
export const porchAngle=n-Math.PI;
export const porchPiers=[5.48,10.58];
export const northDoor=porchPoint(7.96,3.29);
const eastBack=eastDoor[0];
export function ecbFootprint(p){
  // The short bump on the east is the metal canopy, not the lobby wall.
  return [...p.slice(0,12),...porchPoint(13.1,0),...porchPoint(13.1,3.29),
    ...porchPoint(2.91,3.29),...porchPoint(2.91,0),...p.slice(12,16),
    eastBack,506.9,eastBack,523.69,...p.slice(30)]
}

// Upper plaza and broad east-descending stair. Local u down, v across.
// Shared by the stair mesh, collision and rider foot height.
export const stair={x:-1090.28,z:420.54,a:Math.atan2(-.9,8.1),half:4,
  run:5.06,top:11.23,toe:9.13,count:13};
const {x:X,z:Z,a,half,run,top,toe,count}=stair;
const C=Math.cos(a),S=Math.sin(a);
export function stepPoint(u,v){return [X+u*C-v*S,Z+u*S+v*C]}
export function ecbFloor(x,z,y){
  const u=(x-X)*C+(z-Z)*S,v=(z-Z)*C-(x-X)*S;
  if(u< -2.95||u>run+.67||Math.abs(v)>half+.61)return y;
  if(u> -1.02&&Math.abs(v)>half)return y;
  // The continuous support plane bisects the risers. At the head of
  // the flight the last paving slab feathers into the surveyed grade.
  const d=Math.min(1,Math.max(0,(u*(count-1)/run+.5)/count));
  const blend=Math.min(1,(u+2.95)/.55,(run+.67-u)/.44,(half+.61-Math.abs(v))/.61);
  return y+blend*Math.max(0,top-d*(top-toe)-y)
}
export function ecbWall(x,z,r){
  if(x> -1081){
    const u=-(x+1065.2)*c-(z-426.4)*s,v=(z-426.4)*c-(x+1065.2)*s;
    for(const p of porchPiers)if(Math.abs(u-p)<.308+r&&Math.abs(v-.13)<.329+r)return true;
    return false
  }
  // The planted retaining wall faces University Avenue.
  if(x> -1119.7-r&&x<planterX+r&&z>414.17-r&&z<416.56+r)return true;
  const u=(x-X)*C+(z-Z)*S,v=(z-Z)*C-(x-X)*S;
  if(u< -1.02-r||u>run+.47+r)return false;
  if(Math.abs(v)<.039+r&&u>-.414-r&&u<run+.414+r)return true;
  return Math.abs(Math.abs(v)-half)<.143+r
}

export function ecbGrade(w,grade,apron){
  // Give the upper walk its full width. Keep the north planter unpaved
  // and the lower entrance level all the way to the recessed doors.
  apron([-1119.7,416.54,planterX,416.54,planterX,413.19,-1119.7,413.19,
    -1119.7,410.31,-1057.2,410.9,-1057.2,435,-1070,435,-1089,428,-1119.7,435]);
  apron([-1066.21,429,-1057.7,429,-1058.5,523.42,-1070.82,523.42,
    -1071.83,506.67,-1067.74,506.63]);
  // Brick thresholds on the concrete plaza, from the 2026 orthophoto.
  // Keep the University Avenue sidewalk and service lane continuous.
  for(const p of [
    [planterX,414.09,-1060.75,414.56,-1060.92,421.93,-1065.41,421.88,
      -1065.41,426.54,-1085.36,426.54,-1085.72,415.94,planterX,416.47],
    [-1070.8,511.37,-1061.35,511.53,-1061.42,518.01,-1070.77,517.94]
  ]){
    const area=[3,[p]];
    w.areasGrid.extent(area,p,2);w.paved.extent(area,p)
  }
  // The 2 m surface survey averages the stair into the lower court.
  // Drop interior cells under the treads and leave both walks intact.
  for(let x=-1092;x<=-1084;x+=2){
    for(let z=416;z<=426;z+=2){
      const u=(x-X)*C+(z-Z)*S;
      const base=9.08+.006*(z-416);
      // The 416 m row lies inside the planter or on the low side
      // of the cheek. At 418 m the new stair hides the central nodes.
      const edge=z===416||z===418&&x> -1092;
      const h=edge?(x===-1092?10.76:base):Math.min(11.18,top-.25-u*.414);
      grade(x,z,Math.max(base,h))
    }
  }
  for(let x=-1118;x<=-1092;x+=2)grade(x,414,9.16+.057*(-1090-x));
  for(let x=-1072;x<=-1068;x+=2)for(let z=508;z<=522;z+=2)
    grade(x,z,9.18-.015*(x+1070))
}

// The five equal-height 3DEP peaks along the west curb of Engineering
// Drive are facade returns. The 2026 ortho locates the deciduous row in
// the narrow planting strip opposite. Keep the gap for the existing
// tree at z=478 and preserve each tree's index and canopy seed.
export function ecbTrees(trees){
  for(const t of trees){
    if(t[0]!==-1064&&t[0]!==-1065)continue;
    if(t[0]===-1064&&t[2]===14.3){
      if(t[1]===440)t.splice(0,4,-1052.04,458.44,6.78,0);
      if(t[1]===462)t.splice(0,4,-1052.11,465.76,7.2,0)
    }else if(t[0]===-1065&&t[2]===14.2){
      if(t[1]===480)t.splice(0,4,-1052.23,473.21,6.54,0);
      if(t[1]===489)t.splice(0,4,-1052.42,487.44,7.08,0);
      if(t[1]===495)t.splice(0,4,-1052.54,494.62,6.86,0)
    }
  }
}
