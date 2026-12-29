// Nielsen outdoor courts. Positions are in metres along the net (u)
// and south (v). See tests/nielsen-courts.md for sources and estimates.
import {at,nielsen} from './rec-courts.js';
import {fieldLight} from './lakeshore-fields.js';

const point=(u,v)=>at(nielsen,u,v);
const black=0x232930,iron=0x414851,silver=0xb5bfc2,rim=0xdce0de,white=0xf5f1e4,red=0xbe2e39;

export function outdoorTennis(w,tiles,{place,block,rail}){
  const {a,width,depth,mid,gate,centres}=nielsen,r=width/2,n=mid-depth/2,s=mid+depth/2;
  const fixture=(part,u,v,extra={})=>place('nielsen',...point(u,v),a,{part,...extra});
  const solid=(u,v,x,z)=>block(...point(u,v),a,x,z);
  // The end walls step in by about two metres behind each net post.
  // Preserve the straight service lane between the chevrons and baselines.
  const edge=(v,d)=>{
    const p=[];
    for(const u of centres.slice(1)){
      const x=u-8.2;
      p.push(...point(x-1.91,v),...point(x,v+1.96*d),...point(x+1.91,v))
    }
    return p
  };
  // Split after the first two chevrons where the north walk reaches
  // the third court. Each triangle is stored as three [x,z] pairs.
  const pts=edge(n,1);
  rail(3.61,[...point(-r,n),...pts.slice(0,12),...point(gate-1.83,n)],'tennis');
  rail(3.61,[...point(gate+1.83,n),...pts.slice(12),...point(r,n)],'tennis');
  rail(2.49,[...point(-r,s),...edge(s,-1),...point(r,s)],'tennis');
  for(const side of [-1,1]){
    rail(3.61,[...point(side*r,n),...point(side*r,s)],'tennis');
    // The double leaves are folded back against the fence.
    const u=gate+side*1.83;
    rail(3.48,[...point(u,n),...point(u+side*1.78,n-.299)]);
    fieldLight(w,tiles,...point(side*67.25,-18.25),18.33,a+side*.79,true);
    fieldLight(w,tiles,...point(side*67.24,19.53),18.46,a+side*2.36,true)
  }
  for(const x of [-32.35,.43,33.27]){
    fieldLight(w,tiles,...point(x,-18.14),18.43,a,true);
    fieldLight(w,tiles,...point(x,24.83),18.51,a+Math.PI)
  }
  // Each court has a pair of red seats at the west sideline. Keep a
  // direct walk beside them and between neighbouring sets of net posts.
  for(const [i,u] of centres.entries()){
    const x=i?u-8.2:-64.12;
    for(const v of [-2.87,2.9]){
      fixture('seat',x,v);
      solid(x,v,.3,.94)
    }
    if(i){
      fixture('chair',x,0);
      solid(x,0,.443,.389)
    }
    fixture('score',u+.4,n+.209,{outer:i===0||i===7})
  }
  fixture('main',.42,n-.364);
  for(const x of [-3.09,3.93])solid(x,n-.434,.096,.101);
  fixture('end',-r+.083,.8);
  // Section boundaries follow the aisles. The four rows and deck are
  // high enough to leave a shaded passage along the back of the stadium.
  for(let i=-3;i<3;i++){
    const u=(i+.5)*16.4;
    fixture('deck',u+.43,19.32,{i});
    fixture('drape',u,19.08,{i});
    for(const d of [-1,1])for(const v of [19.71,23.53])
      solid(u+.43+d*4.1,v,.099,.097)
  }
  // Paired storage huts and the folded ramp flank the seating.
  for(const u of [-63.86,-58.69]){
    fixture('hut',u,22.92);
    solid(u,22.92,2.08,3.24)
  }
  fixture('ramp',57.21,19.34);
  solid(57.21,22.08,7.29,2.79);
  // Returns at the backs of the two corners, OSM 704960109. End at
  // the wall rather than putting a barrier across the public paths.
  rail(2.45,[...point(-r,s),...point(-r,29.65),...point(-58.12,29.65)]);
  rail(2.45,[...point(r,s),...point(r,33.32),...point(63.53,33.32)])
}

function seat(m,lod){
  if(lod){
    m.quad([-.26,.467,-.93],[-.26,.467,.93],[.24,.467,.93],[.24,.467,-.93],red);
    m.quad([-.25,.599,-.93],[-.25,.904,-.93],[-.25,.904,.93],[-.25,.599,.93],red);
    for(const z of [-.716,.716])m.panel(0,.183,z,.33,.575,iron);
    return
  }
  // The benches face along the length of the net.
  for(const z of [-.716,.716]){
    m.quad([.229,-.12,z],[-.226,-.12,z],[-.2,.411,z],[.195,.411,z],iron);
    m.panel(-.22,.594,z,.04,.65,iron);
    m.quad([-.245,.296,z-.024],[-.245,.916,z-.024],[-.245,.916,z+.024],[-.245,.296,z+.024],iron)
  }
  m.box(0,.443,0,.496,.085,1.86,red,0,0,true);
  m.box(-.247,.768,0,.076,.332,1.86,red,0,0,true);
  for(const x of [-.133,0,.133])m.quad([x,.487,-.925],[x,.487,.925],[x+.012,.487,.925],[x+.012,.487,-.925],0x732127);
  for(const y of [.695,.816])m.quad([-.207,y,-.924],[-.207,y+.011,-.924],[-.207,y+.011,.924],[-.207,y,.924],0x732127)
}

function chair(m,lod){
  if(lod){
    for(const z of [-.33,.33]){
      m.quad([-.48,-.081,z],[-.398,-.081,z],[-.167,1.91,z],[-.25,1.91,z],iron);
      m.panel(.235,.907,z,.082,2.017,iron)
    }
    m.quad([-.29,1.62,-.357],[-.29,1.62,.357],[.29,1.62,.357],[.29,1.62,-.357],silver);
    m.quad([-.216,1.61,-.354],[-.216,1.61,.354],[-.216,2.06,.354],[-.216,2.06,-.354],black);
    return
  }
  for(const sign of [-1,1]){
    const z=sign*.33;
    m.quad([-.48,-.081,z],[-.416,-.081,z],[-.18,1.962,z],[-.244,1.962,z],iron);
    m.quad([.21,-.081,z],[.27,-.081,z],[.27,1.962,z],[.21,1.962,z],iron);
    m.panel(.014,1.919,z,.515,.046,iron)
  }
  m.box(0,1.65,0,.621,.12,.74,0x979689);
  m.box(-.226,1.87,0,.101,.409,.704,black);
  for(let i=1;i<6;i++){
    const x=-.45+.035*i,y=i*.271;
    m.quad([x,y,-.324],[x,y,.324],[x,y+.057,.324],[x,y+.057,-.324],silver)
  }
}

function score(m,lod,main,outer){
  const w=main?8.58:3.03,h=main?4.18:1.5,y=main?5.676:outer?2.65:3.405;
  if(main)for(const x of [-3.51,3.51])m.box(x,2.217,-.07,.19,4.606,.199,iron,0,0,true);
  if(!main&&lod){
    m.panel(0,y,.129,w,h,black);
    if(lod===1)m.panel(0,y+.4*h,.145,w-.066,h*.16,0xa22432);
    return
  }
  m.box(0,y,0,w,h,.25,black);
  m.panel(0,y+.4*h,.135,w-.066,h*.16,0xa22432);
  if(lod===2)return;
  const rows=main?3:2;
  for(let j=0;j<rows;j++){
    const v=y+.285*h-(j+.5)*.728*h/rows;
    m.panel(-.25*w,v,.135,w*.425,.576*h/rows,0x15161a);
    for(let i=0;i<3;i++)m.panel(w*(.064+i*.16),v,.135,w*.144,.576*h/rows,0x11151c)
  }
  if(main)lettering(m,'WISCONSIN',y+.4*h,.159,.444,.068,white)
}

function lettering(m,label,y,z,h,weight,color,face=1){
  // Block lettering, drawn as strokes in the existing street batch.
  const font={B:'00083847453404 3443413000',1:'162820 1040',G:'4818070110404424',W:'0810253048',I:'0848 2820 0040',S:'481807052343413000',C:'481807011040',
    O:'103041473818070110',N:'00084048',T:'0848 2820',E:'48080040 0434'};
  for(let i=0;i<label.length;i++){
    const x=(i-(label.length-1)/2)*h*.873;
    for(const stroke of font[label[i]]?.split(' ')??[]){
      const pt=(k,u,v)=>[face*(x+(stroke[k]-2)*h*.147+u),y+(stroke[k+1]-4)*h*.125+v,z];
      for(let j=2;j<stroke.length;j+=2){
        const dx=stroke[j]-stroke[j-2],dy=stroke[j+1]-stroke[j-1],r=weight*.5/Math.hypot(dx,dy);
        // Square caps overlap at bends, even on the outline pass.
        const u=dy*r,v=-dx*r;
        m.quad(pt(j-2,u+v,v-u),pt(j,u-v,v+u),pt(j,-u-v,-v+u),pt(j-2,-u+v,-v-u),color)
      }
    }
  }
}

function deck(m,lod,i){
  const r=8.2;
  const across=(a,b,c,d,color,x=r)=>m.quad([-x,a,b],[-x,c,d],[x,c,d],[x,a,b],color);
  // Top of deck 2.44 m. Back guard reaches about 4.9 m. A sloping
  // underside hides the steps from the passage behind the stadium.
  across(2.28,-.14,2.44,-.14,silver);
  across(2.44,-.14,2.44,1.35,rim);
  across(2.28,-.14,2.28,1.35,iron);
  across(2.28,1.35,3.45,4.53,0x747e82);
  across(3.45,4.53,3.66,4.53,silver);
  across(4.817,4.46,4.896,4.46,rim);
  across(3.442,-.08,3.52,-.08,silver);
  const count=lod===2?1:4;
  for(let j=0;j<count;j++){
    const v=1.35+j*3.18/count,y=2.44+j*1.22/count,step=3.18/count,t=1.22/count;
    if(lod===2)across(y,v,y+t,v+step,rim);
    else{
      across(y,v,y+t,v,0x889397);
      across(y+t,v,y+t,v+step,0xa3adb3);
      across(y+t+.042,v-.04,y+t+.042,v+.289,rim,r-.93);
      across(y+t-.062,v-.04,y+t+.042,v-.04,rim,r-.93);
      if(!lod)across(y+t+.044,v+.051,y+t+.044,v+.07,0x97a4a7,r-.93)
    }
  }
  for(const x of [-4.1,4.1]){
    for(const v of [.39,4.21]){
      const h=v<1?2.4:3.49;
      m.panel(x,h*.5-.066,v,.177,h+.167,iron);
      if(!lod)m.quad([x,-.12,v-.088],[x,-.12,v+.088],[x,h,v+.088],[x,h,v-.088],iron)
    }
  }
  const n=lod===2?2:lod?4:8;
  for(let k=0;k<=n;k++){
    if(k===n&&i!==2)continue;
    const x=k*2*r/n-r;
    m.panel(x,2.957,-.08,.052,1.124,silver);
    m.panel(x,4.218,4.46,.06,1.35,silver)
  }
  if(lod<2){
    across(2.85,-.084,2.896,-.084,silver);
    across(4.18,4.466,4.23,4.466,silver);
    for(const x of [-r+.91,r-.91]){
      m.quad([x,3.57,1.27],[x,4.7,4.47],[x,4.77,4.47],[x,3.64,1.27],silver)
    }
    if(i===-1||i===0){
      m.panel(0,4.253,4.372,7.43,1.072,0xae2934);
      lettering(m,'WISCONSIN',4.247,4.333,.692,.101,white,-1)
    }
  }
}

function hut(m,lod){
  m.box(0,1.27,0,4.11,2.97,6.43,0x816651,0,0,true);
  for(const s of [-1,1]){
    const x=s*2.14;
    m.quad([x,2.739,3.31*s],[x,2.739,-3.31*s],[0,3.725,-3.31*s],[0,3.725,3.31*s],0x644641);
    const z=s*3.215;
    m.tri([-2.062,2.741,z],[2.062,2.741,z],[0,3.701,z],0x896d59)
  }
  if(!lod){
    m.panel(0,1.135,3.221,2.12,2.324,iron);
    m.panel(0,1.135,3.243,.033,2.3,silver)
  }
}

function ramp(m,lod){
  // The switchback is part of the spectator structure, outside the court.
  for(let i=0;i<3;i++){
    const v=.872+i*1.811,dir=i%2?1:-1;
    const y=1.24+(1-i)*.812;
    const a=-7.24*dir,b=7.24*dir;
    const flight=(lo,hi,z,t,color)=>m.quad(
      [a,y-.406+lo,v+z],[b,y+.406+lo,v+z],[b,y+.406+hi,v+t],[a,y-.406+hi,v+t],color);
    flight(0,0,-.869,.869,rim);
    for(const z of [-.842,.842]){
      flight(-.134,0,z,z,silver);
      flight(.983,1.065,z,z,silver);
      const n=!lod?8:2;
      for(let j=0;j<=n;j++)m.panel(a+(b-a)*j/n,y-.406+.812*j/n+.482,v+z,.06,1.129,iron)
    }
    if(lod<2)flight(.431,.476,.839,.839,silver)
  }
  for(const x of [-6.97,-2.36,2.36,6.97])m.panel(x,1.046,1.71,.175,2.43,iron);
  m.panel(0,.259,5.38,14.45,.595,iron)
}

export function tennisStand(m,o,lod){
  const {part,i,outer}=o.detail;
  switch(part){
    case 'deck':return deck(m,lod,i);
    case 'drape':
      if(lod===2)return;
      if(i%2){
        lettering(m,'W',1.39,-.111,1.59,.374,white,-1);
        lettering(m,'W',1.39,-.137,1.59,.256,red,-1)
      }else lettering(m,'B1G',1.42,-.111,1.12,.157,white,-1);
      break;
    case 'score':return score(m,lod,false,outer);
    case 'main':return score(m,lod,true);
    case 'hut':return hut(m,lod);
    case 'ramp':return ramp(m,lod);
    case 'chair':if(lod<2)chair(m,lod);break;
    case 'seat':if(lod<2)seat(m,lod);break;
    case 'end':
      m.at(o.x,o.y,o.z,o.a-Math.PI/2);
      // Keep the lettering visible from the opposite baseline.
      if(lod<2){
        lettering(m,'WISCONSIN TENNIS',1.784,.062,1.72,.343,white);
        const [u,v]=point(-67,14.8);
        m.at(u,o.y,v,o.a-Math.PI/2);
        lettering(m,'W',1.791,.062,1.53,.356,white);
        lettering(m,'W',1.791,.089,1.53,.233,red);
        const [x,z]=point(-67,-13.43);
        m.at(x,o.y,z,o.a-Math.PI/2);
        lettering(m,'B1G',1.784,.063,1.314,.189,white);
        m.at(o.x,o.y,o.z,o.a-Math.PI/2)
      }
      lettering(m,'WISCONSIN TENNIS',1.784,.089,1.72,lod===2?.305:.213,lod===2?white:red)
  }
}
