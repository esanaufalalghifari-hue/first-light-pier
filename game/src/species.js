// The ten fish of the lake: where they live, when they bite, how they fight,
// and the colours/markings fishart.js uses to draw each one recognisably.
export const SPECIES = [
  { id: 'minnow', name: 'Tiny Minnow', rarity: 'Very common', kg: [0.02, 0.09], coins: 2,
    zones: ['shallows', 'reeds'], parts: ['dawn', 'morning', 'midday', 'afternoon', 'golden', 'dusk'],
    weight: 26, fight: 0.15, shape: 'slim', body: '#c8d6d2', belly: '#eef4f0', fin: '#9fb8b2', mark: 'stripe', markCol: '#7d9a94' },
  { id: 'bluegill', name: 'Bluegill Sunfish', rarity: 'Common', kg: [0.15, 0.7], coins: 9,
    zones: ['shallows'], parts: ['dawn', 'morning', 'midday', 'afternoon', 'golden', 'dusk'],
    weight: 24, fight: 0.35, shape: 'disc', body: '#5d8a6a', belly: '#e8c96a', fin: '#3f6a52', mark: 'gill', markCol: '#2e4a6b' },
  { id: 'perch', name: 'Yellow Perch', rarity: 'Common', kg: [0.2, 0.9], coins: 12,
    zones: ['reeds'], parts: ['morning', 'midday', 'afternoon', 'golden'],
    weight: 20, fight: 0.45, shape: 'perch', body: '#d9a83c', belly: '#f2e2ac', fin: '#c96a2e', mark: 'bars', markCol: '#5a4a22' },
  { id: 'carp', name: 'Mirror Carp', rarity: 'Uncommon', kg: [1.2, 4.5], coins: 26,
    zones: ['shallows', 'reeds'], parts: ['morning', 'midday', 'afternoon'],
    weight: 11, fight: 0.7, shape: 'deep', body: '#b08a4f', belly: '#e6d3a3', fin: '#8a683a', mark: 'scales', markCol: '#8a683a' },
  { id: 'trout', name: 'Rainbow Trout', rarity: 'Uncommon', kg: [0.5, 2.2], coins: 34,
    zones: ['deep', 'reeds'], parts: ['dawn', 'morning', 'golden'],
    weight: 12, fight: 0.75, shape: 'trout', body: '#7d9a8a', belly: '#f0e8da', fin: '#5d7a6a', mark: 'rainbow', markCol: '#d96a8a' },
  { id: 'bass', name: 'Largemouth Bass', rarity: 'Uncommon', kg: [0.8, 3.6], coins: 40,
    zones: ['reeds', 'deep'], parts: ['afternoon', 'golden', 'midday'],
    weight: 12, fight: 0.95, shape: 'bass', body: '#5f7d3a', belly: '#eef0d8', fin: '#445c2a', mark: 'lateral', markCol: '#33471e' },
  { id: 'catfish', name: 'Channel Catfish', rarity: 'Rare', kg: [1.5, 6.5], coins: 55,
    zones: ['deep'], parts: ['golden', 'dusk'],
    weight: 8, fight: 1.15, shape: 'cat', body: '#5a6a7d', belly: '#d8dee2', fin: '#42505e', mark: 'spots', markCol: '#3c4a58' },
  { id: 'pike', name: 'Northern Pike', rarity: 'Rare', kg: [1.0, 5.0], coins: 70,
    zones: ['reeds'], parts: ['morning', 'afternoon', 'golden'],
    weight: 6, fight: 1.3, shape: 'pike', body: '#6a7d4a', belly: '#e8ecd2', fin: '#c9a83c', mark: 'beans', markCol: '#e8ecd2' },
  { id: 'eel', name: 'Moon Eel', rarity: 'Rare', kg: [0.4, 1.6], coins: 85,
    zones: ['deep'], parts: ['dusk'],
    weight: 7, fight: 1.0, shape: 'eel', body: '#4a5a8a', belly: '#c9d4ee', fin: '#36456e', mark: 'glow', markCol: '#aee6ff' },
  { id: 'koi', name: 'Golden Koi', rarity: 'Legendary', kg: [0.8, 2.8], coins: 240,
    zones: ['shallows'], parts: ['dawn'],
    weight: 2.2, fight: 0.8, shape: 'koi', body: '#f2f0e6', belly: '#ffffff', fin: '#e8e2d2', mark: 'patches', markCol: '#e8862e' },
];
export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

// Roll what bites: zone + time of day filter the table, bait bends the odds.
export function rollCatch(rng, zoneId, part, baitIndex) {
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.zones.includes(zoneId)) continue;
    let w = sp.weight;
    if (!sp.parts.includes(part)) w *= 0.06; // off-hours: a rare stray
    if (baitIndex === 1 && ['bass', 'pike', 'trout'].includes(sp.id)) w *= 2.6;
    if (baitIndex === 1 && ['minnow', 'bluegill'].includes(sp.id)) w *= 0.35;
    if (baitIndex === 2 && ['carp', 'koi'].includes(sp.id)) w *= 4.0;
    if (baitIndex === 2 && sp.id === 'minnow') w *= 0.2;
    if (baitIndex === 0 && sp.id === 'koi') w *= 0.5;
    pool.push([sp, w]);
  }
  let total = pool.reduce((s, p) => s + p[1], 0);
  let roll = rng.next() * total;
  let chosen = pool[pool.length - 1][0];
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) { chosen = sp; break; } }
  // Weight skews small; the rare heavy one is the story you tell at dusk.
  const skew = Math.pow(rng.next(), 1.6);
  const kg = chosen.kg[0] + skew * (chosen.kg[1] - chosen.kg[0]);
  const sizeFrac = (kg - chosen.kg[0]) / (chosen.kg[1] - chosen.kg[0] || 1);
  const coins = Math.max(1, Math.round(chosen.coins * (0.55 + sizeFrac * 1.5)));
  const cm = Math.round(9 + Math.cbrt(kg) * 26 + rng.range(-2, 2));
  return { species: chosen, kg, coins, cm };
}
