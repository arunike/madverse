// Stiftskeller coin-op table, in metres relative to the top of the cloth.
// The view never moves relative to the six cushions. Render the dressed
// table to a plate on resize only, keeping the cost of each shot very low.
import * as T from 'three'
import { CUSHIONS, HALF_X, HALF_Z, POCKETS } from './pool-sim.js'

const TAU = 2*Math.PI

// One small, seamless tile for the longitudinal grain, fine cloth nap and
// mottling of the terrazzo. Built imperatively to keep the module lazy.
function surfaceTile() {
  const w = 512, h = 512, data = new Uint8Array(w*h*4)
  let seed = 2184
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  for (let y=0;y<h;y++) {
    const t = y*TAU/h
    let pore = 0
    for (let x=0;x<w;x++) {
      const s = x*TAU/w, i = 4*(x+y*w)
      const p = t+.027*Math.sin(s+t*2)+.004*Math.sin(3*s+t*7)+.007*Math.cos(2*s-t*6)
      const ring = Math.sin(19*p+2.3*Math.sin(p*7)+.5*Math.cos(s*2-p))
      const rays = .12*Math.sin(93*p+.18*Math.sin(5*s))+.09*Math.sin(154*p)
      pore = random()<.095 ? random() : pore*.82
      data[i] = 255*T.MathUtils.clamp(.49+.12*ring+.09*Math.sin(p*6)+rays+.18*random()-.3*pore,0,1)
      data[i+1] = 255*random()
      data[i+2] = 255*random()
      data[i+3] = 255*random()
    }
  }
  const tex = new T.DataTexture(data,w,h)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = tex.needsUpdate = true
  return tex
}

const surface = /* glsl */ `
  varying vec3 p, n;
  uniform float finish;
  uniform vec2 bed;
  uniform vec3 corner, side;
  uniform sampler2D tooth;

  float edge(float a, float b, float x) {
    return smoothstep(a,b,x);
  }
  float rounded(vec2 v, vec2 dims, float r) {
    vec2 q=abs(v)-dims+r;
    return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-r;
  }
  float gauss(vec2 v) {return exp(-dot(v,v));}
  float lightPool(vec2 pos) {
    vec2 d=pos*vec2(1.8,1.44);
    return gauss(d)+gauss(d+vec2(1.27,0.))+gauss(d-vec2(1.27,0.));
  }
  float hollow(vec2 pos) {
    vec2 v=abs(pos);
    return min(length(v-corner.xy)-corner.z,length(v-side.xy)-side.z);
  }

  vec3 floorFinish(vec2 pos) {
    // Dim, warm aggregate floor next to the lamps. Broad offset penumbrae
    // under the apron let the edges read against the surrounding room.
    vec2 q=pos+vec2(.21,.13);
    float gap=rounded(pos,vec2(1.30,.735),.127);
    float shade=.42+.58*edge(-.05,.37,gap);
    float warm=.47+.25*gauss((pos+vec2(.55,-.25))*vec2(.68,.72));
    vec3 stone=vec3(.677,.555,.418);
    vec3 a=texture2D(tooth,q*.22).gba;
    vec3 b=texture2D(tooth,q*.53).gba;
    float grain=texture2D(tooth,q*.96).g;
    stone*=.91+.067*grain+.08*b.r+.069*a.g;
    stone+=vec3(.163,.14,.11)*edge(.65,.88,b.g);
    stone*=1.-.31*edge(.71,.92,a.b)-.22*edge(.71,.94,b.b);
    stone+=vec3(.16,.122,.079)*exp(-gap*gap*25.)*(.13+.81*grain);
    vec2 grid=abs(fract(q*1.6)-.5);
    stone*=.84+.16*edge(.001,.005,min(grid.x,grid.y));
    vec2 corner=abs(pos)-vec2(1.446,.625);
    vec3 spill=vec3(.083,.065,.04)*gauss(corner*vec2(3.,5.3));
    spill+=vec3(.112,.063,.022)*gauss((pos-vec2(-1.78,-.16))*vec2(3.,2.2));
    spill+=vec3(.083,.058,.036)*gauss((pos-vec2(1.71,.09))*vec2(3.5,2.1));
    return (stone*warm+spill)*shade*(1.-.59*edge(.16,1.26,gap));
  }

  vec3 baize(vec2 pos,float lip,float cut,bool rail) {
    vec2 q=abs(pos);
    vec2 uv=pos*vec2(.765,1.025);
    vec3 fuzz=texture2D(tooth,uv).gba;
    vec3 nap=texture2D(tooth,uv*.47).gba;
    vec3 mottle=texture2D(tooth,uv*.025).gba;
    float lamp=lightPool(pos);
    float wear=.017*nap.r+.018*mottle.g+.012*mottle.b;
    float grain=(fuzz.r-.5)*.067+(fuzz.b-.5)*.042+(nap.b-.5)*.032;
    float glow=.618+.305*lamp+.067*gauss(pos+vec2(.65,.33));
    vec3 teal=vec3(.043,.534,.543);
    if(rail) {
      vec3 N=normalize(n);
      float u=clamp(-lip/.061,0.,1.);
      float lighting=.85+.09*N.y-.18*dot(N.xz,vec2(.42,.86));
      teal=vec3(.053,.471,.463)*(.97+.245*gauss(vec2(6.*(u-.19),0.))-.34*pow(u,3.));
      teal*=lighting*max(.56,.95+.12*N.y);
      teal+=vec3(.15,.17,.151)*pow(max(dot(N,normalize(vec3(-.185,.88,-.5))),0.),15.);
      teal*=.72+.28*edge(.0002,.0025,abs(u-.88)*.062);
      teal*=.55+.45*edge(.002,.017,cut);
    } else {
      // The upper cushion cuts light from three lamps over the playfield.
      float inset=max(lip,0.);
      float opening=edge(-.005,.026,cut);
      glow*=1.-(.56*exp(-inset*114.)+.19*exp(-inset*30.))*opening;
      glow*=.26+.74*edge(-.003,.016,cut);
      float spot=length(pos-vec2(.565,0.));
      teal=mix(vec3(.028,.153,.15),teal,edge(.009,.0105,spot));
      // Very light rubbed areas around the break line and rack point.
      wear+=.019*gauss(vec2((q.x-.565)*8.,pos.y*12.));
      wear+=.016*gauss(vec2((pos.x+.6)*3.,(pos.y+.036)*115.));
      float chalk=texture2D(tooth,pos*vec2(.019,.044)).g;
      wear+=.052*edge(.746,.916,chalk)*nap.r;
      teal+=vec3(.046,.037,.021)*gauss(pos*vec2(2.,2.41));
      float thread=sin(2310.*pos.x+2110.*pos.y);
      grain+=thread*.009*(1.-edge(.0011,.0018,fwidth(pos.x)));
    }
    return teal*(glow+.72*grain)+vec3(.65,.75,.68)*(wear-.024)+vec3(.38,.52,.49)*grain;
  }

  // Curved nickel castings reflect the overhead lights, oak walls, dark
  // apron and the green bed. Broad soft reflections survive downsampling.
  vec3 nickel(vec2 pos,vec3 N,float border,float joint) {
    vec2 q=abs(pos);
    vec2 v=vec2(pos.x,pos.y);
    if (q.x-q.y>.54) v=v.yx;
    float brush=texture2D(tooth,v*vec2(.62,1.1)).r;
    float turn=atan(q.y-.598,max(.002,q.x-1.149));
    float wave=sin(v.x*24.+v.y*8.4);
    float s=.24*sin(pos.x*7.+pos.y*5.)+.11*cos(pos.y*19.+pos.x*8.);
    s+=.14*wave+.11*cos(95.*border);
    s+=.40*cos(3.*turn)*edge(1.132,1.23,q.x);
    s+=.41*dot(N.xz,vec2(-.56,-.61))-.39*(1.-N.y);
    s+=.24*sin(border*307.)*(1.-edge(.003,.023,border));
    vec3 metal=mix(vec3(.201,.182,.162),vec3(.866,.833,.774),edge(-.68,.64,s));
    metal=mix(metal,vec3(.18,.236,.218),.43*exp(-abs(s+.13)*15.));
    metal+=vec3(.196,.20,.218)*exp(-abs(s-.05)*19.);
    metal+=vec3(.208,.183,.157)*exp(-abs(s-.31)*10.);
    metal+=(brush-.50)*.127;
    metal+=.21*exp(-abs(border-.0055)*435.)-.27*exp(-abs(border-.012)*910.);
    metal*=.29+.71*edge(0.,.004,joint);
    // Recessed machine screws on the castings.
    vec2 slot=q-(q.x<.38?vec2(.066,.708):
      (q.x>1.225?vec2(1.267,.529):vec2(1.095,.705)));
    float r=length(slot);
    float bar=dot(slot,vec2(.832,.555));
    float head=.53+39.*bar-.42*(1.-edge(.00032,.0015,abs(bar)));
    metal*=.19+.81*edge(.0055,.008,r);
    metal+=vec3(.94,.919,.846)*head*(1.-edge(.0045,.0057,r));
    return metal;
  }
  vec3 wood(vec2 pos,float gap, float bore) {
    vec2 q=abs(pos);
    vec3 N=normalize(n);
    float seam=max(min(q.x-1.071,q.y-.505),.087-q.x);
    float joint=max(seam,.012-gap);
    if(joint>0.)return nickel(pos,N,gap,joint)*(.30+.7*edge(.009,.021,bore));
    vec2 uv=q.x>1.155 ? pos.yx : pos;
    float grain=texture2D(tooth,uv*vec2(.758,2.05)).r;
    float ring=texture2D(tooth,uv*vec2(.19,.962)).r;
    vec3 mahogany=mix(vec3(.208,.081,.035),vec3(.642,.333,.147),.68*grain+.32*ring);
    mahogany*=.827+.18*lightPool(pos);
    float l=pow(max(0.,dot(N,normalize(vec3(-.15,.914,-.27)))),24.);
    mahogany+=l*vec3(.156,.11,.075)*(.6+.31*cos((uv.x+uv.y)*8.));
    float glaze=gauss(vec2((gap-.078)*132.,sin(pos.x*5.+pos.y*9.)));
    glaze+=.57*gauss(vec2((gap-.031)*379.,cos(pos.x*8.+pos.y*7.)));
    mahogany+=glaze*vec3(.158,.096,.046);
    // Inlaid dark hairlines and narrow brass bead.
    float edgeLine=min(abs(gap-.022),abs(gap-.082));
    mahogany*=.64+.36*edge(.00025,.0016,edgeLine);
    mahogany=mix(vec3(.83,.64,.36),mahogany,edge(.00022,.00135,abs(gap-.025)));
    mahogany*=.42+.58*edge(.0004,.005,-joint);
    mahogany*=.32+.68*edge(.006,.020,bore);
    float powder=gauss((pos-vec2(-.343,.679))*29.);
    float dust=edge(.67,.876,texture2D(tooth,pos*.81).g);
    mahogany=mix(mahogany,vec3(.18,.494,.55),powder*dust*.8);
    mahogany*=1.-.84*gauss((pos-vec2(-.351,.692))*49.);
    return mahogany;
  }
  vec3 leather(vec2 pos) {
    vec2 v=abs(pos);
    vec3 c=v.x<.5 ? side : corner;
    vec2 q=v-c.xy;
    float d=length(q)-c.z;
    vec3 N=normalize(n);
    float radiance=.063+.19*pow(max(0.,dot(N,normalize(vec3(-.34,.89,-.26)))),9.);
    float wall=clamp(.71+p.y*12.,0.,1.);
    float studs=.7+.3*edge(.19,.46,abs(fract(atan(q.y,q.x)*41.)-.5));
    vec3 leather=mix(vec3(.026,.018,.014),vec3(.124,.102,.092),wall);
    leather+=radiance*wall*vec3(.88,.93,.94);
    leather*=1.-.73*exp(-abs(d-.009)*590.)*studs;
    leather+=vec3(.131,.113,.094)*exp(-abs(d-.013)*631.)*studs;
    return leather*(.76+.3*texture2D(tooth,pos*.86).g);
  }
  void main() {
    vec3 col;
    vec2 pos=p.xz;
    float bore=hollow(pos);
    float lip=min(bed.x-abs(pos.x),bed.y-abs(pos.y));
    if(finish<.5) col=floorFinish(pos);
    else if(finish<2.5) {
      if(bore<0. && finish<1.5) discard;
      col=baize(pos,lip,bore,finish>1.5);
    } else if(finish<3.5) {
      if(bore<.008) discard;
      col=wood(pos,-rounded(pos,vec2(1.307,.735),.114),bore);
    } else if(finish<4.5) col=leather(pos);
    else if(finish<5.5) {
      vec2 v=pos-vec2(-.343,.679);
      vec2 q=mat2(.955,-.296,.296,.955)*v;
      float r=length(q);
      float grain=texture2D(tooth,pos*.875).g;
      col=mix(vec3(.079,.20,.34),vec3(.211,.669,.758),edge(.006,.009,r));
      col*=.75+.22*grain+.36*edge(-.006,.007,q.y);
      col+=vec3(.23,.173,.13)*edge(.01,.013,max(abs(q.x),abs(q.y)));
      col*=.61+.39*normalize(n).y;
    } else {
      // Pearl sights let players judge angles against the rail.
      col=finish>6.5 ? vec3(.94,.914,.784)+.107*sin(pos.x*460.+pos.y*30.) : vec3(.254,.147,.079);
    }
    gl_FragColor=vec4(col,1.);
  }
`

function contour(points) {
  return new T.Shape(points.map(v=>new T.Vector2(v.x,-v.z)))
}
function rim(x,z,r) {
  const path = new T.Shape()
  path.moveTo(x-r,z)
  path.absarc(x-r,z-r,r,Math.PI/2,0,true)
  path.absarc(x-r,-z+r,r,0,-Math.PI/2,true)
  path.absarc(-x+r,-z+r,r,-Math.PI/2,-Math.PI,true)
  path.absarc(-x+r,z-r,r,Math.PI,Math.PI/2,true)
  path.closePath()
  return path
}
function solid(shape,bottom,top,round) {
  return new T.ExtrudeGeometry(shape,{
    depth:top-bottom-2*round,bevelSegments:4,bevelSize:round,
    bevelThickness:round,bevelOffset:-round,curveSegments:12
  }).rotateX(-Math.PI/2).translate(0,bottom+round,0)
}

// The cut-out is level with the bed at the mouth. The welt climbs to meet
// the rail at the back, and curves back down into a deep, dark return cup.
function pocket({x,z,r}) {
  const position=[],index=[],sides=80
  for(let i=0;i<=sides;i++) {
    const u=Math.cos(TAU*i/sides),v=Math.sin(TAU*i/sides)
    const facing=x ? (Math.sign(x)*u+Math.sign(z)*v)*Math.SQRT1_2 : Math.sign(z)*v
    const a=T.MathUtils.smoothstep(facing,-.62,.03), h=.001+.043*a
    const width=.005+.017*a
    const cross=[
      [0,-.11],[r-.017,-.108],[r-.009,-.045],[r-.003,-.012],
      [r-.002,h-.004],[r,h],[r+.25*width,h+.0015],[r+width*.8,h+.001],
      [r+width,h-.001],[r+width,-.021]
    ]
    for(const [radius,height] of cross) {
      const j=position.length/3
      position.push(x+u*radius,height,z+v*radius)
      if(i && j%cross.length) index.push(j-1,j,j-1-cross.length,j,j-cross.length,j-1-cross.length)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function makeTable() {
  const scene = new T.Scene(), grain=surfaceTile()
  const materials=[]
  const coords=({x,z,r})=>new T.Vector3(x,z,r)
  const lights={
    bed:{value:new T.Vector2(HALF_X,HALF_Z)},tooth:{value:grain},
    corner:{value:coords(POCKETS[5])},side:{value:coords(POCKETS[4])}
  }
  function put(geometry,finish) {
    materials[finish]??=new T.ShaderMaterial({
      uniforms:{...lights,finish:{value:finish}},side:T.DoubleSide,
      vertexShader:`
        varying vec3 p,n;
        void main() {
          p=position;
          n=normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader:surface
    })
    const mesh=new T.Mesh(geometry,materials[finish])
    mesh.renderOrder=[9,8,5,4,6,1,3,2][finish]
    scene.add(mesh)
  }
  put(new T.PlaneGeometry(22,22).rotateX(-Math.PI/2).translate(0,-.781,0),0)
  put(new T.PlaneGeometry(2.45,1.31).rotateX(-Math.PI/2),1)
  for(const [a,b,c,d] of CUSHIONS) {
    const back=v=>b.z===c.z ? {x:v.x,z:Math.sign(v.z)*.652} : {x:Math.sign(v.x)*1.202,z:v.z}
    put(solid(contour([a,b,c,d,back(d),back(a)]),.002,.041,.005),2)
  }
  const frame=rim(1.307,.735,.114)
  frame.holes.push(rim(1.19,.643,.07))
  put(solid(frame,-.048,.043,.007),3)
  for(const p of POCKETS) put(pocket(p),4)
  put(solid(rim(.0145,.0145,.003),.043,.072,.0018).rotateY(-.3).translate(-.343,0,.679),5)
  const sights=[[],[]]
  for(const s of [-1,1]) {
    for(const x of [-.911,-.602,-.304,.304,.602,.911]) sights[0].push([x,.688*s])
    for(const z of [-.296,0,.296]) sights[1].push([1.241*s,z])
  }
  for(const inset of [0,1]) {
    const shapes=[]
    for(const [axis,row] of sights.entries()) for(const [x,z] of row) {
      const u=(axis ? .007:.011)-.0017*inset,v=(axis ? .011:.007)-.0017*inset
      shapes.push(contour([{x:x-u,z},{x,z:z+v},{x:x+u,z},{x,z:z-v}]))
    }
    put(new T.ShapeGeometry(shapes).rotateX(-Math.PI/2).translate(0,.0434+.0005*inset,0),6+inset)
  }
  return {
    scene,
    dispose(){
      grain.dispose()
      for(const mesh of scene.children) mesh.geometry.dispose()
      for(const material of materials) material.dispose()
    }
  }
}
