// Point URL at a Vite dev server. Exercise the real cartography and input
// layers with no WebGL. OUT optionally captures the route and mini maps.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';

const url=process.env.URL||'http://127.0.0.1:5174/',out=process.env.OUT;
if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--disable-webgl','--disable-dev-shm-usage','--disable-background-networking']});
const errors=[];
try{
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(url,route=>route.fulfill({contentType:'text/html',body:
    '<!doctype html><body class="playing"><button id="map-thumb"></button></body>'}));
  await page.goto(url);
  await page.evaluate(async()=>{
    await import('/src/style.css');await import('/src/hud.css');
    const {Atlas}=await import('/src/atlas.js');
    const {COURSES,Regatta}=await import('/src/regatta.js');
    const {readCampus}=await import('/src/geo.js');
    const atlas=new Atlas(await readCampus());
    document.querySelector('#map-thumb').append(atlas.mini);
    await document.fonts.ready;
    Object.assign(window,{atlas,COURSES,Regatta})
  });
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  for(const [width,height] of [[1280,800],[390,844],[844,390],[320,568],[568,320]]){
    await page.setViewportSize({width,height});await frame();
    for(const [id,index] of [[0,0],[1,3],[0,4]]){
      const name='regatta-'+width+'-'+id+'-'+index;
      const result=await page.evaluate(({id,index})=>{
        const run=new Regatta(COURSES[id]);
        run.index=index;
        const from=index?run.course.gates[index-1]:run.course.start;
        const s={...from,mode:'sail',visited:new Set(),target:null};
        if(index){s.x+=run.next.u*13;s.z+=run.next.v*13;s.yaw=run.next.yaw}
        run.x=s.x;run.z=s.z;
        const mini=()=>atlas.mini.toDataURL();
        const paint=atlas.miniBase.paint;
        let paints=0;
        atlas.miniBase.paint=function(...args){paints++;return paint.apply(this,args)};
        atlas.regatta=null;
        atlas.draw(s);
        const before=mini();
        paints=0;atlas.draw(s);
        const idle=paints;
        atlas.regatta=run;atlas.draw(s);
        const active=mini();
        paints=0;run.elapsed++;atlas.draw(s);
        const steady=paints;
        run.index++;atlas.draw(s);
        const crossed=mini()!==active;
        run.index--;run.invalid=true;atlas.draw(s);
        const invalid=mini()===before;
        run.invalid=false;atlas.draw(s);
        atlas.regatta=null;atlas.draw(s);
        const reset=mini()===before;
        atlas.regatta=run;atlas.draw(s);
        atlas.miniBase.paint=paint;
        return {idle,steady,changed:before!==active,crossed,invalid,reset}
      },{id,index});
      assert.deepEqual(result,{idle:0,steady:0,changed:true,crossed:true,invalid:true,reset:true});
      if(out)await page.locator('#map-thumb').screenshot({path:out+'/'+name+'-mini.png'});
      await page.evaluate(()=>{
        const ctx=atlas.map.getContext('2d');
        window.activeNumber=false;
        ctx.fillText=function(text,...args){
          if(text===String(atlas.regatta.next?.number))window.activeNumber=true;
          CanvasRenderingContext2D.prototype.fillText.call(this,text,...args)
        };
        atlas.open(atlas.state)
      });
      await frame();
      const k=await page.evaluate(()=>{
        const {w,h,view:{x,z,k},regatta:{course}}=atlas;
        for(const p of [atlas.state,course.start,...course.gates.flatMap(g=>[g.left,g.right])]){
          if(Math.abs(p.x-x)*k>w/2-16||Math.abs(p.z-z)*k>h/2-16)throw Error('Gate cropped')
        }
        if(!window.activeNumber)throw Error('Missing active gate number');
        delete atlas.map.getContext('2d').fillText;
        return k
      });
      if(out)await page.screenshot({path:out+'/'+name+'.png'});
      await page.locator('[data-action="in"]').click();
      assert(await page.evaluate(()=>atlas.view.k)>k);
      await page.locator('[data-action="fit"]').click();
      assert(await page.evaluate(()=>atlas.view.k)<k);
      if(width===1280&&index===0){
        await page.locator('.atlas-entry[data-place="terrace"]').click();
        assert(await page.evaluate(()=>atlas.selected?.id==='terrace'&&atlas.previewRoute?.path.length>1))
      }
      await page.locator('[data-action="close"]').click();
      assert(await page.evaluate(()=>atlas.el.hidden));
      if(index===4)assert(await page.evaluate(()=>{
        const run=atlas.regatta;
        run.index++;run.finished=true;
        atlas.draw(atlas.state);
        const finished=atlas.mini.toDataURL();
        atlas.draw({...atlas.state,mode:'walk'});
        const terrestrial=atlas.mini.toDataURL();
        atlas.regatta=null;atlas.draw(atlas.state);
        return finished!==terrestrial&&terrestrial===atlas.mini.toDataURL()
      }));
      console.log(name,'scale',k.toFixed(2))
    }
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
