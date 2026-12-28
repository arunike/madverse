import {launch} from './screen.mjs'
import assert from 'node:assert/strict'
const phone=process.env.MOBILE==='1'
const link=new URL(process.env.URL||'http://127.0.0.1:5174/')
link.search='?race=terrace&quality=performance&rt=off'
process.env.URL=link.href
const {browser,page,shot,errors,key}=await launch(phone?390:1080,phone?844:635,phone)
const select=q=>phone?page.tap(q):page.click(q)
const wait=fn=>page.waitForFunction(fn,null,{timeout:160000})
const snap=async name=>{if(process.env.CAPTURE)await shot(name)};
const sample=()=>page.evaluate(()=>[tour.state.x,tour.state.z,tour.game.regatta.elapsed]);
// Drive the real player and race clock without waiting for a full GPU frame
// between physics ticks. Never move the boat or assign crossing times here.
const finish=async ()=>{
  const stats=await page.evaluate(()=>{
    const {game,player:p,state:s,race}=tour;
    const run=game.regatta,dt=.12;
    let step=0;
    while(!run.finished&&step++<3000){
      const g=run.next;
      const heading=Math.atan2(g.x+5*g.u-s.x,s.z-g.z-5*g.v)*180/Math.PI;
      const err=(heading-s.yaw+900)%360-180;
      p.keys.clear();
      if(!p.sail.engaged)p.keys.add('KeyW');
      if(Math.abs(err)>5)p.keys.add(err<0?'KeyA':'KeyD');
      p.tick(dt);race.tick(dt);
      if(run.invalid||game.regatta!==run)throw Error('Unexpected exit at gate '+(run.index+1));
    }
    p.keys.clear();
    const key='madverse.regatta.v1.'+run.course.id;
    return {id:run.course.id,time:run.elapsed,splits:run.splits,finished:run.finished,
      record:JSON.parse(localStorage.getItem(key)),view:tour.view(),error:game.renderer.getContext().getError()}
  });
  console.log(stats.id,stats.time,stats.splits.length);
  assert(stats.finished);
  assert.equal(stats.view,'pause');
  assert.equal(stats.error,0);
  assert.equal(stats.time,stats.splits.at(-1));
  assert.deepEqual(stats.record,stats.splits);
  assert.equal(await page.locator('.race-sheet li').count(),stats.splits.length);
  assert.equal(await page.isVisible('#panel[data-name=regatta]'),true);
  await snap(stats.id+'-finish');
  await key('Escape');
  await wait(()=>tour.view()==='game'&&tour.game.regatta.finished);
  await select('#race-status');
  await wait(()=>tour.view()==='pause');
};
try{
  page.setDefaultTimeout(100000)
  if(phone){
    await select('#title [data-do=activities]')
    await select('[data-outing=sprint]')
  }else await select('#play')
  await wait(()=>window.tour?.game?.regatta&&tour.view()==='game')
  console.log('Ready',await sample())
  await snap('start')
  await select('#race-status')
  await snap('options')
  await select('#panel [data-do=dismiss].primary')
  if(phone)await select('[data-sail=go]')
  else await key('w')
  await wait(()=>tour.game.regatta.elapsed>2.5)
  await snap('going')
  console.log('Started',await sample())
  await key('Escape')
  const before=await sample()
  await page.waitForTimeout(500)
  assert.deepEqual(before,await sample())
  await select('[data-do=resume]')
  await wait(()=>tour.player.forward>.1)
  await key('m')
  await snap('chart')
  await key('Escape')
  console.log('After map',await sample())
  await key('p');const still=await sample()
  await page.waitForTimeout(200)
  assert.deepEqual(still,await sample())
  await key('p')
  await wait(()=>tour.player.forward>.1)
  await finish()
  await select('[data-do=race-retry]')
  await wait(()=>tour.game.regatta?.index===0&&tour.view()==='game')
  assert.equal((await sample())[2],0)
  await select('#race-status')
  assert.match(await page.locator('.race-score').textContent(),/Best /)
  await select('[data-do=race-other]')
  await wait(()=>tour.game.regatta?.course.id==='reach'&&tour.view()==='game')
  await snap('reach')
  await finish()
  const position=await sample()
  await select('[data-do=race-leave]')
  await wait(()=>tour.view()==='game'&&!tour.game.regatta&&!tour.game.regattaMarks)
  assert.equal(await page.isVisible('#race-status'),false)
  assert.deepEqual(await page.evaluate(()=>[tour.state.mode,tour.state.x,tour.state.z,tour.atlas.regatta]),
    ['sail',position[0],position[1],null])
  assert.deepEqual(errors,[])
  console.log('Passed both courses. Mobile',phone)
}catch(error){
  await snap('error').catch(()=>{})
  console.log(await sample().catch(()=>{}))
  throw error
}finally{await browser.close()}
