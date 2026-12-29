// Street-facing portions of the two dining rooms. The 39 cm recess
// compresses the furniture depth. Shelf, table and plant positions are
// estimates. Leave the upper glazing clear for the view along State.
import {BRONZE,ENAMEL,MILK_GLASS,OAK} from './landmark-surfaces.js';
import {casework} from './street-displays.js';

const ink=0x302d2a,wood=0xcf9057,cream=0xffefcf,brass=0xeab05a;

// Fold the cord back to a mounting rail above the light.
function pendant(m,x,y,z,tint){
  m.panel(x,y+1.611,-.39,.407,.062,0x63452d,OAK);
  m.quad([x-.009,y+1.347,z],[x+.009,y+1.347,z],
    [x+.009,y+1.611,-.383],[x-.009,y+1.611,-.383],ink);
  m.cyl(x,y+1.292,z,.154,.14,tint,7,.037,BRONZE,false);
  m.cyl(x,y+1.179,z,.058,.09,cream,5,.092,MILK_GLASS)
}

// Taiwan Little Eats has a bright blue wall with small prints and
// postcards, and a mixture of wood tables and chairs.
// https://new.asiastar-tv.com/pages/taiwan-little-eats
// https://isthmus.com/food-drink/reviews/taiwan-little-eats-serves-a-dynamite-bowl-of-pork/
// https://taiwanlittleeats.wordpress.com/
export function teaWindow(m,c,y,w){
  const a=c-w*.265,b=c+w*.255;
  m.panel(a,y+.786,-.389,2.31,1.572,0x207fa2,ENAMEL);
  // Frame the postcard wall with a plinth and an overhanging lit cornice.
  for(const s of [-1,1])casework(m,a+s*1.133,y,-.267,.061,1.572,.261,wood);
  casework(m,a,y,-.262,2.33,.103,.286,wood);
  casework(m,a,y+1.563,-.244,2.374,.076,.298,wood);
  m.panel(a,y+1.537,-.148,2.081,.034,cream,MILK_GLASS);
  // Stagger the ledges and the uprights in the wood cubbies.
  for(const [x,h,len] of [[-.13,.318,1.943],[.11,.714,1.871],[-.133,1.121,1.725]])
    casework(m,a+x,y+h,-.283,len,.047,.212,wood);
  for(const [x,h,t] of [[-.523,.365,.349],[.332,.761,.36]])
    casework(m,a+x,y+h,-.289,.041,t,.20,wood);

  const colors=[0xe46a49,0xffc542,0x50c3ab,0x735591,0xf2ba72];
  for(const [x,h,k] of [[-.855,.365,0],[-.254,.761,1],[.672,.761,2],[-.687,1.168,3],[-.272,1.168,4]]){
    const u=a+x,t=y+h;
    m.panel(u,t+.119,-.292,.302,.238,cream);
    m.panel(u,t+.134,-.286,.267,.17,colors[k]);
    m.tri([u-.13,t+.049,-.28],[u+.125,t+.049,-.28],[u+.04,t+.167,-.28],colors[(k+2)%5])
  }
  for(let i=0;i<7;i++){
    const h=.175+(i*3%5)*.028;
    m.panel(a-.277+i*.068,y+.365+h/2,-.208,.064,h,colors[i%5])
  }

  pendant(m,b+.24,y,-.222,0xbc6136);
  casework(m,b,y,-.241,.111,.258,.101,ink,BRONZE);
  casework(m,b,y+.258,-.225,1.368,.066,.329,wood);
  // Sloped backs of black metal chairs in front of the table.
  for(const s of [-1,1]){
    const x=b+s*.614;
    for(const k of [-1,1]){
      const u=x+k*.174;
      m.quad([u-.011,y,-.074],[u+.011,y,-.074],
        [u+.011,y+.455,-.042],[u-.011,y+.455,-.042],ink,BRONZE)
    }
    casework(m,x,y+.418,-.044,.388,.058,.038,ink,BRONZE);
    m.panel(x,y+.33,-.051,.351,.036,ink,BRONZE)
  }
  // Sealed milk tea with a wide straw and dark tapioca pearls.
  const x=b-.192;
  m.cyl(x,y+.409,-.177,.049,.17,0xf2c780,7,.066,0,false);
  m.cyl(x,y+.503,-.177,.072,.018,cream,6,.072,ENAMEL);
  m.tube([x,y+.512,-.177],[x+.045,y+.633,-.177],.012,.012,0xc63438,4);
  for(const d of [-.026,0,.026])m.panel(x+d,y+.346,-.123,.018,.018,ink)
}

// A warm return, a brass-edged pot and folded leaves at different depths.
// The taller plant fills the left-hand window. Keep the view open beneath
// the lamp on the right.
// https://api.panoramax.xyz/#focus=pic&pic=9db90f7f-8de0-444e-98f2-a58d090d6f3d
export function himaliWindow(m,c,y,w,side){
  const left=side<0,x=c+side*w*.177,h=left?.41:.267;
  m.panel(c+side*w*.395,y+.817,-.389,w*.21,1.634,0xbb5735);
  casework(m,c,y,-.221,w-.034,.102,.338,0x9a542b);
  m.panel(c,y+.075,-.046,w-.034,.022,brass,BRONZE);
  if(!left)pendant(m,c-w*.153,y,-.201,brass);
  const r=left?.168:.119,t=y+.102+h;
  m.cyl(x,t-h/2,-.211,r*.678,h,left?0xd69b63:0x214789,6,r,ENAMEL,false);
  if(!left)for(const s of [-1,1]){
    const u=x+s*.301;
    m.cyl(u,y+.204,-.175,.071,.204,0xf2e7d7,6,.108,ENAMEL);
    for(const k of [-1,0,1]){
      const tip=[u+k*.132,y+.515-.053*k*k,-.164+k*.05];
      m.tri([u-.051,y+.306,-.17],[u+.051,y+.306,-.17],tip,k?0x739438:0x41814e)
    }
  }
  m.cyl(x,t-.018,-.211,r+.009,.04,brass,6,r+.009,BRONZE,false);
  for(const s of [-1,1]){
    const z=-.211-s*r*.866;
    m.quad([x-s*r,t,-.211],[x+s*r,t,-.211],[x+s*r*.5,t,z],[x-s*r*.5,t,z],0x583224)
  }
  const span=left?1:.674;
  for(const [u,v,d] of [[-.476,.518,-.04],[-.327,.834,.09],[.042,.971,-.095],[.423,.524,.107],[.267,.851,.03],[-.169,.409,.148],[.139,.435,.146]]){
    if(!left&&v<.5)continue;
    const root=[x,t-.039,-.211],tip=[x+u*span,t+v*span,-.211+d];
    const a=x+u*span*.527,b=t+v*span*.694,z=-.211+d*.628;
    const fold=[a,b,z+.058],l=[a-.087*span,b+u*.143,z],r=[a+.087*span,b-u*.143,z];
    m.tri(root,fold,l,0x689847);
    m.tri(l,fold,tip,0x85b64a);
    m.tri(root,r,fold,0x366d3d);
    m.tri(fold,r,tip,0x51873d)
  }
}
