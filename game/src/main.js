// Boot, fixed-step loop, and wiring scene + interface + input together.
import { VIEW } from './config.js';
import { makeRng, seedFromQuery } from './random.js';
import { createWorld, updateWorld, hintFor } from './world.js';
import { drawScene } from './render.js';
import { drawInterface } from './panels.js';
import { createInput } from './input.js';
import { stageShot, shotFromQuery } from './shots.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const world = createWorld(makeRng(seedFromQuery(window.location.search)));
const staged = stageShot(world, shotFromQuery(window.location.search));
const input = createInput(canvas, world);
if (!staged) {
  world.toast = 'Dawn. The lake is calm and the fish are hungry.';
  world.toastT = 4;
}
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.style.width = Math.floor(VIEW.w * scale) + 'px';
  canvas.style.height = Math.floor(VIEW.h * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
let acc = 0;
let statusT = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  const step = 1 / 60;
  let guard = 0;
  while (acc >= step && guard < 6) {
    updateWorld(world, step, input);
    acc -= step; guard += 1;
  }
  drawScene(ctx, world);
  drawInterface(ctx, world);
  statusT -= dt;
  if (status && statusT <= 0) {
    statusT = 0.6;
    status.textContent = 'First Light Pier. ' + hintFor(world) +
      ' Caught today: ' + world.today.length + '. Coins: ' + world.coins + '.';
  }
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
