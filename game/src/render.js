// render.js — drawing the world: sky, stage scenery, obstacles, hazards, pickups, HUD.
// One job: everything the camera sees during a run, plus the HUD.

import { GROUND_Y, STAGES, ESCAPE_X } from './world.js';

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, camX, stage, time) {
  const st = STAGES[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, st.sky[0]);
  grad.addColorStop(1, st.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Sun (not in the kitchen — a hanging lamp hangs there instead)
  if (stage !== 2) {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1080, 90, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.4)';
    ctx.beginPath();
    ctx.arc(1080, 90, 62, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting clouds (parallax) — outdoors only
  if (stage !== 2) {
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 260 - camX * 0.2) % 1500 + 1500) % 1500 - 100;
      drawCloud(ctx, cx, 60 + (i % 3) * 46, 0.8 + (i % 2) * 0.3);
    }
  }

  if (stage === 0) {
    // Farmhouse + windmill + fence line in the distance
    const fx = 420 - camX * 0.35;
    ctx.fillStyle = '#c96a3a';
    ctx.fillRect(fx, 300, 220, 180);
    ctx.fillStyle = '#8a3d1d';
    ctx.beginPath();
    ctx.moveTo(fx - 20, 300); ctx.lineTo(fx + 110, 210); ctx.lineTo(fx + 240, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(fx + 40, 350, 44, 44);
    ctx.fillRect(fx + 140, 350, 44, 44);
    // Windmill
    const wx = 950 - camX * 0.35;
    ctx.fillStyle = '#a34d12';
    ctx.beginPath();
    ctx.moveTo(wx - 26, 480); ctx.lineTo(wx + 26, 480); ctx.lineTo(wx + 12, 300); ctx.lineTo(wx - 12, 300);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(wx, 300);
    ctx.rotate(time * 0.6);
    ctx.strokeStyle = '#f7e3b0';
    ctx.lineWidth = 8;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -70); ctx.stroke();
    }
    ctx.restore();
  } else if (stage === 1) {
    // Barn: big red barn + silo
    const bx = 300 - camX * 0.3;
    ctx.fillStyle = '#a83226';
    ctx.fillRect(bx, 280, 300, 200);
    ctx.fillStyle = '#7a241a';
    ctx.beginPath();
    ctx.moveTo(bx - 16, 280); ctx.lineTo(bx + 150, 190); ctx.lineTo(bx + 316, 280);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d1a12';
    ctx.fillRect(bx + 110, 380, 80, 100);
    ctx.strokeStyle = '#e8c890';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 150, 380); ctx.lineTo(bx + 150, 480);
    ctx.moveTo(bx + 110, 430); ctx.lineTo(bx + 190, 430);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.ellipse(bx + 380, 380, 46, 100, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.ellipse(bx + 380, 282, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    // Kitchen: giant window, tiled wall, hanging pots
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(0, 0, 1280, 300);
    ctx.fillStyle = '#fff8e0';
    ctx.fillRect(120, 70, 300, 190);
    ctx.fillStyle = '#bfe3ff';
    ctx.fillRect(140, 90, 260, 150);
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath(); ctx.arc(330, 130, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(130, 230, 280, 10);
    ctx.fillRect(260, 80, 10, 170);
    // Hanging pots
    for (let i = 0; i < 3; i++) {
      const px = 700 + i * 130 - (camX * 0.1 % 40);
      ctx.strokeStyle = '#5d3a17';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 60); ctx.stroke();
      ctx.fillStyle = i % 2 ? '#3a3a3a' : '#8a5a2b';
      ctx.beginPath(); ctx.arc(px, 84, 26, 0, Math.PI); ctx.fill();
    }
  } else {
    // The woods: pine trees
    for (let i = 0; i < 8; i++) {
      const tx = ((i * 190 - camX * 0.4) % 1500 + 1500) % 1500 - 60;
      ctx.fillStyle = '#2d5a27';
      ctx.beginPath();
      ctx.moveTo(tx, 240); ctx.lineTo(tx - 55, 480); ctx.lineTo(tx + 55, 480);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a17';
      ctx.fillRect(tx - 10, 480, 20, 40);
    }
  }

  // Ground
  ctx.fillStyle = st.ground;
  ctx.fillRect(0, GROUND_Y, 1280, 100);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, 1280, 8);
  // Grass tufts / floor tiles scrolling with the world
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  const startTile = Math.floor(camX / 90) * 90;
  for (let x = startTile - camX; x < 1280; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 12); ctx.lineTo(x + 14, GROUND_Y + 4); ctx.stroke();
  }

  // Forest gate (escape) at the end of the route
  if (ESCAPE_X - camX > -200 && ESCAPE_X - camX < 1400) {
    const gx = ESCAPE_X - camX;
    ctx.fillStyle = '#5d3a17';
    ctx.fillRect(gx - 14, GROUND_Y - 210, 22, 210);
    ctx.fillRect(gx + 92, GROUND_Y - 210, 22, 210);
    ctx.fillStyle = '#2d5a27';
    ctx.fillRect(gx - 30, GROUND_Y - 230, 160, 34);
    ctx.fillStyle = '#f7e3b0';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE WOODS →', gx + 50, GROUND_Y - 240);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(gx - 30, GROUND_Y - 196, 160, 196);
  }
}

function drawFence(ctx, o, camX) {
  const x = o.x - camX;
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 4, GROUND_Y - o.h, 8, o.h);
  ctx.fillRect(x + o.w - 4, GROUND_Y - o.h, 8, o.h);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(x - 8, GROUND_Y - o.h + 8, o.w + 16, 9);
  ctx.fillRect(x - 8, GROUND_Y - o.h + 30, o.w + 16, 9);
}

function drawHay(ctx, o, camX) {
  const x = o.x - camX;
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, GROUND_Y - o.h / 2 + 6, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a1e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x + o.w / 2, GROUND_Y - o.h / 2 + 6, o.w / 2 - 6, o.h / 2 - 6 - Math.abs(i) * 2, 0, 0.5 + i * 0.3, 1.1 + i * 0.3);
    ctx.stroke();
  }
  // "HIDE" hint tag
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(x + o.w / 2 - 30, GROUND_Y - o.h - 26, 60, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE ↓', x + o.w / 2, GROUND_Y - o.h - 12);
}

function drawCrate(ctx, o, camX) {
  const x = o.x - camX;
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(x, GROUND_Y - o.h, o.w, o.h);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, GROUND_Y - o.h + 2, o.w - 4, o.h - 4);
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - o.h); ctx.lineTo(x + o.w, GROUND_Y);
  ctx.moveTo(x + o.w, GROUND_Y - o.h); ctx.lineTo(x, GROUND_Y);
  ctx.stroke();
}

function drawOven(ctx, o, camX, time) {
  const x = o.x - camX;
  // Heat glow on the floor
  const flick = 0.5 + Math.sin(time * 9 + o.x) * 0.2;
  ctx.fillStyle = `rgba(255,110,20,${0.35 + flick * 0.25})`;
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, GROUND_Y - 6, o.w / 2 + 16, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oven body behind the floor line
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(x, GROUND_Y - 190, o.w, 190);
  ctx.fillStyle = '#2e2e34';
  ctx.fillRect(x + 10, GROUND_Y - 180, o.w - 20, 60);
  // Glowing door
  ctx.fillStyle = `rgba(255,${120 + Math.floor(flick * 80)},20,0.95)`;
  ctx.fillRect(x + 16, GROUND_Y - 110, o.w - 32, 96);
  ctx.fillStyle = '#ffcf5a';
  ctx.fillRect(x + 16, GROUND_Y - 110, o.w - 32, 10);
  // Flames
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 4; i++) {
    const fx = x + 24 + i * ((o.w - 48) / 3);
    const fh = 18 + Math.sin(time * 12 + i * 2) * 7;
    ctx.beginPath();
    ctx.moveTo(fx - 10, GROUND_Y - 14);
    ctx.quadraticCurveTo(fx, GROUND_Y - 14 - fh, fx + 10, GROUND_Y - 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT! DON\'T TOUCH', x + o.w / 2, GROUND_Y - 200);
}

function drawCorn(ctx, p, camX, time) {
  const x = p.x - camX;
  const bobY = Math.sin(time * 4 + p.x * 0.05) * 4;
  const y = p.y + bobY;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 14, 11, 17, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a9a3d';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 26, 6, 12, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a1e';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(x + 4 + i * 6, y + 2, 2, 24);
    }
  } else if (p.kind === 'gold') {
    ctx.save();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 14, 13, 19, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+250', x + 12, y - 6);
  } else {
    // heart
    ctx.fillStyle = '#e83e5a';
    ctx.beginPath();
    ctx.arc(x + 6, y + 14, 9, 0, Math.PI * 2);
    ctx.arc(x + 20, y + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 18); ctx.lineTo(x + 28, y + 18); ctx.lineTo(x + 13, y + 34);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, x, y, rot, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale || 1, scale || 1);
  // Blade
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(0, -6); ctx.lineTo(44, -6); ctx.lineTo(58, 0); ctx.lineTo(44, 6); ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(46, -4); ctx.stroke();
  // Handle
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(-22, -7, 22, 14);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(-2, -7, 3, 14);
  ctx.restore();
}

export function drawWorld(ctx, world, camX, time) {
  drawBackground(ctx, camX, world.stage, time);
  const inView = (x, w) => x + w > camX - 100 && x < camX + 1380;

  for (const o of world.obstacles) {
    if (!inView(o.x, o.w)) continue;
    if (o.kind === 'fence') drawFence(ctx, o, camX);
    else if (o.kind === 'hay') drawHay(ctx, o, camX);
    else drawCrate(ctx, o, camX);
  }
  for (const o of world.ovens) {
    if (inView(o.x, o.w)) drawOven(ctx, o, camX, time);
  }
  for (const p of world.pickups) {
    if (!p.taken && inView(p.x, 30)) drawCorn(ctx, p, camX, time);
  }
  // Swinging carving knives
  for (const s of world.swingers) {
    if (!inView(s.x - 40, 80)) continue;
    const px = s.x - camX;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, s.y); ctx.lineTo(px + Math.sin(s.angle) * s.len, s.y + Math.cos(s.angle) * s.len); ctx.stroke();
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(px, s.y, 6, 0, Math.PI * 2); ctx.fill();
    drawKnife(ctx, px + Math.sin(s.angle) * s.len, s.y + Math.cos(s.angle) * s.len, s.angle + Math.PI / 2, 1.15);
  }
  // Falling knives + their warning shadows
  for (const f of world.fallers) {
    if (!inView(f.x, 40)) continue;
    if (f.state === 'wait') {
      const pulse = 0.4 + Math.sin(time * 10) * 0.25;
      ctx.fillStyle = `rgba(214,48,48,${pulse})`;
      ctx.beginPath();
      ctx.ellipse(f.x - camX, GROUND_Y - 4, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d63030';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', f.x - camX, GROUND_Y - 60);
    } else if (f.state === 'fall' || f.state === 'stuck') {
      drawKnife(ctx, f.x - camX, f.y + 40, Math.PI / 2, 1);
    }
  }
  // Thrown knives
  for (const k of world.thrown) {
    drawKnife(ctx, k.x - camX, k.y, k.rot, 0.9);
  }
  // Particles
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - camX, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHUD(ctx, game) {
  const { score, lives, distance, stage, alert, boostUntil, now } = game;
  ctx.save();
  // Top bar
  ctx.fillStyle = 'rgba(43,26,18,0.82)';
  ctx.beginPath();
  ctx.roundRect(12, 12, 1256, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(score)}`, 30, 42);
  ctx.fillText(`DISTANCE ${Math.floor(distance)} m`, 330, 42);
  ctx.fillText(`STAGE ${stage + 1} · ${STAGES[stage].name}`, 700, 42);
  // Lives as hearts
  for (let i = 0; i < 3; i++) {
    const hx = 1090 + i * 44;
    ctx.fillStyle = i < lives ? '#e83e5a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, 38, 11, 0, Math.PI * 2);
    ctx.arc(hx + 16, 38, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 8, 42); ctx.lineTo(hx + 24, 42); ctx.lineTo(hx + 8, 60);
    ctx.closePath();
    ctx.fill();
  }
  // Alert meter (farmer closeness)
  const ax = 30, ay = 84, aw = 220, ah = 16;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.roundRect(ax, ay, aw, ah, 8); ctx.fill();
  ctx.fillStyle = alert > 0.66 ? '#d63030' : alert > 0.33 ? '#f2a007' : '#7ec850';
  ctx.beginPath(); ctx.roundRect(ax, ay, aw * alert, ah, 8); ctx.fill();
  const alertText = alert > 0.66 ? 'FARMER RIGHT BEHIND YOU!' : alert > 0.33 ? 'HE SEES YOU — RUN!' : 'FARMER FAR BEHIND';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(alertText).width;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.roundRect(ax + aw + 6, ay - 2, tw + 16, 20, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(alertText, ax + aw + 14, ay + 9);
  if (boostUntil > now) {
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillText('★ GOLDEN CORN — SPEED!', 980, 92);
  }
  ctx.restore();
}
