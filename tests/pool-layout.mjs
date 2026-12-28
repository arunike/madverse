// Exercise new table controls without paying for a second copy of campus.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const sizes=[[320,568],[344,723],[360,780],[375,653],[381,825],[390,844],[414,896],[460,829],[520,560],[500,530],[503,506],[356,316],[462,301],[489,322],[557,315],[568,320],[650,342],[667,375],[751,571],[750,972],[812,375],[844,390],[886,558],[896,414],[915,412],[992,565],[1100,620],[1366,768],[1536,948],[2560,1440]];
const errors=[],bad=[];
try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.routeWebSocket(()=>true,()=>{});
  await p.addInitScript(()=>{window.requestIdleCallback=()=>0});
  await p.goto(process.env.URL||'http://127.0.0.1:5174/');
  await p.waitForSelector('#where svg');
  await p.evaluate(async()=>{
    await document.fonts.ready;
    const {PoolSession}=await import('/src/pool.js');
    const session=window.session=new PoolSession({audio:{enabled:false},leave(){}});
    session.open();
    // Check layouts only. Actual rendering and rotation are in pool-view.
    session.observer.disconnect();
    session.draw=()=>{};
    window.check=()=>{
      const buttons=Array.from(session.root.querySelectorAll('button,#pool-power,label,output,.pool-progress,.pool-title,.pool-feedback>*'))
       .filter(el=>!el.closest('.pool-shade')&&el.offsetWidth&&el.tagName!=='LABEL');
      const problems=[],box=e=>e.getBoundingClientRect(),id=e=>e.dataset.pool||e.className||e.id||e.tagName;
      for(const [i,e] of buttons.entries()){
        const r=box(e);
        if(r.left<-.3||r.right>innerWidth+.3||r.top<-.3||r.bottom>innerHeight+.3)problems.push('offscreen '+id(e));
        if(e.scrollWidth>e.clientWidth+2&&e.matches('.pool-progress'))problems.push('overflows '+id(e)+' by '+(e.scrollWidth-e.clientWidth));
        for(const f of buttons.slice(i+1)){
          const s=box(f);
          if(Math.min(r.right,s.right)-Math.max(r.left,s.left)>.8&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>.8)
            problems.push(id(e)+' overlaps '+id(f))
        }
      }
      return problems
    }
  });
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const cases=await p.evaluate(()=>{
      const cases={};
      for(const mode of ['solo','pair','cpu','quick']){
        session.reset(mode);cases[mode]=window.check();
        session.sim.shots=19;session.sim.turn=mode==='cpu'?1:0;
        session.sim.message='No rail after contact · Ball in hand';
        session.sim.groups=['stripes','solids'];
        session.sim.inHand=true;
        session.refresh();
        cases[mode+'-hand']=window.check()
      }
      return cases
    });
    for(const [name,list] of Object.entries(cases))if(list.length)bad.push({width,height,name,list});
  }
}finally{await browser.close()}
assert.deepEqual(errors,[]);
if(bad.length)console.log(JSON.stringify(bad).slice(0,3600));
assert.equal(bad.length,0);
console.log(sizes.length*8,'pool control layouts passed.');
