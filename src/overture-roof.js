// Overture roofs. Coordinates and heights in metres from way 98799451's
// ground datum. Stage houses run at roughly 45 degrees to State Street.
import {ENAMEL,GLASS,IRON_SASH,PANELS,GRANITE,BUFF_BRICK} from './landmark-surfaces.js';
import {CIVIC_STONE} from './building-masonry.js';
const white=0xeeeae0,pewter=0xb3b6b3,roof=0xc8c8c2,metal=0x99a1a0;
const light=[1.2,1.39,1.48];

// Floors below these solids are continuous, so skip their undersides.
function block(m,points,y,h,tint=white,tile=PANELS,cap=roof){
  for(let i=0;i<points.length;i+=2){
    const j=(i+2)%points.length,x=points[i],z=points[i+1],X=points[j],Z=points[j+1];
    m.quad([X,y,Z],[x,y,z],[x,h,z],[X,h,Z],tint,tile,Math.hypot(X-x,Z-z)/3,(h-y)/3)
  }
  m.flat([points],h,cap)
}

function rotunda(m,lod){
  const n=lod===2?10:lod?12:18;
  const pt=(j,r,y)=>[946.64+r*Math.cos(j*2*Math.PI/n),y,270.23+r*Math.sin(j*2*Math.PI/n)];
  for(let j=0;j<n;j++){
    const p=(r,y)=>pt(j,r,y),q=(r,y)=>pt(j+1,r,y);
    m.quad(q(7.58,18.81),p(7.58,18.81),p(7.58,19.41),q(7.58,19.41),white,PANELS);
    m.quad(q(7.58,19.41),p(7.58,19.41),p(6.98,19.928),q(6.98,19.928),pewter,ENAMEL);
    m.tri(q(6.98,19.928),p(6.98,19.928),p(0,20.314),light,GLASS);
    if(lod)continue;
    m.tube(p(0,20.37),p(6.99,19.97),.086,.063,metal,4,ENAMEL);
    m.tube(p(6.98,19.958),q(6.98,19.958),.098,.098,white,5,ENAMEL);
    m.tube(p(4.87,20.106),q(4.87,20.106),.055,.055,metal,4,ENAMEL)
  }
}

// The top-floor lounge is set back under a blade-like white roof.
// Three skylights sit along the State edge above the roof garden.
function lounge(m,b,lod){
  const [x,z]=b[6][0];
  m.at(x,b[3],z,Math.atan2(.4,15.4));
  const points=[0,0,35.02,0,35.02,15.34,32.74,15.34,32.74,32.47];
  block(m,points,19.61,19.986,white,ENAMEL,0xe2e3df);
  m.tri([0,19.61,0],[32.74,19.61,0],[32.74,19.61,32.47],0xd4d0c6,PANELS);
  m.quad([35.02,19.61,0],[35.02,19.61,15.34],[32.74,19.61,15.34],
    [32.74,19.61,0],0xd4d0c6,PANELS);
  const pts=[11.34,1.418,32.218,3.737,32.218,13.694,30.51,13.694,30.51,26.32,10.733,7.86];
  for(let j=0;j<pts.length;j+=2){
    const k=(j+2)%pts.length,a=pts[j],u=pts[j+1],c=pts[k],v=pts[k+1];
    m.quad([c,14.68,v],[a,14.68,u],[a,19.614,u],[c,19.614,v],light,IRON_SASH,Math.ceil(Math.hypot(a-c,u-v)/2.31),2)
  }
  if(lod===2)return;
  for(const a of [13.135,18.286,23.437,28.588,33.739])m.box(a,17.414,.361,.354,4.45,.392,white,PANELS);
  for(const k of [13.6,20.4,27.2])m.box(k,17.414,k*.991-.541,.481,4.45,.489,white,PANELS);
  for(const a of [20.781,24.831,28.881]){
    m.box(a,20.046,2.014,3.826,.137,2.454,pewter,ENAMEL);
    m.box(a,20.116,2.014,3.35,.048,2.038,0x8da5a9,GLASS);
    if(!lod)m.box(a,20.15,2.014,.061,.112,2.114,white,ENAMEL)
  }
  if(lod)return;
  for(let k=0;k<14;k++){
    const x=12.713+k*1.626;
    m.panel(x+.808,19.789,-.008,.019,.339,metal,ENAMEL)
  }
  for(const [u,v,w,d] of [[41.8,4,5.88,4.42],[49.761,6,5.774,7.893],[37.87,7.158,2.618,2.44]]){
    m.box(u,14.894,v,w,.388,d,white,GRANITE);
    m.box(u,15.12,v,w-.426,.221,d-.426,0x687646)
  }
}

export function overtureRoof(m,b,lod){
  m.at(0,b[3],0);
  // End the low roof at the two edges of the stair atrium. A slab
  // through the stairwell would be visible from the opposite pavement.
  const p=b[6][0];
  const outline=[853.694,256.227,...p.slice(2),849.812,265.002];
  m.flat([outline],9.67,0x9b9b98);
  // Museum and garden terrace.
  m.flat([[853.694,256.227,...p.slice(2,10),907.35,257.174,906.924,280.822,
    865.047,280.917,849.812,265.002]],14.71,0xd2ccc0);
  block(m,[907.06,257.201,907.434,257.231,907.006,280.86,906.635,280.833],9.64,14.708);
  m.quad([865.047,9.65,280.917],[906.97,9.65,280.822],[906.97,14.71,280.822],[865.047,14.71,280.917],white,PANELS);
  // A shallow curb sits over the projecting entrance vestibule.
  block(m,[856.5,254.9,865.1,255.1,865,256.4,856.5,256.3],15.421,15.591);
  // Two annexes of the older theatre. The narrower part, on State,
  // terminates in the old arched entrance.
  block(m,[907.19,257.562,931.61,258.04,931.61,285.1,907.19,285.1],9.66,13.074,white);
  block(m,[916.07,257.721,922.778,257.863,922.63,265.91,915.88,265.769],13.04,20.562,
    0xd6bf9d,BUFF_BRICK,0xa29b8e);
  block(m,[912.1,271.33,924.6,271.63,924.23,286.42,911.72,286.11],13.03,21.35,0xd7c5aa,PANELS);
  block(m,[930.73,257.965,952.418,258.106,958.415,261.128,967.476,270.419,963.62,274.2,
    952.372,263.596,931.199,263.326],9.561,13.314,0xd9c6af,CIVIC_STONE,pewter);
  block(m,[906.091,266.33,940.684,264.67,940.352,288.721,906.047,288.482],9.627,14.547);
  // The dark sloping cap of the bank follows the Fairchild chamfer.
  const bank=[[931.354,257.624],[952.5,258],[958.5,261],[967.7,270.5]];
  const rear=[[931.358,260.765],[951.693,261.335],[956.424,263.629],[965.346,272.844]];
  for(let j=0;j<bank.length-1;j++){
    const p=([x,z],y)=>[x,y,z];
    m.quad(p(bank[j],13.906),p(rear[j],15.836),p(rear[j+1],15.836),p(bank[j+1],13.906),
      0x777676,ENAMEL);
    m.quad(p(rear[j],13.302),p(rear[j+1],13.302),p(rear[j+1],15.836),p(rear[j],15.836),pewter,PANELS)
  }
  // Support volumes for the two auditoriums.
  block(m,[876.936,278.287,911.244,278.97,911.125,284.806,894.25,301.672,
    876.67,293.005],9.612,22.823,0xcfcabc,PANELS,0xa9a398);
  block(m,[924.43,288.67,937.51,281.886,938.14,263.085,952.73,262.421,962.866,272.742,
    979.49,289.77,952.734,315.964],9.625,18.908,0xd6d2c8,PANELS,0xe1e0db);
  rotunda(m,lod);
  // In this frame local +x points southeast. Local -z runs northeast.
  m.at(p[0],b[3],p[1],Math.PI/4);
  const hall=(a,b,l,r,y,h,tint=white,wall=PANELS,cap=roof)=>
    block(m,[a,-r,b,-r,b,-l,a,-l],y,h,tint,wall,cap);
  hall(52.31,100.04,-4.09,8.34,9.634,17.94,0xc8bca9,CIVIC_STONE,0xa6a197);
  hall(60.138,100.173,-3.861,31.706,9.654,22.821,0xdad3c3,PANELS,0xaaa79f);
  hall(78.91,100.181,-3.92,38.629,9.623,23.883,0xd1c8b9,PANELS,0xafaea8);
  hall(100.158,105.706,-1.076,38.629,9.633,23.884,0xd1c8b9,PANELS,0xafaea8);
  hall(81.114,102.813,7.066,39.032,23.682,26.797);
  hall(105.371,130.87,-.825,39.473,9.643,19.935,0xcbc8be,PANELS,0x84837e);
  hall(108.54,131.62,-3.804,5.831,9.648,20.159,0xd9d4c7,PANELS,metal);
  hall(130.84,161.753,4.271,9.341,9.653,20.431);
  hall(118.982,168.832,25.53,76.669,9.648,22.814);
  hall(127.484,164.194,8.293,28.531,9.621,34.26);
  hall(128.961,163.459,28.06,58.388,21.08,31.784);
  hall(127.561,129.462,28.281,34.778,19.76,34.394);
  hall(163.181,164.273,28.23,33.285,22.78,34.319);
  hall(130.209,161.364,58.322,78.071,9.645,32.018);
  if(lod!==2){
    hall(119.933,129.791,26.637,37.962,19.836,27.346,0xb8b0a4,PANELS,metal);
    for(const x of [137.43,154.73]){
      hall(x-3.72,x+3.72,33.06,43.749,31.76,33.724,pewter,ENAMEL);
      if(!lod)m.box(x,33.78,-38.4,.167,.192,10.832,metal,ENAMEL)
    }
    if(!lod)for(let j=0;j<5;j++){
      m.cyl(110.44+j*3.095,21.416,-14.66,1.067,2.981,metal,9,.917,ENAMEL);
      m.cyl(110.44+j*3.095,22.932,-14.66,.761,.074,0x494b49,9)
    }
  }
  lounge(m,b,lod)
}
