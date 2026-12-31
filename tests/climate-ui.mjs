// Season, weather, time of day and the Madison clock through the controls.
import {launch} from './screen.mjs';
import assert from 'node:assert/strict';
const base=new URL(process.env.URL||'http://127.0.0.1:5174/');
process.env.URL=new URL('?start=terrace&mode=walk&quality=performance&rt=off&season=winter&weather=snow&light=night',base).href;
const IDS=['season','weather','sunlight'];
async function verify(mobile){
  const {browser,page,start,errors,shot,click}=await launch(mobile?390:1000,mobile?760:620,mobile);
  let online=true;
  // The check never depends on today's sky or on the network.
  await page.route('https://api.open-meteo.com/**',route=>online?route.fulfill({json:{current:
    {weather_code:61,cloud_cover:100,temperature_2m:41,snow_depth:0,visibility:8000}}}):route.abort());
  const values=()=>page.evaluate(ids=>ids.map(id=>document.getElementById(id).value),IDS);
  const pick=async(id,value)=>{
    await page.selectOption('#'+id,value);
    await page.waitForFunction(id=>!document.getElementById(id).disabled,id,{timeout:60000});
    assert.equal(await page.locator('#sunlight-status').textContent(),'')
  };
  const clock=()=>page.locator('#clock').textContent();
  const saved=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('mendota.v1'));return [s.season,s.weather,s.time]});
  const settings=async()=>{await click('#tools [data-do=pause]');await click('#panel [data-do=options]')};
  try{
    await start();
    assert.match(await clock(),/^\d{1,2}:\d\d [AP]M in Madison$/);
    // The clock sits clear of the map and the buttons.
    const covered=await page.evaluate(()=>{
      const range=document.createRange();range.selectNodeContents(document.querySelector('#clock'));
      const a=range.getBoundingClientRect();
      return ['#map-thumb','#tools'].filter(id=>{
        const b=document.querySelector(id).getBoundingClientRect();
        return b.width&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
      })
    });
    assert.deepEqual(covered,[]);
    await shot('climate-winter-night');
    await settings();
    assert.deepEqual(await values(),['winter','snow','night']);
    const bounds=await page.locator('#panel').evaluate(e=>[e.clientWidth,e.scrollWidth]);
    assert.ok(bounds[1]<=bounds[0]+1,'Settings scroll sideways');
    for(const id of IDS)await pick(id,'auto');
    await page.waitForFunction(()=>document.querySelector('#climate-note').textContent.includes('rain, 41°F'),null,{timeout:20000});
    assert.deepEqual(await saved(),['auto','auto','auto']);
    assert.match(await clock(),/rain, 41°F$/);
    await pick('season','summer');await pick('weather','clear');await pick('sunlight','noon');
    assert.match(await clock(),/ in Madison$/);
    await click('#panel .primary[data-do=close]');await click('#panel [data-do=resume]');
    await shot('climate-summer-noon');
    assert.deepEqual(errors,[]);
    // A first visit follows Madison.
  await page.evaluate(()=>localStorage.clear());
  await page.goto(base.href,{waitUntil:'load',timeout:60000});
  await page.waitForSelector('#where svg');
  await click('#tools [data-do=options]');
  assert.deepEqual(await values(),['auto','auto','auto']);
  await pick('season','summer');await pick('sunlight','noon');
  // Saved choices return, and a lost connection says so without a failure.
    online=false;
    await page.goto(new URL('?weather=auto',base).href,{waitUntil:'load',timeout:60000});
    await page.waitForSelector('#where svg');
    await click('#tools [data-do=options]');
    assert.deepEqual(await values(),['summer','auto','noon']);
    await page.waitForFunction(()=>document.querySelector('#climate-note').textContent.includes('isn’t available'),null,{timeout:20000});
    console.log('Verified season, weather, time and clock',mobile?'on a phone':'on a desktop')
  }finally{await browser.close()}
}
for(const mobile of [false,true])await verify(mobile);
