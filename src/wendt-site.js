// Wendt Commons, UW 0404. North-facing lobby one storey above the
// stair from Randall. Coordinates in metres. See tests/wendt.md.
export const wendtId=37257115;
export const terrace=7.791,tunnel=4.04;
export const eastSteps={l:-584.79,r:-582,h:terrace,g:6.909,n:6};
export const westSteps={l:-720,r:-714.89,h:5.922,g:tunnel,n:12};
export const entryX=-697.04,entryZ=586.25;
export const westPiers=[596.7,602.96,609.24,615.52,621.79];
const run=(v,f)=>f.h+(f.g-f.h)*Math.min(1,Math.max(0,(v-f.l)/(f.r-f.l)));

export function wendtFloor(x,z,ground){
  if(z<584.79&&x>entryX-2.15&&x<entryX+2.15&&z>=582)
    return run(-z,eastSteps)-.019*Math.max(0,1-(z-582)/.23);
  if(z<583.7)return ground;
  if(x> -694.92&&z<584.79)return ground;
  if(x< -713.54){
    if(z>584.26&&z<588.24&&x> -720.87){
      if(x>=westSteps.l)return run(x,westSteps);
      return ground+(westSteps.h-ground)*(x+720.87)/.87
    }
    return ground
  }
  if(x> -694||z>590.4)return ground;
  return Math.max(ground,terrace)
}

export const northBed=[-721.16,583.49,-713.39,583.49,-713.39,584.48,-721.16,584.48];
export const well=[-723.25,595.88,-720,595.88,-720,622.22,-723.71,622.22];

export function wendtGround(w,b,apron,grade){
  const [a,n,c,s]=w.bounds;
  if(a> -726||n>578||c< -680||s<642||b[6][0][0]!==-720.4)return;
  // Keep the transition between the storeys behind the return wall.
  // The tread mesh and continuous wheel profile cover the lower strip.
  const row=(x,z,...values)=>values.forEach((v,i)=>grade(x+2*i,z,.01*v));
  row(-722,582,600,602,613,619,629,639,647,655,662,668,674,689,689,689,689,700,695,699,704,708);
  row(-722,584,596,581,506,417,364,349,558,634,652,665,673,665,676,661,776,766,753,740,739,735);
  row(-722,586,594,581,506,417,364,349,696,738,741,743,747,749,750,769,776,776,771,765,757,751);
  row(-722,588,592,581,506,417,364,349,735,741,742,741,747,748,752,769,776,776,773,768,760,753);
  row(-718,590,537,509,475,531,740,749,752,756,777,778,778,778,778,778,775,771,765,759);
  // Planting below the low wall parallels Randall.
  for(let z=594;z<=624;z+=2){
    const y=5.82-(z-594)*.016;
    grade(-724,z,y);grade(-722,z,y);
    if(z>=596&&z<=622)grade(-720,z,5.29)
  }
  apron([-725.75,577.49,-717,577.31,-716,580.03,-695.37,580.09,
    -693.49,584.83,-681.58,587.28,-681.54,591.87,-701.67,589.03,
    -720.51,588.19,-722.52,594.79,-725.91,593.28]);
  apron([-699.73,581.59,-683.7,583.17,-681.67,589.05,-697,586.19]);
  apron([-714,583.89,-699.02,583.89,-692.4,587,-693.77,590.44,-716.78,590.057]);
  apron([-725.67,590.3,-722.57,590.36,-722.74,622.9,-720.9,623.22,
    -721.04,638.54,-726.66,638.25]);

  // Recess the glass under the full north roof. Keep both stair
  // routes independent, with a solid return at their level change.
  const p=b[6][0];
  b.groundRings=[[p[0],p[1],-716.36,588.2,-716.39,589.59,-705.66,589.85,-705.62,588.46,...p.slice(2)]];
  const block=(ring,type='wall')=>w.solid.extent({type,rings:[ring]},ring,.6);
  const box=(x,z,u,v,type)=>block([x,z,u,z,u,v,x,v],type);
  block(northBed);block(well);
  box(-713.93,584,-713.285,589.88);
  box(-716.53,588.094,-713.57,588.33);
  box(-694.934,583.068,-690.08,584.866);
  box(-720.82,582.052,-703.1,583.696);
  box(-713.44,583.67,-699.1,584.09,'railing');
  for(const x of [-699.13,-694.95])box(x-.124,582,x+.124,584.77,'railing')
}
