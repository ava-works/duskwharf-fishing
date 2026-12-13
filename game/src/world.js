// World state for one day on the wharf, plus the seeded random source
// that keeps a day reproducible from its seed.

import { SPOTS, LURES, RODS, LINES, phaseForHour } from "./species.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const VIEW = { w: 1280, h: 720, waterline: 318, deckY: 318, fisherX: 232 };

export function newDay(seed) {
  return {
    seed,
    rng: makeRng(seed),
    day: 1,
    hour: 5.6,
    coins: 18,
    spotIndex: 0,
    lureId: "worm",
    ownedLures: ["worm"],
    rodId: "willow",
    lineId: "cotton",
    catches: [],
    dayWorth: 0,
    bestWeight: 0,
    panel: "none",
    message: "Dawn on the wharf. Hold Space to charge your cast.",
    messageAt: 0,
    muted: false,
  };
}

export function spotOf(world) {
  return SPOTS[world.spotIndex];
}

export function lureOf(world) {
  return LURES.find((l) => l.id === world.lureId);
}

export function rodOf(world) {
  return RODS.find((r) => r.id === world.rodId);
}

export function lineOf(world) {
  return LINES.find((l) => l.id === world.lineId);
}

export function phaseOf(world) {
  return phaseForHour(world.hour);
}

export function clockLabel(world) {
  const h = Math.floor(world.hour) % 24;
  const m = Math.floor((world.hour - Math.floor(world.hour)) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function advanceClock(world, hours) {
  world.hour += hours;
  if (world.hour >= 29.6) {
    world.hour -= 24;
    world.day += 1;
    world.dayWorth = 0;
    world.message = `Day ${world.day}. The gulls kept your place on the rail.`;
  }
}

export function say(world, text, now) {
  world.message = text;
  world.messageAt = now;
}

export function recordCatch(world, species, weightKg) {
  const value = Math.max(2, Math.round(species.value * (0.55 + weightKg / species.weight[1])));
  const entry = { speciesId: species.id, name: species.name, weight: weightKg, value, day: world.day };
  world.catches.push(entry);
  world.coins += value;
  world.dayWorth += value;
  if (weightKg > world.bestWeight) world.bestWeight = weightKg;
  return entry;
}

export function speciesSeen(world) {
  return new Set(world.catches.map((c) => c.speciesId)).size;
}
