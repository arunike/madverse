// University Avenue has a single double-height lobby.
// Intersect its ceiling, balcony and red columns in the same local frame
// on the recessed panels, transom and four projecting pairs of doors.
export const hamelGlass=`
vec3 musicLobby(vec3 n,vec3 V){
  vec3 d=vP-vec3(162.71,5.724,400.246);
  vec2 right=vec2(n.z,-n.x);
  vec2 slope=-vec2(dot(V.xz,right),V.y)/max(.13,dot(n,V));
  vec2 pos=vec2(dot(d.xz,right),d.y)+slope*dot(d,n);
  float t=clamp((8.73-pos.y)/max(.005,slope.y),.06,14.);
  vec2 p=pos+slope*t;
  vec3 interior=vec3(.32,.236,.158);
  if(t<14.){
    // Maple slats between pale beams, small points of warm light.
    vec2 q=vec2(p.x,t);
    float beam=smoothstep(.455,.471,abs(fract(q.x*.178)-.5));
    float grooves=q.x*8.;
    vec2 gap=abs(fract(q*.826)-.5);
    float star=1.-smoothstep(.013,.043+min(.056,fwidth(q.x)),length(gap));
    interior*=1.-.219*fract(grooves)*(1.-smoothstep(.1,.5,fwidth(grooves)));
    interior+=vec3(.203,.212,.196)*beam+star*vec3(.91,.79,.58);
  }else if(p.y<3.9){
    if(p.y<0.){
      float depth=clamp(-pos.y/min(-.001,slope.y),0.,14.);
      vec2 slab=vec2(pos.x+slope.x*depth,depth)*.41;
      vec2 seam=abs(fract(slab)-.5);
      float joint=smoothstep(.001,.009+min(.046,fwidth(slab.y)),min(seam.x,seam.y));
      interior=vec3(.416,.332,.251)*(.797+.208*joint-.357*smoothstep(8.,14.,depth));
    }else{
      float u=abs(fract(p.x*.24)-.5);
      float pair=step(.3,u)*step(p.y,2.59);
      float edge=step(.314,u)*step(u,.492)*step(p.y,2.53);
      interior=mix(vec3(.405,.047,.117),vec3(.094,.067,.051),pair);
      interior+=vec3(.202,.105,.063)*edge;
      interior*=abs(p.x)<9.6?.77+.064*p.y:.46;
    }
  }
  // The pale curved edge of the mezzanine ends above the east stair.
  vec2 ledge=pos+slope*8.;
  ledge+=slope*min(5.9,.051*ledge.x*ledge.x);
  float h=ledge.y-clamp(8.8-ledge.x,-.8,0.)*4.42;
  if(t>8.&&abs(h-3.92)<.572&&abs(ledge.x)<14.){
    float rim=1.-smoothstep(.012,.044+.5*fwidth(h),abs(h-3.63));
    interior=vec3(.427,.356,.266)+rim*vec3(.563,.48,.369);
  }
  vec2 post=pos+2.14*slope;
  float bar=abs(fract(post.x*.211)-.5);
  float pole=1.-smoothstep(.027,.032+.107*fwidth(post.x),bar);
  // A short reflection of each post in the polished floor.
  if(t>2.14){
    pole*=post.y>0.?1.:.235*smoothstep(-1.3,0.,post.y);
    interior=mix(interior,vec3(.35,.046,.061)*(.708+bar*11.),pole);
  }
  return interior*(.87+.27*lowSun());
}
`;
