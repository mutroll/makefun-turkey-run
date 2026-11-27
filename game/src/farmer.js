// farmer.js — the farmer who chases the turkey.
// One job: the farmer AI (PATROL / CHASE / SEARCH / CORNER) and drawing the farmer.
// The farmer never teleports: he runs, gets tired, loses the turkey behind cover,
// and corners it when it is trapped against the right edge.

import { blocksSight, wallAhead, GROUND_Y } from './world.js';
export const FARMER_W = 58;
export const FARMER_H = 96;

export const FarmerState = { PATROL: 'patrol', CHASE: 'chase', SEARCH: 'search', CORNER: 'corner' };

export function createFarmer(x, groundY) {
  return {
    x, y: groundY - FARMER_H,
    w: FARMER_W, h: FARMER_H,
    vx: 0,
    groundY,
    state: FarmerState.PATROL,
    facing: 1,
    lastSeenX: x,
    searchTimer: 0,
    searchDir: 1,
    stamina: 1,          // drains while sprinting, refills while walking
    walkPhase: 0,
    spottedFlash: 0,     // ms timestamp until which "!" shows
    throwTimer: 4,       // seconds until the next thrown knife
    cornered: false,
  };
}

function canSeeFarmer(f, t, world) {
  if (t.hidden) return false;
  // Line of sight breaks behind tall cover (hay bales, crates).
  return !blocksSight(world, f.x + f.w / 2, t.x + t.w / 2, t.y + t.h / 2);
}

export function updateFarmer(f, t, world, dt, now, events) {
  const dist = (t.x + t.w / 2) - (f.x + f.w / 2);
  const adist = Math.abs(dist);
  const sees = canSeeFarmer(f, t, world) && adist < 620;
  const prevState = f.state;

  if (sees) {
    f.lastSeenX = t.x;
    f.searchTimer = 0;
  }

  // --- state transitions ---
  if (sees && adist < 560) {
    // Corner: turkey pressed against the right edge or a fence, farmer lunges.
    const trapped = t.x > world.width - 260 || wallAhead(world, t.x + t.w, t.y + t.h);
    f.state = (trapped && adist < 300) ? FarmerState.CORNER : FarmerState.CHASE;
  } else if (sees && adist < 620) {
    f.state = FarmerState.CHASE;
  } else if (f.state === FarmerState.CHASE || f.state === FarmerState.CORNER) {
    f.state = FarmerState.SEARCH; // lost him — go look where he was last seen
    f.searchTimer = 2.6;
  } else if (f.state === FarmerState.SEARCH) {
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) f.state = FarmerState.PATROL;
  }

  if (f.state !== prevState) {
    if (f.state === FarmerState.CHASE) { f.spottedFlash = now + 900; events.push('spotted'); }
    if (f.state === FarmerState.SEARCH) events.push('lost');
  }

  // --- movement by state ---
  let targetSpeed = 0;
  if (f.state === FarmerState.PATROL) targetSpeed = 170; // still hunting, just not sprinting
  else if (f.state === FarmerState.CHASE) targetSpeed = 262 + world.stage * 18;
  else if (f.state === FarmerState.CORNER) targetSpeed = 315 + world.stage * 18;
  else if (f.state === FarmerState.SEARCH) targetSpeed = 150;

  // Stamina: sprinting drains it; a tired farmer slows to a walk.
  if (f.state === FarmerState.CHASE || f.state === FarmerState.CORNER) {
    f.stamina -= dt * 0.16;
    if (f.stamina <= 0) { f.stamina = 0; targetSpeed = 150; }
  } else {
    f.stamina = Math.min(1, f.stamina + dt * 0.25);
  }

  let dir = 1;
  if (f.state === FarmerState.SEARCH) {
    const toLast = f.lastSeenX - f.x;
    if (Math.abs(toLast) > 24) dir = Math.sign(toLast);
    else { dir = f.searchDir; f.searchTimer -= dt * 0; if (Math.random() < dt * 0.5) f.searchDir *= -1; }
  } else {
    dir = dist >= 0 ? 1 : -1;
  }
  f.facing = dir;
  const accel = f.state === FarmerState.CORNER ? 1400 : 900;
  f.vx += dir * accel * dt;
  f.vx = Math.max(-targetSpeed, Math.min(targetSpeed, f.vx));
  if (Math.sign(f.vx) !== dir) f.vx *= Math.pow(0.001, dt);
  f.x += f.vx * dt;
  f.x = Math.max(10, Math.min(world.width - f.w - 10, f.x));
  // The farmer climbs fences and crates too — slowly, so a jumped fence buys
  // the turkey a real head start instead of a free catch for the farmer.
  for (const o of world.obstacles) {
    if (f.x + f.w - 8 > o.x && f.x + 8 < o.x + o.w && f.y + f.h > GROUND_Y - o.h + 10) {
      if (f.vx > 0) f.x = o.x - f.w + 6;
      else if (f.vx < 0) f.x = o.x + o.w - 6;
      f.vx *= 0.25;
    }
  }
  f.walkPhase += Math.abs(f.vx) * dt * 0.06;

  // Thrown carving knife (stage 2+): telegraphed, dodgeable, never at point blank.
  f.throwTimer -= dt;
  if (f.throwTimer <= 0 && world.stage >= 1 && adist > 260 && adist < 700) {
    f.throwTimer = 3.2 - world.stage * 0.4;
    events.push('throwKnife');
  } else if (f.throwTimer <= 0) {
    f.throwTimer = 1.5;
  }
  return f;
}

export function drawFarmer(ctx, f, now) {
  const cx = f.x + f.w / 2;
  const cy = f.y + f.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(f.facing, 1);

  const swing = Math.sin(f.walkPhase) * 8;
  const tired = f.stamina < 0.25;

  // Legs (overalls)
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 30); ctx.lineTo(-8 + swing, 46);
  ctx.moveTo(8, 30); ctx.lineTo(8 - swing, 46);
  ctx.stroke();

  // Body: red plaid shirt + blue overalls
  ctx.fillStyle = '#b8322a';
  ctx.beginPath();
  ctx.roundRect(-20, -14, 40, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  ctx.beginPath();
  ctx.roundRect(-16, 6, 32, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-16, 6, 32, 4);
  // Plaid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 0); ctx.lineTo(20, 0);
  ctx.moveTo(-6, -14); ctx.lineTo(-6, 6);
  ctx.moveTo(8, -14); ctx.lineTo(8, 6);
  ctx.stroke();

  // Arm + pitchfork (held forward when chasing)
  const armAngle = (f.state === FarmerState.CHASE || f.state === FarmerState.CORNER) ? -0.9 : -0.2;
  ctx.save();
  ctx.translate(16, -6);
  ctx.rotate(armAngle);
  ctx.strokeStyle = '#e8b06a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(18, 4);
  ctx.stroke();
  // Pitchfork
  ctx.strokeStyle = '#8a6b3d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, 4); ctx.lineTo(46, -6);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(46, -6); ctx.lineTo(56, -14 + i * 7);
    ctx.stroke();
  }
  ctx.restore();

  // Head + straw hat
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath();
  ctx.arc(4, -28, 13, 0, Math.PI * 2);
  ctx.fill();
  // Moustache
  ctx.fillStyle = '#6b4a1f';
  ctx.beginPath();
  ctx.ellipse(12, -22, 8, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyes
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(10, -31, 2, 0, Math.PI * 2);
  ctx.arc(16, -31, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, -36); ctx.lineTo(13, -33);
  ctx.moveTo(20, -36); ctx.lineTo(14, -33);
  ctx.stroke();
  // Straw hat
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(4, -38, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -42, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8322a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(4, -40, 13, 3, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tired sweat drop
  if (tired) {
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(18, -38, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // "!" spotted bubble
  if (f.spottedFlash > now) {
    ctx.save();
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#d63030';
    ctx.lineWidth = 6;
    const bx = cx, by = f.y - 26;
    ctx.beginPath();
    ctx.arc(bx, by, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d63030';
    ctx.fillText('!', bx, by + 12);
    ctx.restore();
  }
}
