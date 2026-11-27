// world.js — the farm, the barn and the kitchen.
// One job: stage layout, obstacles, pickups, hazards (oven, knives) and the
// queries the turkey and the farmer ask (cover, line of sight, walls).
// Deterministic: one seeded RNG builds the whole course, so a seed replays identically.

export const GROUND_Y = 620;
export const WORLD_W = 15600;          // 312 m of escape route
export const ESCAPE_X = WORLD_W - 700; // the forest gate

export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 100, sky: ['#ffd98a', '#f7b95c'], ground: '#b07a3a' },
  { name: 'BARN', from: 100, to: 200, sky: ['#e8a35c', '#c97b3d'], ground: '#8a5a2b' },
  { name: 'KITCHEN', from: 200, to: 280, sky: ['#f2c14e', '#d98a4a'], ground: '#a06a45' },
  { name: 'THE WOODS', from: 280, to: 312, sky: ['#cfe8a8', '#8fbf6a'], ground: '#6a8a3d' },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCourse(rng) {
  const obstacles = [];   // {x, kind:'fence'|'hay'|'crate', w, h}
  const pickups = [];     // {x, y, kind:'corn'|'gold'|'heart', taken}
  const ovens = [];       // {x, w} hot floor zones (kitchen)
  const swingers = [];    // {x, y, len, angle, speed} swinging carving knives
  const fallers = [];     // {x, timer, state} falling knives (barn)
  let x = 900;
  while (x < ESCAPE_X - 400) {
    const m = x / 50; // metres
    const stage = m < 100 ? 0 : m < 200 ? 1 : 2;
    const roll = rng();
    if (stage === 0) {
      if (roll < 0.45) obstacles.push({ x, kind: 'fence', w: 26, h: 56 });
      else if (roll < 0.8) obstacles.push({ x, kind: 'hay', w: 84, h: 64, hides: true });
      else obstacles.push({ x, kind: 'crate', w: 56, h: 56 });
    } else if (stage === 1) {
      if (roll < 0.4) obstacles.push({ x, kind: 'crate', w: 56, h: 56 });
      else if (roll < 0.7) obstacles.push({ x, kind: 'hay', w: 84, h: 64, hides: true });
      else obstacles.push({ x, kind: 'fence', w: 26, h: 56 });
      if (rng() < 0.55) fallers.push({ x: x + 140, timer: 1 + rng() * 2, state: 'wait', y: 0, vy: 0 });
    } else {
      if (roll < 0.5) ovens.push({ x, w: 150 + rng() * 90 });
      else if (roll < 0.8) swingers.push({ x: x + 60, y: 150, len: 300, angle: -0.7, speed: 1.1 + rng() * 0.5, dir: 1 });
      else obstacles.push({ x, kind: 'crate', w: 56, h: 56 });
    }
    // Corn trails between hazards.
    const cornN = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < cornN; i++) {
      pickups.push({ x: x + 120 + i * 46, y: GROUND_Y - 46, kind: 'corn', taken: false });
    }
    if (rng() < 0.16) pickups.push({ x: x + 200, y: GROUND_Y - 120, kind: 'gold', taken: false });
    if (rng() < 0.05) pickups.push({ x: x + 260, y: GROUND_Y - 46, kind: 'heart', taken: false });
    x += 420 + rng() * 260;
  }
  return { obstacles, pickups, ovens, swingers, fallers };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const course = makeCourse(rng);
  return {
    width: WORLD_W,
    seed,
    stage: 0,
    ...course,
    thrown: [],      // knives the farmer threw {x, y, vx, vy, rot}
    particles: [],   // juice: feathers, crumbs, sparks
    shake: 0,
    time: 0,
  };
}

export function stageAt(world, x) {
  const m = x / 50;
  for (let i = 0; i < STAGES.length; i++) if (m < STAGES[i].to) return i;
  return STAGES.length - 1;
}

export function updateWorld(world, dt, events) {
  world.time += dt;
  // Swinging knives
  for (const s of world.swingers) {
    s.angle += s.dir * s.speed * dt;
    if (s.angle > 0.8 || s.angle < -0.8) s.dir *= -1;
  }
  // Falling knives: wait (shadow warns) -> fall -> stuck -> fade
  for (const f of world.fallers) {
    if (f.state === 'wait') {
      f.timer -= dt;
      if (f.timer <= 0) { f.state = 'fall'; f.y = 40; f.vy = 0; events.push('knife'); }
    } else if (f.state === 'fall') {
      f.vy += 2400 * dt;
      f.y += f.vy * dt;
      if (f.y >= GROUND_Y - 90) { f.state = 'stuck'; f.timer = 2.2; }
    } else if (f.state === 'stuck') {
      f.timer -= dt;
      if (f.timer <= 0) { f.state = 'gone'; }
    }
  }
  // Thrown knives fly in an arc.
  for (const k of world.thrown) {
    k.vy += 1500 * dt;
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.rot += dt * 9;
    if (k.y > GROUND_Y) { k.state = 'stuck'; k.y = GROUND_Y - 6; }
  }
  world.thrown = world.thrown.filter(k => k.x < world.width + 200 && (k.state !== 'stuck' || (k.stuckT ??= world.time) > world.time - 1.5));
  // Particles
  for (const p of world.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt;
  }
  world.particles = world.particles.filter(p => p.life > 0);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
}

export function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 160) * (0.4 + Math.random() * 0.8);
    world.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.5 + Math.random() * 0.5, color, size: 3 + Math.random() * 4 });
  }
}

// --- queries used by turkey.js / farmer.js / main.js ---

export function coverAt(world, x, feetY) {
  if (feetY < GROUND_Y - 4) return null;
  for (const o of world.obstacles) {
    if (o.hides && x > o.x - 6 && x < o.x + o.w + 6) return o;
  }
  return null;
}

export function blocksSight(world, x1, x2, y) {
  const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
  for (const o of world.obstacles) {
    if (o.hides && o.x > lo && o.x + o.w < hi && o.h > 50) return true;
  }
  return false;
}

export function wallAhead(world, x, feetY) {
  if (feetY < GROUND_Y - 4) return false;
  for (const o of world.obstacles) {
    if (x > o.x - 4 && x < o.x + o.w + 4) return true;
  }
  return false;
}

export function obstacleHit(world, t) {
  // Returns the obstacle the turkey is running into (not jumping over).
  for (const o of world.obstacles) {
    if (t.x + t.w - 8 > o.x && t.x + 8 < o.x + o.w && t.y + t.h > GROUND_Y - o.h + 10) {
      return o;
    }
  }
  return null;
}

export function ovenHit(world, t) {
  for (const o of world.ovens) {
    if (t.x + t.w - 10 > o.x && t.x + 10 < o.x + o.w && t.y + t.h > GROUND_Y - 8) return o;
  }
  return null;
}

export function knifeHit(world, t) {
  const tb = { x: t.x + 10, y: t.y + 6, w: t.w - 20, h: t.h - 10 };
  const hit = (kx, ky, kw, kh) => tb.x < kx + kw && tb.x + tb.w > kx && tb.y < ky + kh && tb.y + tb.h > ky;
  for (const s of world.swingers) {
    const tipX = s.x + Math.sin(s.angle) * s.len;
    const tipY = s.y + Math.cos(s.angle) * s.len;
    if (hit(tipX - 12, tipY - 8, 30, 46)) return 'swinger';
  }
  for (const f of world.fallers) {
    if (f.state === 'fall' || f.state === 'stuck') {
      if (hit(f.x - 8, f.y, 22, 90)) return 'faller';
    }
  }
  for (const k of world.thrown) {
    if (k.state !== 'stuck' && hit(k.x - 14, k.y - 8, 28, 16)) return 'thrown';
  }
  return null;
}

export function collectPickups(world, t) {
  const got = [];
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (t.x + t.w > p.x - 6 && t.x < p.x + 34 && t.y + t.h > p.y - 6 && t.y < p.y + 40) {
      p.taken = true;
      got.push(p.kind);
    }
  }
  return got;
}
