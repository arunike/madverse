// node tests/pool-opponent.mjs
import assert from 'node:assert/strict'
import { PoolGame } from '../src/pool-sim.js'
import { planShot } from '../src/pool-opponent.js'

function layout(balls,suit='solids') {
  const game=new PoolGame(2)
  game.turn=1
  game.breaking=game.placing=false
  if(suit) game.groups=[suit==='solids'?'stripes':'solids',suit]
  for(const b of game.balls) b.pocketed=true
  for(const [id,x,z] of balls) Object.assign(game.balls[id],{x,z,pocketed:false})
  return game
}

// Fire through the public player controls and let the table resolve. The
// opponent must not lift the cue, change scores, play events or move balls.
const times=[]
function stroke(g,random=()=>.5) {
  const events=[]
  g.onEvent=e=>events.push(e)
  const before=JSON.stringify(g), start=performance.now()
  const {x,z,angle,power}=planShot(g,random)
  times.push(performance.now()-start)
  assert.equal(JSON.stringify(g),before)
  assert.equal(events.length,0)
  assert(Number.isFinite(angle)&&Number.isInteger(power)&&power>=4&&power<=100)
  if(g.inHand) {
    assert(g.canPlace(x,z))
    assert(g.place(x,z))
  } else assert.deepEqual([x,z],[g.balls[0].x,g.balls[0].z])
  assert(g.hit(Math.cos(angle),Math.sin(angle),power/100))
  assert.equal(planShot(g,random),null)
  g.step(30)
  assert(!g.rolling)
  return events
}

const both=[[0,0,.31],[1,-.41,-.15],[9,0,-.14],[8,.73,.10]]
for(const [balls,suit,id] of [
  [both,null,9], [both,'solids',1], [both,'stripes',9],
  [[[0,-.39,.29],[1,0,-.14],[8,.73,.1]],'solids',1], // 46° cut
  [[[0,-.5,.11],[8,.28,-.15],[14,-.74,.12]],'solids',8],
  [[[0,0,.27],[1,0,-.53],[8,.73,.1]],'solids',1]     // scratch risk
]) {
  const g=layout(balls,suit)
  const events=stroke(g)
  assert.equal(events.find(e=>e.type==='ball')?.other,id)
  assert(g.balls[id].pocketed&&!g.inHand&&!g.balls[0].pocketed)
  if(!suit) assert.deepEqual(g.groups,['solids','stripes'])
  if(id===8) {
    assert(g.finished&&g.winner===1)
    assert.equal(planShot(g),null)
  } else assert(!g.balls[8].pocketed)
}

const hand=layout([[0,0,.19],[1,-.6,.1],[9,.46,-.16],[8,.53,.26]],'stripes')
hand.turn=0
assert(hand.hit(0,-1,.42))
hand.step(10)
assert(hand.inHand&&hand.turn===1&&hand.balls[0].pocketed)
stroke(hand)
assert(hand.balls[9].pocketed&&!hand.inHand)

const wrong=layout([[0,0,.27],[1,-.36,.11],[9,0,-.14],[10,.61,-.32],[8,.79,.31]],'stripes')
wrong.turn=0
assert(wrong.hit(0,-1,.34))
wrong.step(10)
assert(wrong.inHand&&wrong.turn===1&&wrong.balls[9].pocketed)
stroke(wrong)
assert(wrong.balls[10].pocketed&&!wrong.inHand)

const frozen=layout([[0,-.57,-.44],[1,-.58,.554],[9,-.54,-.55],[8,.68,.06]])
assert(stroke(frozen).some(e=>e.type==='rail'))
assert(!frozen.inHand&&frozen.turn===0)
assert(Math.abs(frozen.balls[1].x+.58)>.04,'free the ball instead of pinning it')

const blocked=layout([[0,-.61,0],[1,.4,0],[9,-.19,0],[8,.86,.17]])
const events=stroke(blocked)
assert.equal(events[1].type,'rail')
assert.equal(events.find(e=>e.type==='ball')?.other,1)
assert(!blocked.inHand)

// Seeded matches check for stalemates, consistent aim error and valid placements.
const sample=layout(both,'stripes')
assert.notEqual(planShot(sample,()=>.3).angle,planShot(sample,()=>.7).angle)
let shots=0,pots=0,fouls=0
for(let i=1;i<=12;i++) {
  const g=new PoolGame(2)
  let seed=8743717*i
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  while(!g.finished&&g.shots<70) {
    const scored=stroke(g,rng).some(e=>e.type==='pocket'&&e.id)
    shots++
    if(g.inHand) fouls++
    else if(scored) pots++
  }
  assert(g.finished,'stalled rack '+i)
}
assert(pots>.15*shots&&pots<.85*shots&&fouls<.2*shots)
times.sort((a,b)=>a-b)
console.log({racks:12,shots,pots,fouls,p95ms:+times[Math.floor(times.length*.95)].toFixed(3)})
