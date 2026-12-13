// Per-species fish drawing: silhouette, tail, fins and markings differ so a
// pike never looks like a perch, in the water, in the air, or on the catch card.
const BODY_DEPTH = { slim: 0.16, disc: 0.52, perch: 0.34, deep: 0.4, trout: 0.26, bass: 0.36, cat: 0.3, pike: 0.2, eel: 0.13, koi: 0.32 };

export function drawFish(ctx, sp, x, y, len, dir, t, opts = {}) {
  const depth = len * (BODY_DEPTH[sp.shape] || 0.3);
  const wig = Math.sin(t * 7 + x * 0.01) * len * 0.03;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir || 1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const L = len, D = depth;
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  const tx = -L * 0.5, tw = L * (sp.shape === 'eel' ? 0.06 : 0.2);
  if (sp.shape === 'disc' || sp.shape === 'koi' || sp.shape === 'carp') {
    ctx.moveTo(tx + L * 0.04, 0);
    ctx.quadraticCurveTo(tx - tw, -D * 0.75 + wig, tx - tw * 0.8, wig);
    ctx.quadraticCurveTo(tx - tw, D * 0.75 + wig, tx + L * 0.04, 0);
  } else {
    ctx.moveTo(tx + L * 0.05, 0);
    ctx.lineTo(tx - tw, -D * 0.85 + wig);
    ctx.lineTo(tx - tw * 0.55, wig * 0.6);
    ctx.lineTo(tx - tw, D * 0.85 + wig);
    ctx.closePath();
  }
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  const noseX = L * (sp.shape === 'pike' ? 0.58 : 0.5);
  ctx.moveTo(noseX, sp.shape === 'cat' ? D * 0.08 : 0);
  ctx.quadraticCurveTo(L * 0.28, -D * 0.62, -L * 0.18, -D * 0.42);
  ctx.quadraticCurveTo(-L * 0.46, -D * 0.22, -L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.46, D * 0.22, -L * 0.18, D * 0.44);
  ctx.quadraticCurveTo(L * 0.28, D * 0.6, noseX, sp.shape === 'cat' ? D * 0.08 : 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  const dx = sp.shape === 'pike' ? -L * 0.3 : -L * 0.02;
  ctx.moveTo(dx - L * 0.16, -D * 0.4);
  ctx.quadraticCurveTo(dx, -D * (sp.shape === 'perch' ? 0.95 : 0.72), dx + L * 0.18, -D * 0.38);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.2, D * 0.22);
  ctx.quadraticCurveTo(L * 0.05, D * 0.62, -L * 0.04, D * 0.5);
  ctx.quadraticCurveTo(L * 0.08, D * 0.28, L * 0.2, D * 0.22);
  ctx.fill();
  drawMarkings(ctx, sp, L, D, t);
  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,30,0.35)';
  ctx.lineWidth = Math.max(1, L * 0.012);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, D * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#17202a';
  ctx.beginPath(); ctx.arc(L * 0.38, -D * 0.14, Math.max(1.6, L * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(L * 0.39, -D * 0.18, Math.max(0.7, L * 0.011), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,30,0.55)';
  ctx.beginPath();
  if (sp.shape === 'bass') { ctx.moveTo(L * 0.5, D * 0.16); ctx.quadraticCurveTo(L * 0.36, D * 0.3, L * 0.26, D * 0.2); }
  else { ctx.moveTo(noseX, D * 0.06); ctx.quadraticCurveTo(L * 0.42, D * 0.16, L * 0.36, D * 0.1); }
  ctx.stroke();
  if (sp.shape === 'cat') { // whiskers
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(1, L * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.48, D * 0.1);
      ctx.quadraticCurveTo(L * 0.66, D * (0.1 + 0.22 * s), L * 0.8, D * (0.05 + 0.4 * s)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L * 0.44, D * 0.18);
      ctx.quadraticCurveTo(L * 0.58, D * (0.3 + 0.2 * s), L * 0.68, D * (0.35 + 0.35 * s)); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMarkings(ctx, sp, L, D, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.28, -D * 0.62, -L * 0.18, -D * 0.42);
  ctx.quadraticCurveTo(-L * 0.46, -D * 0.22, -L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.46, D * 0.22, -L * 0.18, D * 0.44);
  ctx.quadraticCurveTo(L * 0.28, D * 0.6, L * 0.5, 0);
  ctx.clip();
  ctx.fillStyle = sp.markCol;
  const M = sp.mark;
  if (M === 'bars') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 6; i++) ctx.fillRect(L * (0.3 - i * 0.13), -D * 0.6, L * 0.055, D * 1.2);
  } else if (M === 'stripe' || M === 'lateral') {
    ctx.globalAlpha = M === 'lateral' ? 0.75 : 0.6;
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, -D * 0.05);
    for (let i = 0; i <= 8; i++) ctx.lineTo(-L * 0.48 + (L * 0.96 * i) / 8, Math.sin(i * 1.7) * D * 0.07);
    ctx.lineTo(L * 0.48, D * 0.16); ctx.lineTo(-L * 0.48, D * 0.16);
    ctx.closePath(); ctx.fill();
  } else if (M === 'rainbow') {
    const bands = ['#d96a8a', '#e8a13c', '#7db35a'];
    bands.forEach((c, i) => {
      ctx.globalAlpha = 0.5; ctx.fillStyle = c;
      ctx.fillRect(-L * 0.5, -D * 0.18 + i * D * 0.17, L, D * 0.15);
    });
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#33413a';
    for (let i = 0; i < 26; i++) {
      const px = -L * 0.42 + ((i * 37) % 85) / 100 * L;
      const py = -D * 0.38 + ((i * 53) % 70) / 100 * D;
      ctx.beginPath(); ctx.arc(px, py, L * 0.012, 0, Math.PI * 2); ctx.fill();
    }
  } else if (M === 'gill') {
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.ellipse(L * 0.3, -D * 0.08, L * 0.07, D * 0.34, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#33471e';
    for (let i = 0; i < 5; i++) ctx.fillRect(L * (0.12 - i * 0.12), -D * 0.6, L * 0.04, D * 1.2);
  } else if (M === 'scales') {
    ctx.globalAlpha = 0.65; ctx.strokeStyle = sp.markCol; ctx.lineWidth = Math.max(1, L * 0.008);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.38 + i * L * 0.13 + (r % 2) * L * 0.06, -D * 0.3 + r * D * 0.2, L * 0.055, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#e8d9a8';
    ctx.beginPath(); ctx.ellipse(-L * 0.05, -D * 0.1, L * 0.16, D * 0.22, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (M === 'spots' || M === 'beans') {
    ctx.globalAlpha = M === 'beans' ? 0.8 : 0.55;
    for (let i = 0; i < 20; i++) {
      const px = -L * 0.44 + ((i * 41) % 88) / 100 * L;
      const py = -D * 0.36 + ((i * 29) % 66) / 100 * D;
      ctx.beginPath();
      ctx.ellipse(px, py, L * (M === 'beans' ? 0.035 : 0.02), D * 0.09, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (M === 'patches') {
    ctx.globalAlpha = 0.95;
    const blobs = [[0.3, -0.12, 0.17], [0.02, 0.14, 0.2], [-0.26, -0.16, 0.15], [-0.4, 0.12, 0.1]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(L * bx, D * by, L * br, D * br * 1.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c93c2e';
    ctx.beginPath(); ctx.arc(L * 0.42, -D * 0.2, L * 0.045, 0, Math.PI * 2); ctx.fill();
  } else if (M === 'glow') {
    ctx.globalAlpha = 0.75 + Math.sin(t * 3) * 0.2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.42 + i * L * 0.105, Math.sin(i * 1.3) * D * 0.12, L * 0.016, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Dark silhouette used for fish shadows cruising under the surface.
export function drawFishShadow(ctx, sp, x, y, len, dir, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir || 1, 0.82);
  ctx.fillStyle = '#0d2b33';
  const D = len * (BODY_DEPTH[sp.shape] || 0.3);
  const wig = Math.sin(t * 6 + x * 0.02) * len * 0.04;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.2, -D * 0.6, -len * 0.42, -D * 0.18 + wig * 0.4);
  ctx.lineTo(-len * 0.62, -D * 0.7 + wig);
  ctx.lineTo(-len * 0.55, wig * 0.6);
  ctx.lineTo(-len * 0.62, D * 0.7 + wig);
  ctx.lineTo(-len * 0.42, D * 0.18 + wig * 0.4);
  ctx.quadraticCurveTo(len * 0.2, D * 0.6, len * 0.5, 0);
  ctx.fill();
  ctx.restore();
}
