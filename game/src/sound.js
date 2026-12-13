// Synthesized WebAudio effects — plips, splashes, reel clicks, a catch chime.
// No audio files, nothing loaded; the context starts on the first user gesture.
let ctx = null;
let muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freqA, freqB, dur, type, gain) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  const t = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freqA, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noiseBurst(dur, gain, lowpass) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ac.destination);
  src.start();
}
export const sfx = {
  cast() { noiseBurst(0.35, 0.12, 1800); },
  plip() { tone(720, 240, 0.16, 'sine', 0.16); },
  nibble() { tone(980, 620, 0.09, 'sine', 0.07); },
  bite() { tone(520, 180, 0.22, 'triangle', 0.22); noiseBurst(0.25, 0.2, 1200); },
  hook() { tone(300, 900, 0.14, 'triangle', 0.18); },
  splash(big) { noiseBurst(big ? 0.55 : 0.3, big ? 0.3 : 0.16, 900); },
  reelClick() { tone(1600, 1400, 0.03, 'square', 0.025); },
  strain() { tone(140, 110, 0.2, 'sawtooth', 0.05); },
  snap() { tone(900, 90, 0.3, 'sawtooth', 0.16); },
  escape() { tone(500, 200, 0.4, 'sine', 0.12); },
  catchChime() { tone(659, 659, 0.16, 'sine', 0.14); setTimeout(() => tone(880, 880, 0.24, 'sine', 0.14), 130); },
  coin() { tone(1320, 1760, 0.12, 'square', 0.06); },
  buy() { tone(880, 1320, 0.16, 'triangle', 0.12); },
  denied() { tone(220, 160, 0.18, 'square', 0.08); },
};
