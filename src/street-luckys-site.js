// Lucky's 1313 and the apartments above it, OSM 323930568. Local u runs
// west along the old brick wall. The 2024 returns put it 0.5–1 m inside
// the mapped outline. Keep the original ring for the map and streaming.
export const luckysId=323930568;
export const regentAngle=Math.atan2(-.54,-40.3);
export const origin=[-642.5,1037.32];
const C=Math.cos(regentAngle),S=Math.sin(regentAngle);
export const front=(u,d=0)=>[origin[0]+u*C-d*S,origin[1]+u*S+d*C];
export const insets=[
  {l:12.32,r:18.69,depth:2.04},
  {l:27.12,r:39.36,depth:1.94}
];
export const passage=-682.8,west=-690.52,north=1038.52,south=1062.32;
export const supports=[[north,1040.24],[1045.6,1047.1],[1051.8,1053.18],[1059.68,south]];
export const garden=16.69,podium=6.06,ledge=13.03,walkup=9.53;
export const screen=[-667.2,1049.8,-656.54,1049.8,-656.54,1047.51,-651.94,1047.51,-651.94,1059.43,-667.2,1059.43];
export const rooftop=[-685,1084.22,-646.67,1084.22,-646.67,1094.93,-685,1094.93];
export const tower=[west,1042.84,-679.1,1042.84,-679.1,1043.54,-672.5,1043.54,
  -672.5,1042.84,-661.17,1042.84,-661.17,1043.54,-654.43,1043.54,-654.43,1042.84,
  -642.57,1042.84,-642.57,1062.48,-646.04,1062.48,-646.04,1063.42,
  -677.42,1063.42,-677.42,1065.67,-683.36,1065.67,-683.36,1063.42,
  -687.47,1063.42,-687.47,1062.48,west,1062.48];
export const link=[-669.98,1063.42,-649,1063.42,-649,1085.4,-669.98,1085.4];

// The front projects at the light-coloured bays. The openings in
// this line are the five stacked pairs of recessed balconies.
export const bays=[0,3.55,12.19,15.17,18.36,22.14,25.34,29.1,32.33,35.29,44.13,48.02];
export const skin=[1.77,0,2,.59,0,1.84,0,.59,2,0,1.77];
// The floor above the three inner stacks spans the balcony recesses.
export const roofSkin=skin.map((d,i)=>i===5 ? 0 : (i===2||i===8 ? .59 : d));
// Tables on the public-facing apron in the west court. The 2024
// returns and the landlord's aerial show ground here, inside the outline.
export const tables=[[-674.79,1064.36],[-671.58,1064.36],[-671.58,1067.02]];
export const courtyard=p=>[...p.slice(50,64),-669.98,1062.6,...p.slice(70,76),passage,1062.3];
export const machines=[
  [-664.92,1057.21,3.56,2.4,18.04],[-660.76,1054.92,2.61,1.94,18],
  [-657.07,1056.47,1.78,3.06,17.72],[-654.42,1053.84,1.14,7.46,18.03],
  [-653.96,1081.94,2.95,3.87,17.7]
];

// Brick bases flanking the entrances on Bowen project beyond the
// upper metal storey. Keep both sides of the switchback open.
export const wings=[[-688.9,-684.51],[-679.75,-671.91],[-667.24,-666.12],
  [-656.55,-651.69],[-649.7,-642.5]];
const rect=(a,b,c,d)=>[a,c,b,c,b,d,a,d];

// Bowen Court. Five private stoops and a lower common entrance, each
// centred on its own mapped approach. Heights are absolute here.
export const stoops=[-683.48,-680.81,-670.84,-668.3,-657.84,-650.69].map((x,i)=>({
  x,half:i===4?.73:.776,end:i===4?1097.66:1097.96,
  start:i===4?1096.47:1096.59,top:i===4?1.39:1.723,count:i===4?3:5
}));
export const ramp={left:-665.74,right:-658.57,turn:-664.58,split:1096.47,foot:1097.55};
const mix=(l,r,t)=>l+(r-l)*Math.min(1,Math.max(0,t));
export function bowenFloor(x,z,ground){
  if(z<1094.5)return ground;
  if(x>=ramp.left&&x<ramp.right&&z<ramp.foot){
    if(x<ramp.turn)return Math.max(ground,1.175);
    if(z<ramp.split)return mix(1.175,1.39,(x-ramp.turn)/(ramp.right-ramp.turn));
    return mix(1.175,ground,(x-ramp.turn)/5.2)
  }
  for(const s of stoops)if(Math.abs(x-s.x)<=s.half&&z<s.end)
    return mix(s.top,ground,(z-s.start)/(s.end-s.start));
  return ground
}

export function luckysGround(w,apron){
  const b=w.buildings.find(b=>b[0]===luckysId);
  if(b?.[6][0].length!==80)return;
  const p=b[6][0];
  const openings=[...insets].reverse().flatMap(({l,r,depth})=>[
    ...front(r),...front(r,-depth),...front(l,-depth),...front(l)
  ]);
  const wall=p=>w.solid.extent({type:'wall',rings:[p]},p,.59);
  // The service way below the west apartments is open between Regent
  // and the surface lot. The Randall garage is a separate lower level.
  // Traverse each face from east to west as in the packed exterior.
  const steps=wings.slice().reverse().flatMap(([a,b])=>[b,1094.7,b,1095.49,a,1095.49,a,1094.7]);
  b.groundRings=[[...front(40.3),...openings,...front(0),...p.slice(8,20),
    ...steps.slice(2,-2),...courtyard(p)]];
  apron(rect(-675.4,-669.85,1062.54,1068.65));
  for(const [x,z] of tables)wall(rect(x-.975,x+.975,z-.42,z+.42));
  for(const [a,d] of supports)wall(rect(west,west+.94,a,d));
  wall(rect(west+.08,west+.34,1040.24,1059.68));
  // Carry the concrete to the curb and meet the two paved lots. The
  // former frontage left grass strips on both sides of the public walk.
  apron([-692.86,1032.14,-640.69,1032.76,-640.69,1037.83,-682.58,1037.03,
    -682.58,1062.6,-690.59,1062.6,-690.59,1039.86,-692.86,1039.86]);
  for(const {l,r,depth} of insets)apron([...front(l,.24),...front(r,.24),...front(r,-depth-.1),...front(l,-depth-.1)]);
  for(const {x,half,end} of stoops)for(const side of [-half,half]){
    const back=x===-657.84&&side<0?ramp.split:1094.74;
    wall(rect(x+side-.036,x+side+.036,back,end-.064))
  }
  wall(rect(ramp.left-.024,ramp.left+.024,1094.67,ramp.foot));
  wall(rect(ramp.left,-659.96,ramp.foot-.036,ramp.foot+.036));
  wall(rect(ramp.turn,ramp.right,ramp.split-.032,ramp.split+.032))
}

export function luckysShadow(m,b,volume){
  const y=b[3];
  const body=(p,lo,hi)=>volume(m,[p],y+lo,y+hi);
  const p=b[6][0];
  // Include the roof over the recessed doors and the drive, the lower
  // slabs of the cut-in balconies and a hollow rooftop screen.
  body([...front(40.3),...front(0),...p.slice(8,20),-642.5,1094.72,...courtyard(p)],-2,podium);
  m.flat([[...front(40.3,.074),...front(0,.074),...front(0),...front(40.3)]],y+podium+.033,0xffffff);
  body(rect(west,passage,north,south),4.24,podium);
  const wall=[];
  for(const [i,d] of skin.entries()){
    const z=north+roofSkin[i];
    const l=origin[0]-bays[i+1],r=origin[0]-bays[i];
    if(!i||wall[1]!==z)wall.unshift(r,z);
    wall.unshift(l,z);
    if(d>1)m.flat([rect(l,r,north+.172,north+d)],y+9.58,0xffffff)
  }
  wall.push(origin[0],1063.42,west,1063.42);
  body(wall,podium,ledge);
  body(tower,ledge,garden);
  body(link,podium,16.56);
  body([-688.9,1095.47,...p.slice(52,64),-642.5,1084,-642.5,1095.47],podium,walkup);
  body(rooftop,walkup,ledge);
  body(rect(-668.98,-656.43,1085.33,1086.69),15.924,16.156);
  for(const [x,z,w,d,h] of machines)body(rect(x-w/2,x+w/2,z-d/2,z+d/2),16.54,h);
  for(let i=0,j=screen.length-2;i<screen.length;j=i,i+=2){
    const x=screen[j],z=screen[j+1],X=screen[i],Z=screen[i+1];
    m.quad([x,y+garden,z],[X,y+garden,Z],[X,y+17.83,Z],[x,y+17.83,z])
  }
}
