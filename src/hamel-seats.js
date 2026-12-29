// Four backless slat benches against the glass. The two mapped eastern
// points lie inside the clearance radius of the rounded roof footprint.
// Set them 18 cm out on the same apron, after gathering the other props
// so that the serials on bike racks and lights elsewhere are unchanged.
export function musicSeats(tiles,add){
  const nearby=[...tiles.near(162.7,401,14)];
  for(const [x,z] of [[150.3,400.8],[155.1,400.9],[169.9,401.2],[174.8,401.3]]){
    const p=nearby.find(o=>o.kind==='bench'&&Math.hypot(o.x-x,o.z-z)<.24)||
      add('bench',x,z+.18,.0193);
    if(p)p.musicSeat=true
  }
}

export function musicSeat(m,lod){
  const iron=0x363739;
  for(const x of [-.902,.902]){
    m.box(x,.159,0,.113,.542,.483,iron,0,0,true);
    if(!lod){
      m.box(x,.501,0,.045,.337,.063,iron);
      m.box(x,.659,0,.055,.041,.332,iron)
    }
  }
  m.box(0,.377,0,1.749,.122,.424,0x3d3631,0,0,true);
  if(lod)m.box(0,.463,0,1.712,.053,.461,0xb18563);
  else for(let i=-3;i<=3;i++)
    m.box(0,.459,i*.068,1.721,.057,.058,i%2?0xb58660:0x9c7251,12,1.02,true)
}
