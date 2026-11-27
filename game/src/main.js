// main.js — Gobble Dash: the great turkey escape. Boot + game loop + state machine.
// States: title → playing ⇄ paused → caught / escaped → title. The loop owns scoring,
// collisions, camera, and the debug hooks the screenshot / play-test scripts use.

import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, updateTurkey, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, FarmerState } from './farmer.js';
import {
  createWorld, updateWorld, stageAt, coverAt, obstacleHit, ovenHit, knifeHit,
  collectPickups, burst, GROUND_Y, ESCAPE_X, STAGES,
} from './world.js';
import { drawWorld, drawHUD } from './render.js';
import { drawTitle, drawEnd, drawPaused, hitButton } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SEED = parseInt(params.get('seed') || '20261127', 10);

const input = createInput(canvas);
const audio = createAudio();

const game = {
  state: 'title',           // title | playing | paused | caught | escaped
  score: 0,
  bonus: 0,           // pickup points; score = distance * 10 + bonus
  corn: 0,
  distance: 0,
  lives: 3,
  stage: 0,
  alert: 0,
  best: 0,
  now: 0,
  camX: 0,
  time: 0,
  endKind: null,
  boostUntil: 0,
  shakeT: 0,
  gobbleAt: 0,
};

let world = null;
let turkey = null;
let farmer = null;

function startRun(seed) {
  world = createWorld(seed ?? SEED);
  turkey = createTurkey(240, GROUND_Y);
  farmer = createFarmer(40, GROUND_Y);
  game.score = 0;
  game.bonus = 0;
  game.corn = 0;
  game.distance = 0;
  game.lives = 3;
  game.stage = 0;
  game.alert = 0;
  game.state = 'playing';
  game.endKind = null;
  game.camX = 0;
  game.boostUntil = 0;
  audio.startMusic();
  audio.play('gobble');
}

function endRun(kind) {
  game.state = kind;
  game.endKind = kind;
  audio.stopMusic();
  audio.play(kind === 'escaped' ? 'escaped' : 'caught');
  if (game.score > game.best) game.best = Math.floor(game.score);
  try { localStorage.setItem('gobble-dash-best', String(game.best)); } catch (e) { /* private mode */ }
}

try { game.best = parseInt(localStorage.getItem('gobble-dash-best') || '0', 10) || 0; } catch (e) { /* ignore */ }

function hurtPlayer(reason) {
  if (turkey.invulnerableUntil > game.now) return;
  game.lives -= 1;
  turkey.invulnerableUntil = game.now + 1800;
  turkey.vx = -320;
  turkey.vy = -420;
  turkey.onGround = false;
  world.shake = 14;
  burst(world, turkey.x + 32, turkey.y + 30, '#e8b06a', 14, 220);
  burst(world, turkey.x + 32, turkey.y + 30, '#d63030', 8, 160);
  audio.play('hurt');
  if (game.lives <= 0) endRun('caught');
}

function update(dt) {
  game.time += dt;
  game.now = performance.now();

  if (game.state === 'playing') {
    const events = [];
    updateWorld(world, dt, events);
    updateTurkey(turkey, input, dt, game.now, world);
    updateFarmer(farmer, turkey, world, dt, game.now, events);

    for (const ev of events) {
      if (ev === 'spotted') audio.play('alarm');
      else if (ev === 'knife') audio.play('knife');
      else if (ev === 'throwKnife') {
        world.thrown.push({
          x: farmer.x + farmer.w, y: farmer.y + 20,
          vx: 520 + world.stage * 40, vy: -260, rot: 0, state: 'fly',
        });
        audio.play('knife');
      }
    }

    // Obstacles block running (but not a jump over them).
    const block = obstacleHit(world, turkey);
    if (block && turkey.onGround && turkey.y + turkey.h > GROUND_Y - block.h + 26) {
      if (turkey.vx > 0) { turkey.x = block.x - turkey.w + 6; turkey.vx = 0; }
    }

    // Pickups
    for (const kind of collectPickups(world, turkey)) {
      if (kind === 'corn') { game.bonus += 50; game.corn += 1; audio.play('pickup'); }
      else if (kind === 'gold') {
        game.bonus += 250; game.corn += 1;
        turkey.boostUntil = game.now + 3000;
        game.boostUntil = turkey.boostUntil;
        audio.play('golden');
        burst(world, turkey.x + 32, turkey.y, '#ffd700', 12, 180);
      } else if (kind === 'heart') {
        game.lives = Math.min(3, game.lives + 1);
        audio.play('golden');
      }
    }

    // Hazards
    if (ovenHit(world, turkey)) hurtPlayer('oven');
    if (knifeHit(world, turkey)) hurtPlayer('knife');
    if (turkey.landedHard) { audio.play('land'); turkey.landedHard = false; }

    // Farmer catch
    const overlap = turkey.x + turkey.w - 14 > farmer.x + 8 && turkey.x + 14 < farmer.x + farmer.w - 8;
    if (overlap && turkey.y + turkey.h > farmer.y + 20 && !turkey.hidden) hurtPlayer('farmer');

    // Score + distance + stage: score is distance covered plus pickup bonus,
    // so it always reflects the run honestly.
    game.distance = Math.max(game.distance, turkey.x / 50);
    game.score = Math.floor(game.distance) * 10 + game.bonus;
    game.stage = stageAt(world, turkey.x);
    world.stage = game.stage;

    // Alert meter: how close the farmer is
    const gap = (turkey.x - farmer.x) / 620;
    game.alert = Math.max(0, Math.min(1, 1 - gap));

    // Camera follows the turkey, never scrolling past the world ends.
    const targetCam = Math.max(0, Math.min(world.width - 1280, turkey.x + turkey.w / 2 - 420));
    game.camX += (targetCam - game.camX) * Math.min(1, dt * 6);

    // Gobble now and then when the farmer is close (comic timing).
    if (game.alert > 0.5 && game.now > game.gobbleAt) {
      game.gobbleAt = game.now + 2500 + Math.random() * 2500;
      audio.play('gobble');
    }

    // Escape!
    if (turkey.x + turkey.w >= ESCAPE_X) endRun('escaped');
  }
}

function render() {
  ctx.save();
  if (world && world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }

  if (game.state === 'title') {
    const buttons = drawTitle(ctx, game.time, game.best);
    game._buttons = buttons;
  } else if (game.state === 'paused') {
    drawWorld(ctx, world, game.camX, game.time);
    ctx.save();
    ctx.translate(-game.camX, 0); // turkey + farmer live in world coordinates
    drawFarmer(ctx, farmer, game.now);
    drawTurkey(ctx, turkey, game.now);
    ctx.restore();
    drawHUD(ctx, game);
    drawPaused(ctx);
  } else if (game.state === 'caught' || game.state === 'escaped') {
    const buttons = drawEnd(ctx, game.state, game, game.time);
    game._buttons = buttons;
  } else {
    drawWorld(ctx, world, game.camX, game.time);
    ctx.save();
    ctx.translate(-game.camX, 0); // turkey + farmer live in world coordinates
    drawFarmer(ctx, farmer, game.now);
    drawTurkey(ctx, turkey, game.now);
    ctx.restore();
    drawHUD(ctx, game);
    if (turkey.hidden) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath(); ctx.roundRect(520, 640, 240, 34, 10); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN — he lost you!', 640, 663);
    }
    if (game.state === 'playing' && game.distance < 8) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath(); ctx.roundRect(380, 120, 520, 40, 10); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RUN RIGHT — the farmer is coming! Jump the fences!', 640, 146);
    }
  }
  ctx.restore();
}

function handleInput() {
  if (input.wasPressed('mute')) {
    const muted = audio.toggleMute();
    if (!muted && game.state === 'playing') audio.startMusic();
  }
  const clicks = input.takeClicks();

  if (game.state === 'title') {
    if (input.wasPressed('confirm') || clicks.length) {
      const b = hitButton(game._buttons || {}, clicks[0]);
      if (input.wasPressed('confirm') || b === 'start') {
        audio.unlock();
        audio.play('click');
        startRun();
      }
    }
  } else if (game.state === 'playing') {
    if (input.wasPressed('pause')) { game.state = 'paused'; audio.stopMusic(); }
  } else if (game.state === 'paused') {
    if (input.wasPressed('pause') || input.wasPressed('confirm')) {
      game.state = 'playing';
      audio.startMusic();
    }
  } else if (game.state === 'caught' || game.state === 'escaped') {
    if (input.wasPressed('restart') || input.wasPressed('confirm') || clicks.length) {
      const b = hitButton(game._buttons || {}, clicks[0]);
      if (input.wasPressed('restart') || input.wasPressed('confirm') || b === 'restart') {
        audio.play('click');
        startRun();
      }
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleInput();
  update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

// --- debug hooks: used by the play-test / screenshot scripts. The game is
// always rendered by its own code; these only drive it to a state.
window.__gobble = {
  get state() { return game.state; },
  get score() { return Math.floor(game.score); },
  get lives() { return game.lives; },
  get distance() { return game.distance; },
  get stage() { return game.stage; },
  get farmerState() { return farmer ? farmer.state : null; },
  get turkey() { return turkey ? { x: turkey.x, y: turkey.y, hidden: turkey.hidden } : null; },
  get farmer() { return farmer ? { x: farmer.x, y: farmer.y } : null; },
  start(seed) { startRun(seed); },
  end(kind) { if (game.state === 'playing') endRun(kind); },
  // Move the turkey along the route (used by play-tests to reach the gate
  // through the real update path — the ESCAPED end still fires in update()).
  warpTo(x) { if (turkey) { turkey.x = x; game.camX = Math.max(0, Math.min(world.width - 1280, x - 420)); } },
  // Stage a gameplay moment for a screenshot: turkey mid-jump over a fence,
  // farmer right behind, corn ahead. Still the game's own render path.
  stageScene(name) {
    if (name === 'cover') {
      startRun(20261127);
      turkey.x = 1500; turkey.y = GROUND_Y - 72 - 90; turkey.vy = -200; turkey.onGround = false;
      farmer.x = 1180; farmer.state = FarmerState.CHASE; farmer.spottedFlash = performance.now() + 60000;
      game.camX = 1080; game.bonus = 940; game.distance = 30; game.corn = 6;
    } else if (name === 'kitchen') {
      startRun(7);
      // Turkey just before the first glowing oven (x 13867), farmer closing in.
      turkey.x = 13650; turkey.y = GROUND_Y - 72; turkey.onGround = true;
      farmer.x = 13350; farmer.state = FarmerState.CHASE; farmer.spottedFlash = performance.now() + 60000;
      game.camX = 13250; game.bonus = 1130; game.distance = 273; game.corn = 21; game.stage = 2; world.stage = 2;
    }
  },
  holdKey(code, ms) {
    window.dispatchEvent(new KeyboardEvent('keydown', { code }));
    setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code })), ms);
  },
};

requestAnimationFrame(frame);
