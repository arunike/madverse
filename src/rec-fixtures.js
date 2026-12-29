// Cole, Witte and Nielsen court furnishings. Positions are measured
// on the same axes as the playing surface in rec-courts.js.
import {at,west,east,hoops,sand,witte,lights,nielsen} from './rec-courts.js';
import {outdoorTennis} from './rec-nielsen.js';
import {fieldPlan,fieldLight} from './lakeshore-fields.js';

export function recFixtures(w,tiles,add){
  if(!w.coleSurfaces&&!w.wittePits&&!w.nielsenCourts)return;
  const {place,rail,block}=fieldPlan(w,tiles);
  const net=(site,u,v,r)=>{
    const [x,z]=at(site,u,v);
    place('net',x,z,site.a,{tennis:site===west||site===east||site===nielsen,r});
    block(x,z,site.a,r+.051,.056)
  };
  if(w.nielsenCourts){
    for(const u of nielsen.centres)net(nielsen,u,0,6.4);
    outdoorTennis(w,tiles,{place,rail,block})
  }
  if(w.coleSurfaces){
    for(const [,,h,x,z,a] of lights)fieldLight(w,tiles,x,z,h,a,Math.abs(x+1230)>8);
    for(const u of west.centres)net(west,u,0,6.4);
    for(const u of [-24.06,-11.33,6.49,20.11])net(sand,u,-.5+.003*u,5.09);
    // Leave openings aligned with the west approach and both east gates.
    const point=(u,v)=>at(west,u,v);
    rail(3.45,[...point(-43.03,14.35),...point(-43.03,-17.7),
      ...point(43.03,-17.7),...point(43.03,-16.93)]);
    rail(3.45,[...point(43.03,-14.46),...point(43.03,15.42)]);
    rail(3.45,[...point(-43.03,17.72),...point(43.03,17.72)],'wind');
    rail(4.55,[-1263.2,49.25,-1202.81,49.78]);
    for(const u of [-24.64,-12.62,5.55,18.33])add('bench',...point(u,18.62),west.a,0,0xc32632);
    add('waste_basket',...point(-6.94,18.43),0)
  }
  if(w.eastCourts){
    for(const u of east.centres)net(east,u,0,6.4);
    for(const u of hoops.centres)for(const end of [-1,1])
      add('basketball',...at(hoops,u,hoops.mid+end*hoops.post),hoops.a+(end<0?0:Math.PI));
    const post=(u,v)=>at(east,u,v);
    const b=east.depth/2,r=22.4;
    // One common divider. Keep the two western corners open to the
    // concrete path and the north sideline clear of the pine trees.
    rail(3.45,[...post(-r,-b),...post(r,-b),...post(r,b),...post(-r,b)]);
    rail(3.45,[...post(-r,-15.6),...post(-r,15.6)]);
    rail(3.05,[...post(-r,-b-hoops.depth),...post(r,-b-hoops.depth),...post(r,-b)])
  }
  if(w.wittePits){
    for(const u of [-6.8,6.8])net(witte,u,0,5.25);
    // The ironwork turns the corner at Lake St. The north and west
    // sides open directly onto the paths to Witte Hall.
    rail(1.035,[267.09,665.6,319.68,666.31,322.04,664.03,322.83,623.08],'iron')
  }
}

const paint=0xf6f2e6,steel=0xb8bfbe,iron=0x273239;
export function drawNet(m,w,o,lod,wire){
  const {tennis,r}=o.detail;
  const c=Math.cos(o.a),s=Math.sin(o.a),n=lod===2?2:lod?4:8;
  const dy=u=>w.altitude(o.x+c*u,o.z+s*u)-o.y;
  const h=tennis?1.07:2.34,top=u=>dy(u)+h-(tennis?.156:.047)*(1-(u/r)**2);
  const tape=tennis?.063:.076,width=tennis?r-.045:r-.274;
  if(wire)wire.at(o.x,o.y,o.z,o.a);
  for(const k of [-1,1]){
    const x=k*r,y=dy(x);
    m.cyl(x,y+h*.5,0,tennis?.051:.046,h+.25,tennis?iron:steel,lod?4:8);
    if(lod===0){
      m.cyl(x,y+.024,0,.102,.076,iron,8);
      m.cyl(x,y+h+.113,0,.056,.034,steel,8);
      m.cyl(x,y+h-.132,0,.057,.072,0x717b7c,8);
      if(tennis&&k>0){
        m.box(x+.056,y+h-.147,0,.08,.128,.099,steel);
        m.tube([x+.082,y+h-.173,.054],[x+.174,y+h-.229,.054],.012,.012,iron,5);
        m.cyl(x+.154,y+h-.224,.054,.019,.094,iron,5)
      }
    }
    if(!tennis){
      m.panel(k*width,top(k*width)-.5,.006,.045,1,paint);
      if(lod<2)for(const offset of [.034,.975]){
        m.panel(k*(width+.126),top(k*width)-offset,0,.23,.018,iron)
      }
    }
  }
  for(let i=0;i<n;i++){
    const a=(2*i/n-1)*width,b=(2*(i+1)/n-1)*width,y=top(a),Y=top(b);
    const low=tennis?dy(a)+.034:y-1,high=tennis?dy(b)+.034:Y-1;
    m.quad([a,y-tape,0],[b,Y-tape,0],[b,Y,0],[a,y,0],paint);
    if(lod<2)m.quad([a,low,0],[b,high,0],[b,high+.034,0],[a,low+.034,0],tennis?iron:paint);
    if(wire){
      // Keep a constant number of rows. The mesh compresses slightly
      // toward the strap in the middle of a tennis court.
      wire.quad([a,low+.033,.001],[b,high+.033,.001],[b,Y-tape,.001],[a,y-tape,.001],
        iron,tennis?25:10,b-a,.92,a+width,0)
    }
  }
  if(tennis&&lod<2)m.panel(0,top(0)*.5,.007,.049,top(0),paint)
}
