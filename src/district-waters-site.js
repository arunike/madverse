// Waters has a continuous terrace and a separate eastern ramp. Both
// are visible in the October 2024 UW Housing photographs.
// https://www.housing.wisc.edu/wp-content/uploads/sites/168/2026/05/2024-10-02-waters-exterior-4-edited.jpg
// Local u follows the wall of the lobby. Positive v faces Observatory Drive.
export const front={x:-567.85,z:32.15,a:Math.atan2(1.1,12.5),level:26.74};
const c=Math.cos(front.a),s=Math.sin(front.a);
export function watersPoint(u,v){
  return [front.x+c*u-s*v,front.z+s*u+c*v]
}
export const banks=[-5.934,5.934];
export const mail=[-4.494,5.174];
export const planters=[[-2.628,9.783,1.392],[.847,9.783,.863],[2.628,9.783,1.392]];
export const sign=[8.874,10.32];
export const landing=v=>front.level-.0095*Math.max(0,v);

// In plan the ramp follows the two mapped sections beside the lower
// service path, turning east at (-559.7,36.5). The surveyed height at the
// door is the ground underneath, roughly 2.4 m below the threshold.
export const branches=[[-1.44,7.78,1.028],[1.167,8.151,1.031],[3.619,8.5,1.173],
  [10.938,13.961,1.25],[11.34,14.19,1.215],[12.37,14.22,1.102]];
export const rampY=v=>front.level-.031*Math.max(0,v-1.167);
export function watersFloor(x,z,ground){
  const v=(z-front.z)*c-(x-front.x)*s,u=(x-front.x)*c+(z-front.z)*s;
  if(v<branches[0][0]||v>branches.at(-1)[0])return ground;
  for(let i=1;i<branches.length;i++){
    const [d,a,W0]=branches[i-1],[D,b,W]=branches[i];
    if(v>D)continue;
    const t=(v-d)/(D-d);
    if(Math.abs(u-a-(b-a)*t)<=W0+(W-W0)*t)return Math.max(ground,rampY(v));
    break
  }
  return ground
}

export function watersGround(w,apron,grade){
  if(!w.buildings.some(b=>b[0]===37751511))return;
  const box=(u,v,width,len,type='wall')=>{
    const ring=[...watersPoint(u-width/2,v-len/2),...watersPoint(u+width/2,v-len/2),
      ...watersPoint(u+width/2,v+len/2),...watersPoint(u-width/2,v+len/2)];
    w.solid.extent({type,rings:[ring]},ring,.57)
  };
  apron([...watersPoint(-6.13,-.15),...watersPoint(6.13,-.15),
    ...watersPoint(6.13,12.72),...watersPoint(-6.13,12.72)]);
  // Avoid the broad dip by the western mailbox. Preserve the lower
  // flanking paths and the street gradient beyond the sidewalk.
  for(let x=-576;x<=-562;x+=2)for(let z=30;z<=44;z+=2){
    const u=(x-front.x)*c+(z-front.z)*s,v=(z-front.z)*c-(x-front.x)*s;
    if(Math.abs(u)<8.18&&v<13.2)grade(x,z,landing(v))
  }
  for(const u of banks){
    box(u,5.246,.422,10.54);
    for(const v of [.277,5.103,10.173])box(u,v,.567,.556)
  }
  for(const [u,v,width] of planters)box(u,v,width,.817,'furniture');
  box(...mail,.527,.613,'furniture');
  box(0,.344,2.876,.138,'railing');
  box(...sign,2.791,.145,'furniture');
  for(const edge of [-1,1])for(let i=1;i<branches.length;i++){
    const [d,a,W0]=branches[i-1],[D,b,W]=branches[i];
    const l=a+W0*edge,r=b+W*edge;
    const p=[...watersPoint(l-.056,d),...watersPoint(l+.056,d),
      ...watersPoint(r+.056,D),...watersPoint(r-.056,D)];
    w.solid.extent({type:'railing',rings:[p]},p,.57)
  }
}
