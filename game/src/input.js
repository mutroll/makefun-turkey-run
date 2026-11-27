// input.js — keyboard + mouse input for Gobble Dash.
// One job: track which keys are held, edge-triggered presses, and mouse clicks.

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    ArrowDown: 'hide', KeyS: 'hide',
    Enter: 'confirm', KeyP: 'pause', Escape: 'pause',
    KeyM: 'mute', KeyR: 'restart',
  };

  function onKeyDown(e) {
    const action = KEYMAP[e.code];
    if (!action) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) pressed.add(action);
    held.add(action);
  }
  function onKeyUp(e) {
    const action = KEYMAP[e.code];
    if (action) held.delete(action);
  }
  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    clicks.push({ x, y });
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    isHeld(action) { return held.has(action); },
    wasPressed(action) { return pressed.has(action); },
    // Drain click queue; call once per frame after the screens consumed it.
    takeClicks() { const out = clicks.splice(0, clicks.length); return out; },
    endFrame() { pressed.clear(); },
  };
}
