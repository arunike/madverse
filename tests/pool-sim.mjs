// node tests/pool-sim.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { PoolGame, HALF_X, HALF_Z, HEAD, RADIUS, POCKETS, CUSHIONS } from '../src/pool-sim.js';

const D = 2*RADIUS;
const close = (a,b,eps=1e-8) => assert.ok(Math.abs(a-b) < eps, a+' vs '+b);
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

// Arrange the remaining balls of a late rack, then play every shot through
// the public API. In particular, no tests inject contact or pocket events.
function table(layout,options={}) {
  const g = new PoolGame(2);
  g.placing = g.breaking = false;
  for (const b of g.balls) b.pocketed = true;
  for (const [id,x,z] of layout) Object.assign(g.balls[id],{x,z,pocketed:false});
  return Object.assign(g,options);
}

function settle(g,dt=1/60) {
  let seconds = 0;
  while (g.rolling && seconds < 20) {
    g.step(dt);
    seconds += dt;
  }
  assert.equal(g.rolling,false,'shot must settle');
  for (const b of g.balls) {
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.z));
    assert.ok(Math.abs(b.x) < HALF_X+.05 && Math.abs(b.z) < HALF_Z+.05);
    assert.ok(!b.vx && !b.vz && !b.wx && !b.wy && !b.wz);
    if (b.pocketed) continue;
    for (const a of g.balls) if (a.id < b.id && !a.pocketed) {
      assert.ok(distance(a,b) >= D-1e-6,'overlap '+a.id+' and '+b.id);
    }
  }
  return seconds;
}

function shoot(g,dx,dz,power,dt) {
  const events = [];
  g.onEvent = e => events.push(e);
  assert.ok(g.hit(dx,dz,power));
  settle(g,dt);
  return events;
}

test('regulation ball size, rack geometry and optional head-string placement', () => {
  const g = new PoolGame();
  assert.equal(g.players,1);
  assert.ok(g.breaking && !g.inHand && !g.finished);
  assert.equal(HALF_X,1.13);
  assert.equal(HALF_Z,.585);
  assert.equal(RADIUS,.028575);
  assert.equal(CUSHIONS.length,6);
  assert.equal(POCKETS.length,6);
  assert.equal(g.balls.length,16);
  g.balls.forEach((b,i) => assert.equal(b.id,i));
  const [cue,one] = g.balls;
  assert.equal(cue.x,-HEAD);
  assert.equal(one.x,HEAD);
  assert.equal(g.balls[8].z,0);
  const back = g.balls.filter(b => b.x === Math.max(...g.balls.map(q => q.x))).sort((a,b) => a.z-b.z);
  assert.equal(back.length,5);
  assert.notEqual(back[0].id < 8,back[4].id < 8);
  settle(g);
  assert.ok(!g.place(-HEAD+.001,0));
  assert.ok(!g.place(-HALF_X,0));
  assert.ok(!g.canPlace(-HEAD,HALF_Z));
  assert.ok(!g.place(NaN,0));
  assert.ok(g.place(-.85,.42));
  assert.ok(g.place(-HEAD,0));
  assert.equal(g.shots,0);
});

test('the guide and rejected inputs leave the rack untouched', () => {
  const g = new PoolGame(2);
  const before = JSON.stringify(g.balls);
  assert.equal(g.preview(0,0),null);
  const h = g.preview(7,0);
  assert.equal(h.type,'ball');
  assert.equal(h.id,1);
  close(h.x,HEAD-D);
  close(h.dx,1);
  close(h.z,0);
  for (const args of [[0,0,1],[1,0,0],[1,0,-1],[NaN,0,.3],[1,0,Infinity]]) {
    assert.equal(g.hit(...args),false);
  }
  assert.equal(JSON.stringify(g.balls),before);
  assert.ok(g.hit(1,0,1));
  assert.ok(!g.hit(0,1,1) && !g.place(-.8,0) && !g.preview(1,0));
  const ids = g.balls.slice();
  g.step(.2);
  g.reset();
  assert.equal(g.shots,0);
  assert.equal(g.turn,0);
  assert.equal(g.players,2);
  assert.equal(JSON.stringify(g.balls),before);
  assert.ok(ids.every(b => g.balls[b.id] === b));
});

test('the full break scatters the rack and replays identically across frame rates', () => {
  const a = new PoolGame(2), b = new PoolGame(2);
  const events = shoot(a,1,0,1,1/144);
  assert.equal(events[0].type,'hit');
  assert.equal(events[1].other,1);
  assert.ok(events.some(e => e.type === 'pocket' && e.id));
  assert.ok(new Set(events.filter(e => e.type === 'rail' && e.id).map(e => e.id)).size >= 6);
  assert.ok(a.balls.filter(e => !e.pocketed && e.x < 0).length >= 4);
  assert.equal(a.inHand,false);
  assert.equal(a.turn,0);
  assert.deepEqual(a.groups,[null,null]);
  assert.deepEqual(shoot(b,4,0,1,1/24),events);
  assert.deepEqual(a.balls,b.balls);
  b.reset();
  assert.deepEqual(shoot(b,1,0,1,8),events);
  assert.deepEqual(a.balls,b.balls);
});

test('a dry legal break passes play, a soft break gives ball in hand', () => {
  const g = new PoolGame(2);
  shoot(g,1,0,.8);
  assert.equal(g.turn,1);
  assert.ok(!g.inHand && !g.breaking && !g.placing);
  assert.deepEqual(g.groups,[null,null]);
  g.reset();
  shoot(g,1,0,.4);
  assert.equal(g.turn,1);
  assert.match(g.message,/Soft break/);
  assert.ok(g.inHand && !g.breaking);
  assert.equal(g.hit(1,0,1),false);
  const b = g.balls[8];
  assert.ok(!g.place(b.x,b.z));
  assert.ok(!g.place(0,HALF_Z));
  assert.ok(g.place(.7,-.4));
  assert.ok(!g.inHand && g.place(0,0));
});

test('multiple banks by a single object ball still give a soft break', () => {
  const g = table([[0,-.2,0],[1,.2,.035],[8,.5,.41]],{breaking:true});
  const events = shoot(g,1,0,1);
  assert.ok(events.filter(e => e.type === 'rail' && e.id === 1).length > 4);
  assert.ok(g.inHand && g.turn === 1);
  assert.match(g.message,/Soft break/);
});

test('a nearly tangent full-speed strike narrower than one substep cannot tunnel', () => {
  const g = table([[0,0,0],[1,.06945,D-.000025],[8,-.36,-.41]]);
  const h = g.preview(1,0);
  assert.equal(h.id,1);
  close(distance(h,g.balls[1]),D);
  assert.ok(h.dz > .98 && h.tx > .98);
  const events = shoot(g,1,0,1,.29);
  assert.equal(events[1].type,'ball');
  assert.equal(events[1].other,1);
  assert.ok(g.balls[1].z > D);
});

test('sliding becomes natural rolling with the correct rotation and deceleration', () => {
  const g = table([[0,-.7,0],[8,.9,.1]]);
  g.hit(3,4,.28);
  const c = g.balls[0], speed = () => Math.hypot(c.vx,c.vz);
  close(c.wz,0);
  g.step(.02);
  assert.ok(c.wx > 0 && c.wz < 0 && c.vx+RADIUS*c.wz > 0);
  g.step(.16);
  close(c.wx*RADIUS,c.vz);
  close(c.wz*RADIUS,-c.vx);
  const start = speed();
  g.step(.2);
  assert.ok(speed() < start && speed() > start-.1);
});

test('all six drop locations match the guide and produce scratches', () => {
  POCKETS.forEach((p,id) => {
    const g = table([[0,0,0],[8,-.53,0]]);
    const h = g.preview(p.x,p.z);
    assert.equal(h.type,'pocket');
    assert.equal(h.id,id);
    close(distance(h,p),p.r);
    const events = shoot(g,p.x,p.z,.85);
    assert.equal(events[1].pocket,id);
    assert.equal(g.balls[0].pocket,id);
    close(distance(h,g.balls[0]),0);
    assert.ok(g.inHand && g.turn === 1);
    assert.match(g.message,/Scratch/);
    assert.ok(g.place(0,0));
    assert.equal(g.balls[0].pocket,-1);
  });
});

test('a side-pocket jaw can reject a ball or tip it in', () => {
  for (const [x,drops] of [[.05,false],[.044,true]]) {
    const g = table([[0,x,0],[8,-.5,0]]);
    const h = g.preview(0,1);
    assert.equal(h.type,'rail');
    assert.ok(h.dx < -.8);
    const events = shoot(g,0,1,.38);
    assert.equal(events[1].type,'rail');
    assert.equal(events.some(e => e.type === 'pocket'),drops);
  }
});

test('rails count only after first object contact', () => {
  const g = table([[0,.95,0],[1,.68,0],[8,.2,-.1]]);
  const h = g.preview(1,0);
  close(h.x,HALF_X-RADIUS);
  close(h.dx,-1);
  const events = shoot(g,1,0,.35);
  assert.deepEqual(events.map(e => e.type),['hit','rail','ball']);
  assert.match(g.message,/No rail/);
  assert.ok(g.inHand && g.turn === 1);

  const legal = table([[0,-.4,0],[1,-.21,0],[8,.2,-.1]]);
  shoot(legal,1,0,.38);
  assert.ok(!legal.inHand && legal.turn === 1);
  assert.deepEqual(legal.groups,[null,null]);
});

test('a clean open-table pot assigns suits, keeps the turn and advances to the eight', () => {
  for (const id of [1,9]) {
    const other = id === 1 ? 9 : 1;
    const g = table([[0,0,-.29],[id,0,.25],[other,-.4,.3],[8,.2,-.1]]);
    shoot(g,0,1,.32);
    assert.deepEqual(g.groups,id === 1 ? ['solids','stripes'] : ['stripes','solids']);
    assert.equal(g.turn,0);
    assert.equal(g.target,'8');
    assert.ok(!g.placing);
  }
});

test('a legal combination keeps the turn only if an own ball drops', () => {
  for (const [power,extra] of [[.36,false],[.48,true]]) {
    const g = table([[0,0,-.45],[1,0,.25],[9,0,.36],[8,.3,0]],{groups:['solids','stripes']});
    shoot(g,0,1,power);
    assert.ok(g.balls[9].pocketed && !g.inHand);
    assert.equal(g.balls[1].pocketed,extra);
    assert.equal(g.turn,extra ? 0 : 1);
  }
});

test('a foul cannot claim a suit and wrongly contacted balls stay down', () => {
  const setup = [[0,0,-.29],[1,0,.25],[9,-.4,.3],[8,.2,-.1]];
  const scratch = table(setup);
  shoot(scratch,0,1,.48);
  assert.ok(scratch.inHand && scratch.balls[1].pocketed);
  assert.deepEqual(scratch.groups,[null,null]);

  const wrong = table(setup,{groups:['stripes','solids']});
  shoot(wrong,0,1,.32);
  assert.match(wrong.message,/Wrong first/);
  assert.ok(wrong.turn === 1 && wrong.inHand && wrong.balls[1].pocketed);

  const black = table([[0,-.4,0],[8,-.21,0],[1,.2,-.1]]);
  shoot(black,1,0,.38);
  assert.match(black.message,/Wrong first/);
  assert.ok(black.inHand && !black.finished);

  const miss = table(setup,{players:1});
  shoot(miss,-1,0,.08);
  assert.match(miss.message,/Missed/);
  assert.ok(miss.turn === 0 && miss.inHand && !miss.finished);
});

test('a break eight is spotted past an occupied foot spot, including on a scratch', () => {
  for (const [power,foul] of [[.33,false],[.48,true]]) {
    const g = table([[0,0,-.29],[8,0,.25],[1,HEAD,0],[9,-.4,.3]],{breaking:true});
    const events = shoot(g,0,1,power);
    assert.ok(events.some(e => e.type === 'pocket' && e.id === 8));
    assert.ok(!g.finished && !g.balls[8].pocketed);
    close(g.balls[8].x,HEAD+D,.001);
    assert.equal(g.turn,Number(foul));
    assert.equal(g.inHand,foul);
    assert.deepEqual(g.groups,[null,null]);
  }
});

test('eight-ball win, scratch loss, early loss and last-ball combination', () => {
  const layout = [[0,0,-.29],[8,0,.25],[9,-.4,.3]];
  for (const [power,winner] of [[.32,1],[.48,0]]) {
    const g = table(layout,{groups:['stripes','solids'],turn:1});
    shoot(g,0,1,power);
    assert.ok(g.finished && !g.inHand && !g.hit(1,0,.5) && !g.place(0,0));
    assert.equal(g.winner,winner);
  }
  const solo = table(layout,{players:1});
  shoot(solo,0,1,.32);
  assert.equal(solo.winner,-1);
  assert.match(solo.message,/Early 8/);
  const combo = table([[0,0,-.45],[1,0,.25],[8,0,.36],[9,.3,0]],{groups:['solids','stripes']});
  shoot(combo,0,1,.48);
  assert.ok(combo.balls[1].pocketed && combo.balls[8].pocketed);
  assert.equal(combo.winner,1);
});

test('oblique breaks remain bounded and agree with the guide', () => {
  const energy = g => g.balls.reduce((total,b) =>
    total + b.vx**2 + b.vz**2 + .4*RADIUS**2*(b.wx**2+b.wy**2+b.wz**2),0);
  for (const z of [-.42,-.1,.23,.53]) {
    for (const cut of [-.04,0,.03]) {
      const g = new PoolGame();
      assert.ok(g.place(-.78,z));
      const dx = HEAD+.78, dz = cut-z;
      const guide = g.preview(dx,dz);
      let first;
      g.onEvent = e => { if (e.type === 'ball' && !first) first = e.other; };
      g.hit(dx,dz,1);
      const initial = energy(g);
      for (let i = 0; i < 75 && g.rolling; i++) {
        g.step(i%2 ? 1/48 : 1/71);
        assert.ok(energy(g) <= initial+1e-9);
      }
      assert.equal(first,guide.id);
      settle(g,.15);
    }
  }
});

test('the solo drill clears in four gentle shots with no break or special rules', () => {
  const g = new PoolGame(1,true);
  assert.ok(g.quick && !g.breaking && !g.placing);
  const ids = [1,2,3,8];
  assert.deepEqual(g.balls.filter(b => !b.pocketed).map(b => b.id),[0,...ids]);
  for (const id of ids) {
    const b = g.balls[id], cue = g.balls[0];
    const dx = b.x-cue.x, dz = b.z-cue.z;
    assert.equal(g.preview(dx,dz).id,id);
    shoot(g,dx,dz,.38);
    assert.ok(b.pocketed && !g.inHand);
  }
  assert.ok(g.finished && g.winner === 0 && g.shots === 4);
  g.reset();
  assert.ok(g.quick && g.shots === 0 && !g.finished);
  g.reset(2,true);
  assert.ok(g.players === 2 && g.breaking && !g.quick);
  assert.ok(g.balls.every(b => !b.pocketed));
});
