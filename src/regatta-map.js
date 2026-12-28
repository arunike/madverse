// A chart layer only. Race marks never become clickable pins, destinations
// or steering waypoints. Coordinates are the same projected metres as Atlas.
const navy='#19495c',red='#b51f31',paper='#fffaf0',green='#296c5c';
const plain=[],dash=[4.4,5],smallDash=[2.5,3.6];
// Candidate badge offsets across and along each incoming course leg.
const placements=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[0,2],[2,0],[-2,0]];

export function regattaView(run,state,w,h,minimum){
  const {start,gates}=run.course;
  const points=[state,start,...gates.flatMap(g=>[g.left,g.right])];
  const xs=points.map(p=>p.x),zs=points.map(p=>p.z);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  const side=w<620&&h>=455?Math.min(50,.11*w):Math.min(w*.19,94),top=h<455?88:136;
  const bottom=h<455?55:Math.max(114,Math.min(202,h*.235));
  const k=Math.max(minimum,Math.min(2.65,(w-side*2)/(r-l),(h-top-bottom)/(b-t)));
  return {x:(l+r)*.5,z:(t+b)*.5+(bottom-top)/(2*k),k}
}

function line(ctx,x,y,X,Y,color,width,edge=0){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
  if(edge){ctx.strokeStyle=paper;ctx.lineWidth=width+2*edge;ctx.stroke()}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function circle(ctx,x,y,r,fill,border=paper,edge=1.5){
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fillStyle=fill;ctx.fill();
  ctx.strokeStyle=border;ctx.lineWidth=edge;ctx.stroke()
}
function arrow(ctx,x,y,u,v,size,color){
  ctx.beginPath();ctx.moveTo(x+u*size,y+v*size);
  ctx.lineTo(x-(u+.65*v)*size,y-(v-.65*u)*size);
  ctx.lineTo(x-(u-.65*v)*size,y-(v+.65*u)*size);
  ctx.closePath();
  ctx.strokeStyle=paper;ctx.lineWidth=2.3;ctx.stroke();
  ctx.fillStyle=color;ctx.fill()
}
function free(boxes,x,y,w,h){
  return !boxes.some(([a,b,c,d])=>a<x+w&&c>x-w&&b<y+h&&d>y-h)
}
function title(ctx,run,x,y,boxes,viewport){
  if(x<109||y<28||x+109>viewport.width||y+28>viewport.height||!free(boxes,x,y,109,28))return;
  const {course,next}=run;
  ctx.fillStyle=navy;
  ctx.font='italic 580 22px "Fraunces Variable",Georgia,serif';
  ctx.fillText(course.name,x,y-9);
  ctx.font='820 11px "DM Sans Variable",sans-serif';
  ctx.letterSpacing='.85px';
  const status=next?'GATE '+next.number+' OF '+course.gates.length:'FINISHED';
  ctx.fillText('MENDOTA CUP  ·  '+status,x,y+13);
  ctx.letterSpacing='0px';
  boxes.push([x-109,y-28,x+109,y+28])
}

export function drawRegatta(ctx,run,pos,k,mini=0,boxes,viewport){
  const {start,gates}=run.course,goal=run.next;
  const small=mini&&mini<135;
  const r=mini/2;
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.textAlign='center';ctx.textBaseline='middle';
  let l=start.x,b=l,t=start.z;
  // Chart the actual line through each pair. On the mini, keep the active
  // leg attached to the boat so the bearing is clear even after a detour.
  for(let i=0;i<gates.length;i++){
    const g=gates[i],a=i?gates[i-1]:start;
    const active=g===goal,done=i<run.index;
    const color=active?red:done?green:navy;
    const x=pos.x+g.x*k,y=pos.y+g.z*k;
    const from=mini&&active&&!run.missed;
    const X=from?r:pos.x+a.x*k,Y=from?r:pos.y+a.z*k;
    if(mini){
      if((x<0&&X<0)||(x>mini&&X>mini)||(y<0&&Y<0)||(y>mini&&Y>mini))continue
    }else{
      l=Math.min(l,g.x);b=Math.max(b,g.x);t=Math.min(t,g.z)
    }
    ctx.globalAlpha=active?1:done?.59:.82;
    ctx.setLineDash(active||done?plain:mini?smallDash:dash);
    line(ctx,X,Y,x,y,color,active?(mini?2.15:3):mini?1:1.65,active?1.4:.75);
    ctx.setLineDash(plain);
    if(!mini&&!done&&Math.hypot(x-X,y-Y)>54)arrow(ctx,(X+x)/2,(Y+y)/2,g.u,g.v,active?5.7:4.4,color)
  }
  ctx.globalAlpha=1;
  if(!mini&&k>.49){
    title(ctx,run,pos.x+(l+b)*.5*k,pos.y+t*k-57,boxes,viewport);
    const x=pos.x+start.x*k,y=pos.y+start.z*k;
    if(free(boxes,x,y,8,8))circle(ctx,x,y,4,paper,navy,1.8)
  }
  // Reserve label space first for the incoming gate, then upcoming ones.
  for(let n=0;n<gates.length;n++){
    const i=(run.index+n)%gates.length;
    const g=gates[i],active=g===goal,done=i<run.index;
    const x=pos.x+g.x*k,y=pos.y+g.z*k,h=g.width*k/2;
    const color=active?red:done?green:navy;
    const d=Math.hypot(x-r,y-r);
    if(mini&&d>r+h+5){
      if(active){
        const a=(r-(Math.abs(x-r)<.27*d&&y<r?25:10))/d;
        arrow(ctx,r+(x-r)*a,r+(y-r)*a,(x-r)/d,(y-r)/d,5,red)
      }
      continue
    }
    const dx=-g.v,dy=g.u;
    const px=x-dx*h,py=y-dy*h,sx=x+dx*h,sy=y+dy*h;
    const radius=mini?(active?small?2.8:3.45:2):k<.43?2:active?4.8:3.7;
    ctx.globalAlpha=done?.7:1;
    line(ctx,px,py,sx,sy,color,active?3:1.55,active?1.4:.8);
    if(!mini&&i===gates.length-1&&h>8){
      // A checkered line echoes the two finish flags on the water.
      ctx.lineCap='butt';
      line(ctx,px,py,sx,sy,navy,5.4,1);
      ctx.setLineDash([2.7,2.7]);
      for(const v of [-1.35,1.35]){
        const a=g.u*v,b=g.v*v;
        ctx.lineDashOffset=v<0?0:2.7;
        line(ctx,px+a,py+b,sx+a,sy+b,paper,2.7)
      }
      ctx.lineDashOffset=0;ctx.setLineDash(plain);ctx.lineCap='round'
    }
    circle(ctx,px,py,radius,'#ee5920',navy,1.25);
    circle(ctx,sx,sy,radius,'#ffc446',navy,1.25);
    ctx.globalAlpha=1;
    if(!active&&(mini||k<.48))continue;
    // Keep numbers upright and out of the channel at narrow zoom levels.
    // Move the label to the outside of a turn before covering another icon.
    const next=gates[i+1],side=next&&(next.u*dx+next.v*dy)>0?-1:1;
    const size=mini?small?6.7:8:active?11:8.5;
    const count=!active?3:mini?5:placements.length;
    for(let j=h>size+radius+1?0:1;j<count;j++){
      const [across,forward]=placements[j];
      const gap=Math.abs(across)>1?22:3;
      const offset=Math.sign(across)*side*(h+radius+size+gap);
      const along=forward*(mini?16:23);
      const X=x+offset*dx+along*g.u,Y=y+offset*dy+along*g.v,pad=size+3;
      if(mini){
        if(Math.hypot(X-r,Y-r)>r-pad||Math.hypot(X-r,Y-r)<pad+13||
          Math.hypot(X-r,Y-11)<pad+10)continue
      }else if(X<pad||Y<pad||X+pad>viewport.width||Y+pad>viewport.height||!free(boxes,X,Y,pad,pad))continue;
      if(j&&!mini)line(ctx,x+Math.sign(offset)*dx*(h+radius),y+Math.sign(offset)*dy*(h+radius),
        X,Y,color,1.25,.45);
      circle(ctx,X,Y,size,color,paper,mini?1.3:1.9);
      if(done){
        line(ctx,X-3.8,Y,X-1.2,Y+2.6,paper,1.7);
        line(ctx,X-1.2,Y+2.6,X+3.7,Y-2.7,paper,1.7)
      }else{
        ctx.fillStyle=paper;
        ctx.font='830 '+Math.round(size*1.36)+'px "DM Sans Variable",sans-serif';
        ctx.fillText(String(g.number),X,Y+.7)
      }
      boxes?.push([X-pad,Y-pad,X+pad,Y+pad]);break
    }
    boxes?.push([Math.min(px,sx)-7,Math.min(py,sy)-7,Math.max(px,sx)+7,Math.max(py,sy)+7])
  }
  ctx.restore()
}
