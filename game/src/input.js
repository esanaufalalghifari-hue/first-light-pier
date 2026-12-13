// Keyboard and mouse: walk, aim, charge/reel with one held button, panels.
import { VIEW } from './config.js';
import { pressAction, releaseAction, sellCreel, buyOrEquip } from './world.js';
import { setMuted, isMuted } from './sound.js';

export function createInput(canvas, w) {
  const input = { left: false, right: false, hold: false };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * VIEW.w / r.width, y: (e.clientY - r.top) * VIEW.h / r.height };
  };
  const hitButton = (x, y) => {
    for (let i = w.buttons.length - 1; i >= 0; i--) {
      const b = w.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.action;
    }
    return null;
  };
  const runAction = (action) => {
    if (action === 'shop') w.panel = w.panel === 'shop' ? null : 'shop';
    else if (action === 'log') w.panel = w.panel === 'log' ? null : 'log';
    else if (action === 'close') w.panel = null;
    else if (action === 'sell') sellCreel(w);
    else if (action && action.startsWith('buy:')) {
      const [, kind, idx] = action.split(':');
      buyOrEquip(w, kind, parseInt(idx, 10));
    }
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    w.aimX = Math.max(500, Math.min(1246, p.x));
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toGame(e);
    const action = hitButton(p.x, p.y);
    if (action) { runAction(action); return; }
    if (w.panel) return;
    input.hold = true;
    pressAction(w);
  });
  window.addEventListener('mouseup', () => {
    if (input.hold) { input.hold = false; releaseAction(w); }
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (e.repeat) return;
    if (k === ' ' || k === 'enter') { input.hold = true; pressAction(w); }
    else if (k === 'b') runAction('shop');
    else if (k === 'l') runAction('log');
    else if (k === 'h') w.panel = w.panel === 'help' ? null : 'help';
    else if (k === 'p') w.paused = !w.paused;
    else if (k === 'm') { setMuted(!isMuted()); w.toast = isMuted() ? 'Sound off' : 'Sound on'; w.toastT = 1.6; }
    else if (k === 's' && w.panel === 'shop') sellCreel(w);
    else if (k === 'escape') { if (w.panel) w.panel = null; else w.paused = !w.paused; }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === ' ' || k === 'enter') { input.hold = false; releaseAction(w); }
  });
  return input;
}
