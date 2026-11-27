// turkey.js — the player: a turkey escaping Thanksgiving dinner.
// One job: movement physics (run / jump / hide), hit state, and drawing the turkey.

import { coverAt } from './world.js';
export const TURKEY_W = 64;
export const TURKEY_H = 72;

export function createTurkey(x, groundY) {
  return {
    x, y: groundY - TURKEY_H,
    w: TURKEY_W, h: TURKEY_H,
    vx: 0, vy: 0,
    groundY,
    onGround: true,
    facing: 1,
    hiding: false,
    hidden: false,          // fully concealed behind cover
    invulnerableUntil: 0,   // ms timestamp after a hit
    boostUntil: 0,          // golden-corn speed boost
    runPhase: 0,            // leg animation
    flapPhase: 0,           // wing flap while jumping
    gobbleTimer: 0,
  };
}

export function updateTurkey(t, input, dt, now, world) {
  const SPEED = t.boostUntil > now ? 430 : 300;
  const ACCEL = 2600;
  let move = 0;
  if (input.isHeld('left')) move -= 1;
  if (input.isHeld('right')) move += 1;

  // Hiding: hold Down while touching a hay bale / bush.
  const cover = coverAt(world, t.x + t.w / 2, t.y + t.h);
  t.hiding = input.isHeld('hide') && t.onGround && !!cover;
  t.hidden = t.hiding && cover && cover.hides;

  if (t.hiding) {
    t.vx = 0;
  } else {
    t.vx += move * ACCEL * dt;
    if (move === 0) t.vx *= Math.pow(0.0001, dt); // snappy stop
    t.vx = Math.max(-SPEED, Math.min(SPEED, t.vx));
    if (move !== 0) t.facing = move;
  }

  if (input.wasPressed('jump') && t.onGround && !t.hiding) {
    t.vy = -760;
    t.onGround = false;
    t.flapPhase = 0;
  }

  // Gravity, tuned so a jump clears a fence (56px) with room to spare.
  t.vy += 2100 * dt;
  t.x += t.vx * dt;
  t.y += t.vy * dt;
  if (t.y >= t.groundY - t.h) {
    if (!t.onGround && t.vy > 300) t.landedHard = true;
    t.y = t.groundY - t.h;
    t.vy = 0;
    t.onGround = true;
  } else {
    t.onGround = false;
  }

  // Stay inside the world; the left edge is the farm fence line.
  t.x = Math.max(20, Math.min(world.width - t.w - 20, t.x));

  t.runPhase += Math.abs(t.vx) * dt * 0.055;
  if (!t.onGround) t.flapPhase += dt * 14;
  t.gobbleTimer -= dt;
  return t;
}

export function drawTurkey(ctx, t, now) {
  const cx = t.x + t.w / 2;
  const cy = t.y + t.h / 2;
  const blink = t.invulnerableUntil > now && Math.floor(now / 90) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  if (t.hidden) ctx.globalAlpha = 0.45; // peeking out of the hay
  ctx.translate(cx, cy);
  ctx.scale(t.facing, 1);

  const legSwing = t.onGround ? Math.sin(t.runPhase) * 10 : 6;
  const bob = t.onGround ? Math.abs(Math.sin(t.runPhase)) * 3 : 0;

  // Legs
  ctx.strokeStyle = '#e8862a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 26); ctx.lineTo(-6 + legSwing, 34);
  ctx.moveTo(8, 26); ctx.lineTo(8 - legSwing, 34);
  ctx.stroke();

  // Fanned tail feathers (the turkey's pride)
  const tailColors = ['#c96a1e', '#e8a13c', '#a34d12', '#f2c14e', '#8a5a2b'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.45) - Math.PI / 2;
    const len = 34 - Math.abs(i - 2) * 4;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-30, -8, 9, len / 2 + 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e3b0';
    ctx.beginPath();
    ctx.ellipse(-30, -8 - len / 2 - 2, 4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 4 - bob, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6228';
  ctx.beginPath();
  ctx.ellipse(2, 8 - bob, 20, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing (flaps in the air)
  const flap = t.onGround ? Math.sin(t.runPhase) * 4 : Math.sin(t.flapPhase) * 12;
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.ellipse(-4, -2 - bob + flap * 0.4, 15, 9, -0.5 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Neck + head
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, -12 - bob); ctx.quadraticCurveTo(24, -26 - bob, 22, -36 - bob);
  ctx.stroke();
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath();
  ctx.arc(23, -40 - bob, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(31, -42 - bob); ctx.lineTo(42, -38 - bob); ctx.lineTo(31, -35 - bob);
  ctx.closePath();
  ctx.fill();
  // Wattle (red, wobbles when running)
  const wob = Math.sin(t.runPhase * 2) * 2;
  ctx.fillStyle = '#d63030';
  ctx.beginPath();
  ctx.ellipse(30, -30 - bob + wob, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye — wide with panic when the farmer is close
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(26, -43 - bob, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(27.5, -43 - bob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
