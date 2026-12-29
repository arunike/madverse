// UW Field House, 1450 Monroe Street. OSM 175346220, UW 0029.
// https://map.wisc.edu/api/v1/map_objects/383.geojson
// https://npgallery.nps.gov/NRHP/GetAsset/NRHP/98000829_text
// Section 7, pp. 2–4 describes one arena, 200 by 235 feet, with a
// red clay roof, Madison sandstone rubble and limestone dressings.
// Window spacing, sash divisions, thresholds and trim depths are estimates.
import {PI} from './geo.js';
import {rgb} from './mesh.js';
import {TILE_ROOF,BASCOM_STONE as sandstone} from './building-masonry.js';
import {CUT_STONE,ENAMEL,GLASS,IRON_SASH,PAINTED_SASH,DENTIL,capitals} from './landmark-surfaces.js';
import {facade,face,belt,shelf,blade,recess,threshold} from './landmark-corridor-kit.js';

const buff=0xd3b69b,stone=0xdeceb3,shade=0x90775f,ivory=0xfff4dc,
      silver=0xddd8c8,iron=0x39322a,glass=[1.106,1.185,1.127],clay=[1.215,.562,.438];
const cornice=19.26;

// Dane County 2017 class 6 returns at one metre intervals across the
// hall put the ridge at x=-1032.32, 30.37 m above the packed 7.5 m datum.
// https://usgs-lidar-public.s3.amazonaws.com/WI_DaneCo_2017/ept.json
function roof(m,b,lod){
  const ridge=-1032.32,n=894.19,s=964.45;
  m.at().flat(b[6],b[3]+18.25,shade,CUT_STONE);
  m.at(ridge,b[3],0);
  for(const [l,r] of [[-28.5,0],[0,28.5]]){
    const p=(x,z)=>[x,30.37-.416*Math.abs(x),z];
    m.quad(p(l,s),p(r,s),p(r,n),p(l,n),clay,TILE_ROOF,14,22)
  }
  if(lod<2)m.tube([0,30.306,n],[0,30.306,s],.158,.158,0xa35438,7,ENAMEL)
}

// The two cartouches have red and white terra cotta centres.
// https://news.wisc.edu/content/uploads/2017/09/W-Crest-Field_House13_8026.jpg
function cartouche(m,x,lod){
  const y=24.55,n=lod?10:20;
  for(let i=0;i<n;i++){
    const p=(j,r,d)=>[x+1.692*r*Math.cos(j*2*PI/n),y+2.353*r*Math.sin(j*2*PI/n),d];
    m.tri([x,y,.32],p(i,.766,.32),p(i+1,.766,.32),0xb02521,ENAMEL);
    const ring=(a,b,z,d,c)=>m.quad(p(i,a,z),p(i+1,a,z),p(i+1,b,d),p(i,b,d),c,CUT_STONE);
    ring(1,.766,.557,.32,stone);
    if(!lod)ring(1.08,1,.014,.557,shade)
  }
  capitals(m,'W',x,y,.392,2.385,2.34,ivory);
  if(!lod){
    m.tube([x-.61,y+2.278,.425],[x+.61,y+2.278,.425],.279,.279,stone,8,CUT_STONE,1,true);
    for(const side of [-1,1])
      m.tube([x+side*1.57,y-.06,.498],[x+side*1.57,y-.06,.674],.184,.178,stone,7,CUT_STONE,1,true)
  }
}

// The gable-end parapets continue well above the tiles. The flat
// shoulders and raised centre blocks are visible from both streets.
function gable(m,len,lod){
  const mid=len/2;
  const pts=[[0,22.42],[mid-23.48,22.42],[mid,31.89],[mid+23.48,22.42],[len,22.42]];
  for(let j=0;j<4;j++){
    const [l,y]=pts[j],[r,h]=pts[j+1],d=-1.533;
    m.quad([l,cornice,0],[r,cornice,0],[r,h,0],[l,y,0],buff,sandstone);
    m.quad([r,18.25,d],[l,18.25,d],[l,y,d],[r,h,d],buff,sandstone);
    m.quad([l,y,0],[r,h,0],[r,h,d],[l,y,d],stone,CUT_STONE);
    m.quad([l,y-1.15,.045],[r,h-1.15,.045],[r,h,.045],[l,y,.045],stone,CUT_STONE);
    if(lod<2){
      m.quad([l,y-.25,.174],[r,h-.25,.174],[r,h,.174],[l,y,.174],ivory,CUT_STONE);
      m.quad([l,y,.174],[r,h,.174],[r,h,0],[l,y,0],stone,CUT_STONE);
      m.quad([l,y-2.414,.024],[r,h-2.414,.024],[r,h-2.254,.024],[l,y-2.254,.024],shade)
    }
  }
  m.box(mid,32.079,-.72,3.037,1.061,1.974,stone,CUT_STONE);
  m.box(mid,32.669,-.72,3.283,.166,2.053,ivory,CUT_STONE);
  cartouche(m,mid,lod)
}

// The fan and the rectangular sash below it share a single grid in
// local coordinates so that no bar bends as it meets the circular head.
function fan(m,x,y,d,r,cols,rows,lod,transom=false){
  const count=lod===2?4:lod?6:transom?16:10;
  const start=m.tile.length;
  function point(dx,dy){
    m.v([x+dx,y+dy,d],[0,0,1],rgb(glass),(.5+dx/(2*r))*cols,dy*rows,PAINTED_SASH)
  }
  point(0,0);
  for(let i=0;i<=count;i++){
    const t=PI*i/count;
    point(r*Math.cos(t),r*Math.sin(t));
    if(i)m.idx.push(start,start+i,start+i+1)
  }
  if(lod)return;
  const p=(t,R,z)=>[x+R*Math.cos(t*PI/count),y+R*Math.sin(t*PI/count),z];
  for(let i=0;i<count;i++){
    m.quad(p(i,r,0),p(i+1,r,0),p(i+1,r,d),p(i,r,d),shade,CUT_STONE);
    const outer=r+(transom?.39:.142);
    m.quad(p(i,outer,.036),p(i+1,outer,.036),p(i+1,r,.036),p(i,r,.036),stone,CUT_STONE);
  }
  if(transom)for(const column of [-1,0,1]){
    const dx=column*r*.5,h=Math.sqrt(r*r-dx*dx);
    m.panel(x+dx,y+h*.5,d+.051,.116,h,silver,ENAMEL)
  }
}

// Build the head and jambs around a real opening. At distance keep the
// head silhouette and grid but collapse the returns against the wall.
function surround(m,x,r,y,h,top,d,count){
  if(m.buildingLod)return;
  for(let i=0;i<count;i++){
    const p=(j,cap)=>[x-r*Math.cos(j*PI/count),cap?top:h+r*Math.sin(j*PI/count),0];
    m.quad(p(i),p(i+1),p(i+1,true),p(i,true),buff,sandstone)
  }
  for(const s of [-1,1]){
    const u=x+r*s;
    m.quad([u,y,s<0?0:d],[u,y,s<0?d:0],[u,h,s<0?d:0],[u,h,s<0?0:d],shade,CUT_STONE)
  }
}

function windowBay(m,x,wide,lod){
  const r=wide?1.903:1.227,sill=7.782,head=18.042-r,d=lod?.117:-.247;
  const cols=wide?9:6,rows=wide?16:14;
  surround(m,x,r,sill,head,cornice,d,10);
  m.panel(x,(sill+head)/2,d,r*2,head-sill,glass,PAINTED_SASH,cols,rows);
  fan(m,x,head,d,r,cols,rows/(head-sill),lod);
  if(lod===2)return;
  belt(m,x-r-.209,x+r+.209,sill-.349,sill,.279,stone,CUT_STONE,d);
  if(lod)return;
  for(const s of [-1,1]){
    m.panel(x+s*(r+.068),(sill+head)/2,.051,.14,head-sill,stone,CUT_STONE);
    m.panel(x+s*r/3,(sill+head+.941)/2,d+.038,.085,head-sill+.941,silver,ENAMEL)
  }
  for(let i=0;i<=4;i++)m.panel(x,sill+(head-sill)*i/4,d+.033,2*r,.094,silver,ENAMEL)
}

// Six leaves under each large semicircular transom. The middle exits
// and pavilion openings have flat heads. Fit the outer thresholds to
// the actual grade without adding a step across the existing path.
function entrance(m,x,level,foot,leaves,arched,front,lod){
  const width=.951,r=(leaves*width+.088)*.5;
  const y=level(x,.174)+.061,h=y+2.431,d=lod?.113:-.38;
  const top=arched?h+.576:h;
  if(!lod){
    face(m,x-r,x+r,foot,y,stone,CUT_STONE);
    if(arched)surround(m,x,r,y,top,7.782,d,16);
    else{
      face(m,x-r,x+r,h,7.782,buff,sandstone);
      recess(m,x-r,x+r,y,h,-d,stone)
    }
  }
  if(arched){
    m.panel(x,(h+top)/2,d,r*2,top-h,glass,PAINTED_SASH,12,1);
    fan(m,x,top,d,r,12,1.2,lod,true)
  }
  if(lod){
    m.panel(x,(h+y)/2,d,2*r,h-y,0xa69581,IRON_SASH,leaves,1);
    return
  }
  face(m,x-r,x+r,y,h,iron,ENAMEL,d);
  for(let j=0;j<leaves;j++){
    const a=x+width*(j-(leaves-1)/2),s=j%2?-1:1;
    m.panel(a,y+1.282,d+.032,.805,1.921,glass,GLASS);
    m.panel(a,y+.243,d+.042,.829,.186,shade,ENAMEL);
    m.panel(a,y+1.042,d+.056,.886,.072,silver,ENAMEL);
    if(arched||leaves===4){
      m.box(a+s*.356,y+1.06,d+.125,.041,.598,.086,silver,ENAMEL)
    }
    if(j%2===0)m.panel(a-width/2,y+1.206,d+.069,.061,2.412,silver,ENAMEL)
  }
  for(const s of [-1,1])blade(m,x+s*(r+.155),.322,y-.201,top,.148,stone);
  belt(m,x-r-.456,x+r+.456,h-.068,h+.091,.206,stone,CUT_STONE,d);
  if(arched){
    belt(m,x-r,x+r,top-.073,top+.124,.043,silver,ENAMEL,d);
    m.box(x,top+r+.149,.113,.41,.704,.31,stone,CUT_STONE)
  }else if(leaves===6){
    // Broad limestone lintels and a glazed band at the entrances on
    // the east and west pavilions. See NPS photographs 4 and 6.
    m.panel(x,h+.572,.049,r*2,1.046,glass,IRON_SASH,12,2);
    for(const s of [-1,1])blade(m,x+s*r,.407,h,h+1.201,.242,stone);
    belt(m,x-r-.372,x+r+.372,h+1.071,h+1.437,.276,stone);
    m.tri([x-r-.361,h+1.437,.241],[x+r+.361,h+1.437,.241],[x,h+2.144,.241],stone,CUT_STONE);
    lantern(m,x)
  }else{
    for(const s of [-1,1]){
      const a=x+s*.681;
      m.panel(a,4.708,.047,.526,2.019,shade,CUT_STONE);
      m.panel(a,4.708,.061,.378,1.886,0x968472,IRON_SASH,2,8)
    }
  }
  threshold(m,level,x-r,x+r,d,front?2.538:.915,y)
}

function balconet(m,x,lod){
  m.box(x,7.512,.571,5.394,.431,1.469,stone,CUT_STONE);
  if(lod)return;
  for(const y of [7.817,8.949])m.box(x,y,1.167,5.194,.194,.349,stone,CUT_STONE);
  for(const s of [-1,0,1]){
    m.box(x+s*2.179,7.031,.425,.437,.573,.99,stone,CUT_STONE);
    m.box(x+s*2.179,6.652,.201,.317,.325,.465,shade,CUT_STONE)
  }
  for(let i=-7;i<=7;i++){
    const a=x+i*.338;
    m.cyl(a,8.383,1.167,.083,.99,stone,5,.059,CUT_STONE,false);
    m.cyl(a,8.123,1.167,.117,.32,stone,5,.074,CUT_STONE,false)
  }
}

function lantern(m,x){
  m.box(x,6.182,.137,.128,.739,.282,iron,ENAMEL);
  m.box(x,6.378,.334,.302,.421,.304,ivory,ENAMEL);
  m.cyl(x,6.671,.334,.32,.186,iron,4,.06,ENAMEL,false);
  m.cyl(x,6.069,.334,.06,.211,iron,4,.264,ENAMEL,false);
  for(const side of [-1,1])m.panel(x+side*.132,6.378,.501,.037,.432,iron,ENAMEL)
}

// The end pavilions each have one high window. In between are five
// pilastered bays, each with two narrower windows over a single exit.
function wall(m,site,l,r,lod,kind){
  const {foot,level}=site;
  const end=kind==='south'||kind==='north',closed=kind==='north'||kind==='shared';
  const pavilion=kind==='pavilion'||kind==='shared',side=kind==='side';
  const inset=end?3.56:side?.735:0;
  const height=pavilion?20.94:cornice;
  const span=(r-l-inset*2)/(pavilion?1:5);
  const radius=end?1.903:1.227;
  if(lod)face(m,l,r,foot,height,buff,sandstone);
  else{
    face(m,l,r,cornice,height,buff,sandstone);
    face(m,l,l+inset,foot,cornice,buff,sandstone);
    face(m,r-inset,r,foot,cornice,buff,sandstone)
  }
  for(let j=0;j<(pavilion?1:5);j++){
    const a=l+inset+j*span,b=a+span,c=(a+b)/2;
    const outer=end&&(j===0||j===4);
    const leaves=outer||pavilion?6:end&&j===2?4:2;
    const w=(leaves*.951+.088)*.5;
    if(!lod){
      const x=side?span*.222:0;
      face(m,a,c-x-radius,7.782,cornice,buff,sandstone);
      face(m,c+x+radius,b,7.782,cornice,buff,sandstone);
      face(m,c-x+radius,c+x-radius,7.782,cornice,buff,sandstone);
      if(closed)face(m,a,b,foot,7.782,buff,sandstone);
      else for(const [u,v] of [[a,c-w],[c+w,b]]){
        face(m,u,v,foot,7.782,buff,sandstone);
        belt(m,u,v,foot,.548,.084,stone);
        belt(m,u,v,2.307,2.524,.149,stone)
      }
    }
    if(side)for(const s of [-1,1])windowBay(m,c+s*span*.222,false,lod);
    else windowBay(m,c,end,lod);
    if(!closed)entrance(m,c,level,foot,leaves,outer,end,lod);
    if(outer&&!closed&&lod<2)balconet(m,c,lod);
    if(!lod&&kind==='south')for(const s of [-1,1])lantern(m,c+s*3.699)
  }
  if(!pavilion)for(let j=0;j<=5;j++){
    const x=l+inset+j*span;
    const last=j===0||j===5;
    const h=end?last?21.229:30.721-Math.abs(x-(l+r)/2)*.403:18.88;
    const width=end?(last?3.033:1.517):1.206;
    blade(m,x,width,.489,h,.193,buff,sandstone);
    if(!lod&&end&&!last)belt(m,x-span*.5,x+span*.5,7.103,7.363,.172,stone)
  }
  // The narrow stone parapet behind the cornice sits just above
  // the eaves. The four corner entrance blocks step up again.
  if(!end){
    const depth=pavilion?3.253:2.486;
    m.box((l+r)/2,(height+18.15)*.5,-depth*.5-.023,r-l,height-18.15,depth,stone,CUT_STONE,3,true)
  }
  belt(m,l,r,height-.265,height,.313,stone);
  if(lod<2){
    m.panel((l+r)/2,18.849,.279,r-l,.433,stone,DENTIL,(r-l)*2.944,1);
    belt(m,l,r,18.451,18.65,.268,stone);
    if(!lod)belt(m,l,r,19.112,19.244,.374,ivory)
  }
}

export function fieldHouse(m,b,w,lod){
  roof(m,b,lod);
  for(let i=0;i<b[6][0].length/2;i++){
    const site=facade(m,b,w,i),{len,foot}=site;
    if(i===8||i===0){
      wall(m,site,0,len,lod,i===8?'south':'north');
      gable(m,len,lod)
    }else if(i===3){
      wall(m,site,0,len-9.1,lod,'side');
      // The northeastern pavilion abuts Kellner Hall. Preserve the
      // high sash, with a solid wall at the inaccessible ground floor.
      wall(m,site,len-9.1,len,lod,'shared')
    }else if(i===13)wall(m,site,0,len,lod,'side');
    else if(i===5||i===11||i===17)wall(m,site,0,len,lod,'pavilion');
    else{
      const h=i===1||i===7||i===9||i===19?22.42:20.94;
      face(m,0,len,foot,h,buff,sandstone);
      const depth=h>22?1.43:1.379;
      shelf(m,0,len,h,-depth,0,stone,true,CUT_STONE);
      m.quad([len,18.25,-depth],[0,18.25,-depth],[0,h,-depth],[len,h,-depth],shade,CUT_STONE);
      if(lod<2)belt(m,0,len,h-.267,h,.16,stone)
    }
  }
  m.at()
}
