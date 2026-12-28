// Development build. Enter from a campus link, play a full short rack, then
// test the break, scratch, placement, controls and leaving through the room.
import {launch} from './screen.mjs';
import assert from 'node:assert/strict';
const touch=process.env.MOBILE==='1',tag=touch?'portrait':'wide';
const url=new URL(process.env.URL||'http://127.0.0.1:5174/');
url.searchParams.set('quality','performance');url.searchParams.set('rt','off');
if(!touch)url.searchParams.set('inside','union'),url.searchParams.set('start','stiftskeller');
process.env.URL=url.href;
const {browser,page,errors,key,shot}=await launch(touch?393:1366,touch?844:768,touch);
const wait=fn=>page.waitForFunction(fn,null,{timeout:90000});
const select=q=>touch?page.tap(q):page.click(q);
const action=id=>select('#pool [data-pool="'+id+'"]');
const inspect=()=>page.evaluate(()=>{
  const {sim,mode,angle,power,menu,view}=tour.game.pool;
  return {mode,angle,power,menu,target:sim.target,shots:sim.shots,player:sim.turn,remaining:sim.balls.filter(b=>b.id&&!b.pocketed).length,
    message:sim.message,rolling:sim.rolling,gl:view.renderer.getContext().getError()}
});
const capture=name=>process.env.CAPTURE?shot('pool-'+tag+'-'+name):null;
const ready=async()=>{await wait(()=>window.tour&&tour.view()==='pool'&&tour.game.pool?.view&&!tour.game.pool.frame);assert.equal((await inspect()).gl,0)};
try{
  await page.waitForSelector('#where svg');
  if(touch){
    await select('#title [data-do=activities]');
    await select('[data-outing=pool]')
  }else{
    await select('#play');
    await page.waitForSelector('#pool-near:visible',{timeout:90000});
    await capture('hall');
    await key('u')
  }
  await ready();
  assert.equal((await inspect()).remaining,15);
  await capture('rack');
  await action('help');await capture('help');
  const enabled=await page.evaluate(()=>tour.audio.enabled);
  await action('mute');assert.equal(await page.evaluate(()=>tour.audio.enabled),!enabled);
  await action('mute');assert.equal(await page.evaluate(()=>tour.audio.enabled),enabled);
  if(touch)await action('back');else await key('Escape');
  await action('racks');await capture('menu');
  await action('quick');
  await ready();
  await capture('drill');
  for(const [i,n] of [1,2,3,8].entries()){
    const point=await page.evaluate(n=>{
      const {sim,view}=tour.game.pool,b=sim.balls[n];return view.screen(b.x,b.z)
    },n);
    if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
    if(touch)await action('shoot');else await key('Space');
    await wait(()=>tour.game.pool.sim.shots>0&&!tour.game.pool.sim.rolling);
    const state=await inspect();console.log(tag,n,state.message,state.remaining,state.shots);
    assert.equal(state.shots,i+1);assert.equal(state.remaining,3-i)
  }
  await wait(()=>tour.game.pool.menu==='end');
  assert.equal(await page.evaluate(()=>localStorage.getItem('madverse.pool.practice')),'4');
  await capture('win');
  await action('cpu');await ready();
  await page.locator('#pool-power').fill('5');
  await action('shoot');
  await wait(()=>tour.game.pool.plan);
  assert.equal((await inspect()).player,1);
  assert.equal(await page.isDisabled('[data-pool=shoot]'),true);
  await capture('computer');
  await action('help');
  await page.waitForTimeout(1500);
  assert.equal((await inspect()).shots,1,'help pauses a computer turn');
  await action('back');
  await wait(()=>tour.game.pool.sim.shots>1);
  await action('racks');await action('pair');
  await ready();
  if(!touch){await key('ArrowRight');await key('ArrowLeft')}
  // Soft break changes turn and makes placement mandatory.
  await page.locator('#pool-power').fill('5');
  await action('shoot');
  await wait(()=>tour.game.pool.sim.inHand);
  assert.equal((await inspect()).player,1);
  await capture('place');
  await action('shoot');
  assert.equal(await page.evaluate(()=>tour.game.pool.sim.inHand),false);
  await action('racks');await action('pair');
  await action('shoot');
  await wait(()=>tour.game.pool.sim.shots===1&&!tour.game.pool.sim.rolling);
  console.log(tag,await inspect());assert((await inspect()).remaining<15);
  await capture('after-break');
  await action('leave');
  await wait(()=>tour.view()==='game'&&tour.game.interior?.id===1);
  await capture('return');
  await select('#pool-near');await ready();
  assert.equal((await inspect()).shots,1);
  await key('Escape');await wait(()=>tour.view()==='game');
  await select('#tools [data-do=pause]');await select('#panel [data-do=activities]');
  await select('[data-outing=pool]');await ready();
  await action('leave');await wait(()=>tour.view()==='game');
  await select('#door');
  await wait(()=>tour.view()==='game'&&!tour.game.interior);
  assert(!await page.isVisible('#pool-near'));
  assert.deepEqual(errors,[]);
  console.log('PASS',tag,'four pots, personal best, computer opponent, two players, ball in hand, full break, pause, resume, leave')
}finally{await browser.close()}
