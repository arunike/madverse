// A wide print in a tall frame, or the reverse, keeps its own shape on a plain
// mat. The baked light covers the whole opening as one sheet, so cut it into
// mat and print only after the light charts are packed.
const corners=[[0,0],[1,0],[1,1],[0,1]],fill=.88;

// Mark the print drawn last.
export function matted(m,color,finish){
  const page=m.target;
  (page.mats??=[]).push({k:page.vertices-4,coat:[color>>16,color>>8&255,color&255,finish]})
}

export function cutMats(pages,[width,height]){
  for(const page of pages){
    if(!page.mats)continue;
    const {xyz,tex}=page,idx=Array.from(page.idx),added=[];
    const span=(a,b)=>Math.hypot(...[0,1,2].map(i=>xyz[3*a+i]-xyz[3*b+i]));
    for(const {k,coat} of page.mats){
      const w=span(k,k+1),h=span(k,k+3);
      const shape=Math.abs((tex[2*k+2]-tex[2*k])*width/((tex[2*k+7]-tex[2*k+1])*height));
      const u=Math.min(1,h*shape/w)*fill,v=u*w/(shape*h);
      const n=page.vertices+added.length,ring=[];
      for(const print of [false,true])for(const [j,[s,t]] of corners.entries())
        added.push({k,j,print,coat,s:.5+(s-.5)*u,t:.5+(t-.5)*v});
      for(let j=0;j<4;j++){
        const i=(j+1)%4;
        ring.push(k+j,k+i,n+i,k+j,n+i,n+j)
      }
      const at=idx.findIndex((i,j)=>j%3===0&&i===k);
      idx.splice(at,6,...ring,n+4,n+5,n+6,n+4,n+6,n+7)
    }
    for(const [key,size] of [['xyz',3],['norm',3],['tex',2],['light',2],['finish',4]]){
      const old=page[key],Type=key==='light'?Float32Array:old.constructor;
      const data=page[key]=new Type(old.length+size*added.length);
      data.set(old);
      let at=old.length;
      for(const {k,j,print,coat,s,t} of added)for(let i=0;i<size;i++){
        const of=c=>old[(k+c)*size+i];
        data[at++]=key==='finish'?(print?of(j):coat[i]):key==='tex'&&print?of(j):
          (1-t)*((1-s)*of(0)+s*of(1))+t*((1-s)*of(3)+s*of(2))
      }
    }
    for(const {k,coat} of page.mats)for(let j=0;j<4;j++)page.finish.set(coat,4*(k+j));
    page.vertices+=added.length;
    page.idx=page.vertices<65536?new Uint16Array(idx):new Uint32Array(idx);
    page.indices=idx.length;
    page.mats=null
  }
}
