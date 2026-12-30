// The University Avenue entrance of Medical Sciences Center sits in
// the low limestone wing in front of the arched gallery.

import {CUT_STONE,PAINTED_SASH,ENAMEL,CARTOUCHE,DENTIL,ROSETTE,
  BALUSTER,BRONZE,GRILLE,GLASS} from './landmark-surfaces.js';
import {blade,elevations} from './district-kit.js';
import {medicalSteps} from './medical-stairs.js';
import {door,angle} from './medical-center-site.js';

const trim=0xe1d2bc,ashlar=0xcdbda6,crown=0xece0cf,shade=0x786b5b,
      shadow=0x473f36,brass=0xbd955a,stone=0xbdaa8e,brick=0xffefdf,
      sash=0xb6bbbc;

function light(m,x,y,w,h,z,cols,rows){
  m.panel(x,y,z+.021,w,h,0xe5dcca,ENAMEL);
  m.panel(x,y,z+.033,w-.135,h-.132,sash,PAINTED_SASH,cols,rows);
  m.panel(x,y,z+.068,w,.067,crown,ENAMEL)
}
// The distant arches need their outline and glass, but their undersides
// are flush with the masonry. Share one front plane above the sash.
function archWindow(m,x,y,z,r,width,n=7){
  const center=Math.floor(n/2);
  const point=(i,w)=>[x+w*Math.cos(i*Math.PI/n),y+w*Math.sin(i*Math.PI/n),z];
  for(let i=0;i<n;i++){
    const a=point(i,r),b=point(i+1,r),w=r+width*(i===center?1.19:1);
    m.tri([x,y,z],a,b,sash,GLASS);
    m.quad(a,point(i,w),point(i+1,w),b,i===center?crown:i%2?ashlar:trim,CUT_STONE)
  }
  m.panel(x,y,z+.03,r*2,.107,trim,ENAMEL)
}
function pediment(m,x,y,z,width,h){
  const a=width*.5;
  m.tri([x-a,y,z],[x+a,y,z],[x,y+h,z],trim,CUT_STONE);
  for(const i of [-1,1]){
    const u=Math.min(x,x+i*a),v=Math.max(x,x+i*a),s=i<0?y:y+h,t=i<0?y+h:y;
    m.quad([u,s,z+.012],[v,t,z+.012],[v,t+.112,z+.012],[u,s+.112,z+.012],stone,CUT_STONE);
  }
}
function portal(m){
  m.panel(0,11.348,.061,2.225,2.331,shadow,CUT_STONE);
  m.panel(0,10.291,.239,2.18,.108,brass,BRONZE);
  for(const s of [-1,1]){
    const x=s*.524;
    m.panel(x,11.341,.129,1.014,2.202,0x8c836f,ENAMEL);
    m.panel(x,11.57,.137,.848,1.612,shadow,ENAMEL);
    m.panel(x,11.57,.146,.773,1.524,0xf6f3e9,GLASS);
    m.panel(x,11.57,.162,.033,1.526,trim,ENAMEL);
    m.panel(x,11.497,.171,.858,.054,trim,ENAMEL);
    m.panel(x,10.538,.144,.777,.316,shade,ENAMEL);
    blade(m,s*.078,10.961,11.362,.047,.102,brass,BRONZE,.124)
  }
  m.panel(0,12.844,.118,2.164,.475,0x343534,ENAMEL);
  m.panel(0,12.845,.14,1.996,.346,0x9a9c9a,PAINTED_SASH,3,1);
  // Heavy rusticated jambs and the carved lintel over the transom.
  for(const s of [-1,1]){
    const u=s*1.416;
    blade(m,u,10.086,14.29,.639,.349,stone,CUT_STONE);
    for(let i=0;i<5;i++){
      const y=10.309+i*.578;
      const d=i%2?.504:.412;
      blade(m,u,y,y+.55,i%2?.822:.613,d-.286,i%2?trim:ashlar,CUT_STONE,.326);
      m.panel(u,y+.495,d+.046,i%2?.833:.62,.056,crown,CUT_STONE)
    }
    m.box(u,10.351,.426,.913,.335,.968,ashlar,CUT_STONE,0,true);
    m.box(u,13.747,.376,.781,.281,.791,trim,CUT_STONE);
    m.panel(u,13.479,.47,.405,.36,trim,ROSETTE);
    // Flanking dedicatory plaques. The short bronze lines suggest
    // inscription blocks without inventing text.
    const p=s*2.618;
    m.panel(p,12.342,.09,.929,1.554,shade,CUT_STONE);
    m.panel(p,12.345,.112,.881,1.492,0x5c4731,BRONZE);
    m.panel(p,12.345,.123,.762,1.366,0x2b2822,BRONZE);
    m.panel(p,13.081,.142,.659,.216,brass,CARTOUCHE);
    const lines=[.341,.531,.468,.578,.569,.531,.416];
    for(let i=0;i<lines.length;i++){
      const y=12.808-.101*i-(i>=3?.15:0);
      m.panel(p,y,.148,lines[i],i?.013:.025,i?0x927d5a:brass,BRONZE)
    }
    m.panel(s*1.119,11.179,.387,.11,.215,0x625f55,ENAMEL)
  }
  m.box(0,13.232,.289,3.322,.277,.669,trim,CUT_STONE);
  m.panel(0,13.231,.631,2.291,.209,stone,DENTIL,5,1);
  m.box(0,13.572,.199,2.107,.422,.355,ashlar,CUT_STONE);
  m.panel(0,13.592,.431,1.985,.307,trim,CUT_STONE);
  m.panel(0,13.574,.572,.659,.499,0xfff3dd,CARTOUCHE);
  m.box(0,14.003,.379,3.87,.34,.871,trim,CUT_STONE);
  m.box(0,14.254,.424,4.101,.171,.983,crown,CUT_STONE);
  m.panel(0,14.153,.883,3.925,.088,shade,CUT_STONE);
  pediment(m,0,14.338,.502,3.321,.437);
  m.panel(0,14.569,.553,.562,.352,0xfff5de,CARTOUCHE);
  m.box(0,10.012,.36,4.22,.4,.81,0xbdb09e,CUT_STONE)
}

export function medicalEntry(m,lod){
  m.at(door[0],0,door[1],angle);
  const len=Math.hypot(49.1,.7),x=len*.5-24.10345;
  if(lod){
    m.panel(x,11.925,0,len,8.09,0xf3ede6,136,14,1);
    const limestone=lod===2?9:CUT_STONE;
    m.panel(0,12.309,.138,7.611,5.928,ashlar,limestone);
    m.panel(0,12.172,.249,3.324,4.04,trim,limestone);
    m.panel(0,11.624,.314,2.192,2.896,0x534c48,lod===2?0:18,2,1);
    m.panel(0,14.17,.426,4.041,.475,crown,limestone)
  }else{
    m.panel(x,11.925,0,len,8.09,0xf3ede6,9,len/1.9,7);
    m.panel(x,10.123,.051,len,.376,stone,CUT_STONE);
    // Tall painted, multi-light sash beside each end of the terrace.
    for(const s of [-1,1]){
      const a=s*4.467;
      light(m,a,12.314,.941,1.168,.074,4,4);
      for(const i of [-1,1])m.panel(a+i*.592,12.318,.155,.145,1.417,trim,CUT_STONE);
      m.panel(a,11.549,.193,1.502,.176,crown,CUT_STONE);
      m.panel(a,13.023,.199,1.378,.115,trim,CUT_STONE);
      pediment(m,a,13.081,.173,1.11,.179);
      for(let i=0;i<5;i++){
        const u=s*(7.479+3.674*i);
        light(m,u,12.092,1.428,2.483,.076,5,8);
        for(const k of [-1,1])m.panel(u+k*.836,11.872,.127,.137,3.138,trim,CUT_STONE);
        m.panel(u,10.713,.17,1.639,.141,crown,CUT_STONE);
        m.panel(u,10.497,.082,1.452,.267,stone,CUT_STONE);
        m.panel(u,13.434,.177,1.822,.146,trim,CUT_STONE);
        pediment(m,u,13.506,.159,1.876,.192)
      }
    }
    portal(m)
  }
  if(lod<2){
    m.panel(x,15.826,.102,len,.175,trim,CUT_STONE);
    // A shallow raised roof over the door, with a higher rim. The
    // slab widens behind the limestone wing, below the gallery.
    m.box(.91,16.073,-5.032,15.024,.206,10.674,ashlar,CUT_STONE,0,true);
    m.box(.91,16.373,.185,15.024,.394,.302,trim,CUT_STONE,0,true);
    if(!lod){
      m.box(.754,16.073,-15.725,24.634,.206,10.712,ashlar,CUT_STONE,0,true);
      for(const s of [-1,1]){
        m.box(.91+s*7.365,16.373,-5.1675,.294,.394,10.403,trim,CUT_STONE,0,true)
      }
    }
  }
  medicalSteps(m,lod);
  m.at()
}

// The five bays on the projecting pavilion interrupt the flat window
// courses. The connecting wings have a lower balustrade.
export function medicalPavilion(m,w,h,lod,wing){
  const mid=w/2;
  if(wing){
    m.panel(mid,h/2,0,w,h,brick,136,6,4);
    if(!lod){
      m.panel(mid,h-.338,.117,w,.49,trim,CUT_STONE);
      m.panel(mid,h-.569,.174,w,.157,shade,CUT_STONE);
      m.panel(mid,h+.421,.047,w,.875,trim,BALUSTER,Math.round(w*2.6),1);
      m.panel(mid,h+.884,.096,w,.137,crown,CUT_STONE)
    }
    return
  }
  if(lod){
    m.panel(mid,h/2,0,w,h,brick,136,5,4);
    m.panel(mid,6.324,.076,w*.64,3.566,trim,139,3,1);
    m.panel(mid,h-.321,.194,w,.722,trim,lod===2?9:CUT_STONE);
    return
  }
  m.panel(mid,h/2,0,w,h,brick,9);
  m.panel(mid,4.297,.079,w,.979,trim,CUT_STONE);
  const step=w/5;
  for(let i=-2;i<=2;i++){
    const x=mid+i*step;
    for(const y of [Math.abs(i)<2?5.408:6.01,10.864,15.208]){
      const dh=y<6?.857:1.179;
      if(y>8)m.panel(x,y,.071,1.578,2.626,crown,CUT_STONE);
      m.panel(x,y,.104,1.288,2*dh,sash,PAINTED_SASH,3,4);
      m.panel(x,y-dh-.158,.209,1.684,.155,trim,CUT_STONE);
      if(y>8&&y<12)pediment(m,x,y+1.327,.208,1.962,.343)
    }
    if(Math.abs(i)===2)continue;
    const spring=6.27,r=1.267;
    archWindow(m,x,spring,.241,r,.422);
    for(const s of [-1,1]){
      m.panel(x+s*(r+.208),(4.32+spring)/2,.251,.416,spring-4.32,trim,CUT_STONE);
      m.panel(x+s*(r+.208),spring-.081,.297,.539,.247,stone,CUT_STONE)
    }
  }
  const width=w*.614;
  m.panel(mid,8.13,.271,width,.329,trim,CUT_STONE);
  m.panel(mid,8.604,.079,width,.701,stone,BALUSTER,24,1);
  m.panel(mid,9.032,.284,width,.165,crown,CUT_STONE)
}

// The highest surveyed plate at the street is the stone attic and
// cornice. The setback and the north rooms keep the regular sash.
export function medicalAttic(m,w,h,lod,center){
  const mid=w/2;
  m.panel(mid,h/2,0,w,h,brick,9);
  if(lod||!center)return;
  m.box(mid,1.087,.157,w+.904,.741,.744,trim,CUT_STONE);
  m.panel(mid,1.057,.538,w+.847,.413,trim,DENTIL,32,1);
  m.panel(mid,1.471,.558,w+1.181,.18,crown,CUT_STONE);
  m.panel(mid,h-.925,.113,w,.938,trim,BALUSTER,Math.round(w*2.8),1);
  m.panel(mid,h-.303,.193,w+.51,.307,crown,CUT_STONE)
}

export function medicalTower(m,p,b,h,lod){
  elevations(m,p,b,(w,k)=>{
    const street=p.length===20?k===8:k===0;
    const court=p.length===20?k===5:k===1;
    m.panel(w/2,h/2,0,w,h,brick,9);
    if((!street&&!court)||lod===2)return;
    const x=w/2;
    if(lod){m.panel(x,2.956,.148,2.371,4.921,trim,139,1,1);return}
    m.panel(x,2.218,.083,1.64,3.123,sash,PAINTED_SASH,3,6);
    archWindow(m,x,3.781,.139,.929,.287,5);
    m.panel(x,1.006,.289,2.072,.806,shadow,GRILLE,3,1);
    m.panel(x,.575,.312,2.324,.147,trim,CUT_STONE);
    m.panel(x,h-.395,.192,w,.383,crown,CUT_STONE)
  });
  m.flat([p],b+h,0xc1b9ac,10,4)
}
