// Medical Sciences Center, UW 429. The door is on University Avenue,
// midway along the limestone base of the former Wisconsin General Hospital.
export const medicalId=-19566386;
export const door=[-601.299,359.644],angle=Math.atan2(.7,49.1);
const c=Math.cos(angle),s=Math.sin(angle);
export const at=(u,d)=>[door[0]+u*c-d*s,door[1]+u*s+d*c];
const polygon=points=>points.flatMap(([u,d])=>at(u,d));
const sat=x=>Math.min(1,Math.max(0,x));

export const terrace=10.174,half=12.42,cheek=3.027;
export const flights=[
  // First nosing, last nosing, upper and lower survey levels, risers.
  [11.47,12.27,10.174,9.739,3],
  [14.81,15.61,9.656,9.236,3],
  [19.14,19.94,9.163,8.733,3],
  [24.22,25.64,8.61,7.927,5]
];
// Two gently bowed flights wrap around the wider intermediate landing.
// Each offset is shared by its tread, riser and continuous walking grade.
export const widths=[0,1.54,cheek,4.26,5.46];
export function bow(j,u){
  const k=j===1?.046:j===2?.049:0;
  // Interpolate along the same chords as the stair mesh.
  if(k)for(let i=1;i<widths.length;i++){
    const a=widths[i-1],b=widths[i];
    if(u<=b)return k*(a*a+(u-a)*(b+a))
  }
  return 0
}
export const rails=[-2.38,0,2.38];
export const postRun=.324;
export function surface(u,d){
  let from=0,y=terrace;
  for(let j=0;j<flights.length;j++){
    const [l,r,h,g,n]=flights[j],v=bow(j,u),w=(r-l)/(n-1);
    const a=l-v-w*.5,b=r-v+w*.5;
    if(d<a)return y+(h-y)*sat((d-from)/(a-from));
    if(d<b)return h+(g-h)*(d-a)/(b-a);
    from=b;y=g
  }
  return y-.027*Math.max(d-from,0)
}
export function medicalFloor(x,z,ground){
  const u=Math.abs((x-door[0])*c+(z-door[1])*s),d=(z-door[1])*c-(x-door[0])*s;
  if(u>half+1.6||d<0||d>27.78)return ground;
  // Blend across the two paved side approaches, and within the
  // parapets. Outside the walls the player stays on the grass slope.
  const shoulder=.209+.512*sat((u-half+.28)/.89),a=sat((half+1.6-u)/1.6);
  const apron=a*a*(3-2*a)*sat(.5+(11.37-d)/(2*shoulder));
  const side=walkWidth(d);
  const step=sat(Math.min((side+.27-u)/.27,(27.78-d)/1.68));
  if(step>=apron)return step?ground+(surface(Math.min(u,side),d)-ground)*step:ground;
  return ground+(terrace-ground)*apron
}

// A low sill at each side of the stair follows the edge of the planting.
// The arc on the outer edge of the intermediate landing is a retaining wall.
export const plan=[[cheek,11.37],[cheek,12.335],
  [5.46,flights[1][0]-bow(1,5.46)],[5.46,flights[2][1]-bow(2,5.46)],
  [4.26,flights[2][1]-bow(2,4.26)],[cheek,flights[2][1]-bow(2,cheek)],[cheek,25.93]];
function walkWidth(d){
  for(let k=1;k<plan.length;k++){
    const [U,D]=plan[k];
    if(d>D)continue;
    const [u,v]=plan[k-1];
    return u+(U-u)*sat((d-v)/(D-v))
  }
  return cheek
}
function hasEntry(w){
  const [x,z,X,Z]=w.bounds||[];
  return x<=-629&&z<=358&&X>=-574&&Z>=394&&
    w.buildingsGrid?.get(...door).some(b=>b[0]===medicalId&&b[6][0].length===88)
}
// The single mapped stair line crosses all four center rails. Connect
// the terrace path to University Avenue down either open lane instead.
export function medicalPaths(w,add){
  if(!hasEntry(w))return;
  for(const u of [-1.19,1.19])
    add(6,[-601.3,364.8,...at(u,9.51),...at(u,27.21),-601.6,391.8],true)
  return true
}
// Between the bottom riser and the Avenue, the apron runs between
// grass beds. Join the sidewalk at the end of the apron before turning.
const [footX,footZ]=at(0,flights.at(-1)[1]);
export function medicalShortcut(p,node){
  return p.z>footZ&&p.z<390.65&&Math.abs(p.x-footX)<cheek&&
    !node.walkOnly&&(node.z<footZ||Math.abs(node.x-footX)>cheek)
}
export function medicalGround(w,apron,grade){
  if(!hasEntry(w))return;
  // Keep the existing doorway samples and two curving paths at opposite
  // ends of the terrace. Depress the old stair ramp under the stonework.
  for(let x=-624;x<=-578;x+=2){
    const u=Math.abs(x-door[0]);
    if(u<10)continue;
    for(let z=360;z<=370;z+=2){
      const gradeOut=10.14-(x<door[0]?.071:.091)*Math.max(0,u-13.41);
      grade(x,z,Math.max(w.altitude(x,z),gradeOut))
    }
  }
  for(let x=-608;x<=-594;x+=2)for(let z=370;z<=386;z+=2){
    const u=Math.abs((x-door[0])*c+(z-door[1])*s),d=(z-door[1])*c-(x-door[0])*s;
    if(u>5.8&&(d<12||d>20))continue;
    if(z>=380&&u>4.93)continue;
    const limit=z>=384?7.863:surface(Math.min(u,5.46),d+.72)-(u>4.25&&z<=376?.262:.113);
    grade(x,z,Math.min(w.altitude(x,z),limit))
  }
  apron(polygon([[-24.1,0],[25,0],[25,7.53],[13.17,8.83],[13.17,11.48],
    [-13.17,11.48],[-13.17,8.83],[-24.1,7.53]]));
  apron(polygon([...plan,[cheek,32.4],[-cheek,32.4],...plan.slice().reverse().map(([u,d])=>[-u,d])]));
  // The mapped beds cut across the bowed nosings. Pull their inner
  // edges back to the outside of the stonework, within the same bins.
  const trimBed=p=>{
    if(p.length!==24)return;
    if(p[0]===-605.1&&p[1]===378.5){
      p.splice(18,6,...polygon([[-4.29,12.12],[-4.57,12.32],[-6.61,13.28]]));
      p.splice(0,4,...polygon([[-6.61,19.01],[-4.18,20.65],[-4.18,25.51]]))
    }else if(p[0]===-595.3&&p[1]===384.9)
      p.splice(4,8,...polygon([[4.27,20.65],[6.59,19.01],[6.59,13.28],[4.57,12.32],[4.29,12.12]]))
  };
  for(const p of w.gardensGrid.get(...door))trimBed(p);
  for(const [kind,[p]] of w.areasGrid.get(...door))if(kind===5)trimBed(p);
  function block(a,b,A,B,width,type='wall'){
    const k=width/Math.hypot(A-a,B-b),du=(B-b)*k,dv=(a-A)*k;
    const p=polygon([[a+du,b+dv],[A+du,B+dv],[A-du,B-dv],[a-du,b-dv]]);
    w.solid.extent({type,rings:[p]},p,.54)
  }
  for(const s of [-1,1]){
    block(s*2.958,11.37,s*half,11.37,.304);
    for(let i=1;i<plan.length;i++){
      const [u,v]=plan[i-1],[U,V]=plan[i];
      const p=polygon([[s*u,v],[s*U,V],[s*(U+.379),V],[s*(u+.379),v]]);
      w.solid.extent({type:'wall',rings:[p]},p,.54)
    }
    block(s*1.416,.039,s*1.416,.911,.456)
  }
  flights.forEach(([l,r],j)=>{
    for(const x of rails){
      const b=bow(j,Math.abs(x));
      block(x,l-b-postRun,x,r-b+postRun,.052,'railing')
    }
  })
}
