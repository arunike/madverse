// Art Lofts. In the frame of the Frances Street entrance, u runs
// south along the wall and positive v points out toward the drive.
export const loftsId=102234779;
export const loftsAngle=Math.atan2(9.2,-2);
const c=Math.cos(loftsAngle),s=Math.sin(loftsAngle);
export function loftsPoint(u,v){
  return [347.3+c*u-s*v,868.8+s*u+c*v]
}

// The recorded plan follows the overhang. Set the door behind the
// last pair of steel posts. Both ramps rise to the common loading deck.
export const back=-3.52,doorsAt=1.72,landing=3.055,toe=11.85;
export const artEntrance=loftsPoint(doorsAt,back);
export const ramps=[
  {left:.25,right:2.18,end:.66,low:2.22},
  {left:6.72,right:10.09,end:1.31,low:2.16}
];
export const north=-1.06,tail=14.84;
export const racks=[-9.72,-8.49,-7.26,-6.03,-4.8,-3.57];
export function loftsRim(p){
  return [p[0],p[1],...loftsPoint(tail,back),...loftsPoint(0,back),...p.slice(8)]
}
export function rampHeight(r,v){
  return landing-(landing-r.low)*Math.min(1,Math.max(0,(v-r.end)/(toe-r.end)))
}

export function loftsFloor(x,z,ground){
  const u=(x-347.3)*c+(z-868.8)*s,v=(z-868.8)*c-(x-347.3)*s;
  if(u<north||u>tail||v<back-.09||v>(u>ramps[1].right?1.67:toe))return ground;
  for(let i=0;i<ramps.length;i++){
    const r=ramps[i];
    if(u>=r.left&&u<=r.right)return rampHeight(r,v)
  }
  return landing
}

// Two canopy peaks were the red beams. Keep their indices, using the
// two curb islands at either end of the parking row in the 2026 aerial.
export function loftsTrees(trees){
  for(const t of trees){
    if(t[0]===341&&t[1]===873&&t[2]===7.8)t.splice(0,3,333.74,914.52,5.84);
    if(t[0]===337&&t[1]===867&&t[2]===8.1)t.splice(0,3,333.81,885.35,5.28)
  }
}

export function loftsGround(w,b,apron,grade){
  b.groundRings=[loftsRim(b[6][0])];
  // The grade raster blends the deck with the apron. Keep the street
  // and walk intact, and carry the lower yard under the raised slabs.
  for(let z=862;z<=886;z+=2){
    for(let x=332;x<=352;x+=2){
      if(z===862&&x===332)continue;
      const h=x<=338&&z>=866&&z<=870?ramps[0].low:
        x<=336&&z>=872&&z<=878?ramps[1].low:Math.max(2.08,2.22-.0065*(z-866));
      const t=z===862||z===886 ? .5 : 1;
      grade(x,z,h,t)
    }
  }
  // The survey's lawn cuts across the concrete walk, turning head and
  // the loading area. Stop the paving at the southern planting bed.
  apron([329.16,860.6,333.14,859.14,344.16,858.54,353.57,861.01,
    350.15,885.38,339.29,885.38,331.88,883.81,329.14,885.21]);
  // The map pack has centre lines only. Connect the Frances turning
  // circle to the wider aisle, clear of the trees at both curbs.
  const aisle=[322.43,861.66,323.61,853.91,323.56,841.42,336.08,840.75,
    336.33,844,337.83,846.42,339.08,849.25,339.5,851.33,339.33,853.67,
    338.33,856,336.75,857.25,334.83,858.58,331.75,859.17,329.89,861.49,
    329.94,882.95,332.12,883.98,331.84,887.25,322.49,887.17];
  const parking=[2,[aisle]];
  w.paved.extent(parking,aisle);w.areasGrid.extent(parking,aisle,2);
  apron([331.31,859.85,340.04,851.36,345.41,850.26,343.66,861.02]);
  // The court north of the warehouse abuts the mapped Lot 91 path.
  // Retain the small tree well by the step in the north wall.
  apron([349.28,833.71,392.14,836.96,409.47,839.24,416.55,844.6,
    391.35,845.86,386.44,845.65,386.61,841.61,383.61,841.41,
    383.4,845.24,348.98,836.13]);
  // Close the narrow gap between the south corridor exit and Lot 94.
  apron([337.18,918.96,385.8,929.95,384.32,932.66,336.69,920.96]);
  const block=(l,r,a,d)=>{
    const p=[...loftsPoint(l,a),...loftsPoint(l,d),...loftsPoint(r,d),...loftsPoint(r,a)];
    w.solid.extent({type:'wall',rings:[p]},p,.65)
  };
  // Rail centres. Keep a full landing between the ramps and doorway.
  for(const r of ramps)for(const u of [r.left,r.right])block(u-.047,u+.047,r.end,toe);
  block(north-.042,north+.042,5.61,toe);
  block(north,ramps[0].left,toe-.047,toe+.047);
  block(ramps[0].right,ramps[1].left,toe-.047,toe+.047);
  block(ramps[1].right,tail,1.62,1.72);
  block(tail-.047,tail+.047,back,1.67);
  for(const u of [.013,6.52])for(const v of [-1.21,4.91,11.44])
    block(u-.128,u+.128,v-(v===4.91?.306:.13),v+(v===4.91?.306:.13));
  for(const u of [6.7,10.12,10.33,12.69])w.circle(...loftsPoint(u,u>10.2?2.05:12.05),.091,'wall');
  block(12.416,14.79,1.67,3.862);
  block(10.19,11.111,5.973,6.114);
  w.circle(...loftsPoint(3.238,back+1.082),.092,'wall');
  block(3.47,5.61,7.83,9.82);
  for(const v of [1.08,5.66])block(5.46,6.2,v-.88,v+.88);
  for(const u of racks)block(u-.04,u+.04,7.75,8.76)
}
