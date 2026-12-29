import {ENAMEL,CUT_STONE,PAVING,STAIR} from './landmark-surfaces.js';
import {face,shelf} from './landmark-corridor-kit.js';
import {stair,planterX} from './ecb-site.js';
import {SPLIT_STONE} from './building-masonry.js';

const stone=0xaea89d,rail=0xc5c8c8;
const {run,half,top,toe,count}=stair;
// Broad plaza steps. The two side cheeks tie the high landing to
// the thin wall against the street. No rail across either walking line.
export function steps(m,lod){
  if(lod===2)return;
  m.at(stair.x,0,stair.z,stair.a);
  const s=run/(count-1),rise=(top-toe)/count;
  if(lod){
    m.quad([0,top,half],[run,toe,half],[run,toe,-half],[0,top,-half],stone)
  }else{
    shelf(m,-2.4,0,top,-half,half,stone,true,PAVING);
    for(let i=0;i<count;i++){
      const u=i*s,v=u+s,h=top-rise*(i+1);
      const low=i<count-1?h:h-.18;
      m.quad([u,low,half],[u,low,-half],[u,h+rise,-half],[u,h+rise,half],0x89837b,STAIR,7,1);
      if(i<count-1)shelf(m,u,v,h,-half,half,stone,true,STAIR)
    }
    // The landing has vertical returns down to the terrain on every
    // exposed edge. The same slab is used by both halves of the stair.
    m.quad([-2.4,10.65,-half],[-2.4,10.65,half],[-2.4,top,half],[-2.4,top,-half],stone);
    face(m,-2.4,0,8.84,top,stone,CUT_STONE,half);
    m.quad([0,8.84,-half],[-2.4,8.84,-half],[-2.4,top,-half],[0,top,-half],stone,CUT_STONE);
    for(const side of [-1,0,1]){
      const z=side*half,cut=side?.31:0;
      if(side){
        const near=z+.145,far=z-.145;
        const a=top+cut,b=toe+cut;
        m.quad([0,8.8,near],[run,8.8,near],[run,b,near],[0,a,near],stone,CUT_STONE);
        m.quad([run,8.8,far],[0,8.8,far],[0,a,far],[run,b,far],stone,CUT_STONE);
        m.quad([0,a,near],[run,b,near],[run,b,far],[0,a,far],stone);
        for(const x of [0,run]){
          const h=x?b:a;
          m.box(x+(x?.225:-.51),(8.8+h)*.5,z,x?.45:1.02,h-8.8,.29,stone,CUT_STONE,1,true)
        }
      }
      function bar(x,y,u,v,r=.031){
        m.tube([x,y,z],[u,v,z],r,r,rail,4,ENAMEL)
      }
      const high=top+.96,low=toe+.96;
      bar(0,high,run,low);
      bar(-.38,high,0,high);bar(run,low,run+.38,low);
      bar(-.38,high,-.38,high-.27);bar(run+.38,low,run+.38,low-.27);
      for(let j=0;j<=4;j++){
        const u=run*j*.25,h=high-(high-low)*j*.25;
        bar(u,h-1.02+cut,u,h)
      }
      bar(0,high-.29,run,low-.29,.021);
      if(side)bar(0,high-.5,run,low-.5,.016)
    }
  }
  // The uphill planter is outside the University Avenue sidewalk.
  m.at(planterX,0,414.17,Math.PI);
  const end=1119.7+planterX;
  m.quad([0,8.84,0],[end,8.84,0],[end,11.46,0],[0,11.46,0],0xa09a8c,SPLIT_STONE,42,12);
  if(!lod){
    shelf(m,0,end,11.46,-2.39,0,0x676649);
    m.quad([end,8.84,-2.39],[0,8.84,-2.39],[0,11.46,-2.39],[end,11.46,-2.39],stone,SPLIT_STONE,42,12);
    m.quad([end,11.42,-2.41],[0,11.42,-2.41],[0,11.53,-2.41],[end,11.53,-2.41],stone,CUT_STONE);
    shelf(m,0,end,11.53,-2.41,-2.23,stone,true,CUT_STONE);
    face(m,0,end,11.42,11.53,0xa6a49c,CUT_STONE,.026);
    shelf(m,0,end,11.53,-.24,.026,stone,true,CUT_STONE);
    m.quad([0,8.84,-2.39],[0,8.84,0],[0,11.46,0],[0,11.46,-2.39],stone,SPLIT_STONE,4,12);
    m.quad([end,8.84,0],[end,8.84,-2.39],[end,11.46,-2.39],[end,11.46,0],stone,SPLIT_STONE,4,12)
  }
  m.at()
}
