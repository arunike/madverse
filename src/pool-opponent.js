import { PoolGame, HEAD, HALF_X, HALF_Z, RADIUS, POCKETS } from './pool-sim.js'

const diameter=2*RADIUS
const angleTo=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x)
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)

// Choose once, before the stroke. A separate copy lets us use the same
// preview as a player from a proposed placement or from an object's centre.
// No future frames, collision overrides or hidden corrections during play.
export function planShot(sim,random=Math.random) {
  if(sim.rolling||sim.finished) return null
  const cue=sim.balls[0], suit=sim.target
  const error=()=>random()+random()-1
  if(sim.breaking&&!sim.inHand) return {
    x:cue.x,z:cue.z,angle:Math.atan2(-cue.z,HEAD-cue.x)+.0016*error(),power:Math.round(98+2*error())
  }
  const legal=sim.balls.filter(b=>b.id && !b.pocketed && (suit==='8' ? b.id===8 :
    b.id!==8 && (suit==='open'||(b.id<8?'solids':'stripes')===suit)))
  if(!legal.length) return null
  const copy=new PoolGame()
  for(const b of sim.balls) if(b.id) Object.assign(copy.balls[b.id],b)
  function trace(from,angle,skip) {
    const start=copy.balls[0]
    start.x=from.x; start.z=from.z
    if(skip) copy.balls[skip].pocketed=true
    const hit=copy.preview(Math.cos(angle),Math.sin(angle))
    if(skip) copy.balls[skip].pocketed=false
    return hit
  }

  let best
  function offer(from,ball,angle,path) {
    let h=trace(from,angle)
    if(h?.type!=='ball'||h.id!==ball.id) return
    const approach=distance(from,h)
    let cut=Math.cos(angle-Math.atan2(h.dz,h.dx))
    if(path) {
      cut=path.x*Math.cos(angle)+path.z*Math.sin(angle)
      if(cut<.45||approach<.001) return
      // A grazing strike throws the object ball slightly off the line of
      // centres. Move the ghost contact a few mm to compensate.
      const drift=path.x*h.dz-path.z*h.dx
      angle+=drift*diameter*cut/approach
      h=trace(from,angle)
      if(h?.type!=='ball'||h.id!==ball.id) return
    }
    const out=trace(ball,Math.atan2(h.dz,h.dx),ball.id)
    const pot=out?.type==='pocket'
    if(!out||(path&&!pot)) return
    const run=distance(ball,out)
    cut=Math.max(.43,cut)
    // Prefer short, square, unobstructed shots. Without a pot, try to
    // send our own ball to the nearest cushion and avoid disturbing the 8.
    let cost=pot ? run*.59+approach*(.31+run)+1.8*(1-cut) : 5+run+.52*approach+1.4*(1-cut)
    if(out.type==='ball') cost+=out.id===8 ? 6 : 2
    // A ball frozen to the cushion needs a glancing blow to free it.
    if(out.type==='rail'&&run<.10) cost+=1.4*(1-Math.abs(h.dx*out.dz-h.dz*out.dx))
    // Allow a little extra roll beyond the pocket. Estimate the pace
    // needed to cover both legs, then invert the cue's stroke curve.
    const impact=(run+.31)/(1.25*cut*cut)
    const speed=Math.sqrt(Math.min(impact+4.1*approach,(impact+.41*approach)/.56))
    const power=100*(Math.sqrt(.32**2+4*.68*speed/6.7)-.32)/(2*.68)
    // Estimate the follow after first contact to steer clear of scratches.
    const x=h.tx+.29*Math.cos(angle), z=h.tz+.29*Math.sin(angle)
    const follow=trace(h,Math.atan2(z,x),ball.id)
    if(follow?.type==='pocket' && distance(h,follow)<(x*x+z*z)*(power/25)**2+.04) cost+=6
    cost+=.22*random()
    if(!best||cost<best.cost) best={from,angle,power,cost,id:ball.id}
    return pot
  }

  // Line up the object ball with a pocket mouth, then aim one diameter
  // behind it. The preview checks the real cushion jaws and intervening balls.
  for(const ball of legal) for(const pocket of POCKETS) {
    let dx=pocket.x-ball.x,dz=pocket.z-ball.z
    if(pocket.x) {
      dx=Math.abs(dx)<.056 && Math.abs(dz)>.1 ? 0 : dx-.026*Math.sign(pocket.x)
      dz=Math.abs(dz)<.056 && Math.abs(dx)>.1 ? 0 : dz-.026*Math.sign(pocket.z)
    }
    const d=Math.hypot(dx,dz)
    if(!d) continue
    const path={x:dx/d,z:dz/d}
    const ghost={x:ball.x-path.x*diameter,z:ball.z-path.z*diameter}
    if(!sim.inHand) offer(cue,ball,angleTo(cue,ghost),path)
    else for(const back of [.30,.15,.07]) {
      const from={x:ghost.x-path.x*back,z:ghost.z-path.z*back}
      if(!sim.canPlace(from.x,from.z)) continue
      if(offer(from,ball,angleTo(from,ball),path)) break
    }
  }

  if(!best||best.cost>=4) for(const ball of legal) {
    if(sim.inHand) {
      for(let j=0;j<8;j++) {
        const from={x:ball.x+.16*Math.cos(j*Math.PI/4),z:ball.z+.16*Math.sin(j*Math.PI/4)}
        if(sim.canPlace(from.x,from.z)) offer(from,ball,angleTo(from,ball))
      }
    } else {
      const a=angleTo(cue,ball), half=Math.asin(Math.min(1,diameter/distance(cue,ball)))
      for(const offset of [0,-.57,.57,-.84,.84,-.96,.96]) offer(cue,ball,a+half*offset)
    }
  }

  // Snookered: mirror a legal target across the rails and check the actual
  // rebound direction. A kick is less reliable than a direct safety.
  if(!best&&!sim.inHand) for(const b of legal) for(const side of [-1,1]) {
    const along={x:b.x,z:side*2*(HALF_Z-RADIUS)-b.z}
    const across={x:side*2*(HALF_X-RADIUS)-b.x,z:b.z}
    for(const mirror of [along,across]) for(const delta of [0,-.03,.03,-.06,.06,-.09,.09,-.12,.12]) {
      const angle=angleTo(cue,mirror)+delta, rail=trace(cue,angle)
      if(rail?.type!=='rail') continue
      // A rolling cue retains more tangential spin than normal spin as
      // it comes off a cushion. Allow for that change of heading.
      const end=Math.abs(rail.x)>HALF_X-RADIUS-.001
      const x=rail.dx+.42*Math.cos(angle)*(end ? .18 : 1)
      const z=rail.dz+.42*Math.sin(angle)*(end ? 1 : .18)
      const hit=trace(rail,Math.atan2(z,x))
      if(hit?.type!=='ball'||hit.id!==b.id) continue
      const cost=distance(cue,rail)+distance(rail,hit)+8*Math.abs((b.x-rail.x)*z-(b.z-rail.z)*x)
      if(!best||cost<best.cost) best={from:cue,angle,power:43+4*cost,cost}
    }
  }

  if(!best) {
    // Even if every target is buried, 16 well-separated spots guarantee a
    // legal placement among at most 15 balls. Try to free the nearest one.
    let from=cue
    if(sim.inHand) for(let j=0;j<16;j++) {
      from={x:-1+.13*(j%4),z:-.3+.2*Math.floor(j/4)}
      if(sim.canPlace(from.x,from.z)) break
    }
    legal.sort((a,b)=>distance(from,a)-distance(from,b))
    best={from,angle:angleTo(from,legal[0]),power:31}
  }

  const {from,power,id}=best
  let angle=best.angle+error()*(id ? .014 : .002)
  if(id) {
    const first=trace(from,angle)
    if(first?.type!=='ball'||first.id!==id) angle=best.angle
  }
  return {x:from.x,z:from.z,angle,power:Math.round(Math.max(4,Math.min(100,power+2*error())))}
}
