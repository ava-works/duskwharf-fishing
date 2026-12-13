// Duskwharf: boot, input and the frame loop. The rules live in
// fishing.js, the harbour in render-scene.js, the board in render-ui.js.

import { newDay, say, advanceClock } from "./world.js";
import { SPOTS, LURES, RODS, LINES, speciesById } from "./species.js";
import { newCast, startCharge, releaseCast, strike, updateFishing } from "./fishing.js";
import { drawScene } from "./render-scene.js";
import { drawHud, drawFightFish, drawLandedFish } from "./render-ui.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("water");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);

const world = newDay(seed);
world.hitRects = [];
const cast = newCast();
let holding = false;
let last = performance.now() / 1000;
let startAt = last;

function now() {
  return performance.now() / 1000 - startAt;
}

function pressAction() {
  if (world.panel !== "none") return;
  if (cast.state === "bite" || cast.state === "waiting") {
    strike(world, cast, now());
    return;
  }
  if (cast.state === "ready" || cast.state === "landed" || cast.state === "lost") {
    startCharge(world, cast);
  }
}

function releaseAction() {
  if (cast.state === "charging") releaseCast(world, cast, now());
}

function chooseSpot(delta) {
  if (cast.state === "fight" || cast.state === "waiting" || cast.state === "bite") return;
  world.spotIndex = (world.spotIndex + delta + SPOTS.length) % SPOTS.length;
  const spot = SPOTS[world.spotIndex];
  say(world, `${spot.name} — ${spot.note}.`, now());
  advanceClock(world, 0.12);
}

function chooseLure(index) {
  const lure = LURES[index];
  if (!lure) return;
  if (!world.ownedLures.includes(lure.id)) {
    say(world, `You do not own a ${lure.name.toLowerCase()} yet. The stall (B) sells one for ${lure.price} coins.`, now());
    if (!world.muted) sfx.denied();
    return;
  }
  world.lureId = lure.id;
  say(world, `${lure.name} tied on — ${lure.note}.`, now());
}

function buyOrEquip(kind, id) {
  const table = kind === "lure" ? LURES : kind === "rod" ? RODS : LINES;
  const item = table.find((i) => i.id === id);
  if (!item) return;
  const owned = kind === "lure" ? world.ownedLures.includes(id)
    : kind === "rod" ? world.rodId === id || item.price === 0
    : world.lineId === id || item.price === 0;
  if (!owned) {
    if (world.coins < item.price) {
      say(world, `The stallkeeper shakes her head: ${item.name} is ${item.price} coins, you have ${world.coins}.`, now());
      if (!world.muted) sfx.denied();
      return;
    }
    world.coins -= item.price;
    if (kind === "lure") world.ownedLures.push(id);
    if (!world.muted) sfx.buy();
    say(world, `Bought the ${item.name.toLowerCase()} for ${item.price} coins.`, now());
  }
  if (kind === "lure") world.lureId = id;
  if (kind === "rod") world.rodId = id;
  if (kind === "line") world.lineId = id;
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") {
    event.preventDefault();
    holding = true;
    pressAction();
  } else if (key === "q") chooseSpot(-1);
  else if (key === "e") chooseSpot(1);
  else if (key >= "1" && key <= "4") chooseLure(Number(key) - 1);
  else if (key === "b") world.panel = world.panel === "shop" ? "none" : "shop";
  else if (key === "l") world.panel = world.panel === "log" ? "none" : "log";
  else if (key === "escape") world.panel = "none";
  else if (key === "m") {
    world.muted = !world.muted;
    say(world, world.muted ? "Quiet now, just the water." : "Harbour sounds back on.", now());
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === " " || event.key === "Enter") {
    holding = false;
    releaseAction();
  }
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * 1280;
  const y = (event.clientY - rect.top) / rect.height * 720;
  if (world.panel === "shop") {
    const hit = world.hitRects.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (hit) buyOrEquip(hit.kind, hit.id);
    return;
  }
  holding = true;
  pressAction();
});

window.addEventListener("pointerup", () => {
  if (holding) {
    holding = false;
    releaseAction();
  }
});

// Staged states for the entry screenshots: the game's own code rendering
// a fight, a bite, a landed catch and the stall, from a fixed seed.
function stageShot(name) {
  world.catches = [
    { speciesId: "perch", name: "Ember Perch", weight: 0.84, value: 16, day: 1 },
    { speciesId: "bream", name: "Harbour Bream", weight: 1.42, value: 26, day: 1 },
    { speciesId: "dace", name: "Silver Dace", weight: 0.31, value: 7, day: 1 },
  ];
  world.dayWorth = 49;
  world.coins = 67;
  world.bestWeight = 1.42;
  if (name === "fight") {
    world.hour = 18.4;
    world.spotIndex = 2;
    world.lureId = "spinner";
    world.ownedLures = ["worm", "spinner"];
    cast.state = "fight";
    cast.species = speciesById("salmon");
    cast.weight = 3.4;
    cast.distance = 38;
    cast.tension = 64;
    cast.stamina = 40;
    cast.runState = "running";
    cast.runTimer = 99;
    cast.fishX = 842;
    cast.fishY = 386;
    cast.fishDir = 1;
    cast.bobber = { x: 842, y: 318 };
    say(world, "Hooked! A Copper Salmon. Hold to reel — ease off when it runs.", 0);
  } else if (name === "bite") {
    world.hour = 6.1;
    world.spotIndex = 0;
    cast.state = "bite";
    cast.species = speciesById("perch");
    cast.weight = 0.9;
    cast.biteWindow = 99;
    cast.bobber = { x: 806, y: 318 };
    say(world, "The bobber plunges — strike now!", 0);
  } else if (name === "catch") {
    world.hour = 17.9;
    world.spotIndex = 1;
    cast.state = "landed";
    cast.species = speciesById("pike");
    cast.weight = 2.86;
    cast.leap = 0.62;
    cast.result = {
      kind: "landed",
      species: cast.species,
      weight: 2.86,
      entry: { speciesId: "pike", name: "Reed Pike", weight: 2.86, value: 52, day: 1 },
    };
    cast.resultAt = -2;
    world.catches.push(cast.result.entry);
    world.dayWorth = 101;
    world.coins = 119;
    say(world, "Reed Pike, 2.86 kg — sold at the stall for 52 coins.", 0);
  } else if (name === "shop") {
    world.hour = 10.2;
    world.panel = "shop";
    world.coins = 119;
    world.ownedLures = ["worm", "spinner"];
    world.lureId = "spinner";
    say(world, "The stallkeeper lays out lures, rods and line.", 0);
  }
}

const shot = params.get("shot");
if (shot) stageShot(shot);

function frame() {
  const t = performance.now() / 1000;
  const dt = Math.min(0.05, t - last);
  last = t;
  if (!shot) updateFishing(world, cast, dt, now(), holding);
  else {
    // keep water, ripples and splashes alive in staged frames
    for (const r of cast.ripples) { r.r += dt * 46; r.life -= dt; }
    cast.ripples = cast.ripples.filter((r) => r.life > 0);
  }
  drawScene(ctx, world, cast, now());
  drawFightFish(ctx, cast, now());
  drawLandedFish(ctx, cast, now());
  drawHud(ctx, world, cast, now());
  requestAnimationFrame(frame);
}

canvas.focus();
requestAnimationFrame(frame);
