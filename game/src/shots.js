// ?shot=fight|cast|log|shop staging: real game states, pre-populated through
// the game's own catch/economy rules, frozen so renders are deterministic.
import { VIEW } from './config.js';
import { speciesById } from './species.js';
import { recordCatch, addRing, addSplash } from './world.js';

function giveCatch(w, id, kg, coins, cm, atMin) {
  return recordCatch(w, { species: speciesById(id), kg, coins, cm }, atMin);
}
function stockTheDay(w) {
  // A believable day so far: dawn trout, perch at the reeds, a heavy carp…
  giveCatch(w, 'bluegill', 0.42, 11, 21, 392);
  giveCatch(w, 'trout', 1.35, 52, 41, 438);
  giveCatch(w, 'perch', 0.61, 17, 27, 522);
  giveCatch(w, 'minnow', 0.05, 2, 11, 571);
  giveCatch(w, 'carp', 2.9, 44, 52, 664);
  giveCatch(w, 'bass', 1.8, 58, 44, 905);
}
export function stageShot(w, name) {
  if (!name) return false;
  w.frozen = true;
  w.t = 12.4;
  if (name === 'fight') {
    stockTheDay(w);
    w.coins = 342; w.timeMin = 1062; // golden hour
    w.rod = 1; w.owned.rod[1] = true; w.bait = 1; w.owned.bait[1] = true;
    w.anglerX = 352;
    const bass = speciesById('bass');
    w.phase = 'fight';
    w.fight = {
      rolled: { species: bass, kg: 2.7, coins: 74, cm: 51 },
      dist: 0.52, stamina: 0.54, tension: 0.58, strength: 1.15,
      burstIn: 2.4, burst: 0.7, warn: 0, overT: 0, slackT: 0, x: 852, splashT: 0,
    };
    w.bobber = { x: 852, y: VIEW.waterY + 6, dip: 1 };
    for (let i = 0; i < 4; i++) addRing(w, 852, VIEW.waterY + 10, i % 2 === 0);
    w.rings.forEach((r, i) => { r.r = 16 + i * 26; });
    addSplash(w, 852, VIEW.waterY + 2, 40, 1.25);
    w.particles.forEach((p, i) => { p.y -= Math.abs(p.vy) * 0.16; p.x += Math.sin(i * 2.7) * 46; p.r *= 1.35; });
    w.shadows.push(
      { sp: speciesById('perch'), x: 700, y: 592, len: 84, dir: 1, speed: 20, orbit: 1 },
      { sp: speciesById('bluegill'), x: 1010, y: 640, len: 70, dir: -1, speed: 18, orbit: 3 },
    );
    w.toast = 'Hooked! Something HEAVY is on!'; w.toastT = 3;
  } else if (name === 'cast') {
    w.coins = 96; w.timeMin = 386; // dawn
    giveCatch(w, 'bluegill', 0.38, 10, 20, 372);
    w.anglerX = 318; w.aimX = 905;
    w.phase = 'casting';
    w.castArc = { x0: 430, y0: 286, x1: 905, y1: VIEW.waterY + 6, t: 0.58, dur: 0.85, sweet: true };
    w.power = 0.76;
    w.shadows.push(
      { sp: speciesById('trout'), x: 880, y: 586, len: 104, dir: -1, speed: 22, orbit: 0 },
      { sp: speciesById('perch'), x: 742, y: 626, len: 78, dir: 1, speed: 18, orbit: 2 },
      { sp: speciesById('minnow'), x: 598, y: 566, len: 52, dir: 1, speed: 26, orbit: 4 },
    );
    w.toast = 'First cast of the day…'; w.toastT = 3;
  } else if (name === 'log') {
    stockTheDay(w);
    giveCatch(w, 'koi', 1.4, 310, 43, 368);
    giveCatch(w, 'pike', 2.6, 96, 63, 798);
    w.coins = 428; w.timeMin = 1018; w.anglerX = 330;
    w.panel = 'log';
  } else if (name === 'shop') {
    stockTheDay(w);
    w.coins = 386; w.timeMin = 968; w.anglerX = 330;
    w.rod = 1; w.owned.rod[1] = true;
    w.line = 1; w.owned.line[1] = true;
    w.panel = 'shop';
  } else {
    return false;
  }
  return true;
}
export function shotFromQuery(search) {
  const m = /[?&]shot=([a-z]+)/.exec(search || '');
  return m ? m[1] : null;
}
