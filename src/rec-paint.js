// Court paint is part of the ground surface. A moving camera can
// resolve a 5 cm stripe inside a single low-resolution terrain texel.
import {west,east,hoops,sand,witte,nielsen} from './rec-courts.js';

function frame(o){
  const c=Math.cos(o.a).toFixed(7),s=Math.sin(o.a).toFixed(7);
  return 'mat2('+c+',-'+s+','+s+','+c+')*(p-vec2('+o.x+','+o.z+'))'
}
const extent=o=>'vec2('+o.width/2+','+o.depth/2+')';

export const recPaint=`
#if defined(REC_COURTS) || defined(NIELSEN_COURTS)
float courtStripe(float d,float radius,float px){
  return clamp(.5+(radius-abs(d))/px,0.,min(1.,2.*radius/px));
}
float courtMask(vec2 q,vec2 halfSize,vec2 px){
  vec2 e=clamp(.5+(halfSize-abs(q))/px,0.,1.);
  return e.x*e.y;
}
vec3 hardCourt(vec3 asphalt,vec2 q,float center,vec2 aa){
  vec2 d=vec2(abs(abs(q.x)-center),abs(q.y));
  float wear=clamp(dot(asphalt,vec3(.753,1.164,.591)),.35,1.95);
  float tone=.61+.475*wear;
  #ifdef NIELSEN_COURTS
    vec3 blue=vec3(.204,.343,.518),green=vec3(.322,.428,.343);
  #else
    vec3 blue=vec3(.278,.381,.475),green=vec3(.374,.461,.377);
  #endif
  vec3 coat=mix(green,blue,courtMask(d,vec2(5.485,11.885),aa));
  float baseLine=courtStripe(d.y-11.851,.035,aa.y);
  float side=max(courtStripe(d.x-5.457,.028,aa.x),courtStripe(d.x-4.087,.026,aa.x));
  float service=courtStripe(d.y-6.4,.027,aa.y);
  float paint=max(baseLine*step(d.x,5.485),side*step(d.y,11.885));
  paint=max(paint,max(service*step(d.x,4.116),courtStripe(d.x,.027,aa.x)*step(d.y,6.4)));
  paint=max(paint,courtStripe(d.x,.028,aa.x)*step(11.716,d.y)*step(d.y,11.875));
  // Fine grit shows through the paint. Wear is strongest just behind
  // the baseline and close to the service line.
  float traffic=1.-smoothstep(.37,1.8,abs(d.y-12.39)+max(0.,d.x-3.9));
  coat*=1.-.067*traffic;
  return mix(coat*tone,vec3(.931,.923,.897)*(.78+.22*tone),paint);
}
#endif
#ifdef NIELSEN_COURTS
vec3 nielsenSurface(vec3 base,vec3 asphalt,vec2 p){
  vec2 aa=max(fwidth(p),vec2(.002));
  vec2 q=${frame(nielsen)};
  vec2 slab=q-vec2(0.,${nielsen.mid});
  if(any(greaterThan(abs(slab),${extent(nielsen)}+vec2(1.))))return base;
  float pitch=${nielsen.centres[4]*2};
  float centre=(min(floor(abs(q.x)/pitch),3.)+.5)*pitch;
  return mix(base,hardCourt(asphalt,q,centre,aa),courtMask(slab,${extent(nielsen)},aa));
}
#endif
#ifdef REC_COURTS
vec3 basketball(vec3 asphalt,vec2 q,vec2 aa){
  // The two arcs use the same forecourt as the Sellery hoops.
  // Tangent lines run to the end line. Keep the two rays separate
  // at long range as the projected stripe becomes subpixel.
  vec2 d=abs(vec2(abs(q.x)-${hoops.centres[1]},q.y-${hoops.mid}));
  float ring=${(hoops.post-1.52).toFixed(2)};
  float foul=ring-3.96;
  float edge=14.34;
  float side=7.68;
  float paint=max(courtStripe(d.x-side,.031,aa.x)*step(d.y,edge),
    max(courtStripe(d.y-edge,.031,aa.y),courtStripe(d.y,.034,aa.y))*step(d.x,side));
  float radius=length(vec2(d.x,max(0.,ring-d.y)));
  float top=length(vec2(d.x,max(0.,foul-d.y)));
  float px=max(aa.x,aa.y);
  float arc=max(courtStripe(radius-6.04,.032,px),courtStripe(radius-6.74,.032,px));
  float lane=max(courtStripe(top-1.83,.031,px),
    courtStripe(d.y-foul,.032,aa.y)*step(d.x,1.83));
  // Wide placement marks alternate with narrower lane-space ticks.
  float gap=edge-d.y;
  float tick=min(abs(gap-2.14),abs(gap-3.04));
  tick=min(tick,min(abs(gap-3.95),abs(gap-4.87)));
  lane=max(lane,courtStripe(tick,gap<2.49?.145:.042,aa.y)*courtStripe(d.x-1.94,.115,aa.x));
  paint=max(paint,max(lane,arc)*step(d.y,edge));
  paint=max(paint,courtStripe(length(d)-1.83,.033,px));
  float wear=clamp(dot(asphalt,vec3(.734,1.214,.613)),.36,1.72);
  float traffic=1.-smoothstep(.76,2.38,radius);
  vec3 grey=vec3(.176,.202,.232)*(.57+.497*wear+.091*traffic);
  return mix(grey,vec3(.957,.953,.909)*(.86+.143*wear),paint);
}
vec3 recSurface(vec3 base,vec3 asphalt,vec3 grit,vec2 p,vec3 detail){
  vec2 aa=max(fwidth(p),vec2(.002));
  vec2 pit;
  vec2 halfSize;
  if(p.x>-1182.&&p.x<0.){
    vec2 q=${frame(east)};
    if(any(greaterThan(abs(q),vec2(24.,56.))))return base;
    if(q.y<-${east.depth/2}){
      vec2 b=${frame(hoops)};
      return mix(base,basketball(asphalt,b,aa),courtMask(b,${extent(hoops)},aa));
    }
    float middle=abs(q.x)<7.31?0.:${east.centres[2]};
    return mix(base,hardCourt(asphalt,q,middle,aa),courtMask(q,${extent(east)},aa));
  }
  if(p.x<0.){
    vec2 q=${frame(west)};
    vec2 side=abs(q);
    if(side.x<44.&&side.y<18.7){
      float middle=side.x<14.29?${west.centres[3]}:side.x<27.93?${west.centres[4]}:${west.centres[5]};
      vec3 surface=hardCourt(asphalt,q,middle,aa);
      return mix(base,surface,courtMask(q,${extent(west)},aa));
    }
    pit=${frame(sand)};
    halfSize=${extent(sand)};
  }else{
    pit=${frame(witte)};
    halfSize=${extent(witte)};
  }
  if(any(greaterThan(abs(pit),halfSize+vec2(1.7))))return base;
  // Use the limestone normals for fine grain. Crossed wind rows and
  // scattered depressions break up the level, warm playing sand.
  vec3 ripple=tex(31.,mat2(.83,.56,-.56,.83)*pit*.574+detail.xy*.537).rgb-.5;
  float d=length(vP-cameraPosition);
  float light=dot(grit,vec3(.25,.56,.19));
  float value=clamp(1.+(light-.573)*1.114+detail.x*.146,.498,1.208);
  float surface=sin(15.*pit.y-4.112*pit.x+18.*ripple.r+2.954*sin(3.*pit.x+4.13*pit.y));
  value+=.151*ripple.g+.049*surface*(1.-smoothstep(4.,21.,d));
  float edge=courtMask(pit,halfSize+.137*ripple.xy,aa);
  return mix(base,vec3(.758,.686,.57)*value,edge);
}
#endif
`;
