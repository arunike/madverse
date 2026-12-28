import {bearing,deg} from './sailing-rules.js';
import {travelSpeed} from './travel-speeds.js';

// Local metres east and south. Each line faces along the incoming reach;
// left and right are port and starboard as seen by the approaching helm.
// Leave room for the inflated mark and half the dinghy's beam on each side.
const edge=1.45;
function course(id,name,x,z,lines){
  let distance=0;
  const start={name,x,z,pitch:-7,mode:'sail'};
  const gates=lines.map(([X,Z,width],i)=>{
    const dx=X-x,dz=Z-z,length=Math.hypot(dx,dz);
    const u=dx/length,v=dz/length;
    const side=d=>({x:X-d*v,z:Z+d*u});
    distance+=length;
    x=X;z=Z;
    return {x,z,yaw:deg(bearing(dx,dz)),width,number:i+1,u,v,
      left:side(-width/2),right:side(width/2)}
  });
  start.yaw=gates[0].yaw;
  return {id,name,start,distance,gates}
}

// The first course stays on one tack in the northwesterly. The longer
// western course includes changes of tack on broad reaches. Both first
// lines fit between the mast and the edge of the portrait helm view.
export const COURSES=[
  course('terrace','Terrace Sprint',212,-297,[
    [189,-251,21],[201,-202,25],[155,-170,25],[141,-121,24],[89,-91,26]
  ]),
  course('reach','West Reach',-423,-239,[
    [-396,-197,20],[-319,-200,18],[-288,-259,19],[-226,-255,18],
    [-197,-192,18],[-139,-174,18],[-89,-211,19],[-33,-149,22]
  ])
];

// The sail controller also integrates a small sideways slip. Budget for
// that at maximum forward speed and cap a single sample at one second.
const limit=travelSpeed('sail',true)+.08;
export class Regatta{
  index=0;
  elapsed=0;
  started=false;
  finished=false;
  invalid=false;
  splits=[];
  constructor(course=COURSES[0]){
    this.course=course;
    this.x=course.start.x;
    this.z=course.start.z
  }
  get next(){return this.invalid?null:this.course.gates[this.index]??null}
  get missed(){
    const g=this.next;
    return !!g&&(this.x-g.x)*g.u+(this.z-g.z)*g.v>=0
  }

  // The dinghy coasts to a stop slightly short of a tap. Aim through
  // the current line when a player taps the water between the flags.
  // Credit still depends entirely on the boat's actual crossing.
  aimThrough(goal){
    const g=this.next;
    if(!g||this.missed)return;
    const x=goal[0]-g.x,z=goal[1]-g.z;
    const along=x*g.u+z*g.v;
    if(Math.abs(along)>3||Math.abs(z*g.u-x*g.v)>g.width*.5)return;
    goal[0]+=(5-along)*g.u;
    goal[1]+=(5-along)*g.v
  }

  // Call immediately after Player.tick with the same simulation seconds.
  // A positive return is the number just crossed. Missed lines can be
  // taken again by sailing back around to the approach side.
  step({x,z,mode},dt){
    if(this.finished||this.invalid)return 0;
    const dx=x-this.x,dz=z-this.z;
    if(mode!=='sail'||!Number.isFinite(x+z+dt)||dt<0||
       Math.hypot(dx,dz)>limit*Math.min(dt,1)+1e-6){
      this.invalid=true;return 0
    }
    if(!dt||!this.started&&!dx&&!dz)return 0;
    this.started=true;
    const gate=this.next,{u,v}=gate;
    const X=this.x-gate.x,Z=this.z-gate.z;
    this.x=x;this.z=z;
    this.elapsed+=dt;
    const before=X*u+Z*v,after=(x-gate.x)*u+(z-gate.z)*v;
    if(before>=0||after<0)return 0;
    // Intersect the swept position with the finite line. A low frame
    // rate should neither miss a crossing nor round the finish time up.
    const f=-before/(after-before);
    if(Math.abs((Z+dz*f)*u-(X+dx*f)*v)>gate.width/2-edge)return 0;
    const split=this.elapsed-(1-f)*dt;
    this.splits.push(split);
    if(++this.index===this.course.gates.length){
      this.finished=true;
      this.elapsed=split
    }
    return this.index
  }
}
