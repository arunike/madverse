import * as T from 'three';
import {RAD,TAU,clamp} from './geo.js';
import {Batch,rgb,unit} from './mesh.js';
import {common,material,relief} from './light.js';
import {physicallyBased} from './surface.js';
import {bend,lakeWind} from './sailing-rules.js';
import {WaterHeight} from './ripples.js';

// Repeated on all four gores so the numbers are legible from a beam
// reach, while circling a missed line, or from the stern camera.
function numberSheet(compact){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),size=compact?144:256;
  canvas.width=4*size;canvas.height=2*size;
  const pen=canvas.getContext('2d',{alpha:false});
  pen.scale(size/256,size/256);
  pen.textAlign='center';
  for(let i=0;i<8;i++){
    pen.save();pen.translate((i%4)*256,Math.floor(i/4)*256);
    pen.fillStyle='#fffbed';pen.fillRect(0,0,256,256);
    pen.fillStyle='#ad2533';pen.fillRect(11,40,234,4);
    pen.font='800 24px "DM Sans Variable", sans-serif';
    pen.fillText('MENDOTA CUP',128,31,232);
    pen.fillStyle='#102237';
    pen.font='900 242px "DM Sans Variable", sans-serif';
    pen.fillText(String(i+1),128,232,188);
    pen.restore()
  }
  const texture=new T.CanvasTexture(canvas);
  texture.name='Mendota Cup race numbers';
  texture.anisotropy=compact?1:4;
  return texture
}

// Flexible PVC has a slight crown between the welded seams. Duplicate
// the UVs at the four seams so the print has clean mip derivatives.
const shell=0,metal=1,webbing=2,cloth=3;
function buoy(compact){
  const m=new Batch(),white=rgb(0xffffff);
  const profile=[[-.29,.29],[-.15,.593],[-.043,.678],[.108,.707],
    [.33,.717],[.88,.727],[1.33,.72],[1.5,.705],[1.611,.668],
    [1.693,.576],[1.735,.409],[1.747,.093]];
  const steps=compact?5:8;
  for(let k=0;k<4;k++){
    for(let j=0;j<profile.length;j++){
      const [y,r]=profile[j],a=profile[Math.max(0,j-1)],b=profile[Math.min(j+1,profile.length-1)];
      const slope=(a[1]-b[1])/(b[0]-a[0]);
      for(let i=0;i<=steps;i++){
        const u=i/steps,theta=(k+u-.5)*TAU/4;
        const c=Math.cos(theta),s=Math.sin(theta);
        const radius=r*(.988+.012*Math.sin(Math.PI*u));
        const tangent=.024*Math.cos(Math.PI*u);
        m.v([s*radius,y,c*radius],unit([s-tangent*c,slope,c+tangent*s]),white,u,y,shell);
        if(i&&j){
          const n=m.tile.length-1;
          m.idx.push(n-steps-2,n-steps-1,n,n-steps-2,n,n-1)
        }
      }
    }
    // The dark lifting loops run across reinforced doubler patches.
    m.at(0,0,0,-(k+.5)*TAU/4);
    for(const y of [.28,1.38]){
      const edge=(s,t,z)=>[s*.039,y+t,z];
      const loop=compact?[[-.123,.683],[0,.771],[.123,.679]]:
        [[-.126,.677],[-.094,.721],[-.048,.765],[.043,.769],[.095,.723],[.123,.669]];
      for(let i=1;i<loop.length;i++){
        const a=loop[i-1],b=loop[i];
        m.quad(edge(-1,...a),edge(1,...a),edge(1,...b),edge(-1,...b),0x242e36,webbing)
      }
    }
    m.at()
  }
  // Ballast, patch under the pennant socket and a capped fill valve.
  if(!compact){
    m.cyl(0,-.245,0,.345,.14,0x24323c,12,.345,webbing);
    m.cyl(0,-.55,0,.018,.52,0x4c524c,5,.018,webbing);
    m.cyl(0,1.84,0,.051,.04,0x272f36,9,.051,webbing);
    m.tube([.203,1.708,.35],[.211,1.764,.362],.084,.067,0x3d4142,10,webbing,1,true);
    m.tube([.211,1.764,.362],[.214,1.793,.367],.052,.052,0xc1beb4,9,metal,1,true);
    for(const y of [2.423,3.21])m.cyl(0,y,0,.026,.045,0x272729,7,.026,webbing)
  }
  m.cyl(0,1.746,0,.199,.037,0x343638,compact?8:16,.167,webbing);
  m.cyl(0,1.791,0,.082,.083,0x9ea09b,compact?5:10,.063,metal);
  m.cyl(0,2.54,0,.019,1.442,0xc1c2bb,compact?5:8,.014,metal,false);
  m.cyl(0,3.267,0,.024,.032,0xd34328,compact?5:7,.018,webbing);
  // A gathered pennant hugs the spar. Release the cloth along the
  // local wind direction in the vertex shader for the current gate.
  const strips=compact?8:12;
  for(let i=0;i<=strips;i++)for(let j=0;j<=4;j++){
    const u=i/strips,v=j/4;
    m.v([.017+.017*u,2.411+.812*v,0],[0,0,1],white,u,v,cloth);
    if(i&&j){
      const n=m.tile.length-1;
      m.idx.push(n-6,n-1,n,n-6,n,n-5)
    }
  }
  return m.geometry()
}

const varying=`
varying vec3 point,axis,ink,local;
varying vec2 st;
flat varying vec3 tag;
uniform float finishGate,markTime;
`;
const vertex=varying+`
attribute vec3 tint;
attribute float tile;
attribute vec4 pennant;
void main(){
  local=position;ink=tint;st=uv;
  tag=vec3(tile,pennant.x,pennant.y);
  vec3 n=normal;
  if(tile>2.5){
    float open=pennant.z;
    float tail=pennant.x>=finishGate?1.:.74+.26*abs(2.*uv.y-1.);
    float t=uv.x*tail;
    float phase=dot(instanceMatrix[3].xz,vec2(.047,.131))-markTime*8.53;
    vec2 along=vec2(sin(pennant.w),cos(pennant.w)),outward=vec2(-along.y,along.x);
    vec2 a=vec2(7.82,13.56)*t+vec2(phase,1.31*phase)+vec2(-.751,1.233)*uv.y;
    vec2 wave=vec2(.112,.04)*sin(a),slope=vec2(.876,.542)*cos(a);
    float swing=wave.x+wave.y;
    float reach=mix(.043,1.536,open);
    local.xz=along*(.019+t*reach)+outward*(open*t*swing);
    local.y-=t*(.076+.267*(1.-open)+.024*sin(phase+2.23*t));
    vec2 side=outward-along*open*(swing+t*(slope.x+slope.y))/reach;
    n=normalize(vec3(side.x,t*(.169*cos(a.x)-.084*cos(a.y)),side.y));
  }
  mat4 toWorld=modelMatrix*instanceMatrix;
  point=(toWorld*vec4(local,1.)).xyz;
  axis=mat3(toWorld)*n;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`;

const fragment=common+physicallyBased+relief+varying+`
uniform sampler2D numbers;
float band(float a,float b,float x){
  float e=min(.19,max(.0007,.57*fwidth(x)));
  return smoothstep(a-e,a+e,x)-smoothstep(b-e,b+e,x);
}
float check(vec2 uv){
  vec2 aa=min(fwidth(uv),vec2(1.));
  vec2 square=clamp(sin(uv*3.141593)/max(aa*1.5,vec2(.007)),-1.,1.)*(1.-aa*aa);
  return .5-.5*square.x*square.y;
}
void main(){
  vec3 n=normalize(axis),view=normalize(cameraPosition-point);
  if(dot(n,view)<0.)n=-n;
  float range=distance(cameraPosition,point);
  float shadow=visibility(point,n);
  float rough=.49,gloss=.66,occlusion=1.;
  vec3 color=ink;
  bool end=tag.y>=finishGate;
  vec3 paper=vec3(1.,.98,.903),navy=vec3(.043,.093,.165);
  if(tag.x<.5){
    float height=local.y;
    float seam=min(st.x,1.-st.x);
    float weld=1.-smoothstep(.008,.025,seam);
    float edge=1.-smoothstep(.0,.034,abs(height-1.523));
    float web=(band(.157,.394,height)+band(1.255,1.51,height))*
      (1.-smoothstep(.074,.086,seam));
    float grit=tex(31.,st*vec2(1.76,1.44)).r-.5;
    float wet=1.-smoothstep(.006,.133,point.y+.069*grit);
    color=tag.z<0.?vec3(1.,.301,.043):vec3(1.,.664,.032);
    float top=band(1.316,1.507,height);
    float tape=band(.184,.233,height)+band(1.535,1.586,height);
    vec3 stripe=end?mix(navy,paper,check(vec2(st.x*10.,(height-1.316)*2./.191))):navy;
    color=mix(color,stripe,top);
    color=mix(color,paper,tape);
    color=mix(color,navy,1.-smoothstep(.12,.127,height));
    color=mix(color,color*.49,web);
    // Screen-printed cloth panel. Clamp inside its own atlas cell and
    // keep the original gradients at the borders of the stitched patch.
    vec2 uv=vec2((st.x-.14)/.72,(height-.328)/.907);
    vec2 page=vec2(mod(tag.y,4.),1.-floor(tag.y*.25));
    vec2 size=vec2(.25,.5);
    vec3 glyph=textureGrad(numbers,(clamp(uv,.019,.981)+page)*size,dFdx(uv)*size,dFdy(uv)*size).rgb;
    float panel=band(.0,1.,uv.x)*band(.0,1.,uv.y);
    color=mix(color,glyph,panel);
    float crease=weld+.58*edge;
    float wrinkle=sin(st.x*38.+grit*1.43+height*6.24)*smoothstep(1.435,1.581,height);
    float reliefHeight=.72*grit-.84*crease+.54*wrinkle+.39*(top+tape+panel)+.61*web;
    float near=1.-smoothstep(5.,23.,range);
    n=surfaceNormal(point,n,reliefHeight,.00263*near);
    color*=1.+grit*.153+wrinkle*.04;
    color*=mix(vec3(1.),vec3(.57,.683,.625),wet);
    rough=.433+.104*grit-.13*wet;
    gloss=.69+.17*wet;
    occlusion=(1.-.36*wet)*(1.-.18*crease-.31*web);
    if(height>1.615)occlusion*=.61+.39*smoothstep(.105,.36,length(local.xz));
  }else if(tag.x<1.5){
    rough=.274;gloss=1.24;
  }else if(tag.x<2.5){
    rough=.763;gloss=.184;
  }else{
    vec3 red=vec3(.896,.099,.165);
    color=end?mix(navy,paper,check(st*vec2(6.,4.))):mix(red,paper,band(.19,.401,st.x));
    color=mix(color,navy,1.-smoothstep(.009,.024,st.x));
    float border=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    color*=.82+.18*smoothstep(.008,.033,border);
    color*=.91+.17*tex(31.,st*vec2(2.6,1.4)).r;
    rough=.812;gloss=.162;
  }
  vec3 result=daylight(color,n,point,shadow,rough,occlusion,gloss);
  if(tag.x>2.5)result+=color*.56*shadow*max(.0,-dot(n,sun));
  gl_FragColor=vec4(fogged(result,point),1.);
}`;

// A short broken line catches light at the waterline, with soft ambient
// shade under the vinyl even when the mirror is disabled on a phone.
function contact(count,clock){
  const mat=material({markTime:clock},`
    varying vec2 offset;
    varying float phase;
    void main(){
      vec2 center=instanceMatrix[3].xz;
      offset=position.xz;
      phase=dot(center,vec2(.081,.407));
      vec2 p=center+offset;
      gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.0156,p.y,1.);
    }`,`
    uniform float markTime;
    varying vec2 offset;
    varying float phase;
    void main(){
      if(cameraPosition.y<0.)discard;
      float t=markTime+phase;
      float ripple=sin(dot(offset,vec2(6.3,9.7))-4.3*t)+.53*sin(dot(offset,vec2(19.,-8.))+5.1*t);
      float d=length(offset)+.021*ripple;
      float shade=.43*(1.-smoothstep(.678,1.14,d));
      float rim=.32*(1.-smoothstep(.0,.067,abs(.734-d)))*smoothstep(-1.,.73,ripple);
      gl_FragColor=vec4(mix(vec3(.041,.141,.174),vec3(.79,.864,.874),rim*3.1),shade);
    }`,{transparent:true,depthWrite:false,side:T.FrontSide});
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2.5,2.5).rotateX(-Math.PI/2),mat,count);
  mesh.name='Mendota Cup waterline';mesh.renderOrder=46;
  return mesh
}

export class RegattaMarks{
  constructor(game,run){
    this.game=game;this.run=run;
    const {light,weather}=game,gates=run.course.gates;
    const shape=buoy(light.compact),count=gates.length*2;
    this.print=numberSheet(light.compact);
    const clock=this.clock={value:0};
    const uniforms={...light.u,numbers:{value:this.print},finishGate:{value:gates.length-1},markTime:clock};
    this.flags=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
    this.flags.setUsage(T.DynamicDrawUsage);shape.setAttribute('pennant',this.flags);
    const mesh=this.mesh=new T.InstancedMesh(shape,material(uniforms,vertex,fragment),count);
    mesh.name='Mendota Cup marks';mesh.layers.enable(1);
    const ring=this.ring=contact(count,clock);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    ring.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.surface=weather?.water&&new WaterHeight(weather.water.geometry);
    this.slack=new Float32Array(count*2);
    this.wind={};this.pose=new T.Object3D();
    this.update(game.time||0);
    for(const m of [mesh,ring]){
      m.computeBoundingSphere();
      m.boundingSphere.radius+=5;
      game.scene.add(m)
    }
    light.last=null
  }
  update(time){
    const {game,run,mesh,ring,wind,pose,flags,surface,slack}=this;
    if(this.disposed)return;
    if(run.invalid){
      if(mesh.visible)game.light.last=null;
      mesh.visible=ring.visible=false;
      return
    }
    const still=game.settings?.reduce;
    const dt=this.last==null?1:clamp(time-this.last);
    const lift=still?1:dt*2.8,decay=Math.exp(-2.15*dt);
    this.last=time;
    const t=this.clock.value=still?0:time;
    const eye=game.camera.position,hull=game.state;
    const course=(hull?.yaw||0)*RAD,sin=Math.sin(course),cos=Math.cos(course);
    surface?.frame(eye.x,eye.z,t);
    for(let i=0;i<mesh.count;i++){
      const n=i>>1,g=run.course.gates[n],side=i%2?1:-1;
      const anchor=side<0?g.left:g.right;
      // A soft inflatable rides aside when brushed by the bow. Relax its
      // mooring after the transom passes. Scoring stays at the fixed line.
      let dx=slack[i*2]*decay,dz=slack[i*2+1]*decay;
      if(hull?.mode==='sail'){
        const X=anchor.x+dx-hull.x,Z=anchor.z+dz-hull.z;
        if(X*X+Z*Z<14){
          const lateral=X*cos+Z*sin,fore=X*sin-Z*cos;
          const beam=1.56*(1-bend(1.61,3.4,Math.abs(fore)));
          if(Math.abs(lateral)<beam){
            const pass=Math.abs(lateral)>.02?Math.sign(lateral):Math.sign(game.player?.sail?.crew||side);
            const push=pass*beam-lateral;
            dx+=cos*push;dz+=sin*push
          }
        }
      }
      if(dx*dx+dz*dz<1e-8)dx=dz=0;
      slack[i*2]=dx;slack[i*2+1]=dz;
      const x=anchor.x+dx,z=anchor.z+dz;
      const phase=i*2.39996;
      const active=n===run.index||run.finished&&n===run.index-1;
      const raised=flags.getZ(i),amount=clamp(+active-raised,-lift,lift);
      lakeWind(x,z,still?0:game.player?.sail?.time??time,wind);
      const yaw=g.yaw*RAD+.073*Math.sin(t*.694+phase);
      const direction=yaw-wind.from;
      const lean=.043+.015*Math.sin(1.34*t+phase);
      const heave=still?0:.022*Math.sin(1.751*t+phase)+.011*Math.sin(2.61*t-phase);
      const wave=!still&&surface&&(x-eye.x)**2+(z-eye.z)**2<81?surface.at(x,z):0;
      const fore=dx*Math.sin(yaw)-dz*Math.cos(yaw),across=dx*Math.cos(yaw)+dz*Math.sin(yaw);
      pose.position.set(x,heave+.58*wave,z);
      pose.rotation.set(lean*Math.cos(direction)+.016*Math.sin(2.25*t+phase)-.094*fore,
        -yaw,-lean*Math.sin(direction)+.017*Math.cos(1.62*t-phase)-.094*across,'YXZ');
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);ring.setMatrixAt(i,pose.matrix);
      flags.setXYZW(i,n,side,raised+amount,direction)
    }
    flags.needsUpdate=mesh.instanceMatrix.needsUpdate=ring.instanceMatrix.needsUpdate=true
  }
  dispose(){
    if(this.disposed)return;
    this.disposed=true;
    for(const m of [this.mesh,this.ring]){
      m.removeFromParent();m.dispose();
      m.material.dispose();m.geometry.dispose()
    }
    this.print?.dispose();
    this.game.light.last=null
  }
}
