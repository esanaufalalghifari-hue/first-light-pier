// First Light Pier — shared field geometry, day timing, zones and shop prices.
export const VIEW = { w: 1280, h: 800, waterY: 478, deckY: 442, pierRight: 468 };
export const DAY = { startMin: 360, endMin: 1140 }; // 06:00 dawn to 19:00 dusk
export const ZONES = [
  { id: 'shallows', label: 'PILING SHALLOWS', from: 470, to: 650 },
  { id: 'reeds', label: 'REED EDGE', from: 650, to: 920 },
  { id: 'deep', label: 'DEEP CHANNEL', from: 920, to: 1280 },
];
export function zoneAt(x) {
  for (const z of ZONES) if (x >= z.from && x < z.to) return z;
  return x < ZONES[0].from ? ZONES[0] : ZONES[ZONES.length - 1];
}
export const RODS = [
  { name: 'Bamboo Rod', price: 0, power: 1.0, note: 'Grandad\'s spare. Honest reach.' },
  { name: 'Fiberglass Rod', price: 120, power: 1.18, note: '+18% cast reach, steadier aim.' },
  { name: 'Carbon Rod', price: 340, power: 1.38, note: '+38% reach. Deep channel, easy.' },
];
export const BAITS = [
  { name: 'Worms', price: 0, note: 'Everything nibbles. Mostly small.' },
  { name: 'Spinner Lure', price: 90, note: 'Predators strike: bass, pike, trout.' },
  { name: 'Golden Dough', price: 260, note: 'Carp and koi cannot resist it.' },
];
export const LINES = [
  { name: 'Cotton Line', price: 0, grip: 1.0, note: 'Snaps if you bully a big fish.' },
  { name: 'Braided Line', price: 80, grip: 1.35, note: '+35% tension tolerance.' },
  { name: 'Titan Line', price: 220, grip: 1.8, note: '+80% tension tolerance. Hold on.' },
];
export const PHASE_HINTS = {
  idle: '←/→ walk the pier · mouse aims · HOLD SPACE to charge your cast',
  charging: 'Release in the gold band for a clean, far cast…',
  casting: 'Away it goes…',
  waiting: 'Watch the bobber — nibbles dip, a real bite PLUNGES. SPACE to hook!',
  bite: 'NOW! SPACE / CLICK to set the hook!',
  fight: 'HOLD to reel · RELEASE to ease · watch for the thrash warning!',
  leap: 'Got it!',
  caught: 'SPACE / CLICK to keep fishing',
  summary: 'SPACE to start the next dawn',
};
export function clockLabel(min) {
  const h = Math.floor(min / 60), m = Math.floor(min % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export function dayPart(min) {
  if (min < 480) return 'dawn';
  if (min < 660) return 'morning';
  if (min < 900) return 'midday';
  if (min < 1020) return 'afternoon';
  if (min < 1110) return 'golden';
  return 'dusk';
}
