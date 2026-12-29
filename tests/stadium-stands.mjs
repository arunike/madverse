// Reuse the live Campus and the three whole-stadium meshes built by
// stadium-south.mjs. Side stands, field surface and collision rings
// must still agree when that regression is run in isolation.
import assert from 'node:assert/strict';
import {Batch,cross,vec} from '../src/mesh.js';
import {BLEACHERS} from '../src/landmark-bleachers.js';
import {lowerBowl} from '../src/landmark-stadium-stands.js';

export function checkStands(lod,stadium,world,top){
  // Full mesh checks. The east rake starts below the suites, the west
  // deck overhangs the lower stand and the north tunnel breaks the front.
  assert(top(-991,778)>6&&top(-991,778)<8);
  assert(top(-973,778)>11&&top(-973,778)<17);
  assert(top(-955,778)>21&&top(-955,778)<24);
  assert(top(-958,826)>21&&top(-958,826)<25,'rear landing');
  // At the coarsest terrain level the two grid points straddling the
  // tunnel stand higher than its central survey. Check the interpolated
  // ground seen from above, including the entrance and its landing.
  for(const z of [685,691,696,700,702,706]){
    const x=-1032,X=-1040,Z=Math.floor(z/16)*16;
    const y=(a,b)=>world.altitude(a,b),v=(z-Z)/16;
    const a=y(X,Z),b=y(X+16,Z),c=y(X,Z+16),d=y(X+16,Z+16);
    const ground=v<=.5?a+.5*(b-a)+v*(c-a):d+.5*(c-d)+(1-v)*(b-d);
    assert(top(x,z)>ground+.1,'coarse ground in tunnel at '+z)
  }
  assert(top(-1094,778)>11&&top(-1094,778)<18);
  assert(top(-1102,778)>26&&top(-1102,778)<31);
  assert(top(-1116,778)>47&&top(-1116,778)<48);
  for(const z of [724,746,778,819,836])
    assert(top(-1032,z)<5.4,'field or goal sightline at '+z);
  if(lod<2){
    const mouth=top(-1032,701);
    assert(mouth>6.3&&mouth<7.9,'north tunnel floor');
    assert(top(-1024,701)>mouth+.85,'north tunnel flank')
  }

  // A continuous edge is shared by the converging front corners of two
  // west bays. The old parallel projections left slivers of open sky.
  const tips=new Map();
  for(let i=0;i<stadium.pos.length;i+=3){
    const x=stadium.pos[i],y=stadium.pos[i+1],z=stadium.pos[i+2];
    if(x> -1070||Math.abs(y-25.492)>.001||Math.abs(z-778)>80)continue;
    const key=[x.toFixed(4),z.toFixed(4)].join(',');
    tips.set(key,1+(tips.get(key)||0))
  }
  assert(tips.size>=12);
  for(const [key,n] of tips)assert.equal(n,4,'west lip seam at '+key);

  const seats=new Batch();
  seats.at(-1032,5.041,778);
  lowerBowl(seats,lod);
  const courses=new Set(),returns=new Set(),decks=new Set(),glass=[new Set(),new Set()];
  for(let i=0;i<stadium.tile.length;i++){
    const x=stadium.pos[i*3],y=stadium.pos[i*3+1],z=stadium.pos[i*3+2];
    if(stadium.tile[i]===BLEACHERS){
      if(z>862)returns.add(stadium.uv[2*i+1]);
      if(y>26.2)decks.add(stadium.uv[i*2+1])
    }
    if(stadium.tile[i]!==18)continue;
    const nx=stadium.ns[i*3];
    if(x<-1103&&nx>.95&&y>38)glass[0].add(y.toFixed(2));
    if(x>-961&&nx<-.95&&y>23)glass[1].add(y.toFixed(2))
  }
  if(lod<2){
    assert(returns.size>=3,'missing corner courses');
    assert(0<=Math.min(...returns)&&Math.max(...returns)<=70,'corner course pitch');
    assert(glass[0].size>=4&&glass[1].size>=6,'two press levels and three suite galleries facing the field')
  }
  let letter=0;
  for(let i=0;i<seats.pos.length;i+=3){
    const x=seats.pos[i],y=seats.pos[i+1],z=seats.pos[i+2];
    if(y>5){
      assert(y>world.altitude(x,z)+.15,'terrain through stands at '+[x,y,z]);
      if(seats.tile[i/3]===BLEACHERS){
        assert(seats.ns[i+1]>.65,'underside seating');
        courses.add(seats.uv[2*i/3+1])
      }
    }
    if(Math.abs(seats.col[i]-189/255)<.001&&Math.abs(seats.col[i+1]-36/255)<.001){
      assert(x> -994&&x< -968&&Math.abs(z-778)<21,'red pattern outside midfield');
      letter++
    }
  }
  if(lod<2){
    assert.equal(Math.max(...courses),70,'east bank pitch');
    assert.equal(Math.min(...courses),0,'front row');
    assert.equal(Math.max(...decks),36,'west upper bank pitch');
    assert(courses.size>15,'lost aisle and portal breaks');
    assert(letter>50,'red pattern missing')
  }else assert.equal(courses.size,0,'expensive distant seats');
  for(let i=0;i<seats.idx.length;i+=3){
    const [a,b,c]=seats.idx.slice(i,i+3).map(j=>seats.pos.slice(j*3,j*3+3));
    const n=cross(vec(a,b),vec(a,c));
    const facing=n.reduce((s,t,k)=>s+t*seats.ns[seats.idx[i]*3+k],0);
    assert(facing>.0001,'inverted or empty face at '+[lod,i/3])
  }
}
