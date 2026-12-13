// Interface: HUD top bar, power/tension gauges, catch card, logbook, shop,
// day summary and help. Panels sit over the sky/pier so the water stays clear.
import { VIEW, RODS, BAITS, LINES, clockLabel, dayPart } from './config.js';
import { SPECIES, speciesById } from './species.js';
import { creelValue, todayValue, hintFor } from './world.js';
import { drawFish } from './fishart.js';

const INK = '#21303c', PAPER = 'rgba(255,251,238,0.96)', ACCENT = '#b85c38';
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panelBox(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,25,35,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 7;
  ctx.fillStyle = PAPER; roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 18); ctx.stroke();
}
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || INK;
  ctx.font = (weight || 700) + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function button(w, ctx, x, y, bw, bh, label, action, opts = {}) {
  ctx.fillStyle = opts.fill || '#fff8e8';
  roundRect(ctx, x, y, bw, bh, 10); ctx.fill();
  ctx.strokeStyle = opts.stroke || '#c9a86a'; ctx.lineWidth = 2; roundRect(ctx, x, y, bw, bh, 10); ctx.stroke();
  text(ctx, label, x + bw / 2, y + bh / 2 + 1, opts.size || 17, opts.color || INK, 'center', 800);
  w.buttons.push({ x, y, w: bw, h: bh, action });
}

export function drawInterface(ctx, w) {
  w.buttons = [];
  drawHud(ctx, w);
  if (w.phase === 'charging' || w.phase === 'casting') drawPowerMeter(ctx, w);
  if (w.phase === 'fight' && w.fight) drawTensionGauge(ctx, w);
  if (w.phase === 'caught' && w.lastCatch) drawCatchCard(ctx, w);
  if (w.phase === 'summary' && w.summary) drawDaySummary(ctx, w);
  if (w.panel === 'log') drawLogbook(ctx, w);
  if (w.panel === 'shop') drawShop(ctx, w);
  if (w.panel === 'help') drawHelp(ctx, w);
  if (w.paused) {
    ctx.fillStyle = 'rgba(15,30,45,0.45)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, 'PAUSED', VIEW.w / 2, 360, 54, '#fff8e8', 'center', 900);
    text(ctx, 'P to resume · the fish will wait', VIEW.w / 2, 412, 21, '#ffe9b8', 'center', 700);
  }
  drawHintBar(ctx, w);
  if (w.toastT > 0 && w.toast) {
    ctx.save(); ctx.globalAlpha = Math.min(1, w.toastT);
    const tw = Math.max(340, w.toast.length * 11.5);
    ctx.fillStyle = 'rgba(24,40,52,0.88)';
    roundRect(ctx, VIEW.w / 2 - tw / 2, 86, tw, 44, 22); ctx.fill();
    text(ctx, w.toast, VIEW.w / 2, 109, 20, '#fff3d0', 'center', 800);
    ctx.restore();
  }
}
function drawHud(ctx, w) {
  ctx.fillStyle = 'rgba(22,38,50,0.86)';
  ctx.fillRect(0, 0, VIEW.w, 64);
  ctx.fillStyle = '#c9a86a'; ctx.fillRect(0, 64, VIEW.w, 3);
  text(ctx, 'FIRST LIGHT PIER', 22, 33, 25, '#ffe9b8', 'left', 900);
  text(ctx, 'Day ' + w.day, 268, 33, 19, '#cfe0ea', 'left', 700);
  // clock with sun arc
  const f = (w.timeMin - 360) / 780;
  ctx.strokeStyle = 'rgba(255,233,184,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(452, 52, 34, Math.PI, 0); ctx.stroke();
  const sx = 452 + Math.cos(Math.PI - f * Math.PI) * 34;
  const sy = 52 - Math.sin(f * Math.PI) * 34;
  ctx.fillStyle = '#ffca6a'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
  text(ctx, clockLabel(w.timeMin), 500, 26, 24, '#ffffff', 'left', 900);
  text(ctx, dayPart(w.timeMin), 500, 49, 14, '#a9c4d4', 'left', 700);
  // coins / catches / creel / bait
  ctx.fillStyle = '#ffca3c'; ctx.beginPath(); ctx.arc(648, 32, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(w.coins), 670, 33, 25, '#ffffff', 'left', 900);
  drawFish(ctx, speciesById('perch'), 782, 32, 52, 1, 0);
  text(ctx, 'Caught today: ' + w.today.length, 818, 33, 21, '#ffffff', 'left', 800);
  text(ctx, 'Creel ' + creelValue(w) + 'c · ' + BAITS[w.bait].name.split(' ')[0], 1006, 33, 16, '#cfe0ea', 'left', 700);
  button(w, ctx, 1166, 12, 46, 40, 'B', 'shop', { size: 19 });
  button(w, ctx, 1218, 12, 46, 40, 'L', 'log', { size: 19 });
}
function drawHintBar(ctx, w) {
  ctx.fillStyle = 'rgba(22,38,50,0.82)';
  roundRect(ctx, 250, VIEW.h - 58, 780, 44, 22); ctx.fill();
  text(ctx, hintFor(w), VIEW.w / 2, VIEW.h - 35, 19, '#fff3d0', 'center', 750);
}
function drawPowerMeter(ctx, w) {
  const x = 470, y = 686, bw = 420, bh = 30;
  ctx.fillStyle = 'rgba(22,38,50,0.88)'; roundRect(ctx, x - 16, y - 44, bw + 32, 96, 16); ctx.fill();
  text(ctx, 'CAST POWER', x + bw / 2, y - 24, 17, '#ffe9b8', 'center', 900);
  ctx.fillStyle = '#31465a'; roundRect(ctx, x, y, bw, bh, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,202,60,0.85)';
  ctx.fillRect(x + bw * 0.62, y, bw * 0.26, bh); // sweet-spot band
  const grad = ctx.createLinearGradient(x, 0, x + bw, 0);
  grad.addColorStop(0, '#7db35a'); grad.addColorStop(0.65, '#ffca3c'); grad.addColorStop(1, '#d8402e');
  ctx.fillStyle = grad; roundRect(ctx, x, y, bw * w.power, bh, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + bw * w.power - 3, y - 6, 6, bh + 12);
}
function drawTensionGauge(ctx, w) {
  const f = w.fight;
  const x = 330, y = 646, bw = 620, bh = 34;
  ctx.fillStyle = 'rgba(22,38,50,0.9)'; roundRect(ctx, x - 20, y - 52, bw + 40, 118, 18); ctx.fill();
  text(ctx, f.rolled.species.name.toUpperCase() + ' ON THE LINE', x, y - 32, 19, '#ffe9b8', 'left', 900);
  text(ctx, f.warn > 0 ? 'THRASHING — EASE OFF!' : f.burst > 0 ? 'IT RUNS!' : 'keep it in the green',
    x + bw, y - 32, 18, f.warn > 0 || f.burst > 0 ? '#ff9a7d' : '#a9c4d4', 'right', 900);
  ctx.fillStyle = '#31465a'; roundRect(ctx, x, y, bw, bh, 10); ctx.fill();
  ctx.fillStyle = 'rgba(125,179,90,0.9)'; ctx.fillRect(x + bw * 0.22, y, bw * 0.6, bh); // green band
  ctx.fillStyle = 'rgba(216,64,46,0.9)'; ctx.fillRect(x + bw * 0.88, y, bw * 0.12, bh);
  const tcol = f.tension > 0.88 ? '#ff5a3c' : f.tension < 0.14 ? '#8ab6d8' : '#ffe27a';
  ctx.fillStyle = tcol; roundRect(ctx, x, y, bw * Math.min(1, f.tension), bh, 10); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + bw * Math.min(1, f.tension) - 3, y - 7, 6, bh + 14);
  text(ctx, 'LINE TENSION', x + bw / 2, y + bh / 2 + 1, 16, '#21303c', 'center', 900);
  // stamina + distance
  ctx.fillStyle = '#31465a'; roundRect(ctx, x, y + 46, bw * 0.62, 13, 6); ctx.fill();
  ctx.fillStyle = '#e8862e'; roundRect(ctx, x, y + 46, bw * 0.62 * f.stamina, 13, 6); ctx.fill();
  text(ctx, 'fish stamina', x, y + 74, 13, '#a9c4d4', 'left', 700);
  text(ctx, 'distance ' + Math.round(f.dist * 38) + ' m', x + bw, y + 74, 15, '#cfe0ea', 'right', 800);
}
function drawCatchCard(ctx, w) {
  const c = w.lastCatch, sp = speciesById(c.id);
  const x = 730, y = 128, bw = 470, bh = 330;
  panelBox(ctx, x, y, bw, bh);
  text(ctx, c.isNew ? '★ NEW SPECIES! ★' : 'CAUGHT!', x + bw / 2, y + 40, 30, c.isNew ? '#b8860b' : ACCENT, 'center', 900);
  // portrait water
  const g = ctx.createLinearGradient(0, y + 66, 0, y + 196);
  g.addColorStop(0, '#6fb3c4'); g.addColorStop(1, '#2c6478');
  ctx.fillStyle = g; roundRect(ctx, x + 26, y + 66, bw - 52, 130, 14); ctx.fill();
  drawFish(ctx, sp, x + bw / 2, y + 132, 300, 1, w.t);
  text(ctx, sp.name, x + bw / 2, y + 226, 34, INK, 'center', 900);
  text(ctx, c.kg.toFixed(2) + ' kg · ' + c.cm + ' cm · ' + sp.rarity, x + bw / 2, y + 262, 21, '#5a6a74', 'center', 750);
  text(ctx, 'worth ' + c.coins + ' coins · caught ' + c.at + ' · today: ' + w.today.length,
    x + bw / 2, y + 296, 20, '#7a5a1e', 'center', 800);
}
function drawDaySummary(ctx, w) {
  const s = w.summary;
  ctx.fillStyle = 'rgba(20,28,52,0.4)'; ctx.fillRect(0, 64, VIEW.w, VIEW.h - 64);
  const x = 340, y = 150, bw = 600, bh = 430;
  panelBox(ctx, x, y, bw, bh);
  text(ctx, 'DUSK — DAY ' + s.day + ' DONE', x + bw / 2, y + 52, 36, ACCENT, 'center', 900);
  text(ctx, 'What the day was worth', x + bw / 2, y + 94, 21, '#5a6a74', 'center', 700);
  const rows = [
    ['Fish caught', String(s.count)],
    ['Total weight', s.kg.toFixed(2) + ' kg'],
    ['Value in creel + sold', s.value + ' coins'],
    ['Best fish', s.best ? s.best.name + ' · ' + s.best.kg.toFixed(2) + ' kg · ' + s.best.coins + 'c' : '—'],
    ['Coins in pocket', String(w.coins)],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 152 + i * 46;
    text(ctx, k, x + 56, ry, 22, '#5a6a74', 'left', 700);
    text(ctx, v, x + bw - 56, ry, 23, INK, 'right', 900);
  });
  if (s.best) drawFish(ctx, speciesById(s.best.id), x + bw / 2, y + bh - 52, 190, 1, w.t);
}
function drawLogbook(ctx, w) {
  const x = 150, y = 92, bw = 980, bh = 620;
  panelBox(ctx, x, y, bw, bh);
  text(ctx, 'LOGBOOK — DAY ' + w.day, x + 40, y + 44, 34, ACCENT, 'left', 900);
  text(ctx, 'Today: ' + w.today.length + ' fish · ' + todayValue(w) + ' coins · creel ' + creelValue(w) + 'c',
    x + bw - 40, y + 44, 22, '#7a5a1e', 'right', 900);
  const cols = 5, cw = (bw - 80) / cols, ch = 148;
  SPECIES.forEach((sp, i) => {
    const cx = x + 40 + (i % cols) * cw, cy = y + 82 + Math.floor(i / cols) * ch;
    const rec = w.log[sp.id];
    ctx.fillStyle = rec ? '#eef6ee' : 'rgba(90,106,116,0.12)';
    roundRect(ctx, cx + 5, cy, cw - 10, ch - 12, 12); ctx.fill();
    ctx.strokeStyle = rec ? '#9db89a' : '#c4cdd2'; ctx.lineWidth = 2;
    roundRect(ctx, cx + 5, cy, cw - 10, ch - 12, 12); ctx.stroke();
    if (rec) drawFish(ctx, sp, cx + cw / 2, cy + 46, 118, 1, 0);
    else text(ctx, '?', cx + cw / 2, cy + 46, 44, '#9aabb4', 'center', 900);
    text(ctx, rec ? sp.name : 'Unknown', cx + cw / 2, cy + 92, 16.5, INK, 'center', 850);
    text(ctx, rec ? '×' + rec.count + ' · best ' + rec.bestKg.toFixed(2) + ' kg' : sp.rarity,
      cx + cw / 2, cy + 116, 14.5, '#5a6a74', 'center', 700);
  });
  const ry = y + 82 + 2 * ch + 18;
  text(ctx, 'RECENT CATCHES', x + 40, ry, 19, ACCENT, 'left', 900);
  if (!w.recent.length) text(ctx, 'Nothing yet — the lake is waiting.', x + 40, ry + 38, 19, '#5a6a74', 'left', 700);
  w.recent.slice(0, 5).forEach((c, i) => {
    const cx = x + 40 + i * ((bw - 80) / 5);
    drawFish(ctx, speciesById(c.id), cx + 62, ry + 46, 104, 1, 0);
    text(ctx, c.name, cx + 62, ry + 86, 15, INK, 'center', 800);
    text(ctx, c.at + ' · ' + c.kg.toFixed(2) + ' kg · ' + c.coins + 'c', cx + 62, ry + 108, 13.5, '#5a6a74', 'center', 700);
  });
  button(w, ctx, x + bw - 150, y + bh - 58, 110, 42, 'Close', 'close', { size: 18 });
}
function shopRow(w, ctx, x, y, bw, title, table, kind) {
  text(ctx, title, x, y, 21, ACCENT, 'left', 900);
  table.forEach((item, i) => {
    const bx = x + i * ((bw + 14) / 3), cardW = (bw + 14) / 3 - 14;
    const owned = w.owned[kind][i], equipped = w[kind] === i;
    ctx.fillStyle = equipped ? '#fdf0d0' : '#ffffff';
    roundRect(ctx, bx, y + 20, cardW, 104, 12); ctx.fill();
    ctx.strokeStyle = equipped ? '#e8a13c' : '#d8c9a8'; ctx.lineWidth = equipped ? 3.5 : 2;
    roundRect(ctx, bx, y + 20, cardW, 104, 12); ctx.stroke();
    text(ctx, item.name, bx + cardW / 2, y + 44, 19, INK, 'center', 900);
    // wrap note to two short lines
    const words = item.note.split(' '); let l1 = '', l2 = '';
    for (const word of words) { if ((l1 + ' ' + word).length <= 26 && !l2) l1 = (l1 + ' ' + word).trim(); else l2 = (l2 + ' ' + word).trim(); }
    text(ctx, l1, bx + cardW / 2, y + 66, 14.5, '#5a6a74', 'center', 650);
    if (l2) text(ctx, l2, bx + cardW / 2, y + 84, 14.5, '#5a6a74', 'center', 650);
    const label = equipped ? 'EQUIPPED' : owned ? 'Equip' : item.price + ' coins';
    ctx.fillStyle = equipped ? '#7db35a' : owned ? '#4f93a8' : (w.coins >= item.price ? '#ffca3c' : '#d8d2c4');
    roundRect(ctx, bx + cardW / 2 - 66, y + 94, 132, 26, 9); ctx.fill();
    text(ctx, label, bx + cardW / 2, y + 108, 15.5, equipped ? '#ffffff' : INK, 'center', 900);
    w.buttons.push({ x: bx, y: y + 20, w: cardW, h: 104, action: 'buy:' + kind + ':' + i });
  });
}
function drawShop(ctx, w) {
  const x = 150, y = 92, bw = 980, bh = 620;
  panelBox(ctx, x, y, bw, bh);
  text(ctx, 'PIER SHOP', x + 40, y + 44, 34, ACCENT, 'left', 900);
  ctx.fillStyle = '#ffca3c'; ctx.beginPath(); ctx.arc(x + bw - 300, y + 44, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, w.coins + ' coins', x + bw - 278, y + 45, 25, INK, 'left', 900);
  button(w, ctx, x + bw - 150, y + 22, 110, 44, 'Close', 'close', { size: 18 });
  // creel strip
  ctx.fillStyle = '#eef6ee'; roundRect(ctx, x + 40, y + 76, bw - 80, 64, 12); ctx.fill();
  ctx.strokeStyle = '#9db89a'; ctx.lineWidth = 2; roundRect(ctx, x + 40, y + 76, bw - 80, 64, 12); ctx.stroke();
  text(ctx, 'Creel: ' + w.creel.length + ' fish worth ' + creelValue(w) + ' coins' +
    (w.today.length ? ' · today ' + w.today.length + ' caught, ' + todayValue(w) + 'c' : ''),
    x + 64, y + 108, 21, INK, 'left', 850);
  button(w, ctx, x + bw - 264, y + 88, 200, 42, 'SELL CREEL (S)', 'sell',
    { fill: creelValue(w) ? '#7db35a' : '#d8d2c4', color: '#ffffff', size: 17 });
  shopRow(w, ctx, x + 40, y + 176, bw - 80, 'RODS — cast reach', RODS, 'rod');
  shopRow(w, ctx, x + 40, y + 330, bw - 80, 'BAIT — who comes sniffing', BAITS, 'bait');
  shopRow(w, ctx, x + 40, y + 484, bw - 80, 'LINE — tension tolerance', LINES, 'line');
}
function drawHelp(ctx, w) {
  const x = 290, y = 110, bw = 700, bh = 540;
  panelBox(ctx, x, y, bw, bh);
  text(ctx, 'HOW TO FISH', x + bw / 2, y + 46, 34, ACCENT, 'center', 900);
  const lines = [
    '← / → or A / D — walk the pier. Spots matter!',
    'Mouse — aim the cast ring. Zones: shallows, reed edge, deep.',
    'HOLD SPACE / mouse — charge. Release in the gold band.',
    'Nibbles dip the bobber. A real bite PLUNGES it with a !',
    'SPACE / click on the plunge — set the hook. Early spooks it!',
    'Fight: HOLD to reel, RELEASE to ease. Tension in the green.',
    'A thrash warning means a burst is coming — ease off!',
    'Max tension snaps the line. Full slack lets it shake free.',
    'B — shop (sell creel, rods / bait / line) · L — logbook',
    'H — help · P — pause · M — mute',
    'Dawn species differ from dusk ones. Koi only at first light…',
  ];
  lines.forEach((s, i) => text(ctx, s, x + bw / 2, y + 104 + i * 40, 20, INK, 'center', 700));
  button(w, ctx, x + bw / 2 - 70, y + bh - 64, 140, 44, 'Close', 'close', { size: 18 });
}
