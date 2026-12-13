// Game state and rules: cast, wait, read the bite, fight on tension, land the
// catch, sell the creel, and watch the clock run dawn to dusk.
import { VIEW, DAY, RODS, BAITS, LINES, zoneAt, dayPart, clockLabel } from './config.js';
import { rollCatch, speciesById } from './species.js';
import { sfx } from './sound.js';

export function createWorld(rng) {
  return {
    rng, t: 0, day: 1, timeMin: DAY.startMin, coins: 40,
    phase: 'idle', panel: null, paused: false, frozen: false,
    anglerX: 330, aimX: 820, power: 0, powerDir: 1,
    bobber: null, castArc: null, wait: null, fight: null, leap: null,
    lastCatch: null, toast: '', toastT: 0, hintOverride: '',
    creel: [], today: [], log: {}, recent: [],
    rod: 0, bait: 0, line: 0,
    owned: { rod: [true, false, false], bait: [true, false, false], line: [true, false, false] },
    shadows: [], rings: [], particles: [], buttons: [],
    stats: { casts: 0, hooked: 0, snapped: 0, escaped: 0 },
    summary: null, clickPulse: 0,
  };
}
export function rodTip(w) {
  const bend = w.phase === 'fight' && w.fight ? w.fight.tension * 46
    : w.phase === 'charging' ? w.power * 26 : 6;
  return { x: w.anglerX + 118 - bend * 0.55, y: VIEW.deckY - 168 + bend };
}
export function creelValue(w) { return w.creel.reduce((s, c) => s + c.coins, 0); }
export function todayValue(w) { return w.today.reduce((s, c) => s + c.coins, 0); }
function toast(w, msg) { w.toast = msg; w.toastT = 3.2; }
export function addRing(w, x, y, big) { w.rings.push({ x, y, r: big ? 10 : 5, a: 0.75, big: !!big }); }
export function addSplash(w, x, y, n, power) {
  for (let i = 0; i < n; i++) {
    w.particles.push({
      x, y, vx: w.rng.range(-70, 70) * (power || 1), vy: w.rng.range(-230, -70) * (power || 1),
      life: w.rng.range(0.35, 0.8), r: w.rng.range(1.6, 4.2),
    });
  }
}
function advanceTime(w, min) { w.timeMin = Math.min(DAY.endMin + 30, w.timeMin + min); }
function maybeEndDay(w) {
  if (w.timeMin >= DAY.endMin && (w.phase === 'idle')) { endDay(w); return true; }
  return false;
}
export function endDay(w) {
  const best = w.today.slice().sort((a, b) => b.coins - a.coins)[0] || null;
  w.summary = {
    day: w.day, count: w.today.length, kg: w.today.reduce((s, c) => s + c.kg, 0),
    value: todayValue(w), best,
  };
  w.phase = 'summary'; w.panel = null;
}
export function nextDawn(w) {
  w.day += 1; w.timeMin = DAY.startMin; w.today = []; w.summary = null;
  w.phase = 'idle'; toast(w, 'Day ' + w.day + ' — first light on the pier.');
}

// Record a landed fish through the same path the real catch uses.
export function recordCatch(w, rolled, whenMin) {
  const entry = {
    id: rolled.species.id, name: rolled.species.name, kg: rolled.kg,
    coins: rolled.coins, cm: rolled.cm, at: clockLabel(whenMin ?? w.timeMin),
  };
  const rec = w.log[entry.id] || { count: 0, bestKg: 0 };
  entry.isNew = rec.count === 0;
  rec.count += 1; rec.bestKg = Math.max(rec.bestKg, entry.kg);
  w.log[entry.id] = rec;
  w.creel.push(entry); w.today.push(entry);
  w.recent.unshift(entry); w.recent = w.recent.slice(0, 8);
  return entry;
}

// ---- casting -------------------------------------------------------------
export function beginCharge(w) {
  if (w.phase !== 'idle' || w.panel) return;
  w.phase = 'charging'; w.power = 0; w.powerDir = 1;
}
export function releaseCast(w) {
  if (w.phase !== 'charging') return;
  const rod = RODS[w.rod];
  const sweet = w.power > 0.62 && w.power < 0.88;
  const reach = (260 + w.power * 620) * rod.power;
  const aimPull = (w.aimX - (w.anglerX + 150)) * 0.35;
  let landX = w.anglerX + 150 + reach * 0.72 + aimPull;
  if (!sweet) landX += w.rng.range(-46, 46) * (w.rod === 2 ? 0.4 : 1);
  landX = Math.max(492, Math.min(1246, landX));
  const tip = rodTip(w);
  w.castArc = { x0: tip.x, y0: tip.y, x1: landX, y1: VIEW.waterY + 6, t: 0, dur: 0.85, sweet };
  w.phase = 'casting'; w.stats.casts += 1;
  advanceTime(w, 14);
  sfx.cast();
  if (sweet) toast(w, 'Clean cast — right in the ' + zoneAt(landX).label.toLowerCase() + '.');
}
function landBobber(w) {
  const x = w.castArc.x1;
  w.bobber = { x, y: VIEW.waterY + 6, dip: 0 };
  w.castArc = null;
  addRing(w, x, VIEW.waterY + 8, true); addSplash(w, x, VIEW.waterY + 4, 10, 0.55);
  sfx.plip();
  const zone = zoneAt(x);
  const rolled = rollCatch(w.rng, zone.id, dayPart(w.timeMin), w.bait);
  w.wait = {
    rolled, zone, t: 0,
    biteAt: w.rng.range(2.6, 6.5),
    nibbles: [w.rng.range(0.9, 1.8), w.rng.range(1.9, 3.0)].filter((n) => n < 5.5),
    nibbled: 0, biteWindow: 0, state: 'waiting',
  };
  w.phase = 'waiting';
  // Curious shadows drift in toward the bobber.
  for (let i = 0; i < 3; i++) {
    w.shadows.push({
      sp: i === 0 ? rolled.species : speciesById(w.rng.pick(['minnow', 'bluegill', 'perch'])),
      x: x + w.rng.range(-260, 260), y: VIEW.waterY + w.rng.range(46, 130),
      len: w.rng.range(52, 96), dir: 1, speed: w.rng.range(14, 30), orbit: w.rng.range(0, 6.28),
    });
  }
}

// ---- hook / fight ----------------------------------------------------------
export function pressAction(w) {
  // One button (SPACE / click) means different things per phase — like real fishing.
  if (w.panel || w.paused) return;
  if (w.phase === 'idle') beginCharge(w);
  else if (w.phase === 'waiting') tryHook(w);
  else if (w.phase === 'caught') { w.phase = 'idle'; w.lastCatch = null; maybeEndDay(w); }
  else if (w.phase === 'summary') nextDawn(w);
}
export function releaseAction(w) {
  if (w.phase === 'charging') releaseCast(w);
}
function tryHook(w) {
  const wait = w.wait; if (!wait) return;
  if (wait.state === 'bite') {
    const r = wait.rolled;
    const sizeFrac = (r.kg - r.species.kg[0]) / (r.species.kg[1] - r.species.kg[0] || 1);
    w.fight = {
      rolled: r, dist: 1, stamina: 1, tension: 0.42,
      strength: r.species.fight * (0.65 + sizeFrac * 0.8),
      burstIn: w.rng.range(1.6, 3.2), burst: 0, warn: 0,
      overT: 0, slackT: 0, x: w.bobber.x, splashT: 0,
    };
    w.phase = 'fight'; w.wait = null; w.stats.hooked += 1;
    sfx.hook(); sfx.splash(true);
    addSplash(w, w.bobber.x, VIEW.waterY + 4, 26, 1.15);
    toast(w, 'Hooked! Something ' + (sizeFrac > 0.65 ? 'HEAVY' : 'lively') + ' is on!');
  } else {
    // Struck at a nibble: usually you spook it, sometimes you snag it anyway.
    if (w.rng.chance(0.22)) { w.wait.state = 'bite'; w.wait.biteWindow = 0.55; tryHook(w); return; }
    sfx.escape(); toast(w, 'Too eager — you spooked it. Wait for the plunge!');
    w.wait = null; w.bobber = null; w.phase = 'idle'; advanceTime(w, 8); maybeEndDay(w);
  }
}
function loseFish(w, kind) {
  if (kind === 'snap') { sfx.snap(); w.stats.snapped += 1; toast(w, 'SNAP! The line gave out. Ease off in the bursts.'); }
  else { sfx.escape(); w.stats.escaped += 1; toast(w, 'It shook free in the slack. Keep some tension on.'); }
  if (w.fight) addSplash(w, w.fight.x, VIEW.waterY + 4, 18, 0.9);
  w.fight = null; w.bobber = null; w.phase = 'idle';
  advanceTime(w, 10); maybeEndDay(w);
}
function landFish(w) {
  const r = w.fight.rolled;
  w.leap = { rolled: r, t: 0, dur: 0.95, x0: w.fight.x, x1: w.anglerX + 92 };
  w.fight = null; w.bobber = null; w.phase = 'leap';
  sfx.splash(true);
  addSplash(w, w.leap.x0, VIEW.waterY + 4, 30, 1.25);
}
function finishLeap(w) {
  const entry = recordCatch(w, w.leap.rolled);
  w.lastCatch = entry; w.leap = null; w.phase = 'caught';
  advanceTime(w, 12);
  sfx.catchChime();
  toast(w, entry.isNew ? 'NEW SPECIES for the logbook!' : 'Into the creel it goes.');
}

// ---- shop ------------------------------------------------------------------
export function sellCreel(w) {
  const v = creelValue(w);
  if (!v) { sfx.denied(); toast(w, 'The creel is empty.'); return; }
  w.coins += v; w.creel = []; sfx.coin();
  toast(w, 'Sold the creel for ' + v + ' coins.');
}
export function buyOrEquip(w, kind, index) {
  const table = kind === 'rod' ? RODS : kind === 'bait' ? BAITS : LINES;
  const item = table[index];
  if (w.owned[kind][index]) { w[kind] = index; sfx.buy(); toast(w, item.name + ' equipped.'); return; }
  if (w.coins < item.price) { sfx.denied(); toast(w, 'Not enough coins for the ' + item.name + '.'); return; }
  w.coins -= item.price; w.owned[kind][index] = true; w[kind] = index;
  sfx.buy(); toast(w, item.name + ' bought and equipped!');
}

// ---- per-frame update --------------------------------------------------------
export function updateWorld(w, dt, input) {
  if (w.paused || w.frozen) return;
  w.t += dt;
  if (w.toastT > 0) w.toastT -= dt;
  for (const r of w.rings) { r.r += dt * (r.big ? 66 : 42); r.a -= dt * 0.55; }
  w.rings = w.rings.filter((r) => r.a > 0.02);
  for (const p of w.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; }
  w.particles = w.particles.filter((p) => p.life > 0 && p.y < VIEW.waterY + 26);
  updateShadows(w, dt);

  if (w.phase === 'idle' && !w.panel) {
    if (input.left) w.anglerX = Math.max(120, w.anglerX - 210 * dt);
    if (input.right) w.anglerX = Math.min(430, w.anglerX + 210 * dt);
  }
  if (w.phase === 'charging') {
    w.power += w.powerDir * dt * 0.85;
    if (w.power >= 1) { w.power = 1; w.powerDir = -1; }
    if (w.power <= 0) { w.power = 0; w.powerDir = 1; }
  }
  if (w.phase === 'casting' && w.castArc) {
    w.castArc.t += dt / w.castArc.dur;
    if (w.castArc.t >= 1) landBobber(w);
  }
  if (w.phase === 'waiting' && w.wait) updateWaiting(w, dt);
  if (w.phase === 'fight' && w.fight) updateFight(w, dt, input);
  if (w.phase === 'leap' && w.leap) {
    w.leap.t += dt / w.leap.dur;
    if (w.leap.t >= 1) finishLeap(w);
  }
}
function updateShadows(w, dt) {
  const targetX = w.bobber ? w.bobber.x : (w.fight ? w.fight.x : 900);
  for (const s of w.shadows) {
    s.orbit += dt * 0.55;
    const tx = targetX + Math.cos(s.orbit) * 130;
    const ty = VIEW.waterY + 78 + Math.sin(s.orbit * 1.7) * 38;
    const dx = tx - s.x;
    s.dir = dx >= 0 ? 1 : -1;
    s.x += Math.max(-s.speed * dt * 3, Math.min(s.speed * dt * 3, dx * dt * 1.4));
    s.y += (ty - s.y) * dt * 1.2;
  }
  if (w.shadows.length > 7) w.shadows.splice(0, w.shadows.length - 7);
}
function updateWaiting(w, dt) {
  const wait = w.wait;
  wait.t += dt;
  w.bobber.dip = Math.max(0, w.bobber.dip - dt * 2.4);
  if (wait.state === 'waiting') {
    if (wait.nibbled < wait.nibbles.length && wait.t >= wait.nibbles[wait.nibbled]) {
      wait.nibbled += 1; w.bobber.dip = 0.45;
      addRing(w, w.bobber.x, VIEW.waterY + 8, false); sfx.nibble();
    }
    if (wait.t >= wait.biteAt) {
      wait.state = 'bite'; wait.biteWindow = 0.95; w.bobber.dip = 1;
      addRing(w, w.bobber.x, VIEW.waterY + 8, true);
      addSplash(w, w.bobber.x, VIEW.waterY + 2, 14, 0.8); sfx.bite();
    }
  } else {
    wait.biteWindow -= dt;
    w.bobber.dip = 1;
    if (wait.biteWindow <= 0) {
      sfx.escape(); toast(w, 'Too slow — it took the bait and left.');
      w.wait = null; w.bobber = null; w.phase = 'idle';
      advanceTime(w, 8); maybeEndDay(w);
    }
  }
}
function updateFight(w, dt, input) {
  const f = w.fight;
  const grip = LINES[w.line].grip;
  // Burst cycle: telegraphed thrash warning, then the run itself.
  if (f.burst > 0) f.burst -= dt;
  else if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) { f.burst = w.rng.range(0.9, 1.5); sfx.splash(false); } }
  else {
    f.burstIn -= dt;
    if (f.burstIn <= 0) { f.warn = 0.75; f.burstIn = w.rng.range(2.2, 4.2) / Math.max(0.4, f.strength); }
  }
  const bursting = f.burst > 0;
  if (input.hold) {
    const gain = bursting ? 0.11 : 0.35;
    f.dist -= dt * gain * (1.25 - f.strength * 0.32);
    f.tension += dt * (0.34 + f.strength * 0.30) * (bursting ? 1.9 : 1) / grip;
    f.stamina -= dt * (f.tension > 0.3 && f.tension < 0.82 ? 0.19 : 0.08);
    if (w.rng.chance(dt * 9)) sfx.reelClick();
  } else {
    f.tension -= dt * 0.42;
    if (bursting) f.dist += dt * 0.16 * f.strength;
    else f.dist += dt * 0.012;
    f.stamina -= dt * 0.02;
  }
  if (bursting) f.tension += dt * 0.22 * f.strength / grip;
  f.tension = Math.max(0, Math.min(1.12, f.tension));
  f.dist = Math.max(0, Math.min(1.05, f.dist));
  f.stamina = Math.max(0, f.stamina);
  const nearX = w.anglerX + 190, farX = 1180;
  f.x = nearX + f.dist * (farX - nearX) * 0.82;
  f.splashT -= dt;
  if (f.splashT <= 0) {
    f.splashT = bursting ? 0.12 : 0.4;
    addSplash(w, f.x, VIEW.waterY + 4, bursting ? 9 : 4, bursting ? 1.1 : 0.6);
    addRing(w, f.x, VIEW.waterY + 8, bursting);
    if (bursting) sfx.splash(false);
  }
  if (f.tension > 0.97) { f.overT += dt; if (f.overT > 0.55 / grip + 0.25) return loseFish(w, 'snap'); }
  else f.overT = Math.max(0, f.overT - dt * 2);
  if (f.tension < 0.06 && f.dist > 0.15) { f.slackT += dt; if (f.slackT > 2.3) return loseFish(w, 'slack'); }
  else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (f.tension > 0.85 && w.rng.chance(dt * 3)) sfx.strain();
  if (f.dist <= 0.02 || (f.stamina <= 0 && f.dist < 0.3)) landFish(w);
}
export function hintFor(w) {
  if (w.panel === 'shop') return 'Click gear to buy / equip · S sells the creel · B or Esc closes';
  if (w.panel === 'log') return 'L or Esc closes the logbook';
  if (w.panel === 'help') return 'H or Esc closes help';
  if (w.paused) return 'Paused — P to resume';
  if (w.phase === 'fight' && w.fight) {
    if (w.fight.warn > 0) return 'It is thrashing — a burst is coming. EASE OFF!';
    if (w.fight.tension > 0.85) return 'Line singing! Release before it snaps!';
    if (w.fight.tension < 0.12) return 'Too slack — reel to keep tension in the green!';
  }
  if (w.phase === 'waiting' && w.wait && w.wait.state === 'bite') return 'PLUNGE! Hook it NOW!';
  return { idle: '←/→ walk · mouse aims · HOLD SPACE to charge the cast · B shop · L logbook',
    charging: 'Release in the gold band for a clean cast…', casting: 'Away it goes…',
    waiting: 'Nibbles dip the bobber. A real bite PLUNGES it — then SPACE!',
    fight: 'HOLD to reel, RELEASE to ease. Keep tension in the green.',
    leap: 'Look at that leap!', caught: 'SPACE to keep fishing',
    summary: 'SPACE for the next dawn' }[w.phase] || '';
}
