// Nielsen Tennis Stadium, UW 0038. The mapped footway (OSM 1235506213)
// ends at the outer edge of the portico. Local +v faces Marsh Lane.
export const nielsenId=38064535;
export const angle=.0124;
const c=Math.cos(angle),s=Math.sin(angle);
export const point=(u,v)=>[-2466.2+c*u-s*v,-239.55+s*u+c*v];
const ring=points=>points.flatMap(([u,v])=>point(u,v));
const rect=(a,b,n,f)=>ring([[a,n],[b,n],[b,f],[a,f]]);
export const jamb=5.57,pier=1.986,half=.302,door=-2.59;
export const bed={inner:10.22,outer:32.58,back:5.66,front:8.18};
export const bins=[8.67,9.31];

// Each square has four gables. From each gable peak the roof falls
// 1:4 to its corners. From the centre it falls only 1:12 to that peak.
// A fit to USGS 3DEP (2017) gives a different rise for the small wings.
export const lobby=5.51;
export function folds(visit){
  function span(u,v,wing,outer){
    const r=wing?11.27:19.61,peak=wing?10.11:13.11,high=peak-r/12;
    const low=high-r*(wing?.24:.25);
    const [x,z]=point(u,v);
    visit(x,z,r,peak,high,low,wing,outer)
  }
  for(const j of [-1,1]){
    for(const i of [-1,0,1]){
      const outside=[j<0?2:0];
      if(i)outside.push(2+i);
      span(-.17+41.159*i,-59.22+20.24*j,false,outside)
    }
    span(j*20.36,-4.635,true,[0,1,3])
  }
}

// The flat packed extrusion cast a shadow on the low corners of the
// roofs in drone views. Reuse the pitch without the trim or interiors.
export function nielsenShadow(m,b,volume){
  const base=b[3];
  volume(m,b[6],base-3,base+lobby);
  folds((x,z,r,peak,high,low)=>{
    for(let side=0;side<4;side++){
      m.at(x,base,z,angle+side*Math.PI/2);
      const L=[-r,low,r],P=[0,high,r],R=[r,low,r],top=[0,peak,0];
      m.tri(L,P,top,0xffffff);m.tri(P,R,top,0xffffff);
      m.quad([-r,lobby,r],[r,lobby,r],R,L);m.tri(L,R,P,0xffffff)
    }
  });
  m.at()
}

// The 2026 aerial shows a full-width slab at the doors, then a narrower
// strip between the sidewalk and crossing with a planted island on the east.
export function nielsenGround(w,apron,grade){
  const b=w.buildings.find(b=>b[0]===nielsenId);
  if(b?.[6][0].length!==32)return;
  const p=b[6][0];
  b.groundRings=[[...p.slice(0,18),...ring([[jamb,0],[jamb,door],[-jamb,door],[-jamb,0]]),...p.slice(18)]];
  const wall=p=>w.solid.extent({type:'wall',rings:[p]},p,.57);
  for(const d of [-1,1]){
    wall(rect(d*pier-half,d*pier+half,-.49,.08));
    wall(rect(d*bed.inner,d*bed.outer,bed.back,bed.front));
    // Near-only hedge row, rooted behind the brick planting curb.
    const hedge=ring([[d*10.94,6.47],[d*32.05,6.47]]);
    w.wallsGrid.extent([2,hedge],hedge,1);
    apron(rect(d*9.84,d*33.29,8.08,10.95));
    const bank=rect(d*6.67,d*9.83,.06,3.37);
    w.gardensGrid.extent(bank,bank,1)
  }
  for(const x of bins)w.circle(...point(x,5.45),.305,'furniture');
  const forecourt=ring([[-10.13,3.32],[-6.63,3.32],[-6.63,-2.7],[6.63,-2.7],[6.63,3.32],
    [10.13,3.32],[10.13,8.08],[13.7,9.73],[13.44,11.69],[12.71,12.38],
    [12.44,13.44],[12.62,14.61],[13.42,15.48],[14.38,16.22],[14.38,18.07],
    [-6.78,18.51],[-6.73,15.27],[-6.25,14.78],[-6.04,13.68],[-6.26,12.47],
    [-7.26,11.47],[-10.13,11.52],[-10.13,8.31]]);
  const island=ring(Array.from({length:14},(_,i)=>[6.5+1.9*Math.cos(i*Math.PI/7),
    13.97+1.9*Math.sin(i*Math.PI/7)]));
  const slab=[1,[forecourt,island]];
  w.paved.extent(slab,forecourt);w.areasGrid.extent(slab,forecourt,2);
  w.gardensGrid.extent(island,island,1);
  // Crossing 385382758 is paint only in the pack. Connect both
  // concrete ends to the asphalt edge while keeping the lane intact.
  apron([-2476.46,-216.94,-2473.7,-219.42,-2471.94,-217.55,-2474.7,-215.08]);
  apron([-2471.93,-220.88,-2469.35,-222.97,-2467.7,-220.94,-2470.32,-218.91]);
  // The terrain survey mixes the tops of the planting beds with the
  // sidewalk. Keep that rise behind the curb and level the inset threshold.
  for(let x=-2500;x<=-2432;x+=2){
    const u=Math.abs(x+2466.2);
    if(u<=6.4){
      for(let z=-244;z<=-240;z+=2)grade(x,z,1.52);
      grade(x,-238,1.48)
    }else if(u>9){
      if(u<11){grade(x,-238,1.53);grade(x,-236,1.49)}
      grade(x,-234,u<11||u>33?1.46:2.426);
      grade(x,-232,u<11||u>33?1.43:1.647);
      grade(x,-230,x< -2466?1.42:1.46)
    }
  }
}
