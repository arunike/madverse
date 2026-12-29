// Original illustrations for the printed vinyl, valances and paper
// notices. No photographs, vendor marks, prices or business names.
// 3 columns of 170px, 3 rows of 256px: square wrap above a 3:1 strip.
// Last row holds a pair of small noticeboards and a louvered vent.
export function cartArtwork(width){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=2*width;
  const g=canvas.getContext('2d');
  g.scale(width/512,width/512);
  const ink='#30262a',white='#fff7dd',red='#ba2827',green='#175e42',lemon='#ffce52';
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(c,x,y,a,b,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill()
  }
  function path(c,p){
    g.fillStyle=c;g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill()
  }
  function fruit(x,y,r,c){
    oval(white,x,y,r,r);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.88,a+.081,a+.707);g.fillStyle=c;g.fill()
    }
    oval(white,x,y,r*.12,r*.12)
  }
  function bowl(){
    oval(ink,84,136,59,5);
    path(red,[30,89,139,89,116,124,91,134,76,134,51,124]);
    oval(ink,84,87,56,20);oval(white,84,86,52,17);
    for(let x=49;x<128;x+=17){
      oval('#e1a247',x,85,14,6,-.42);oval(green,x-5,84,7,3,.53)
    }
    path(ink,[94,78,143,19,148,22,96,81]);path(ink,[101,81,155,32,159,36,103,84]);
    for(const x of [64,79,94]){
      g.strokeStyle=white;g.lineWidth=4;g.beginPath();g.moveTo(x,60);
      g.bezierCurveTo(x+16,41,x-14,41,x,24);g.stroke()
    }
  }
  function toast(){
    for(const k of [-1,1]){
      g.save();g.translate(85+k*23,82);g.rotate(k*.29);
      for(const [c,r] of [[ink,38],['#e58527',34],[white,28]]){
        rect(c,-r,-24,2*r,r+35);oval(c,0,-24,r*1.152,r*.832)
      }
      oval(lemon,0,12,17,17);g.restore()
    }
  }
  function flame(){
    path(red,[42,56,58,69,69,21,102,61,113,38,139,84,135,112,116,132,63,139,29,112,28,88]);
    path(lemon,[55,88,71,92,84,54,97,85,114,76,121,108,94,134,72,131,49,115]);
    path(white,[68,115,88,91,100,114,88,132])
  }
  function taco(){
    oval(ink,85,126,64,6);oval('#dd873b',91,92,54,35,-.325);
    for(let i=0;i<9;i++){
      const x=30+12*i,y=98-28*Math.sin(i*.29)-2*i;
      oval(i%2?green:white,x,y,12,14);oval(red,x+1,y-4,7,5)
    }
    path(lemon,[24,108,45,84,76,74,102,74,126,85,138,102,41,127]);
    for(let i=0;i<7;i++)oval('#c78329',48+i*11,110-i*2-i%3*7,1.8,2)
  }
  function pastry(){
    oval(ink,88,122,60,5);
    g.fillStyle=lemon;g.beginPath();g.arc(85,111,57,Math.PI,2*Math.PI);g.fill();
    for(let j=0;j<12;j++){
      const t=Math.PI*(j+.5)/12;
      oval('#d57828',85+54*Math.cos(t),111-54*Math.sin(t),6,9,-t)
    }
    for(const x of [69,87,104])oval('#f49728',x,84,3,10,.46);
    rect(white,28,109,114,5)
  }
  function middle(i){
    if(i===0||i===5)bowl();
    else if(i===1)toast();
    else if(i===2)flame();
    else if(i===4)pastry();
    else if(i===6)taco();
    else {
      for(const [x,y,r] of [[64,95,-.39],[106,64,.83],[54,45,.8],[125,110,-.63]])
        oval(i===7?'#84bd58':green,x,y,32,12,r);
      fruit(93,91,43,i===8?'#eb6835':'#f59524');
      fruit(54,107,26,i===7?'#77bd4b':'#b0ba36')
    }
  }
  const wraps=[
    [red,'#eca93a',ink],['#ffc82a',ink,white],['#e9752a',ink,lemon],
    ['#baca63','#448f49','#d89c47'],['#1e82a9','#0c4e7e','#d44931'],
    ['#423637','#936e51',white],['#d84332','#8b2924',lemon],
    ['#126549','#43934d','#edb343'],['#f2e2ac','#76a141','#c42b29']
  ];
  for(let i=0;i<9;i++){
    const [base,band,edge]=wraps[i];
    g.save();g.translate(i%3*170,Math.floor(i/3)*256);
    rect(base,0,0,170,256);
    const glow=g.createRadialGradient(76,84,0,86,84,104);
    glow.addColorStop(0,'#ffffff27');glow.addColorStop(1,'#0000000e');
    rect(glow,0,0,170,170);
    if(i!==1){
      for(let x=12;x<168;x+=21){
        for(let y=15;y<165;y+=19)oval('#fffdea24',x+(y%2)*6,y,2,1.2,-.47)
      }
      for(const y of [12,156]){
        rect(edge,10,y,150,2.5);
        for(let j=0;j<8;j++)rect(band,11+19*j,y+4,13,2)
      }
    }
    middle(i);
    rect(band,0,181,170,75);rect(edge,0,192,170,3);rect(edge,0,241,170,3);
    // Reserve a 10:1 printed border for the long eaves. The same
    // motif is slightly larger on the two hinged valances.
    const count=i===1||i===2?9:13;
    for(let j=0;j<count;j++){
      const x=8+(j+.5)*154/count;
      g.save();g.translate(x,0);g.scale(5/count,1);g.translate(-x,0);
      if(i===1){
        rect(j%2?white:base,x-11,202,22,31);
        rect(ink,x-7,207,14,21)
      }else if(i===0||i===5){
        rect(edge,x-12,204,23,26);rect(band,x-9,207,17,20);
        rect(white,x-6,210,9,12);rect(band,x-6,213,6,6)
      }else if(i===3||i>=7)fruit(x,218,12,j%2?base:edge);
      else path(j%2?white:edge,[x,201,x+13,218,x,236,x-13,218]);
      g.restore()
    }
    g.restore()
  }
  // Dense, non-readable printing. Avoid prompts or counterfeit menus.
  for(let k=0;k<2;k++){
    g.save();g.translate(k*170,768);
    const bg=k?ink:'#f3eee5',fg=k?white:'#453c36';
    rect(bg,0,0,170,256);rect(k?lemon:red,13,15,144,6);
    for(let r=0;r<4;r++){
      const y=30+53*r;
      rect(fg,16,y,94-11*r,5);
      for(let j=0;j<3;j++){
        const line=y+12+8*j;
        rect(fg,18,line,66+(j+r)%4*10,2.5);
        rect(fg,135,line,17,2.5)
      }
      rect('#bda288',15,y+40,140,1)
    }
    g.restore()
  }
  rect('#646966',340,768,172,256);
  for(let y=779;y<1019;y+=19){
    rect('#25292b',340,y,172,10);rect('#898c86',340,y+10,172,4)
  }
  return canvas
}
