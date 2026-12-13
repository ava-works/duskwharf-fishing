// The fish of Duskwharf: what each species looks like, where it feeds,
// when it feeds, what it takes, and how hard it argues on the line.

export const SPOTS = [
  { id: "shallows", name: "Reed Shallows", note: "warm, weedy, close in", depth: "shallow" },
  { id: "jetty", name: "Stone Jetty", note: "barnacles and shade", depth: "mid" },
  { id: "channel", name: "Deep Channel", note: "the ferry lane, cold and dark", depth: "deep" },
  { id: "wreck", name: "Wreck Buoy", note: "far out, over the old hull", depth: "far" },
];

export const LURES = [
  { id: "worm", name: "Garden worm", price: 0, note: "honest bait for honest fish" },
  { id: "spinner", name: "Copper spinner", price: 30, note: "flashes for hunters" },
  { id: "glowjig", name: "Glow jig", price: 45, note: "a small moon for night feeders" },
  { id: "crab", name: "Shore crab", price: 25, note: "heavy mouths only" },
];

export const RODS = [
  { id: "willow", name: "Willow rod", price: 0, cast: 1.0, reel: 1.0, note: "your grandfather's" },
  { id: "carbon", name: "Carbon rod", price: 120, cast: 1.18, reel: 1.25, note: "casts farther, reels faster" },
  { id: "deepwater", name: "Deepwater rod", price: 260, cast: 1.38, reel: 1.5, note: "built for the wreck" },
];

export const LINES = [
  { id: "cotton", name: "Cotton line", price: 0, strength: 1.0, note: "fine until teeth arrive" },
  { id: "braided", name: "Braided line", price: 80, strength: 1.45, note: "forgives a hard run" },
  { id: "steel", name: "Steel leader", price: 160, strength: 2.0, note: "pike-proof, grouper-proof" },
];

// body: length and depth in pixels at 1 kg, drawn by render-fish.js
// fight: stamina drains as you reel; runEvery/runLength shape its runs
export const SPECIES = [
  {
    id: "dace", name: "Silver Dace", spots: ["shallows", "jetty"], times: ["dawn", "midday", "dusk"],
    lures: ["worm"], weight: [0.1, 0.5], value: 6, rarity: "common",
    body: { len: 92, depth: 26, back: "#7fa3ad", belly: "#e9f0ee", fin: "#c8d8d2", pattern: "plain", tail: "fork" },
    fight: { stamina: 22, runEvery: [4.5, 7], runLength: [0.7, 1.1], pull: 0.55 },
    blurb: "Quick as a coin dropped in the shallows.",
  },
  {
    id: "perch", name: "Ember Perch", spots: ["shallows", "jetty"], times: ["dawn", "dusk"],
    lures: ["worm", "spinner"], weight: [0.3, 1.1], value: 14, rarity: "common",
    body: { len: 118, depth: 52, back: "#b45a28", belly: "#f2c078", fin: "#8c3d1c", pattern: "stripes", tail: "round" },
    fight: { stamina: 34, runEvery: [3.8, 6], runLength: [0.8, 1.3], pull: 0.75 },
    blurb: "Burns orange where the reeds catch first light.",
  },
  {
    id: "bream", name: "Harbour Bream", spots: ["jetty", "channel"], times: ["midday", "dusk"],
    lures: ["worm", "crab"], weight: [0.6, 2.0], value: 22, rarity: "common",
    body: { len: 126, depth: 78, back: "#8a6d2f", belly: "#e6cf8e", fin: "#6e5524", pattern: "scales", tail: "fork" },
    fight: { stamina: 46, runEvery: [4.2, 6.5], runLength: [0.9, 1.4], pull: 0.9 },
    blurb: "A brass plate that has learned every piling.",
  },
  {
    id: "pike", name: "Reed Pike", spots: ["shallows"], times: ["dawn", "dusk", "night"],
    lures: ["spinner"], weight: [1.2, 4.2], value: 48, rarity: "uncommon",
    body: { len: 196, depth: 34, back: "#4c6b3a", belly: "#d8dfae", fin: "#38502a", pattern: "spots", tail: "fork", snout: "long" },
    fight: { stamina: 62, runEvery: [3.0, 4.8], runLength: [1.1, 1.7], pull: 1.2 },
    blurb: "All jaw and patience. Mind the teeth — bring steel.",
  },
  {
    id: "cod", name: "Stone Cod", spots: ["jetty", "channel", "wreck"], times: ["dusk", "night"],
    lures: ["worm", "crab"], weight: [1.0, 3.6], value: 40, rarity: "uncommon",
    body: { len: 152, depth: 58, back: "#6b5844", belly: "#cdb894", fin: "#4e3f30", pattern: "mottle", tail: "round", snout: "barbel" },
    fight: { stamina: 58, runEvery: [4.0, 6.2], runLength: [1.0, 1.5], pull: 1.05 },
    blurb: "Sits on the bottom like a dropped tool bag.",
  },
  {
    id: "salmon", name: "Copper Salmon", spots: ["channel"], times: ["dawn", "dusk"],
    lures: ["spinner"], weight: [1.8, 5.5], value: 85, rarity: "rare",
    body: { len: 184, depth: 54, back: "#9c4a2d", belly: "#f0d3b8", fin: "#74331e", pattern: "spots", tail: "fork" },
    fight: { stamina: 84, runEvery: [2.6, 4.2], runLength: [1.3, 2.0], pull: 1.45 },
    blurb: "Runs the channel twice a day and jumps for joy.",
  },
  {
    id: "eel", name: "Glowfin Eel", spots: ["channel", "wreck"], times: ["night"],
    lures: ["glowjig"], weight: [0.8, 2.8], value: 70, rarity: "rare",
    body: { len: 220, depth: 24, back: "#1f5f63", belly: "#9fd8c9", fin: "#17484c", pattern: "glowspots", tail: "eel" },
    fight: { stamina: 70, runEvery: [2.8, 4.4], runLength: [1.2, 1.8], pull: 1.25 },
    blurb: "A ribbon of harbour lights, lit from inside.",
  },
  {
    id: "mackerel", name: "Moon Mackerel", spots: ["channel", "wreck"], times: ["night", "dawn"],
    lures: ["spinner", "glowjig"], weight: [0.5, 1.6], value: 38, rarity: "uncommon",
    body: { len: 138, depth: 36, back: "#2c5d8a", belly: "#e8eef2", fin: "#1e4466", pattern: "stripes", tail: "fork" },
    fight: { stamina: 52, runEvery: [2.4, 3.8], runLength: [0.9, 1.4], pull: 1.1 },
    blurb: "Fast, silver, and gone before the gulls notice.",
  },
  {
    id: "grouper", name: "Wreck Grouper", spots: ["wreck"], times: ["midday", "dusk", "night"],
    lures: ["crab"], weight: [4.0, 11.0], value: 180, rarity: "legendary",
    body: { len: 228, depth: 96, back: "#7a3b2e", belly: "#d9a37e", fin: "#592a20", pattern: "mottle", tail: "round", snout: "wide" },
    fight: { stamina: 130, runEvery: [3.4, 5.2], runLength: [1.5, 2.3], pull: 1.8 },
    blurb: "The old hull's landlord. Rent is due in crab.",
  },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function phaseForHour(hour) {
  if (hour >= 5 && hour < 9) return "dawn";
  if (hour >= 9 && hour < 16.5) return "midday";
  if (hour >= 16.5 && hour < 20) return "dusk";
  return "night";
}

export const PHASE_LABEL = { dawn: "Dawn", midday: "Midday", dusk: "Dusk", night: "Night" };
