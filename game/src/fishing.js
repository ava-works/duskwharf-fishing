// The cast, the wait, the bite and the fight. One state machine the
// player reads: charge, throw, watch the bobber, strike on the plunge,
// then reel against a fish that telegraphs its runs.

import { SPECIES } from "./species.js";
import { VIEW, rodOf, lineOf, spotOf, phaseOf, advanceClock, say, recordCatch } from "./world.js";
import { sfx } from "./audio.js";

export function newCast() {
  return {
    state: "ready", // ready | charging | flying | waiting | bite | fight | landed | lost
    power: 0,
    powerDir: 1,
    bobber: { x: 0, y: 0, vx: 0, vy: 0 },
    targetX: 0,
    waitFor: 0,
    nibbleAt: 0,
    nibbling: 0,
    biteWindow: 0,
    fish: null,
    species: null,
    weight: 0,
    distance: 0,
    tension: 0,
    stamina: 0,
    runState: "calm", // calm | warning | running | resting
    runTimer: 0,
    fishX: 0,
    fishY: 0,
    fishDir: -1,
    leap: 0,
    result: null,
    resultAt: 0,
    ripples: [],
    splashes: [],
  };
}

function pickSpecies(world, castX) {
  const spot = spotOf(world);
  const phase = phaseOf(world);
  const pool = [];
  for (const s of SPECIES) {
    if (!s.spots.includes(spot.id)) continue;
    if (!s.lures.includes(world.lureId)) continue;
    let w = s.rarity === "common" ? 10 : s.rarity === "uncommon" ? 6 : s.rarity === "rare" ? 3 : 1.4;
    if (!s.times.includes(phase)) w *= 0.12;
    // A long cast reaches the deeper, warier fish.
    const reach = (castX - 380) / 760;
    if (s.weight[1] > 3) w *= 0.35 + reach * 1.5;
    pool.push({ s, w });
  }
  if (!pool.length) return null;
  let total = pool.reduce((a, p) => a + p.w, 0);
  let roll = world.rng() * total;
  for (const p of pool) {
    roll -= p.w;
    if (roll <= 0) return p.s;
  }
  return pool[pool.length - 1].s;
}

export function startCharge(world, cast) {
  if (cast.state !== "ready" && cast.state !== "landed" && cast.state !== "lost") return;
  cast.state = "charging";
  cast.power = 0;
  cast.powerDir = 1;
  cast.result = null;
}

export function releaseCast(world, cast, now) {
  if (cast.state !== "charging") return;
  const rod = rodOf(world);
  const reach = 430 + cast.power * 640 * rod.cast;
  cast.targetX = Math.min(1210, 300 + reach);
  cast.bobber = { x: VIEW.fisherX + 118, y: 150, vx: 0, vy: 0 };
  const flight = 0.95;
  cast.bobber.vx = (cast.targetX - cast.bobber.x) / flight;
  cast.bobber.vy = (VIEW.waterline - cast.bobber.y) / flight - 0.5 * 620 * flight;
  cast.state = "flying";
  if (!world.muted) sfx.cast();
  say(world, cast.power > 0.85 ? "A long throw, out where the big shadows hold." : "The bobber settles. Watch it, not the sky.", now);
}

function splash(cast, x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    cast.splashes.push({
      x, y,
      vx: (Math.random() - 0.5) * spread,
      vy: -60 - Math.random() * 150,
      life: 0.55 + Math.random() * 0.3,
    });
  }
  cast.ripples.push({ x, y: VIEW.waterline + 4, r: 6, life: 1.6 });
}

export function strike(world, cast, now) {
  if (cast.state === "bite") {
    cast.state = "fight";
    cast.distance = 62 + world.rng() * 30;
    cast.tension = 18;
    cast.stamina = cast.species.fight.stamina;
    cast.runState = "calm";
    cast.runTimer = 2.2 + world.rng() * 2;
    cast.fishX = cast.bobber.x;
    cast.fishY = VIEW.waterline + 130;
    if (!world.muted) { sfx.hook(); sfx.splash(); }
    splash(cast, cast.bobber.x, VIEW.waterline, 26, 220);
    say(world, `Hooked! A ${cast.species.name}. Hold to reel — ease off when it runs.`, now);
    return true;
  }
  if (cast.state === "waiting") {
    // Struck at a nibble: the fish is gone and the water knows it.
    cast.state = "lost";
    cast.result = { kind: "scared", text: "Too soon — that was only a nibble. The shadow slides away." };
    cast.resultAt = now;
    splash(cast, cast.bobber.x, VIEW.waterline, 10, 120);
    say(world, cast.result.text, now);
    advanceClock(world, 0.35);
    return true;
  }
  return false;
}

function loseFish(world, cast, now, text) {
  cast.state = "lost";
  cast.result = { kind: "lost", text };
  cast.resultAt = now;
  say(world, text, now);
  advanceClock(world, 0.4);
}

function landFish(world, cast, now) {
  const entry = recordCatch(world, cast.species, cast.weight);
  cast.state = "landed";
  cast.result = { kind: "landed", entry, species: cast.species, weight: cast.weight };
  cast.resultAt = now;
  cast.leap = 1;
  if (!world.muted) { sfx.landed(); sfx.splash(); setTimeout(() => { if (!world.muted) sfx.coin(); }, 420); }
  splash(cast, 330, VIEW.waterline, 34, 260);
  say(world, `${cast.species.name}, ${cast.weight.toFixed(2)} kg — sold at the stall for ${entry.value} coins.`, now);
  advanceClock(world, 0.55);
}

export function updateFishing(world, cast, dt, now, holding) {
  for (const r of cast.ripples) { r.r += dt * 46; r.life -= dt; }
  cast.ripples = cast.ripples.filter((r) => r.life > 0);
  for (const p of cast.splashes) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt;
  }
  cast.splashes = cast.splashes.filter((p) => p.life > 0 && p.y < VIEW.waterline + 26);
  if (cast.leap > 0) cast.leap = Math.max(0, cast.leap - dt * 0.8);

  if (cast.state === "charging") {
    cast.power += cast.powerDir * dt * 0.85;
    if (cast.power >= 1) { cast.power = 1; cast.powerDir = -1; }
    if (cast.power <= 0) { cast.power = 0; cast.powerDir = 1; }
    return;
  }

  if (cast.state === "flying") {
    const b = cast.bobber;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 620 * dt;
    if (b.y >= VIEW.waterline && b.vy > 0) {
      b.y = VIEW.waterline;
      cast.species = pickSpecies(world, b.x);
      if (!cast.species) {
        loseFish(world, cast, now, "Nothing here wants that lure. Change bait or move along the wharf.");
        return;
      }
      const [lo, hi] = cast.species.weight;
      cast.weight = lo + Math.pow(world.rng(), 1.6) * (hi - lo);
      cast.state = "waiting";
      cast.waitFor = 2.4 + world.rng() * 4.2;
      cast.nibbleAt = 0.9 + world.rng() * 1.6;
      cast.nibbling = 0;
      if (!world.muted) sfx.plop();
      splash(cast, b.x, VIEW.waterline, 12, 110);
    }
    return;
  }

  if (cast.state === "waiting") {
    cast.waitFor -= dt;
    cast.nibbleAt -= dt;
    if (cast.nibbleAt <= 0 && cast.waitFor > 0.8) {
      cast.nibbling = 0.45;
      cast.nibbleAt = 1.1 + world.rng() * 1.8;
      cast.ripples.push({ x: cast.bobber.x, y: VIEW.waterline + 4, r: 4, life: 1.1 });
      if (!world.muted) sfx.nibble();
    }
    if (cast.nibbling > 0) cast.nibbling -= dt;
    if (cast.waitFor <= 0) {
      cast.state = "bite";
      cast.biteWindow = 0.95;
      if (!world.muted) sfx.bite();
      splash(cast, cast.bobber.x, VIEW.waterline, 18, 170);
      say(world, "The bobber plunges — strike now!", now);
    }
    return;
  }

  if (cast.state === "bite") {
    cast.biteWindow -= dt;
    if (cast.biteWindow <= 0) {
      loseFish(world, cast, now, "It took the bait and left you the story. Strike on the plunge.");
    }
    return;
  }

  if (cast.state !== "fight") return;

  const fight = cast.species.fight;
  const rod = rodOf(world);
  const line = lineOf(world);
  cast.runTimer -= dt;

  if (cast.runState === "calm" && cast.runTimer <= 0) {
    cast.runState = "warning";
    cast.runTimer = 0.65;
    say(world, "The line shivers — it is about to run. Ease off!", now);
  } else if (cast.runState === "warning" && cast.runTimer <= 0) {
    cast.runState = "running";
    cast.runTimer = fight.runLength[0] + world.rng() * (fight.runLength[1] - fight.runLength[0]);
    if (!world.muted) sfx.splash();
    splash(cast, cast.fishX, VIEW.waterline, 20, 240);
  } else if (cast.runState === "running" && cast.runTimer <= 0) {
    cast.runState = "resting";
    cast.runTimer = 1.1 + world.rng() * 0.8;
    say(world, "It is winded. Reel now, steady and sure.", now);
  } else if (cast.runState === "resting" && cast.runTimer <= 0) {
    cast.runState = "calm";
    cast.runTimer = (fight.runEvery[0] + world.rng() * (fight.runEvery[1] - fight.runEvery[0]))
      * (0.55 + cast.stamina / fight.stamina);
  }

  const running = cast.runState === "running";
  if (holding) {
    const gain = running ? 52 : cast.runState === "resting" ? 8 : 18;
    cast.tension += (gain * fight.pull / line.strength) * dt;
    if (!running) {
      cast.distance -= 11 * rod.reel * (cast.runState === "resting" ? 1.45 : 1) * dt;
      cast.stamina -= 8 * dt;
    } else {
      cast.distance += 3.2 * dt;
    }
    if (Math.random() < dt * 9 && !world.muted) sfx.reelClick();
  } else {
    cast.tension -= (running ? 30 : 20) * dt;
    if (running) cast.distance += 7.5 * fight.pull * dt;
  }
  cast.tension = Math.max(0, cast.tension);
  cast.distance = Math.min(112, cast.distance);

  // The fish holds station out in the water, nearer as you win line.
  const anchorX = 360 + cast.distance * 7.4;
  cast.fishDir = running ? 1 : -1;
  cast.fishX += (anchorX - cast.fishX) * Math.min(1, dt * 2.6);
  const depthBase = VIEW.waterline + 120 + Math.sin(now * 1.7) * 26;
  cast.fishY += ((running ? VIEW.waterline + 44 : depthBase) - cast.fishY) * Math.min(1, dt * 3);
  if (running && Math.random() < dt * 6) splash(cast, cast.fishX, VIEW.waterline, 8, 180);

  if (cast.tension >= 100) {
    if (!world.muted) sfx.snap();
    loseFish(world, cast, now, `The ${line.name.toLowerCase()} sang, then snapped. A stronger line forgives a run.`);
    return;
  }
  if (cast.distance >= 110) {
    loseFish(world, cast, now, "It reached the deep water and shook the hook free.");
    return;
  }
  if (cast.distance <= 4 || cast.stamina <= 0) {
    landFish(world, cast, now);
  }
}
