// Seeded randomness: one mulberry32 stream per game, so a seed replays a day.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    // Weighted pick over items carrying a numeric `w`.
    weighted(items) {
      let total = 0;
      for (const it of items) total += Math.max(0, it.w);
      let roll = next() * total;
      for (const it of items) { roll -= Math.max(0, it.w); if (roll <= 0) return it; }
      return items[items.length - 1];
    },
  };
}

export function seedFromQuery(search) {
  const q = new URLSearchParams(search || "");
  const raw = q.get("seed");
  if (raw !== null && raw !== "") {
    let h = 2166136261;
    for (const ch of raw) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  return (Math.random() * 4294967296) >>> 0;
}
