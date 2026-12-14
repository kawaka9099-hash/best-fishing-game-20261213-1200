// The lake's inhabitants, fishing spots, tackle and daily quests.
// Every species prefers a depth and a time of day; spots bend the odds again,
// so where and when you cast is a real choice, not decoration.

export const TIMES = [
  { id: "dawn", label: "Dawn", icon: "🌅" },
  { id: "day", label: "Midday", icon: "☀️" },
  { id: "dusk", label: "Dusk", icon: "🌇" },
  { id: "night", label: "Night", icon: "🌙" },
];

export const DEPTHS = [
  { id: "shallow", label: "Shallows", y: 0.16 },
  { id: "mid", label: "Mid-water", y: 0.48 },
  { id: "deep", label: "Deep", y: 0.82 },
];

export const SPOTS = [
  {
    id: "pier", name: "Willow Pier", blurb: "Old boards, kind fish, a lantern that never quite goes out.",
    bias: { perch: 1.6, minnow: 1.5, carp: 1.2, bass: 1.1 },
  },
  {
    id: "reeds", name: "Reed Shallows", blurb: "Warm green water. Trout and pike hide where the reeds lean.",
    bias: { trout: 1.9, pike: 1.7, minnow: 1.3, salmon: 1.2 },
  },
  {
    id: "buoy", name: "Lantern Buoy", blurb: "Deep, dark and generous — if your line can hold what answers.",
    bias: { sturgeon: 2.0, eel: 1.8, catfish: 1.7, lanternfish: 2.2, koi: 1.4 },
  },
];

// rarity: 1 common … 5 legendary. fight: stamina+surge strength. kg: [min,max].
export const SPECIES = [
  { id: "minnow", name: "Reed Minnow", rarity: 1, depth: "shallow", times: ["dawn", "day", "dusk"], kg: [0.05, 0.3], coins: 6, fight: 0.25, body: "#b9d7a8", belly: "#eef6df", fin: "#7fae6d", pattern: "stripe", shape: "slim", note: "Small, brave, and first to every crumb." },
  { id: "perch", name: "Sun Perch", rarity: 1, depth: "shallow", times: ["dawn", "day"], kg: [0.2, 0.9], coins: 11, fight: 0.4, body: "#f2b04e", belly: "#ffe3ae", fin: "#d97c2b", pattern: "bands", shape: "round", note: "Wears the morning like a medal." },
  { id: "carp", name: "Mirror Carp", rarity: 2, depth: "mid", times: ["day", "dusk"], kg: [0.8, 3.4], coins: 24, fight: 0.7, body: "#c98d5a", belly: "#f0d3ac", fin: "#9a6538", pattern: "scales", shape: "deep", note: "Scales like coins someone dropped in 1962." },
  { id: "trout", name: "Velvet Trout", rarity: 2, depth: "mid", times: ["dawn", "dusk"], kg: [0.5, 2.2], coins: 30, fight: 0.85, body: "#7fb3a3", belly: "#f3e2c7", fin: "#4d7d6e", pattern: "spots", shape: "slim", note: "Speckled, quick, and gone if you blink." },
  { id: "pike", name: "Copper Pike", rarity: 3, depth: "shallow", times: ["day", "dusk"], kg: [1.2, 5.0], coins: 48, fight: 1.15, body: "#8fae4e", belly: "#e8efc8", fin: "#5d7a2e", pattern: "diamonds", shape: "long", note: "An ambush with excellent posture." },
  { id: "salmon", name: "Ember Salmon", rarity: 3, depth: "mid", times: ["dawn", "dusk"], kg: [1.5, 6.0], coins: 62, fight: 1.25, body: "#e07a5f", belly: "#fbe3d3", fin: "#b34a32", pattern: "spots", shape: "deep", note: "Runs upstream carrying a little fire." },
  { id: "bass", name: "Crown Bass", rarity: 3, depth: "mid", times: ["day", "night"], kg: [1.0, 4.2], coins: 55, fight: 1.1, body: "#5f8f6a", belly: "#e6f0d8", fin: "#3c6347", pattern: "stripe", shape: "deep", note: "Rules the pier pilings. Pays no rent." },
  { id: "eel", name: "Lantern Eel", rarity: 4, depth: "deep", times: ["dusk", "night"], kg: [0.6, 2.8], coins: 95, fight: 1.3, body: "#3d5a80", belly: "#9fc7e8", fin: "#27405e", pattern: "glow", shape: "eel", note: "Carries its own light into the dark water." },
  { id: "koi", name: "Moon Koi", rarity: 4, depth: "mid", times: ["night", "dawn"], kg: [1.0, 4.5], coins: 120, fight: 1.0, body: "#f4f1ea", belly: "#ffffff", fin: "#e8b4b8", pattern: "patches", shape: "deep", note: "White as the moon it only comes out for." },
  { id: "catfish", name: "Ghost Catfish", rarity: 4, depth: "deep", times: ["night"], kg: [2.5, 9.0], coins: 140, fight: 1.55, body: "#6b7c8c", belly: "#cfd8de", fin: "#46545f", pattern: "plain", shape: "cat", note: "Whiskers first, opinions later." },
  { id: "sturgeon", name: "Star Sturgeon", rarity: 5, depth: "deep", times: ["dusk", "night", "dawn"], kg: [6, 18], coins: 260, fight: 1.9, body: "#546e7a", belly: "#d7e3e8", fin: "#37474f", pattern: "stars", shape: "long", note: "Older than the pier. It remembers the first lantern." },
  { id: "lanternfish", name: "Abyss Lanternfish", rarity: 5, depth: "deep", times: ["night"], kg: [0.4, 1.6], coins: 340, fight: 1.45, body: "#2b2d5c", belly: "#7f83c9", fin: "#1b1d40", pattern: "glow", shape: "round", note: "A small sun that fell in and decided to stay." },
];

export const RARITY_LABEL = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
export const RARITY_COLOR = ["", "#9fb7c9", "#7fd08c", "#5db9e8", "#c792ea", "#ffd166"];

// Tackle: each track has 4 tiers; tier 0 is what you start with.
export const GEAR = [
  { id: "rod", name: "Rod", icon: "🎣", blurb: "Longer casts, wider bite window.",
    tiers: [{ name: "Bamboo Rod", price: 0 }, { name: "Willow Rod", price: 120 }, { name: "Carbon Rod", price: 340 }, { name: "Lantern Rod", price: 820 }] },
  { id: "line", name: "Line", icon: "🧵", blurb: "More tension before it snaps.",
    tiers: [{ name: "Twine Line", price: 0 }, { name: "Braided Line", price: 100 }, { name: "Steel Leader", price: 300 }, { name: "Moonthread", price: 760 }] },
  { id: "lure", name: "Lure", icon: "🪝", blurb: "Rarer fish bite sooner.",
    tiers: [{ name: "Bread Crust", price: 0 }, { name: "Copper Spoon", price: 140 }, { name: "Ember Fly", price: 390 }, { name: "Starlight Lure", price: 900 }] },
  { id: "lantern", name: "Lantern", icon: "🏮", blurb: "Faster night bites, deep fish rise.",
    tiers: [{ name: "Candle Jar", price: 0 }, { name: "Oil Lantern", price: 110 }, { name: "Bright Lantern", price: 320 }, { name: "Pier Beacon", price: 780 }] },
];

export const QUESTS = [
  { id: "five", text: "Land 5 fish today", goal: 5, reward: 60, metric: "caught" },
  { id: "rare", text: "Land a Rare+ fish", goal: 1, reward: 90, metric: "rare" },
  { id: "heavy", text: "Land a fish over 4 kg", goal: 1, reward: 110, metric: "heavy" },
  { id: "earn", text: "Earn 300 coins today", goal: 300, reward: 80, metric: "earned" },
  { id: "variety", text: "Catch 4 species", goal: 4, reward: 100, metric: "variety" },
];

// Odds for one cast: depth match and time match dominate, spot bias bends,
// lure tier lifts rare fish, lantern lifts night/deep fish.
export function speciesWeights({ spot, depth, time, lureTier, lanternTier }) {
  return SPECIES.map((sp) => {
    let w = [0, 100, 55, 26, 10, 3.2][sp.rarity];
    w *= sp.depth === depth ? 3.2 : (Math.abs(DEPTHS.findIndex((d) => d.id === sp.depth) - DEPTHS.findIndex((d) => d.id === depth)) === 1 ? 0.55 : 0.12);
    w *= sp.times.includes(time) ? 2.6 : 0.22;
    w *= (SPOTS.find((s) => s.id === spot)?.bias[sp.id]) || 1;
    if (sp.rarity >= 3) w *= 1 + lureTier * 0.55;
    if (time === "night") w *= 1 + lanternTier * 0.3;
    if (sp.depth === "deep") w *= 1 + lanternTier * 0.22;
    return { sp, w };
  });
}
