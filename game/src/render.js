// Scene drawing: sky by the clock, layered water, pier, angler, rod and line.
// The interface lives in panels.js; here the water stays unobstructed.
import { VIEW, ZONES } from './config.js';
import { rodTip } from './world.js';
import { drawFish, drawFishShadow } from './fishart.js';

// Palette keyframes across the day: [minute, skyTop, skyLow, waterTop, waterDeep, sun]
const SKY_KEYS = [
  [360, '#7a6aa8', '#f2a56b', '#4a7d8c', '#1d4250', '#ffd9a0'],
  [480, '#6fa8d8', '#f6d9a8', '#4f93a8', '#22505e', '#ffe9b8'],
  [720, '#4f9fd8', '#cfeaf2', '#3f96b0', '#1d5468', '#fff6d8'],
  [960, '#5d9fd0', '#f2e2b0', '#478fa4', '#205264', '#ffedb0'],
  [1060, '#7a6aa8', '#f59a5c', '#4a7d94', '#1d4454', '#ffb36b'],
  [1140, '#353a6e', '#c96a7d', '#33586e', '#162e3e', '#ff9a7d'],
];
function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mixHex(a, b, f) {
  const A = hexRgb(a), B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',') + ')';
}
export function paletteAt(min) {
  let i = 0;
  while (i < SKY_KEYS.length - 2 && min > SKY_KEYS[i + 1][0]) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
  const f = Math.max(0, Math.min(1, (min - a[0]) / (b[0] - a[0])));
  return {
    skyTop: mixHex(a[1], b[1], f), skyLow: mixHex(a[2], b[2], f),
    waterTop: mixHex(a[3], b[3], f), waterDeep: mixHex(a[4], b[4], f),
    sun: mixHex(a[5], b[5], f), dusk: Math.max(0, (min - 1040) / 100),
  };
}

export function drawScene(ctx, w) {
  const pal = paletteAt(w.timeMin);
  drawSky(ctx, w, pal);
  drawHills(ctx, w, pal);
  drawWater(ctx, w, pal);
  drawReedBeds(ctx, w, pal);
  drawZoneLabels(ctx, w);
  for (const s of w.shadows) drawFishShadow(ctx, s.sp, s.x, s.y, s.len, s.dir, w.t, 0.44);
  drawPier(ctx, w, pal);
  drawAnglerAndRod(ctx, w);
  drawLineAndBobber(ctx, w);
  drawFightFish(ctx, w);
  drawLeapFish(ctx, w);
  drawRingsAndParticles(ctx, w);
  if (pal.dusk > 0.25) drawFireflies(ctx, w, pal.dusk);
}
function drawSky(ctx, w, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, pal.skyTop); g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);
  const f = (w.timeMin - 360) / 780;
  const sx = 130 + f * 1020, sy = VIEW.waterY - 60 - Math.sin(f * Math.PI) * 300;
  const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
  glow.addColorStop(0, 'rgba(255,230,170,0.75)'); glow.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  // slow clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + w.t * (4 + i)) % 1450) - 90, cy = 66 + i * 38;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48, cy + 7, 46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // distant birds at the day's edges
  if (w.timeMin < 560 || w.timeMin > 1000) {
    ctx.strokeStyle = 'rgba(40,45,70,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = 240 + i * 130 + Math.sin(w.t * 0.4 + i) * 22, by = 120 + i * 17;
      const flap = Math.sin(w.t * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
      ctx.quadraticCurveTo(bx + 3, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}
function drawHills(ctx, w, pal) {
  ctx.fillStyle = mixHex('#5d7d8a', '#2e3a5e', pal.dusk * 0.8);
  ctx.beginPath(); ctx.moveTo(0, VIEW.waterY);
  const peaks = [[0, 392], [210, 322], [430, 380], [640, 306], [880, 372], [1080, 318], [1280, 386]];
  for (const [x, y] of peaks) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.w, VIEW.waterY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mixHex('#46685e', '#22304a', pal.dusk * 0.8);
  ctx.beginPath(); ctx.moveTo(0, VIEW.waterY);
  const near = [[0, 436], [300, 398], [560, 438], [820, 402], [1060, 440], [1280, 412]];
  for (const [x, y] of near) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.w, VIEW.waterY); ctx.closePath(); ctx.fill();
}
function drawReedBeds(ctx, w, pal) {
  // reed beds: far shore + the reed-edge zone standing in the water
  drawReeds(ctx, w, 600, VIEW.waterY + 6, 330, 0.55, pal);
  drawReeds(ctx, w, 700, VIEW.waterY + 34, 210, 1.05, pal);
  drawReeds(ctx, w, 1080, VIEW.waterY + 4, 200, 0.5, pal);
}
function drawReeds(ctx, w, x0, baseY, width, scale, pal) {
  ctx.strokeStyle = mixHex('#3f6a4a', '#1e2e3a', pal.dusk * 0.7);
  ctx.lineWidth = 3 * scale;
  for (let i = 0; i < width / 13; i++) {
    const x = x0 + i * 13 + Math.sin(i * 12.9) * 4;
    const h = (44 + ((i * 37) % 40)) * scale;
    const sway = Math.sin(w.t * 1.3 + i * 0.8) * 4 * scale;
    ctx.beginPath(); ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 4 === 0) { // cattail head
      ctx.fillStyle = '#6a4a2e';
      ctx.beginPath(); ctx.ellipse(x + sway, baseY - h - 6 * scale, 3.4 * scale, 9 * scale, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawWater(ctx, w, pal) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, pal.waterTop); g.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = g; ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // sun glitter path
  const f = (w.timeMin - 360) / 780, sx = 130 + f * 1020;
  ctx.fillStyle = 'rgba(255,225,160,0.20)';
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 12 + i * 6.4;
    const spread = 26 + i * 3.4;
    const x = sx + Math.sin(i * 39.7 + Math.floor(w.t * 2.4) * 1.3) * spread;
    ctx.fillRect(x - 13 - (i % 5) * 4, y, 26 + (i % 5) * 8, 2.4);
  }
  // moving wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = VIEW.waterY + 26 + row * 40;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 32) {
      const yy = y + Math.sin(x * 0.018 + w.t * 1.6 + row * 1.9) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, VIEW.waterY - 1, VIEW.w, 2);
}
function drawZoneLabels(ctx, w) {
  ctx.save();
  ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const z of ZONES) {
    const cx = (Math.max(z.from, 486) + Math.min(z.to, 1264)) / 2;
    const active = w.bobber && w.bobber.x >= z.from && w.bobber.x < z.to;
    ctx.fillStyle = active ? 'rgba(255,240,190,0.95)' : 'rgba(255,255,255,0.42)';
    ctx.fillText(z.label, cx, VIEW.h - 82);
  }
  ctx.restore();
}
function drawPier(ctx, w, pal) {
  const y = VIEW.deckY;
  // posts into the water
  ctx.fillStyle = '#5a4230';
  for (const px of [36, 168, 300, 432]) {
    ctx.fillRect(px, y + 8, 17, VIEW.waterY - y + 96);
    ctx.fillStyle = 'rgba(20,40,50,0.35)';
    ctx.fillRect(px, VIEW.waterY + 8, 17, 88);
    ctx.fillStyle = '#5a4230';
  }
  // deck planks
  for (let x = 0; x < VIEW.pierRight; x += 42) {
    ctx.fillStyle = (x / 42) % 2 ? '#8a6a48' : '#7d6040';
    ctx.fillRect(x, y, 40, 15);
  }
  ctx.fillStyle = '#6a5036'; ctx.fillRect(0, y + 15, VIEW.pierRight, 9);
  ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(0, y, VIEW.pierRight, 3);
  // lantern post (lit at dusk), crate, bucket
  ctx.fillStyle = '#4a3826'; ctx.fillRect(64, y - 128, 8, 128); ctx.fillRect(64, y - 128, 40, 7);
  const lit = pal.dusk > 0.15 || w.timeMin < 430;
  if (lit) {
    const glow = ctx.createRadialGradient(96, y - 102, 4, 96, y - 102, 92);
    glow.addColorStop(0, 'rgba(255,196,96,0.8)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, y - 200, 196, 196);
  }
  ctx.fillStyle = lit ? '#ffca6a' : '#c9b896';
  ctx.fillRect(86, y - 118, 20, 26);
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3; ctx.strokeRect(86, y - 118, 20, 26);
  ctx.fillStyle = '#97754e'; ctx.fillRect(128, y - 40, 44, 40);
  ctx.strokeStyle = '#6a5036'; ctx.lineWidth = 3;
  ctx.strokeRect(128, y - 40, 44, 40);
  ctx.beginPath(); ctx.moveTo(128, y - 40); ctx.lineTo(172, y); ctx.moveTo(172, y - 40); ctx.lineTo(128, y); ctx.stroke();
  ctx.fillStyle = '#7d8a94';
  ctx.beginPath(); ctx.moveTo(196, y - 34); ctx.lineTo(232, y - 34); ctx.lineTo(227, y); ctx.lineTo(201, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d6a74'; ctx.fillRect(194, y - 38, 40, 6);
  if (w.creel.length) { // fish tails poking from the bucket
    ctx.fillStyle = '#7d9a8a';
    ctx.beginPath(); ctx.moveTo(210, y - 36); ctx.lineTo(200, y - 56); ctx.lineTo(220, y - 54); ctx.closePath(); ctx.fill();
  }
}
function drawAnglerAndRod(ctx, w) {
  const x = w.anglerX, deck = VIEW.deckY;
  const bob = Math.sin(w.t * 2) * 1.6;
  const lean = w.phase === 'fight' && w.fight ? -w.fight.tension * 12
    : w.phase === 'charging' ? -w.power * 9 : 3;
  // shadow + legs + boots
  ctx.fillStyle = 'rgba(30,25,18,0.3)';
  ctx.beginPath(); ctx.ellipse(x, deck + 4, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d4a5c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, deck - 52 + bob); ctx.lineTo(x - 17, deck - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, deck - 52 + bob); ctx.lineTo(x + 22, deck - 4); ctx.stroke();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x - 30, deck - 8, 24, 8); ctx.fillRect(x + 12, deck - 8, 24, 8);
  // torso (vest), head, hat
  ctx.fillStyle = '#b85c38';
  ctx.beginPath();
  ctx.moveTo(x - 17, deck - 52 + bob);
  ctx.quadraticCurveTo(x - 20 + lean, deck - 104 + bob, x - 6 + lean, deck - 116 + bob);
  ctx.lineTo(x + 18 + lean, deck - 114 + bob);
  ctx.quadraticCurveTo(x + 24, deck - 80 + bob, x + 17, deck - 52 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6a48'; ctx.fillRect(x - 12 + lean * 0.7, deck - 96 + bob, 30, 34); // vest
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 6 + lean, deck - 130 + bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0c078';
  ctx.beginPath(); ctx.ellipse(x + 6 + lean, deck - 140 + bob, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6 + lean, deck - 142 + bob, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b85c38'; ctx.fillRect(x - 9 + lean, deck - 146 + bob, 30, 6);
  // arms to the rod grip
  const grip = { x: x + 42 + lean, y: deck - 92 + bob };
  ctx.strokeStyle = '#a34f30'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 12 + lean, deck - 106 + bob); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#e8b48c'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 6 + lean, deck - 100 + bob); ctx.lineTo(grip.x - 14, grip.y + 13); ctx.stroke();
  // rod: flexes with charge and fight tension
  const tip = rodTip(w);
  ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 18);
  ctx.quadraticCurveTo(grip.x + 62, grip.y - 66, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const f = i / 5;
    const px = (1 - f) * (1 - f) * (grip.x - 26) + 2 * (1 - f) * f * (grip.x + 62) + f * f * tip.x;
    const py = (1 - f) * (1 - f) * (grip.y + 18) + 2 * (1 - f) * f * (grip.y - 66) + f * f * tip.y;
    ctx.beginPath(); ctx.arc(px, py + 5, 4, 0, Math.PI * 2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#39424e';
  ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 14, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d4dc';
  ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 14, 4.5, 0, Math.PI * 2); ctx.fill();
  w._grip = grip; w._tip = tip;
}
function lineTo(ctx, tip, x, y, tension) {
  const sag = (1 - Math.min(1, tension)) * Math.max(26, (x - tip.x) * 0.16);
  ctx.strokeStyle = 'rgba(250,250,244,0.92)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + x) / 2, Math.max(tip.y, y) + sag - 30, x, y);
  ctx.stroke();
}
function drawLineAndBobber(ctx, w) {
  const tip = w._tip || rodTip(w);
  if (w.phase === 'idle' || w.phase === 'charging') {
    // aim ring on the water + a short dangling line
    if (!w.panel) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,240,190,0.85)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.ellipse(w.aimX, VIEW.waterY + 14, 34, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(w.aimX - 10, VIEW.waterY + 14); ctx.lineTo(w.aimX + 10, VIEW.waterY + 14); ctx.stroke();
      ctx.restore();
    }
    lineTo(ctx, tip, tip.x + 16, tip.y + 66 + Math.sin(w.t * 2.4) * 5, 0.15);
    drawBobber(ctx, tip.x + 16, tip.y + 70 + Math.sin(w.t * 2.4) * 5, 0);
  }
  if (w.phase === 'casting' && w.castArc) {
    const a = w.castArc, f = Math.min(1, a.t);
    const x = a.x0 + (a.x1 - a.x0) * f;
    const y = a.y0 + (a.y1 - a.y0) * f - Math.sin(f * Math.PI) * 210;
    lineTo(ctx, tip, x, y, 0.35);
    drawBobber(ctx, x, y + 4, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 1; i <= 5; i++) {
      const bf = Math.max(0, f - i * 0.045);
      const bx = a.x0 + (a.x1 - a.x0) * bf;
      const by = a.y0 + (a.y1 - a.y0) * bf - Math.sin(bf * Math.PI) * 210;
      ctx.beginPath(); ctx.arc(bx, by + 4, 3.4 - i * 0.45, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (w.phase === 'waiting' && w.bobber) {
    const dipY = w.bobber.dip * 17;
    const bobY = VIEW.waterY + 4 + Math.sin(w.t * 2.8) * 2.4 + dipY;
    lineTo(ctx, tip, w.bobber.x, bobY - 6, 0.3 + w.bobber.dip * 0.5);
    if (w.bobber.dip < 0.85) drawBobber(ctx, w.bobber.x, bobY, w.bobber.dip);
    if (w.wait && w.wait.state === 'bite') {
      const pulse = 1 + Math.sin(w.t * 14) * 0.18;
      ctx.save();
      ctx.translate(w.bobber.x, VIEW.waterY - 56);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffdf4d';
      ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a3c00';
      ctx.font = '900 38px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore();
    }
  }
  if (w.phase === 'fight' && w.fight) {
    lineTo(ctx, tip, w.fight.x, VIEW.waterY + 2, 0.45 + w.fight.tension * 0.55);
  }
}
function drawBobber(ctx, x, y, dip) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dip * 0.5);
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8402e';
  ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, -21, 3.2, 12);
  ctx.fillStyle = '#ffdf4d'; ctx.beginPath(); ctx.arc(0, -22, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawFightFish(ctx, w) {
  if (w.phase !== 'fight' || !w.fight) return;
  const f = w.fight, sp = f.rolled.species;
  const sizeFrac = (f.rolled.kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0] || 1);
  const len = 105 + sizeFrac * 95;
  const thrash = f.burst > 0 || f.warn > 0;
  const y = VIEW.waterY + 22 + Math.sin(w.t * (thrash ? 11 : 5)) * (thrash ? 11 : 6);
  drawFishShadow(ctx, sp, f.x, y + 30, len * 1.05, -1, w.t * 1.6, 0.5);
  // the fish itself breaks the surface, angled against the line
  ctx.save();
  ctx.translate(f.x, y - 24);
  ctx.rotate(-0.14 + Math.sin(w.t * (thrash ? 13 : 6)) * 0.12);
  ctx.translate(-f.x, -(y - 24));
  drawFish(ctx, sp, f.x, y - 24, len, -1, w.t * 1.7);
  ctx.restore();
  if (f.warn > 0) {
    ctx.fillStyle = '#ffdf4d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(f.x, VIEW.waterY - 74, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a3c00';
    ctx.font = '900 27px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', f.x, VIEW.waterY - 73);
  }
}
function drawLeapFish(ctx, w) {
  if (w.phase !== 'leap' || !w.leap) return;
  const l = w.leap, f = Math.min(1, l.t);
  const x = l.x0 + (l.x1 - l.x0) * f;
  const y = VIEW.waterY - Math.sin(f * Math.PI) * 215 - 14 + f * 40;
  const sp = l.rolled.species;
  const sizeFrac = (l.rolled.kg - sp.kg[0]) / (sp.kg[1] - sp.kg[0] || 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.9 + f * 1.7);
  ctx.translate(-x, -y);
  drawFish(ctx, sp, x, y, 110 + sizeFrac * 90, -1, w.t * 2);
  ctx.restore();
  if (f > 0.06 && f < 0.9 && Math.random() < 0.8) {
    w.particles.push({ x: x + (Math.random() - 0.5) * 70, y: y + 12, vx: (Math.random() - 0.5) * 60, vy: 40, life: 0.5, r: 2.6 });
  }
}
function drawRingsAndParticles(ctx, w) {
  ctx.lineWidth = 2.4;
  for (const r of w.rings) {
    ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, r.a).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (const p of w.particles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawFireflies(ctx, w, strength) {
  for (let i = 0; i < 26; i++) {
    const x = 90 + ((i * 173 + Math.sin(w.t * 0.7 + i * 2.1) * 60 + 1280) % 1150);
    const y = 300 + ((i * 67) % 190) + Math.sin(w.t * 1.3 + i) * 16;
    const a = strength * (0.35 + 0.65 * Math.abs(Math.sin(w.t * 1.8 + i * 1.4)));
    ctx.fillStyle = 'rgba(255,236,150,' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}
