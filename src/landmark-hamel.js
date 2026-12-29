// UW 701. This 2019 building postdates the campus-wide roof dataset.
// Sources, 2024 return heights and access checks are in tests/hamel.md.
import {CUT_STONE,GLASS,ENAMEL,IRON_SASH,BUFF_BRICK,LOUVRES,PANELS,PAVING} from './landmark-surfaces.js';
import {face,belt,blade,glazing} from './landmark-corridor-kit.js';
import {musicWalks} from './hamel-walks.js';
import {musicFrame,concert} from './hamel-roof.js';
import {lobbyFront} from './hamel-entry.js';
import {rehearsalRoom,recitalHall} from './hamel-wings.js';

const limestone=0xd4c5ad,trim=0xbba98c,base=0x9f9382,metal=0x39312d;
const pane=[.912,.982,1.018];

function exit(m,u,y){
  face(m,u-.568,u+.568,y-.161,y+2.32,metal,0,.025);
  if(m.buildingLod)return;
  face(m,u-.501,u+.501,y+.02,y+2.25,0x564c40,ENAMEL,.048);
  glazing(m,u-.235,u+.235,y+1.27,y+2.066,.056,1,1,pane,GLASS);
  belt(m,u-.613,u+.613,y-.17,y+.036,.176,trim,CUT_STONE);
  m.box(u+.344,y+.96,.106,.037,.309,.046,0xbfb5a6,ENAMEL);
  belt(m,u-.668,u+.668,y+2.34,y+2.45,.112,trim,CUT_STONE)
}

function hole(m,u,y,w=.704,h=.703){
  const a=u-w*.5,b=u+w*.5;
  if(!m.buildingLod){
    face(m,a-.069,b+.069,y-.071,y+h+.081,0x392f25,0,.016);
    belt(m,a-.122,b+.125,y-.13,y-.043,.13,trim,CUT_STONE)
  }
  glazing(m,a,b,y,y+h,.034,w>1.9?2:1,1,pane,IRON_SASH)
}

// Service drive and the north part of Lake St: two courses of staggered
// square and vertical openings, with a load-in door to the west.
function service(m){
  for(const [x,z,a,len] of [[51.81,0,Math.PI,51.81],
    [0,0,Math.PI*.5+.00628,35],[51.92,31.8,-Math.PI*.5-.00346,31.8]]){
    musicFrame(m,x,z,a);
    face(m,0,len,2.51,15.54,limestone,BUFF_BRICK);
    if(m.buildingLod===2)continue;
    belt(m,0,len,15.412,15.565,.074,0x827764,ENAMEL);
    if(!m.buildingLod){
      face(m,0,len,4.84,5.037,base,CUT_STONE,.018);
      for(const y of [6.3,9.411,13.07])
        face(m,0,len,y,y+.123,0xe1d2b6,CUT_STONE,.022)
    }
    if(!x)exit(m,10.598,5.67);
    else if(z){
      exit(m,.625,4.382);
      for(const u of [3.19,4.94,8.76,10.56,15.15,18.31,19.76,23.24])hole(m,u,7.398,.636,u%3>1.5?.64:1.677);
      for(const u of [3.19,7.033,8.76,10.56,12.31,16.45,18.31,19.76,25.96,27.87,29.41,30.97])
        hole(m,u,11.333-(u%3>1.517?.96:0),.71,u%3>1.517?1.668:.706)
    }else{
      exit(m,10.543,4.87);exit(m,43.327,3.975);
      face(m,46.06,49.585,3.8,8.013,0x4c4439,LOUVRES,.031);
      if(!m.buildingLod){
        belt(m,45.852,49.815,8,8.211,.148,trim,CUT_STONE);
        // Keep a full near-plane clearance even as a walker sways at the jamb.
        for(const u of [46.043,49.597])blade(m,u,.148,3.91,8.213,.092,trim)
      }
      for(const u of [2.33,4.44,7.87,10.73,15.12,19.57,21.24,27.68,31.52,34.44,37.08,38.74,47.756,49.678])
        hole(m,u,10.368+(u%4)*.195,.728,u%3>1.7?1.76:.726);
      hole(m,43.423,9.683,2.392,2.7);
      hole(m,40.633,10.07,1.14,1.952)
    }
  }
}

function lowRoof(m){
  musicFrame(m);
  // The rear flange roof drops toward a valley at the foot of the hall.
  // The lobby then rises gently to meet the top of the curtain wall.
  const p=[0,0,51.81,0,51.92,31.8,39,31.8,38,42,10,42,-.22,35];
  m.flat([p],14.889,0x595959,10);
  const shade=0x535355;
  m.quad([9.88,14.86,61.31],[42.89,14.86,61.31],[42.89,14.474,42],[9.88,14.474,42],shade,10,7,4);
  face(m,9.88,42.89,14.43,14.9,0x857d75,0,42);
  if(m.buildingLod)return;
  for(const [x,z,dx,dz] of [[.177,17.5,.584,35],[51.63,15.906,.586,31.82],[25.905,.251,51.94,.573]])
    m.box(x,15.207,z,dx,.665,dz,0xb7aa93,CUT_STONE,3,true);
  for(const [x,z] of [[46.85,7.47],[46.35,11.249],[46.06,25.522],[3.67,8.74]]){
    m.box(x,15.053,z,1.42,.431,1.24,0x737477,LOUVRES,0,true);
    m.box(x,15.325,z,1.523,.113,1.291,0xaa9c8b,ENAMEL,0,true)
  }
}

export function hamel(m,lod){
  const start=m.tile.length;
  lowRoof(m);
  concert(m,!lod,PANELS);
  rehearsalRoom(m);
  recitalHall(m);
  service(m);
  lobbyFront(m);
  if(lod!==2)musicWalks(m,PAVING);
  // Preserve the old inexpensive intermediate material and partition.
  if(lod===1)(m.street||=[]).push([start,m.tile.length]);
  m.at()
}
