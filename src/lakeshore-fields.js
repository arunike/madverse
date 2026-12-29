// Marching band (221651737), Bruce Family Recreation Fields (1038072091).
// The pack stores these as lawn without IDs. Match the two survey outlines
// together and leave reduced or different surveys alone. See tests/lakeshore-fields.md.
const band=[
  [-2018,-193,28.2,0],[-1961,-192,28.2,0],[-1913,-165,28.2,.93],[-2024,-138,28.2,-1.57]
];
const bruce=[
  [-1998,-124,27.1,0],[-1929,-123,30.3,0],[-1878,-121,27.7,0],[-1852,-102,27.9,-.34],
  [-1788,-63,28.1,1.57],[-1792,-16,28.3,1.57],[-1821,12,28,3.14],
  [-1892,9,28,3.14],[-1941,8,28,3.14],[-2022,-35,28,-1.57],[-2022,-70,28.1,-1.57]
];
const stand=[-1973,-187,6.6];
// The packed height peaks above the floodlights and conductor platform
// otherwise become giant trees. Preserve the order and IDs, restoring
// missing smaller trees on Walnut, Observatory and beside the Temin path.
const saplings=[
  [-1797.25,-111.5,5.79],[-1999.4,30.5,7.7],[-1807.5,-103.75,5.42],[-2030.29,-22.88,6.4],
  [-1974.05,40.91,5.54],[-1919.8,45.14,4.94],[-1847.25,-112.88,5.82],[-1820.12,-107.25,5.34],
  [-2028.62,-8,7.4],[-1839.57,47.96,4.95],[-1862.3,47.74,4.81],
  [-1882.6,47.44,6.14],[-1933.4,44.23,5.47],[-1986.3,31.06,8.36],[-1960.1,42.07,5.26],
  [-1907,45.93,5.11]
];

export function prepareFields(w){
  let rehearsal,recreation;
  for(const a of w.areas){
    if(a[0]!==0)continue;
    const p=a[1][0];
    if(p.length===8&&p[0]===-2019.8&&p[1]===-132.1&&p[4]===-1928.4)rehearsal=a;
    if(p.length===30&&p[0]===-2013.9&&p[1]===-118.3&&p[14]===-1789.7)recreation=a
  }
  if(!rehearsal||!recreation)return;
  w.lakeshoreFields=[rehearsal,recreation];
  const peaks=[...band,...bruce,stand];
  for(const t of w.trees){
    if(t[0]<-2024||t[0]>-1788||t[1]<-193||t[1]>12)continue;
    const i=peaks.findIndex(([x,z,h])=>x===t[0]&&z===t[1]&&h===t[2]);
    if(i>=0)t.splice(0,4,...saplings[i],0)
  }
  // Restore the short concrete spur from the bend in the Walnut walk
  // and carry each of the three existing east/south walks to its gate.
  // Connecting at actual path nodes lets the guide find a way out from
  // inside the fenced grounds, even from the two far corners.
  w.roads.push(
    [0,1.53,1,'',[-2036,-41.7,-2036.27,-44.25,-2020.43,-44.25]],
    [0,2.3,1,'',[-1846.4,6.9,-1846.4,4.93]],
    [0,2.3,1,'',[-1796.9,-36.2,-1796.9,-38.48]],
    [0,2.3,1,'',[-1789.7,-81.8,-1798.57,-81.8]]
  );
  // Pale gravel wraps from the north band entrance past the stand and
  // around the east return. Concrete gates connect to the existing walks.
  w.areas.push(
    [4,[[-2024,-192,-2021.9,-194.1,-2017.2,-193.8,-1934,-193.6,-1923.2,-177,
      -1923.5,-158,-1915.4,-158,-1915.4,-155.7,-1923.5,-155.7,-1923.6,-126.7,
      -2015.8,-127.5,-2015.8,-130.6,-1928.7,-130,-1928.3,-182,-2019.5,-182.6]]],
    [1,[[-1850,5.37,-1848.4,5.37,-1848.4,3.76,-1844.4,3.76,
      -1844.4,5.37,-1842.7,5.37,-1842.7,10.7,-1844.5,12.1,-1848.1,12.1,-1850,10.7]]],
    [1,[[-1846.4,6,-1803.5,6,-1799.45,1.15,-1799.45,-38,-1794.9,-38,
      -1794.9,3.3,-1802.2,10.4,-1846.4,10.4]]],
    [1,[[-1799.45,-85.3,-1789.35,-85.3,-1789.35,-79.3,-1799.45,-79.3]]]
  )
}

// The field and its unpainted margins are close-cut synthetic turf.
// Keep meadow clumps off them without reclassifying turf as asphalt.
export function reserveFields(w){
  if(!w.lakeshoreFields)return;
  const margin=[-2020,-182.6,-1928.3,-182,-1928.7,-130,-2020.4,-130.6];
  w.paved.extent([0,[margin]],margin);
  const bruce=w.lakeshoreFields[1];
  w.paved.extent(bruce,bruce[1][0])
}

export function fieldTile(w,x,z){
  if(!w.lakeshoreFields||x===-1792&&z===0)return false;
  const areas=w.areasGrid.get(x,z);
  return areas.includes(w.lakeshoreFields[0])||areas.includes(w.lakeshoreFields[1])
}

// Post and rail centrelines in the 2026 image. Split at the gates. On the
// SE return allow the full widths of the concrete paths and shoulder.
const gateX=-1846.4,gateZ=5.45;
const runs=[
  // Band: northwest entrance path, east spur.
  [1.76, -2019.8,-194.3, -1931,-193.8, -1910.1,-163.2, -1910.2,-158.4],
  [1.76, -1910.2,-155, -1910.5,-125.3, -2022.55,-125.85, -2029.4,-132.45,
    -2029.3,-184.6, -2024.85,-189.55],
  // Bruce: higher ball stops wrap around the two home plates.
  [5.8, -2020.85,-87, -2020.8,-111.3, -2013.9,-118.3, -1990.3,-118.3],
  [2.3, -1990.3,-118.3, -1860.2,-118.3, -1860.2,-108.2, -1851.3,-99.6,
    -1808,-99.5, -1797.8,-89.8, -1797.8,-84.2],
  [2.3, -1797.8,-79.42, -1789.93,-79.42, -1790.3,-37.8, -1794.6,-37.8],
  [3.03, -1799.45,-34.3, -1799.45,-24.3],
  [5.8, -1799.45,-24.3, -1799.45,.89, -1804.18,gateZ, -1826.6,gateZ],
  [3.03, -1826.6,gateZ, gateX+2.55,gateZ],
  [2.3, gateX-2.55,gateZ, -1852.9,gateZ, -1854.4,7.25, -2016.4,7.1,
    -2021.4,1.1, -2021.12,-42.96],
  [2.3, -2021.11,-45.54, -2020.85,-87]
];

// Local +z is the light direction. The clearance matches the concrete foot.
export function fieldLight(w,tiles,x,z,h,a,small=false,both=false){
  tiles.insert({kind:'sports-field',model:'light',x,y:w.altitude(x,z),z,a,detail:{h,small,both}},x,z);
  w.circle(x,z,.338,'furniture')
}

// The posts and collision rectangles use the same plan as the art.
// Use the existing street tiles so distant stretches stream out in order.
export function fieldPlan(w,tiles){
  const place=(model,x,z,a,detail)=>{
    const obj={kind:'sports-field',model,x,y:w.altitude(x,z),z,a,detail};
    tiles.insert(obj,x,z)
  };
  const block=(x,z,a,width,depth)=>{
    const dx=Math.cos(a),dz=Math.sin(a);
    const pt=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx];
    const p=[...pt(-width,-depth),...pt(width,-depth),...pt(width,depth),...pt(-width,depth)];
    w.solid.extent({type:'wall',rings:[p]},p,.58)
  };
  const rail=(height,p,finish)=>{
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z;
      const a=Math.atan2(dz,dx),length=Math.hypot(dx,dz),n=Math.ceil(length/24);
      block(x+dx/2,z+dz/2,a,length/2,.054);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        place('rail',x+t*dx,z+t*dz,a,{length:length/n,height,wall:!finish&&z===-99.6,finish,end:i===p.length-2&&j===n-1})
      }
    }
  };
  return {place,block,rail}
}

export function lakeshoreFixtures(w,tiles){
  if(!w.lakeshoreFields)return;
  const {place,block,rail}=fieldPlan(w,tiles);
  // The fourth pole on the south side is present in both orthophotos
  // even though there is no corresponding high peak in the old pack.
  for(const [x,z,h,a] of [...band,...bruce,[-1983.45,7.9,28,Math.PI]]){
    fieldLight(w,tiles,x,z,h,a,z< -128,z===-124||z===-123)
  }
  place('stand',stand[0],stand[1],0);
  block(stand[0],stand[1]-.57,0,1.24,1.84);
  place('gate',gateX,gateZ,0);
  for(const side of [-1,1]){
    block(gateX+2.56*side,gateZ,0,.46,.46);
    block(gateX+2.032*side,gateZ-.932,0,.036,1.02)
  }
  for(const [height,...p] of runs)rail(height,p);
  // Two boards face north and three face south. The score windows
  // remain unlit. Leave the gate approaches open for visitors.
  for(const [x,z] of [[-1996.1,6.62],[-1952.7,-117.52],[-1910.2,-117.52],
      [-1867,6.62],[-1824.4,-98.28]]){
    place('board',x,z,z>0?Math.PI:0);
    for(const u of [-.93,.93])block(x+u,z,0,.089,.089)
  }
  // Stored training goals. A pair of full-size frames on the south side
  // have noticeably wider mouths than the portable goals beside them.
  for(const [x,z,a,full] of [[-2000.3,5.92,Math.PI],[-1962.39,5.92,Math.PI],[-1958.18,5.92,Math.PI],
      [-1910.71,5.92,Math.PI],[-1904.95,5.7,Math.PI,true],[-1896.44,5.7,Math.PI,true],
      [-1922,-117.2,0],[-1883.8,-117.2,0],[-1831.3,-98.29,0],[-1791.6,-48,Math.PI/2]]){
    place('goal',x,z,a,{full});
    block(x,z,a,full?3.74:1.98,full?.94:.681)
  }
}
