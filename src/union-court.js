// Union South's tree court. The nosings are arcs on plan, distinct from
// the two flights up to the west gallery. See tests/union-court.md.
const X=-646.3,Z=595.61,rad=Math.PI/180;
const sat=v=>Math.max(0,Math.min(v,1));
export function polar(r,a){return [X-r*Math.cos(rad*a),Z+r*Math.sin(rad*a)]}

// Radius in metres at each bearing. The middle bands have visibly
// different widths where they meet the stage and the south end rail.
export function lip(i,a){
  const d=a-32;
  switch(i){
    case 0:return 19.44-.023*d+.00151*d*d;
    case 1:return 22.003-.0675*d+.0017*d*d;
    case 2:return 25.15+.011*d;
    case 3:return 27.65-.018*d-.00029*d*d;
    default:return 30.02+.011*d-.00069*d*d
  }
}
export const start=18.35,end=54,rise=.12,low=7.14;
export function plazaSteps(x,z,ground){
  const u=X-x,v=z-Z,a=Math.atan2(v,u)/rad;
  if(a<start-3||a>end+3)return ground;
  const r=Math.hypot(u,v),d=r-lip(0,a),e=lip(4,a)-r;
  if(d< -1.22||e< -1.68)return ground;
  // Use a short ramp across each riser, flat between them. Keep the
  // camera within half a rise and blend out beyond the actual paving.
  let h=low;
  for(let j=0;j<5;j++)h+=rise*sat(.5+(r-lip(j,a))/.64);
  const f=sat(Math.min((a-start+3)/3,(end+3-a)/3,d+1.22,(e+1.68)/1.28));
  return ground+(h-ground)*f
}

function band(r,a,b,width,n){
  const outer=[],inner=[];
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n;
    outer.push(...polar(r(t)+width/2,t));
    inner.unshift(...polar(r(t)-width/2,t))
  }
  return outer.concat(inner)
}
export const rim=band(t=>34.25+t*.039,-9.45,20.2,.32,10);
export const seat=band(t=>29.29+t*.029,-7.7,19.8,.33,9);
export const bed=[
  ...rim.slice(0,20),-679.29,605.81,-674.64,604.57,-670.32,603.24,
  -670.83,600.8,-671.18,598.2,-671.23,596.48,-671.06,593.73,-675.75,591.27
];
export const stage=[
  -671.06,593.73,-668.46,595.36,-665.69,597.39,-663.16,599.88,
  -665.32,601.94,-670.32,603.38,-670.83,600.8,-671.18,598.2,-671.23,596.48
];
export const planter=[
  -678.81,590.24,-678.19,588.46,-673.9,590.35,-670.57,592.14,
  -667.76,594.14,-668.46,595.36,-671.06,593.73,-675.75,591.27
];
export const lights=[[-668.71,605.15,11.35],[-660.71,617.46,11.48]];
export const vent=[-676.77,606.61];
export const rails=[
  [-658.63,609.27,-659.98,610.63],
  [-659.83,610.82,-661.2,612.16],
  [-662.58,614.25,-661.2,615.69]
];

export function gradePlaza(w,apron,grade){
  // Both halves of the steps are paved. Stop at the planted wedge
  // beyond the rail and the corner of the lawn towards Dayton.
  apron([-677.5,614,-655.57,599.87,-650,606.4,-647,612.5,-651.7,615.9,
    -655.1,609.6,-658,613.6,-667.5,624.2,-677.25,624.2]);
  w.southCourt=bed;
  // The ground raster includes a strip of the upper structure.
  // Clip only the buried returns behind the glass. Otherwise a row
  // of grass pokes up through the terrace under the tables.
  for(let x=-668;x<=-644;x+=2)for(let z=572;z<=604;z+=2){
    if(Math.abs(z-578-Math.max(0,x+664))<=8&&w.altitude(x,z)>11.76)grade(x,z,11.76)
  }
  // Make room for the raised stage and five shallow steps. Keep the
  // library approach and the unobstructed west ramp on their own grades.
  for(let x=-676;x<=-654;x+=2)for(let z=600;z<=622;z+=2){
    const u=X-x,v=z-Z,r=Math.hypot(u,v),a=Math.atan2(v,u)/rad;
    if(a<13||a>60||r<16||r>34)continue;
    let y=low-.054;
    for(let i=0;i<5;i++)y+=rise*sat((r-lip(i,a)-.42)/2);
    grade(x,z,y+.054*sat((r-30)*.5)+.034*sat(19-r))
  }
  for(let x=-678;x<=-664;x+=2)for(let z=592;z<=604;z+=2){
    if(z<594+(x+674)*.5||z>603.5-(x+670)*.3)continue;
    grade(x,z,x<=-676?7.62:x<=-672?(z===604?7.45:7.50):x===-670?7.34:7.12)
  }
  for(let z=590;z<=610;z+=2){
    const y=Math.min(7.8,7.27+(z-590)*.044);
    grade(-682,z,y);
    if(z>=592)grade(-684,z,y+.044);
    grade(-680,z,Math.min(y+.028,z<604?7.62:7.77))
  }
  grade(-680,588,7.182);
  const barrier=p=>w.solid.extent({type:'wall',rings:[p]},p,.64);
  for(const p of [rim,stage,planter])barrier(p);
  for(const [x,z,X,Z] of rails){
    const u=(z-Z)*.031,v=(X-x)*.031;
    barrier([x+u,z+v,X+u,Z+v,X-u,Z-v,x-u,z-v])
  }
  for(const [x,z] of lights)w.circle(x,z,.124,'furniture');
  w.circle(...vent,.358,'furniture')
}
