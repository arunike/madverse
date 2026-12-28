// Run against the game's local Vite dev server. This injects only a canvas
// and exercises the real simulation and index-independent WebGL view.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const origin=new URL(process.env.URL||'http://127.0.0.1:5174/').origin
const browser=await chromium.launch({
  executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-background-networking']
})
const errors=[]
try {
  const page=await browser.newPage({viewport:{width:940,height:810}})
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|WebGL: INVALID/.test(m.text())) errors.push(m.text())})
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin) return route.abort()
    if(url.pathname==='/__check.html') return route.fulfill({
      contentType:'text/html',body:'<!DOCTYPE html><style>canvas{position:absolute;left:24px;top:31px;width:860px;height:469px}</style><canvas></canvas>'
    })
    return route.continue()
  })
  await page.goto(origin+'/__check.html')
  const results=await page.evaluate(async()=>{
    const {PoolView}=await import('/src/pool-view.js')
    const {PoolGame,POCKETS,HEAD}=await import('/src/pool-sim.js')
    const assert=(test,reason)=>{if(!test) throw new Error(reason)}
    const canvas=document.querySelector('canvas')
    const sim=new PoolGame()
    const view=new PoolView(canvas)
    const gl=view.renderer.getContext()
    const report={aiming:0,rolling:0,drops:0}
    const draw=(opts={})=>{
      const o={dt:1/60,dx:1,dz:0,power:.78,aim:true,...opts}
      o.preview=sim.preview(o.dx,o.dz)
      view.render(sim,o)
    }
    function fit(width,height) {
      Object.assign(canvas.style,{width:width+'px',height:height+'px'})
      view.resize()
      draw()
      const portrait=height>width
      assert(view.portrait===portrait,'orientation')
      const center=view.screen(0,0),right=view.point(center.x+22,center.y)
      const up=view.point(center.x,center.y-22)
      assert((portrait?right.z:right.x)>0&& (portrait?up.x:-up.z)>0,'keyboard directions')
      for(const {x,z} of [...POCKETS,{x:-HEAD,z:0},{x:1.307,z:.735}]) {
        const a=view.screen(x,z),b=view.point(a.x,a.y)
        assert(a.x>24&&a.x<24+width&&a.y>31&&a.y<31+height,'table fits')
        assert(Math.hypot(b.x-x,b.z-z)<1e-8,'screen/point inverse')
      }
      const pixel=(x,z)=>{
        const p=view.screen(x,z)
        const out=new Uint8Array(4)
        gl.readPixels(Math.floor((p.x-24)*canvas.width/width),Math.floor((31+height-p.y)*canvas.height/height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,out)
        return out
      }
      const cue=pixel(-HEAD,0),felt=pixel(0,.25),hole=pixel(POCKETS[0].x,POCKETS[0].z)
      assert(Math.min(...cue)>130,'projected white cue')
      assert(felt[1]>felt[0]+45&&felt[2]>felt[0]+45,'teal felt')
      assert(Math.max(...hole.slice(0,3))<65,'dark pocket')
      report.aiming=view.renderer.info.render.calls
      assert(report.aiming<=6,'draw budget')
      assert(!gl.getError(),'resize GL')
    }
    fit(862,471)
    fit(350,649)
    fit(565,319)
    const before=JSON.stringify(sim.balls)
    draw({placing:{x:-.7,z:.27,valid:true}})
    draw({placing:{x:HEAD,z:0,valid:false}})
    draw({dx:-.2,dz:.98})
    assert(JSON.stringify(sim.balls)===before,'render cannot move balls')
    const meshes=view.scene.children.filter(m=>m.isInstancedMesh)
    const count=()=>Math.max(...meshes.map(m=>m.count))
    assert(count()===16,'one batch holds entire rack')
    draw()
    const batch=meshes.find(m=>m.count===16)
    const firstPose=batch.instanceMatrix.array.slice(0,12)
    assert(sim.hit(1,0,1),'break')
    sim.step(.05)
    draw({dt:.05})
    assert(firstPose.some((v,i)=>Math.abs(v-batch.instanceMatrix.array[i])>.01),'rolling rotation changes')
    assert(view.animating,'cue follows through')
    for(let i=0;i<4;i++) {sim.step(.075); draw({dt:.075})}
    assert(!view.animating,'cue strike settles')
    report.rolling=view.renderer.info.render.calls
    assert(report.rolling<=3,'rolling draws')
    assert(sim.balls.slice(1).some(b=>b.vx||b.vz),'break reaches the rack')
    sim.reset(1,true)
    draw()
    assert(count()===5,'practice rack')
    for(const id of [1,2,3,8]) {
      const c=sim.balls[0],b=sim.balls[id],dx=b.x-c.x,dz=b.z-c.z
      draw({dx,dz})
      assert(sim.hit(dx,dz,.38),'practice hit')
      let dropping=false
      for(let n=0;n<250&&sim.rolling;n++) {
        sim.step(1/15)
        draw({aim:false,dt:1/15})
        if(b.pocketed && view.animating) dropping=true
      }
      assert(b.pocketed,'practice pot '+id)
      if(dropping) report.drops++
      for(let n=0;n<6;n++) draw({aim:false,dt:1/15})
      assert(!view.animating,'settled after pot')
    }
    assert(count()===1&&sim.finished&&report.drops===4,'practice finish')
    // A real scratch can finish a turn immediately. Verify the pending cue
    // and a simultaneous scratch fall end in precisely one visible cue.
    sim.reset(1,true)
    draw()
    const c=sim.balls[0],p=POCKETS[1]
    sim.hit(p.x-c.x,p.z-c.z,.45)
    for(let n=0;n<120&&sim.rolling;n++) sim.step(1/60)
    assert(sim.inHand && c.pocket===1,'scratch')
    const pending={x:-.34,z:.05,valid:true}
    draw({placing:pending})
    assert(view.animating,'scratch falls')
    for(let n=0;n<7;n++) draw({placing:pending,dt:.08})
    assert(!view.animating&&count()===5,'scratch settles')
    assert(sim.place(pending.x,pending.z),'replace')
    draw({dx:.86,dz:-.34})
    assert(count()===5,'replacement cue')
    assert(!gl.getError(),'simulation GL')
    report.gpu={...view.renderer.info.memory}
    view.dispose()
    view.dispose()
    assert(!view.renderer.info.memory.textures&&!view.renderer.info.memory.geometries,'GPU resource cleanup')
    const again=new PoolView(canvas)
    again.render(sim)
    assert(!gl.getError(),'canvas reused')
    again.dispose()
    return report
  })
  assert.deepEqual(errors,[])
  console.log(results)
} finally {
  await browser.close()
}
