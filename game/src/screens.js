// screens.js — title screen and end screens (CAUGHT / ESCAPED).
// One job: draw the menus and report which button (if any) a click hit.

export function drawTitle(ctx, time, best) {
  // Warm autumn backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#ffcf6e');
  grad.addColorStop(0.6, '#f7a94e');
  grad.addColorStop(1, '#c96a3a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Sun + clouds
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1050, 110, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 3; i++) {
    const cx = 180 + i * 380 + Math.sin(time * 0.3 + i) * 12;
    ctx.beginPath();
    ctx.arc(cx, 90 + i * 30, 26, 0, Math.PI * 2);
    ctx.arc(cx + 30, 82 + i * 30, 20, 0, Math.PI * 2);
    ctx.arc(cx + 58, 90 + i * 30, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling farm hills
  ctx.fillStyle = '#8a9a3d';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 430, 640, 520);
  ctx.quadraticCurveTo(960, 610, 1280, 500);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a7a2d';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.quadraticCurveTo(400, 540, 800, 600);
  ctx.quadraticCurveTo(1080, 650, 1280, 590);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // A nervous turkey on the left, farmer with pitchfork on the right
  drawMenuTurkey(ctx, 250, 560, time);
  drawMenuFarmer(ctx, 1030, 560, time);

  // Title
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.fillText('GOBBLE DASH', 644, 208);
  ctx.fillStyle = '#fff8e0';
  ctx.fillText('GOBBLE DASH', 640, 204);
  ctx.fillStyle = '#7a2d12';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText('THE GREAT TURKEY ESCAPE', 640, 258);

  ctx.fillStyle = '#fff';
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.fillText('Thanksgiving dinner is coming. The farmer is hungry.', 640, 310);
  ctx.fillText('Run the farmyard, the barn and the kitchen — reach the woods!', 640, 342);

  // Start button
  ctx.fillStyle = '#d63030';
  ctx.beginPath(); ctx.roundRect(490, 390, 300, 72, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.roundRect(490, 390, 300, 20, 16); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText('▶  START THE RUN', 640, 437);

  // Controls
  ctx.fillStyle = '#fff8e0';
  ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText('← → / A D  move      SPACE / ↑  jump      ↓  hide behind hay', 640, 510);
  ctx.fillText('Grab corn for points · golden corn = speed · dodge the oven & the carving knife', 640, 540);
  ctx.fillText('Press ENTER or click START', 640, 576);
  if (best > 0) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, 640, 620);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText('A turkey escape game · keyboard + mouse · sound on for the full gobble', 640, 690);

  return { start: { x: 490, y: 390, w: 300, h: 72 } };
}

function drawMenuTurkey(ctx, x, y, time) {
  const bob = Math.sin(time * 6) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  // Tail fan
  const colors = ['#c96a1e', '#e8a13c', '#a34d12', '#f2c14e', '#8a5a2b'];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(-0.9 + i * 0.45);
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.ellipse(-34, -20, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9c6228';
  ctx.beginPath(); ctx.ellipse(4, 6, 26, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(20, -16); ctx.quadraticCurveTo(30, -34, 28, -46); ctx.stroke();
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath(); ctx.arc(29, -52, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath(); ctx.moveTo(40, -54); ctx.lineTo(54, -49); ctx.lineTo(40, -45); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63030';
  ctx.beginPath(); ctx.ellipse(37, -40, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(33, -55, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(35, -55, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('"Not today, farmer!"', 0, -96);
  ctx.restore();
}

function drawMenuFarmer(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const lean = Math.sin(time * 2) * 0.05;
  ctx.rotate(lean);
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-22, -60, 44, 60);
  ctx.fillStyle = '#b8322a';
  ctx.fillRect(-24, -104, 48, 48);
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath(); ctx.arc(0, -122, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath(); ctx.ellipse(0, -134, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -140, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a1f';
  ctx.beginPath(); ctx.ellipse(8, -114, 10, 4, 0.2, 0, Math.PI * 2); ctx.fill();
  // Pitchfork pointing at the turkey
  ctx.strokeStyle = '#8a6b3d';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-24, -80); ctx.lineTo(-84, -116); ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(-84, -116); ctx.lineTo(-100, -128 + i * 9); ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('"Come back here, dinner!"', 0, -176);
  ctx.restore();
}

export function drawEnd(ctx, kind, game, time) {
  const escaped = kind === 'escaped';
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  if (escaped) {
    grad.addColorStop(0, '#7ec850');
    grad.addColorStop(1, '#2d5a27');
  } else {
    grad.addColorStop(0, '#5a3a4a');
    grad.addColorStop(1, '#2b1a12');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Confetti for an escape, falling leaves for a capture
  for (let i = 0; i < 40; i++) {
    const px = (i * 137 + time * (30 + (i % 5) * 14)) % 1280;
    const py = (i * 211 + time * (50 + (i % 3) * 22)) % 720;
    ctx.fillStyle = escaped
      ? ['#ffd700', '#ff6b6b', '#7ec8f2', '#fff'][i % 4]
      : ['#e8a13c', '#c96a1e', '#a34d12'][i % 3];
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(time + i);
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#fff8e0' : '#ffd9d9';
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 200);
  ctx.fillStyle = '#fff';
  ctx.font = '26px "Trebuchet MS", sans-serif';
  ctx.fillText(
    escaped
      ? 'You made it to the woods — no Thanksgiving dinner for you!'
      : 'The farmer got you... but a turkey never gives up. Run again!',
    640, 252,
  );

  // Score card
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.roundRect(390, 300, 500, 170, 16); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`SCORE  ${Math.floor(game.score)}`, 640, 348);
  ctx.fillStyle = '#fff';
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.fillText(`Distance: ${Math.floor(game.distance)} m   ·   Corn: ${game.corn}   ·   Stage reached: ${game.stage + 1}`, 640, 392);
  ctx.fillText(`Best score: ${Math.floor(game.best)}`, 640, 430);

  // Restart button
  ctx.fillStyle = escaped ? '#2d8a3d' : '#d63030';
  ctx.beginPath(); ctx.roundRect(490, 510, 300, 72, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.roundRect(490, 510, 300, 20, 16); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('↻  RUN AGAIN', 640, 557);
  ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('or press R / ENTER', 640, 612);

  return { restart: { x: 490, y: 510, w: 300, h: 72 } };
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', 640, 330);
  ctx.font = '24px "Trebuchet MS", sans-serif';
  ctx.fillText('Press P to keep running — the farmer is waiting...', 640, 390);
}

export function hitButton(buttons, click) {
  if (!click) return null;
  for (const [name, b] of Object.entries(buttons)) {
    if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) return name;
  }
  return null;
}
