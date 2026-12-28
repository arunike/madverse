// Metres on the bed of the table. +x points towards the rack, +z down the
// table in a plan view. Angular velocities use the right-hand rule, +y up.
export const HALF_X = 1.13, HALF_Z = .585, RADIUS = .028575, HEAD = HALF_X / 2;
export const CORNER = .086, SIDE = .068;
export const POCKETS = [-1, 1].flatMap(z => [-1, 0, 1].map(x => ({
  x: x * (HALF_X + .017), z: z * (HALF_Z + (x ? .017 : .036)), r: x ? .058 : .062
})));

// Six separate rubber cushions. Each polyline starts and ends behind a jaw.
// The collision solver and shot guide follow these same finite edges.
export const CUSHIONS = [];
for (const z of [-1, 1]) {
  for (const x of [-1, 1]) {
    CUSHIONS.push([
      {x: x * (SIDE - .012), z: z * (HALF_Z + .055)},
      {x: x * SIDE, z: z * HALF_Z},
      {x: x * (HALF_X - CORNER), z: z * HALF_Z},
      {x: x * (HALF_X - CORNER + .065), z: z * (HALF_Z + .050)}
    ]);
  }
}
for (const x of [-1, 1]) {
  CUSHIONS.push([
    {x: x * (HALF_X + .050), z: -HALF_Z + CORNER - .065},
    {x: x * HALF_X, z: -HALF_Z + CORNER},
    {x: x * HALF_X, z: HALF_Z - CORNER},
    {x: x * (HALF_X + .050), z: HALF_Z - CORNER + .065}
  ]);
}

const DIAMETER = RADIUS * 2, HZ = 240;
const SLIDE = 2.05, ROLL = .205; // cloth deceleration, m/s²
const BALL_BOUNCE = .955, RAIL_BOUNCE = .825, BALL_FRICTION = .044;
const RACK = [1, 10, 4, 2, 8, 11, 14, 6, 13, 3, 7, 15, 9, 5, 12];
const edges = [], tips = CUSHIONS.flat();
for (const cushion of CUSHIONS) {
  for (let i = 1; i < cushion.length; i++) {
    const {x,z} = cushion[i-1], dx = cushion[i].x-x, dz = cushion[i].z-z;
    const length = Math.hypot(dx,dz);
    edges.push({x,z,length,tx:dx/length,tz:dz/length});
  }
}

function rest(b) {
  b.vx = b.vz = b.wx = b.wy = b.wz = 0;
}
function put(b,x,z) {
  b.x = x; b.z = z;
  b.pocketed = false;
  b.pocket = -1;
  rest(b);
}
function rack(balls) {
  put(balls[0],-HEAD,0);
  // A tight hand rack. Micrometre-scale spacing and small repeatable offsets
  // prevent a perfectly mirrored break without adding any random impulses.
  const spacing = DIAMETER + .000016;
  let i = 0;
  for (let row = 0; row < 5; row++) {
    for (let j = 0; j <= row; j++) {
      const id = RACK[i++];
      const offset = id === 1 || id === 8 ? 0 : (id*7%13-6)*1e-6;
      put(balls[id],HEAD+row*spacing*Math.sqrt(.75),(j-row/2)*spacing+offset);
    }
  }
}

// Four straight-in opportunities at a gentle stroke, 1 → 2 → 3 → 8.
// The same physics and foul rules apply, and any order of the solids is legal.
function drill(balls) {
  for (const b of balls) b.pocketed = true;
  put(balls[0],-.16,.055);
  put(balls[1],.46736,-.26036);
  put(balls[2],.187,.333);
  put(balls[3],-.799,-.302);
  put(balls[8],-1.046,.208);
}

// Impact time of a moving point with a circle in relative coordinates.
// Rationalizing the near root avoids cancellation in an almost touching rack.
function circleTime(x,z,vx,vz,r,limit) {
  if (Math.abs(x) > r + Math.abs(vx)*limit || Math.abs(z) > r + Math.abs(vz)*limit) return Infinity;
  const approach = -x*vx-z*vz;
  if (approach <= 1e-11) return Infinity;
  const gap = x*x + z*z - r*r;
  if (gap <= 0) return 0;
  const disc = approach*approach - (vx*vx+vz*vz)*gap;
  return disc > 0 ? gap/(approach+Math.sqrt(disc)) : Infinity;
}

function record(h,t,type,a,b,id,nx,nz) {
  h.t = t; h.type = type; h.a = a; h.b = b; h.id = id;
  h.nx = nx; h.nz = nz;
}

function tracePair(h,a,b,vx,vz) {
  const x = a.x-b.x, z = a.z-b.z;
  vx -= b.vx; vz -= b.vz;
  const t = circleTime(x,z,vx,vz,DIAMETER,h.t);
  if (t > h.t) return;
  const dx = x+vx*t, dz = z+vz*t, d = Math.hypot(dx,dz);
  if (d) record(h,t,'ball',a,b,b.id,dx/d,dz/d);
}

function traceBed(h,b,vx,vz) {
  const {x,z} = b;
  if (Math.abs(x)+Math.abs(vx)*h.t < HALF_X-RADIUS &&
      Math.abs(z)+Math.abs(vz)*h.t < HALF_Z-RADIUS) return;

  // A finite segment swept by a ball is a capsule. Include its end caps
  // so an angled cut can glance off a rounded nose and rattle in the jaws.
  for (const e of edges) {
    const nx = -e.tz, nz = e.tx;
    const dist = (x-e.x)*nx + (z-e.z)*nz, rate = vx*nx + vz*nz;
    if (rate*dist >= 0 || Math.abs(rate) < 1e-9) continue;
    const side = Math.sign(dist);
    const t = Math.max(0,(side*RADIUS-dist)/rate);
    if (t > h.t) continue;
    const along = (x-e.x+vx*t)*e.tx + (z-e.z+vz*t)*e.tz;
    if (along >= 0 && along <= e.length) record(h,t,'rail',b,null,-1,side*nx,side*nz);
  }
  for (const e of tips) {
    const t = circleTime(x-e.x,z-e.z,vx,vz,RADIUS,h.t);
    if (t > h.t) continue;
    const dx = x-e.x+vx*t, dz = z-e.z+vz*t, d = Math.hypot(dx,dz);
    if (d) record(h,t,'rail',b,null,-1,dx/d,dz/d);
  }
  for (let i = 0; i < POCKETS.length; i++) {
    const p = POCKETS[i];
    const t = circleTime(x-p.x,z-p.z,vx,vz,p.r,h.t);
    if (t <= h.t) record(h,t,'pocket',b,null,i,0,0);
  }
}

// Tangential friction at a glancing impact transfers a little sidespin
// between balls. The moment of inertia of a solid sphere is 2/5 mR².
function impulse(h,vx,vz) {
  const {a,b,nx,nz} = h;
  if (b) { vx -= b.vx; vz -= b.vz; }
  const speed = -(vx*nx + vz*nz);
  const slip = vz*nx - vx*nz + RADIUS*(a.wy + (b ? b.wy : 0));
  const normal = speed * (b ? (1+BALL_BOUNCE)/2 : 1+RAIL_BOUNCE);
  const max = normal * (b ? BALL_FRICTION : .115);
  const tangent = Math.max(-max, Math.min(max,-slip/(b ? 7 : 3.5)));
  h.jx = normal*nx - tangent*nz;
  h.jz = normal*nz + tangent*nx;
  h.spin = 2.5*tangent/RADIUS;
  return speed;
}

function cloth(b,dt) {
  b.wy -= Math.sign(b.wy)*Math.min(Math.abs(b.wy),17*dt);
  if (!(b.vx || b.vz || b.wx || b.wz)) return false;
  // Velocity at the low point, including the spin retained through impact.
  // A sliding cue ball can pick up forward roll again after a straight hit.
  const sx = b.vx+RADIUS*b.wz, sz = b.vz-RADIUS*b.wx;
  const slip = Math.hypot(sx,sz);
  if (slip > 1e-10) {
    const drag = Math.min(SLIDE*dt,slip/3.5);
    const dx = (sx/slip)*drag, dz = (sz/slip)*drag;
    b.vx -= dx; b.vz -= dz;
    b.wx += 2.5*dz/RADIUS; b.wz -= 2.5*dx/RADIUS;
    dt -= drag/SLIDE;
    if (dt < 1e-12) return true;
  }
  const speed = Math.hypot(b.vx,b.vz);
  if (speed <= ROLL*dt) {
    b.vx = b.vz = b.wx = b.wz = 0;
    return false;
  }
  const scale = 1-ROLL*dt/speed;
  b.vx *= scale; b.vz *= scale;
  b.wx = b.vz/RADIUS; b.wz = -b.vx/RADIUS;
  return true;
}

function move(balls,dt) {
  for (const b of balls) {
    b.x += b.vx*dt;
    b.z += b.vz*dt;
  }
}

// A tight rack transmits an impact through several balls simultaneously.
// Single pair impulses instead send nearly all the energy to the two rear
// corners. For just the first 2.4 ms after cue contact, integrate elastic
// compression and damping with impulses accumulated for all pairs at once.
const CONTACT_TIME = .00024, WAVE_TIME = 10*CONTACT_TIME;
const STIFFNESS = .5*(Math.PI/CONTACT_TIME)**2;
const DAMPING = -Math.log(BALL_BOUNCE)/CONTACT_TIME;
function spread(balls,dt,sums) {
  const steps = Math.ceil(dt/.00001);
  const sub = dt/steps;
  for (let k = 0; k < steps; k++) {
    move(balls,sub);
    sums.fill(0);
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i+1; j < balls.length; j++) {
        const b = balls[j], x = a.x-b.x, z = a.z-b.z;
        const d2 = x*x+z*z;
        if (d2 >= DIAMETER*DIAMETER) continue;
        const d = Math.sqrt(d2), nx = x/d, nz = z/d;
        const vx = a.vx-b.vx, vz = a.vz-b.vz;
        const normal = sub*(STIFFNESS*(DIAMETER-d)-DAMPING*(nx*vx+nz*vz));
        if (normal <= 0) continue;
        const slip = vz*nx-vx*nz+RADIUS*(a.wy+b.wy);
        const max = BALL_FRICTION*normal;
        const tangent = Math.max(-max,Math.min(max,-slip/7));
        const jx = nx*normal-nz*tangent, jz = nz*normal+nx*tangent;
        sums[3*i] += jx; sums[3*j] -= jx;
        sums[3*i+1] += jz; sums[3*j+1] -= jz;
        sums[3*i+2] += tangent; sums[3*j+2] += tangent;
      }
    }
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      b.vx += sums[3*i]; b.vz += sums[3*i+1];
      b.wy += 2.5*sums[3*i+2]/RADIUS;
    }
  }
}

function group(id) {
  return id === 0 || id === 8 ? null : id < 8 ? 'solids' : 'stripes';
}
function legalFirst(target,id) {
  if (target === 'open') return id !== 8;
  if (target === '8') return id === 8;
  return group(id) === target;
}
function free(balls,id,x,z) {
  return balls.every(b => b.id === id || b.pocketed ||
    (x-b.x)**2+(z-b.z)**2 >= DIAMETER**2);
}
function spotEight(balls) {
  // Prefer the foot spot, then the long string towards the foot rail.
  for (const dir of [1,-1]) {
    for (let x = HEAD; Math.abs(x) <= HALF_X-RADIUS; x += dir*.001) {
      if (free(balls,8,x,0)) return put(balls[8],x,0);
    }
  }
}

// Solo clears both suits before playing the eight. In two-player games
// the first legally potted ball after the break assigns suits. No calls.
// `placing` allows repeated adjustments until the stroke. `inHand` means
// the cue is off the table and the next player has to place it first.
export class PoolGame {
  constructor(players = 1, quick = false) {
    this.balls = Array.from({length:16},(_,id) => ({id}));
    this.onEvent = null;
    this._contact = {};
    this._sums = new Float64Array(3*this.balls.length);
    this.reset(players,quick);
  }

  reset(players = this.players, quick = this.quick) {
    this.players = players === 2 ? 2 : 1;
    this.quick = this.players === 1 && !!quick;
    this.turn = this.shots = 0;
    this.groups = [null,null];
    this.winner = null;
    this.breaking = this.placing = !this.quick;
    this.rolling = this.inHand = this.finished = false;
    this._shot = null;
    this._wave = 0;
    this._ticks = 0;
    rack(this.balls);
    if (this.quick) drill(this.balls);
    this.message = this.quick ? 'Sink 1, 2 and 3 · 8 last' : 'Break the rack';
  }

  get target() {
    const suit = this.groups[this.turn];
    for (const b of this.balls) {
      if (b.pocketed || b.id === 0 || b.id === 8) continue;
      if (!suit || group(b.id) === suit) return suit || 'open';
    }
    return '8';
  }

  canPlace(x,z) {
    return this.placing && !this.rolling && !this.finished && Number.isFinite(x) && Number.isFinite(z) &&
      Math.abs(x) <= HALF_X-RADIUS && Math.abs(z) <= HALF_Z-RADIUS &&
      (!this.breaking || x <= -HEAD) && free(this.balls,0,x,z);
  }

  place(x,z) {
    if (!this.canPlace(x,z)) return false;
    put(this.balls[0],x,z);
    this.inHand = false;
    this.message = this.breaking ? 'Break the rack' : this._prompt();
    return true;
  }

  _prompt() {
    const target = this.target;
    if (target === '8') return 'Sink the 8 to win';
    if (target === 'open') return this.players === 1 ? 'Any order · 8 last' : 'Open table · 8 last';
    return 'Play ' + target;
  }

  _aimLength(dx,dz) {
    if (this.rolling || this.finished || this.inHand || !Number.isFinite(dx) || !Number.isFinite(dz)) return 0;
    const len = Math.hypot(dx,dz);
    return Number.isFinite(len) ? len : 0;
  }

  // x,z are the cue centre at impact. dx,dz show the object ball or bank
  // direction. tx,tz approximate the cue's residual velocity after a cut.
  preview(dx,dz) {
    const len = this._aimLength(dx,dz);
    if (!len) return null;
    dx /= len; dz /= len;
    const cue = this.balls[0], h = {t:3};
    traceBed(h,cue,dx,dz);
    for (let i = 1; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (!b.pocketed) tracePair(h,cue,b,dx,dz);
    }
    if (!h.type) return null;
    const x = cue.x+dx*h.t, z = cue.z+dz*h.t;
    let tx = 0, tz = 0, ox = 0, oz = 0;
    if (h.type !== 'pocket') {
      impulse(h,dx,dz);
      if (h.b) {
        ox = -h.jx; oz = -h.jz;
        tx = dx+h.jx; tz = dz+h.jz;
      } else {
        ox = dx+h.jx; oz = dz+h.jz;
      }
    }
    const out = Math.hypot(ox,oz) || 1;
    return {x,z,type:h.type,id:h.id,dx:ox/out,dz:oz/out,tx,tz};
  }

  hit(dx,dz,power) {
    const len = this._aimLength(dx,dz);
    if (!len || !Number.isFinite(power) || power <= 0) return false;
    power = Math.min(power,1);
    const speed = 6.7*power*(.32+.68*power);
    const cue = this.balls[0];
    this._shot = {breaking:this.breaking, target:this.target, first:0, rails:new Set(), sunk:[]};
    this.placing = this.breaking = false;
    this.rolling = true;
    this.shots++;
    this.message = 'Balls in play';
    cue.vx = dx/len*speed;
    cue.vz = dz/len*speed;
    // A break stroke strikes about 3 mm above centre, checking excessive
    // rebound from the rack. Regular shots use a centre-ball hit.
    if (this._shot.breaking) {
      cue.wx = .28*cue.vz/RADIUS;
      cue.wz = -.28*cue.vx/RADIUS;
    }
    this.onEvent?.({type:'hit',id:0,speed});
    return true;
  }

  // Integrate the cloth at a fixed cadence for reproducible shots across
  // frame rates. Within each tick, visit impacts in time order.
  step(dt) {
    if (!this.rolling || !Number.isFinite(dt) || dt <= 0) return;
    this._ticks += dt*HZ;
    while (this._ticks >= 1-1e-9) {
      this._ticks--;
      for (const b of this.balls) cloth(b,.5/HZ);
      this._advance(1/HZ);
      let moving = false;
      for (const b of this.balls) if (cloth(b,.5/HZ)) moving = true;
      if (!moving) {
        for (const b of this.balls) rest(b);
        this._ticks = 0;
        this.rolling = false;
        this._resolve();
        return;
      }
    }
  }

  _advance(dt) {
    const h = this._contact, balls = this.balls;
    // Bound pathological zero-time contact chains without advancing through
    // any unresolved ball. A normal break is well below this ceiling.
    for (let n = 0; dt > 1e-12 && n < 96; n++) {
      if (this._wave > 0) {
        const slice = Math.min(dt,this._wave);
        spread(balls,slice,this._sums);
        dt -= slice;
        this._wave -= slice;
        continue;
      }
      h.t = dt; h.type = null;
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (a.pocketed) continue;
        if (a.vx || a.vz) traceBed(h,a,a.vx,a.vz);
        for (let j = i+1; j < balls.length; j++) {
          const b = balls[j];
          if (b.pocketed || !(a.vx || a.vz || b.vx || b.vz)) continue;
          tracePair(h,a,b,a.vx,a.vz);
        }
      }
      move(balls,h.t);
      if (!h.type) return;
      dt -= h.t;
      this._impact(h);
    }
  }

  _impact(h) {
    const {type,a,b,nx,nz} = h, shot = this._shot;
    if (type === 'pocket') {
      const speed = Math.hypot(a.vx,a.vz);
      a.pocketed = true;
      a.pocket = h.id;
      rest(a);
      shot.sunk.push(a.id);
      this.onEvent?.({type,id:a.id,pocket:h.id,speed});
      return;
    }
    const speed = impulse(h,a.vx,a.vz);
    if (b && a.id === 0 && !shot.first) {
      shot.first = b.id;
      // The intact rack is far enough from rubber for the entire pressure
      // wave. Keep normal swept impacts for shots near a pocket or a rail.
      if (shot.breaking && this.balls.every(q => !q.pocketed &&
          Math.abs(q.x) < HALF_X-.055 && Math.abs(q.z) < HALF_Z-.055)) {
        this._wave = WAVE_TIME;
        this.onEvent?.({type,id:0,other:b.id,speed});
        return;
      }
    }
    a.vx += h.jx; a.vz += h.jz; a.wy += h.spin;
    if (b) {
      b.vx -= h.jx; b.vz -= h.jz; b.wy += h.spin;
    } else {
      // The cushion nose hits above the equator, checking forward spin
      // normal to the rail while leaving the parallel component intact.
      const spin = .82*(nz*a.wx - nx*a.wz);
      a.wx -= nz*spin; a.wz += nx*spin;
      if (shot.first) shot.rails.add(a.id);
    }
    if (speed > .03) this.onEvent?.({type,id:a.id,other:h.id,speed});
  }

  _resolve() {
    const {breaking,target,first,rails,sunk} = this._shot;
    this._shot = null;
    const p = this.turn, next = (p+1)%this.players;
    const eight = sunk.includes(8);
    const scored = sunk.some(id => id !== 0);
    let foul = '';
    if (sunk.includes(0)) foul = 'Scratch';
    else if (!first) foul = 'Missed all balls';
    else if (breaking) {
      if (!scored && rails.size-Number(rails.has(0)) < 4) foul = 'Soft break';
    } else if (!legalFirst(target,first)) {
      foul = 'Wrong first ball';
    } else if (!scored && !rails.size) foul = 'No rail after contact';

    // A break eight is spotted, even on a scratch. On later shots it must
    // have been legal at the start, not just after a last-ball combination.
    if (eight && breaking) spotEight(this.balls);
    if (eight && !breaking) {
      const win = target === '8' && !foul;
      this.finished = true;
      this.winner = win ? p : this.players === 2 ? next : -1;
      const result = this.players === 2 ? 'Player ' + (this.winner+1) + ' wins' : win ? 'Table cleared' : 'Game over';
      this.message = win ? result : (target !== '8' ? 'Early 8' : foul) + ' · ' + result;
      return;
    }

    if (foul) {
      this.turn = next;
      this.inHand = this.placing = true;
      this.balls[0].pocketed = true;
      this.message = foul + ' · Ball in hand';
      return;
    }
    if (!breaking && this.players === 2 && !this.groups[p] && scored) {
      this.groups[p] = group(sunk[0]);
      this.groups[next] = this.groups[p] === 'solids' ? 'stripes' : 'solids';
    }
    const keep = breaking || this.players === 1 ? scored : sunk.some(id => group(id) === this.groups[p]);
    if (!keep) this.turn = next;
    this.message = eight ? '8 respotted · Play on' : this._prompt();
  }
}
