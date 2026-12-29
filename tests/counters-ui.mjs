// Run with a Vite dev server. FAST=1 uses real navigation and a dummy
// renderer so the responsive ordering flow can run on a CPU-only builder.
// ONLY=tabs checks just the save that two open tabs share.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {VENUES} from '../src/dining.js';
const origin=process.env.URL||'http://127.0.0.1:5174/';
const out=process.env.OUT,fast=process.env.FAST==='1';
if(out)mkdirSync(out,{recursive:true});
const cpu=`
import {readCampus} from '/src/geo.js';
import {Player} from '/src/player.js';
import {Terrace} from '/src/terrace.js';
import {Street} from '/src/street.js';
export class Runtime{
  constructor(canvas,state,settings,audio,toast){Object.assign(this,{canvas,state,settings,audio,toast})}
  async prepare(){
    const world=this.world=await readCampus();
    const scene={add(){}},light={solid:{},u:{}};
    new Terrace(scene,world,light);new Street(scene,world,light);
    this.player=new Player(world,this.state,this.audio,this.toast);
    this.audio.world=world;this.ready=true;
    this.optics={temporal:{reset(){}},rays:{reset(){}}};
    this.bus={leave(){},find(){},arrival(){}};this.cars={reset(){},find(){}};
    return this
  }
  async arrive(place){this.player.relocate(place)}
  render(dt){
    if(this.snack?.active&&!this.snack.rig.tick(dt,false))this.snack.clear()
  }
}`;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:[
  '--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const errors=[];
async function play(device,width,height,touch){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
  page.on('pageerror',e=>{console.error('page error',e);errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error'){console.error(e.text().slice(0,264));errors.push(e.text().slice(0,140))}});
  await page.routeWebSocket(u=>u.protocol==='ws:',()=>{});
  if(fast)await page.route(u=>u.pathname==='/src/runtime.js',r=>r.fulfill({contentType:'application/javascript',body:cpu}));
  page.setDefaultTimeout(fast?18000:126000);
  const load=new URL(origin);
  load.searchParams.set('quality','performance');
  load.searchParams.set('rt','off');
  load.searchParams.set('start','brats');
  const click=async sel=>{const b=page.locator(sel).first();if(touch)await b.tap();else await b.click()};
  const buy=(op,key)=>click((key?'[data-product="'+key+'"] ':'#market ')+'[data-buy="'+op+'"]');
  const wait=q=>page.locator(q).first().waitFor({state:'visible'});
  const balance=()=>page.evaluate(()=>tour.counters.bag.balance);
  const stock=key=>page.evaluate(key=>tour.counters.bag.bag.get(key)||0,key);
  const taste=async(key,count)=>{
    await wait('#serving');
    for(let i=count;i>0;i--){
      assert.equal(await page.evaluate(key=>tour.counters.bag.left(key),key),i);
      assert.equal(await page.locator('#serving .amount .full').count(),i);
      if(touch||i%2)await click('[data-do="taste"]');
      else await page.keyboard.press('Space');
      await page.waitForFunction(k=>tour.counters.bag.left(k)>=0&&!tour.game.snack.busy,key);
      if(i>1)await wait('#serving [aria-disabled="false"]')
    }
    await page.waitForSelector('#serving',{state:'hidden'})
  };
  const shot=async name=>{
    if(out)await page.screenshot({path:out+'/'+device+'-'+name+'.jpg',quality:94,timeout:90000})
  };
  const fits=async()=>{
    const overflow=await page.evaluate(()=>{
      const market=document.querySelector('#market');
      if(!market)return ['no market'];
      return [market,...market.querySelectorAll('.market-pay,.market-head,.market-list,.market-near,.market-text,.market-side,.market-scroll')]
        .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.clientWidth,el.scrollWidth])
    });
    assert.deepEqual(overflow,[],device+' horizontal overflow '+JSON.stringify(overflow));
    const title=page.locator('#market h3');
    assert(await title.isVisible());
    const dialog=page.locator('#panel');
    await dialog.evaluate(el=>Promise.all(el.getAnimations().map(anim=>anim.finished)));
    const rect=await dialog.boundingBox();
    assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1);
  };
  try{
    await page.goto(load.href,{waitUntil:'domcontentloaded'});
    await click('#play');await wait('#hud .market-visit');
    await click('.market-visit');await wait('#market .market-list');await fits();
    const start=await balance();
    await buy('more','brats/tenders');await buy('more','brats/tourist');
    await fits();await shot('order');
    await buy('pay');await wait('.market-status:not(:empty)');
    assert.equal(await balance(),start);assert.equal(await stock('brats/tourist'),0);
    await click('[data-adult]');await buy('pay');await wait('.market-ticket');
    await fits();await shot('receipt');
    assert.equal(await balance(),start-3800);
    await buy('bag');await fits();await buy('use','brats/tenders');
    await wait('#serving');
    assert.equal(await stock('brats/tenders'),1);
    if(fast)await page.evaluate(()=>tour.settings.reduce=true);
    await shot('in-hand');
    await taste('brats/tenders',4);
    assert.equal(await stock('brats/tenders'),0);assert.equal(await stock('brats/tourist'),1);
    await page.keyboard.press('o');await buy('bag');await shot('bag');await buy('allowance');
    assert.equal(await balance(),6500);
    await buy('browse');await fits();await shot('list');
    if(fast){
      for(const site of VENUES){
        await page.evaluate(id=>{
          const {counters:c,atlas}=tour;
          c.show(atlas.directory.resolve(id))
        },site.id);
        await fits()
      }
    }
    await click('#panel .panel-x');
    await click('#map-thumb');
    if(await page.locator('[data-action=list]').isVisible())await click('[data-action=list]');
    await page.locator('.atlas-input input').fill('fried chicken');
    await click('.atlas-results [data-destination=canes]');
    await click('[data-action=extra]');await wait('#market .market-list');
    await fits();await shot('preview');
    assert.equal(await page.locator('[data-buy=more]').count(),0);
    await buy('route');await wait('#nav');
    assert.equal(await page.evaluate(()=>tour.state.target?.id),'canes');
    await page.keyboard.press('o');await buy('browse');
    await click('[data-buy=visit][data-id=canes]');await buy('travel');
    await page.waitForFunction(()=>tour.view()==='game'&&tour.counters.here?.id==='canes');
    await click('.market-visit');await fits();await shot('chicken');
    await buy('more','canes/box');await buy('pay');await wait('.market-ticket');
    assert.equal(await stock('canes/box'),1);
    if(fast){
      await page.reload();await click('#play');await wait('#hud .market-visit');
      await page.keyboard.press('o');await buy('bag');
      assert.equal(await stock('canes/box'),1);assert.equal(await stock('brats/tourist'),1);
      await buy('use','brats/tourist');await wait('.market-confirm');
      await click('[data-adult]');await buy('confirm');
      await wait('#serving');await click('[data-do=taste]');
      await page.waitForFunction(()=>tour.counters.bag.left('brats/tourist')===3);
      await click('[data-do=pack]');
      await page.reload();await click('#play');await wait('#hud .market-visit');
      await page.keyboard.press('i');await wait('#market');
      await buy('use','brats/tourist');await wait('.market-confirm');
      await click('[data-adult]');await buy('confirm');
      await taste('brats/tourist',3);
      assert.equal(await stock('brats/tourist'),0)
    }
    // Pushing against the wall by a counter must not cover its button.
    if(!fast)await click('#panel .panel-x');
    await page.evaluate(()=>tour.game.player.relocate({x:-1120.85,z:214.64,yaw:30,pitch:0}));
    await page.waitForFunction(()=>tour.counters.near?.name==='Babcock Dairy Store');
    await page.evaluate(()=>tour.game.player.keys.add('KeyW'));
    await page.waitForFunction(()=>tour.game.player.stuck>.6);
    await page.evaluate(()=>tour.game.player.stop());
    assert(await page.locator('#hud .market-visit').isVisible());
    assert.doesNotMatch(await page.locator('#toast').textContent(),/No way through/);
    console.log(device,'ordering, beer confirmation, inventory, map, route and shop travel, quiet wall passed')
  }catch(e){
    await shot('failed').catch(()=>{});
    console.log(await page.evaluate(()=>({title:document.querySelector('#panel-title')?.textContent,
      why:document.querySelector('.problem')?.textContent,view:window.tour?.view(),menu:window.tour?.counters.tab,
      here:window.tour?.counters.here?.id})));
    throw e
  }finally{await page.close()}
}
// Two open tabs share one bag. Buy, eat and earn by turns, then reload.
async function share(){
  const context=await browser.newContext({viewport:{width:900,height:640},reducedMotion:'reduce'});
  const tenders='brats/tenders',row='[data-product="'+tenders+'"] ',price=1300;
  const start=async page=>{await page.click('#play');await page.waitForSelector('#hud .market-visit:visible')};
  const open=async()=>{
    const page=await context.newPage();
    page.on('pageerror',e=>{console.error('page error',e);errors.push(e.message)});
    await page.routeWebSocket(u=>u.protocol==='ws:',()=>{});
    if(fast)await page.route(u=>u.pathname==='/src/runtime.js',r=>r.fulfill({contentType:'application/javascript',body:cpu}));
    page.setDefaultTimeout(fast?18000:126000);
    await page.goto(new URL('?start=brats&mode=walk&quality=performance&rt=off',origin).href);
    await start(page);
    return page
  };
  const buy=async page=>{
    await page.keyboard.press('o');await page.click(row+'[data-buy=more]');
    await page.click('[data-buy=pay]');await page.waitForSelector('.market-ticket');await page.keyboard.press('Escape')
  };
  const hold=async page=>{
    await page.keyboard.press('i');await page.click(row+'[data-buy=use]');
    await page.waitForSelector('#serving:visible')
  };
  const bite=async page=>{
    await page.waitForSelector('#serving [aria-disabled=false]');
    await page.keyboard.press('Space')
  };
  // Give the other tab a moment to hear of it, then compare.
  const settle=async(page,read,want)=>{
    for(let i=0;i<60&&JSON.stringify(await page.evaluate(read,tenders))!==JSON.stringify(want);i++)await page.waitForTimeout(50);
    assert.deepEqual(await page.evaluate(read,tenders),want)
  };
  const both=async(...want)=>{
    for(const page of [a,b])await settle(page,key=>{
      const {bag}=tour.counters;
      return [bag.balance,bag.bag.get(key)||0,bag.left(key)]
    },want)
  };
  // The bites left on the label and on the food itself.
  const inHand=(page,left)=>settle(page,()=>{
    const {rig,active,busy}=tour.game.snack;
    return active&&!busy&&[document.querySelectorAll('#serving .amount .full').length,rig.remaining]
  },[left,left]);
  const a=await open(),b=await open();
  // The name and outfit chosen here stay saved whatever the other tab does.
  await b.keyboard.press('Escape');await b.click('#panel [data-do=character]');
  await b.fill('#player-name','Robin');await b.click('[data-character=m20]');
  await b.click('#panel [data-do=close].primary');await b.keyboard.press('Escape');
  await buy(a);await both(6500-price,1,4);
  // The bag stays open in one tab while the other finishes the meal.
  await a.keyboard.press('i');await a.waitForSelector(row);
  await hold(b);
  for(let i=0;i<4;i++)await bite(b);
  await a.waitForSelector('.market-empty');
  await b.waitForSelector('#serving',{state:'hidden'});
  await a.keyboard.press('Escape');
  // The other tab buys while the food still loads here. It reaches the hand all the same.
  let load;const slow=new Promise(done=>{load=done});
  await a.route(u=>u.pathname==='/src/snack.js',async r=>{await slow;await r.continue()});
  await buy(a);const held=hold(a);await a.waitForSelector('.market-status:not(:empty)');
  await buy(b);await both(6500-3*price,2,4);
  load();await held;await hold(b);
  await bite(b);await inHand(a,3);await bite(a);await inHand(b,2);
  await bite(b);await inHand(a,1);await bite(b);
  // The older hand moves on to the second serving. Finishing it empties both.
  await inHand(a,4);await both(6500-3*price,1,4);
  await b.waitForSelector('#serving',{state:'hidden'});await hold(b);
  for(let i=0;i<4;i++)await bite(a);
  await both(6500-3*price,0,0);
  for(const page of [a,b])await page.waitForSelector('#serving',{state:'hidden'});
  // A page gets no event for its own write, like a tab that slept through one.
  // It must still buy, eat and earn on top of the newest bag.
  const miss=(page,pocket)=>page.evaluate(pocket=>{
    const key='mendota.v1',save=JSON.parse(localStorage.getItem(key));
    Object.assign(save.pocket,pocket);localStorage.setItem(key,JSON.stringify(save))
  },pocket);
  await a.keyboard.press('o');await a.click(row+'[data-buy=more]');
  await miss(a,{balance:5000});
  await a.click('[data-buy=pay]');await both(5000-price,1,4);
  await a.keyboard.press('Escape');await hold(a);
  await miss(a,{opened:{[tenders]:2}});
  await bite(a);await both(5000-price,1,1);await inHand(a,1);
  await bite(a);await a.waitForSelector('#serving',{state:'hidden'});
  await miss(a,{balance:9000});
  await a.keyboard.press('i');assert.match(await a.innerText('.market-head'),/\$90\.00/);
  await a.keyboard.press('Escape');
  // The 21+ question keeps its tick when the other tab saves, and goes away with the beer.
  const beer='brats/flight';
  await miss(b,{bag:{[beer]:1}});
  await a.keyboard.press('i');await a.click('[data-product="'+beer+'"] [data-buy=use]');
  await a.check('[data-adult]');await miss(b,{balance:9500});
  await a.waitForFunction(()=>document.querySelector('.market-head').textContent.includes('$95.00'));
  assert.equal(await a.isChecked('[data-adult]'),true);
  await miss(b,{bag:{}});await a.waitForSelector('.market-empty');
  assert.equal(await a.locator('.market-confirm').count(),0);
  await a.keyboard.press('Escape');
  await miss(a,{balance:4000});
  // Both tabs find the same landmark. It pays once.
  for(const page of [a,b]){
    await page.click('#map-thumb');await page.click('[data-place=bascom]');
    await page.click('[data-action=travel]');
    await page.waitForFunction(()=>tour.view()==='game'&&tour.state.visited.has('bascom'))
  }
  const visited=await a.evaluate(()=>tour.state.visited.size);
  await both(4000+500*visited,0,0);
  assert.equal(await a.evaluate(()=>tour.settings.nickname),'','a game in play keeps its own name');
  // Each tab flips one switch of its map. Neither puts the other one back.
  // The maps stay open: the dummy renderer cannot show names in the scene.
  const labels=['map-labels','scene-labels'];
  for(const [page,key] of [[a,labels[0]],[b,labels[1]]]){
    await page.click('#map-thumb');await page.click('[data-action='+key+']')
  }
  for(const page of [a,b]){await page.reload();await page.waitForSelector('#where svg');await page.waitForFunction(()=>window.tour)}
  await both(4000+500*visited,0,0);
  assert.deepEqual(await a.evaluate(()=>[tour.settings.nickname,tour.settings.character]),['Robin','m20']);
  for(const page of [a,b])assert.deepEqual(await page.evaluate(keys=>keys.map(k=>
    document.querySelector('[data-action='+k+']').getAttribute('aria-checked')),labels),['false','true'],'map switches after a reload');
  console.log('Two tabs shared one bag, balance, landmark reward, name, outfit and map switches');
  await context.close()
}
try{
  const viewports=[['desktop',1220,798,false],['phone',390,844,true],['small',332,610,true],['wide',650,360,true],['mini',356,316,true],['compact',492,338,true]];
  for(const viewport of viewports)if(!(process.env.DEVICE||process.env.ONLY)||(process.env.DEVICE||process.env.ONLY).split(',').includes(viewport[0]))await play(...viewport);
  if(!(process.env.DEVICE||process.env.ONLY)||process.env.ONLY==='tabs')await share();
  assert.deepEqual(errors,[])
}finally{await browser.close()}
