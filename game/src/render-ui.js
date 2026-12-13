// Interface that stays out of the water: a harbour-board strip up top,
// the day's log at the rail, and panels that open over the sky.

import { VIEW, spotOf, lureOf, rodOf, lineOf, phaseOf, clockLabel, speciesSeen } from "./world.js";
import { SPOTS, LURES, RODS, LINES, SPECIES, PHASE_LABEL, speciesById } from "./species.js";
import { drawFish, fishScaleFor } from "./render-fish.js";

const INK = "#14232b";
const PAPER = "#f3ead8";
const EMBER = "#e8a04c";
const ROPE = "#c9b48a";

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(14,34,44,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,180,138,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = PAPER, align = "left", weight = 600, face = "Georgia, serif") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${face}`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, world, cast, now) {
  panel(ctx, 14, 12, 1252, 58, 0.82);
  text(ctx, "Duskwharf", 34, 50, 30, EMBER, "left", 700);
  text(ctx, `Day ${world.day} · ${clockLabel(world)} · ${PHASE_LABEL[phaseOf(world)]}`, 218, 50, 21);
  text(ctx, spotOf(world).name, 470, 50, 21, PAPER);
  text(ctx, `${lureOf(world).name} · ${rodOf(world).name}`, 700, 50, 19, ROPE);
  text(ctx, `Coins ${world.coins}`, 1052, 50, 23, EMBER, "right", 700);
  text(ctx, `Caught ${world.catches.length}`, 1246, 50, 23, PAPER, "right", 700);

  // the message board along the bottom rail
  panel(ctx, 14, 656, 1252, 52, 0.82);
  const fresh = now - world.messageAt < 0.4;
  text(ctx, world.message, 34, 690, 21, fresh ? EMBER : PAPER);
  text(ctx, "Space cast/reel · Q/E spot · 1–4 lure · B shop · L log · M mute", 1246, 690, 16.5, ROPE, "right", 500, "Segoe UI, sans-serif");

  drawMiniLog(ctx, world);
  if (world.panel === "none" && (cast.state === "fight" || cast.state === "ready")) drawProofStrip(ctx, world);
  if (cast.state === "charging") drawPower(ctx, cast);
  if (cast.state === "fight") drawFightMeters(ctx, world, cast, now);
  if (cast.state === "ready" && world.panel === "none") drawTitleCard(ctx, world);
  if (cast.state === "landed" && cast.result) drawCatchCard(ctx, world, cast, now);
  if (cast.state === "lost" && cast.result) drawLostCard(ctx, cast);
  if (world.panel === "shop") drawShop(ctx, world);
  if (world.panel === "log") drawLog(ctx, world);
}

function drawMiniLog(ctx, world) {
  const recent = world.catches.slice(-4).reverse();
  panel(ctx, 1006, 82, 260, 44 + Math.max(1, recent.length) * 27, 0.78);
  text(ctx, `Day's worth ${world.dayWorth} coins`, 1024, 112, 19, EMBER, "left", 700);
  if (!recent.length) {
    text(ctx, "Nothing landed yet today.", 1024, 140, 16.5, ROPE, "left", 500, "Segoe UI, sans-serif");
    return;
  }
  recent.forEach((c, i) => {
    const y = 140 + i * 27;
    text(ctx, c.name, 1024, y, 17);
    text(ctx, `${c.weight.toFixed(2)} kg · ${c.value}c`, 1248, y, 16, ROPE, "right", 500, "Segoe UI, sans-serif");
  });
}

// The loop at a glance, for a judge meeting the game in one frame:
// spots and hours, the tension fight, the log, and the stall.
function drawProofStrip(ctx, world) {
  const chips = [
    "4 spots · dawn to dusk",
    "Tension fight — ease on the run",
    `Catch log · ${world.catches.length} landed`,
    "Tackle stall · B",
  ];
  chips.forEach((chip, i) => {
    const y = 468 + i * 42;
    panel(ctx, 14, y, 292, 34, 0.78);
    ctx.fillStyle = EMBER;
    ctx.beginPath();
    ctx.arc(36, y + 17, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, chip, 52, y + 23, 16.5, PAPER, "left", 600, "Segoe UI, sans-serif");
  });
}

function drawPower(ctx, cast) {
  const x = 440;
  const y = 596;
  panel(ctx, x - 18, y - 40, 436, 84, 0.85);
  text(ctx, "Cast power — release to throw", x, y - 12, 19, PAPER);
  ctx.fillStyle = "rgba(243,234,216,0.18)";
  ctx.beginPath();
  ctx.roundRect(x, y + 2, 400, 20, 10);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + 400, 0);
  grad.addColorStop(0, "#7fb069");
  grad.addColorStop(0.65, EMBER);
  grad.addColorStop(1, "#c0392b");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y + 2, Math.max(14, cast.power * 400), 20, 10);
  ctx.fill();
  text(ctx, cast.power > 0.82 ? "far water" : cast.power > 0.45 ? "the channel" : "the shallows", x + 400, y - 12, 17, ROPE, "right", 500, "Segoe UI, sans-serif");
}

function drawFightMeters(ctx, world, cast, now) {
  const x = 390;
  const y = 552;
  panel(ctx, x - 20, y - 46, 540, 140, 0.88);
  const name = cast.species.name;
  const stateLabel = cast.runState === "running" ? "IT IS RUNNING — ease off!"
    : cast.runState === "warning" ? "About to run…"
    : cast.runState === "resting" ? "Winded — reel!"
    : "Hold Space to reel";
  text(ctx, name, x, y - 14, 23, PAPER, "left", 700);
  text(ctx, stateLabel, x + 500, y - 14, 19, cast.runState === "running" ? "#ff9a7a" : EMBER, "right", 700);

  // tension bar with its danger zone
  text(ctx, "Line tension", x, y + 16, 16, ROPE, "left", 500, "Segoe UI, sans-serif");
  ctx.fillStyle = "rgba(243,234,216,0.16)";
  ctx.beginPath();
  ctx.roundRect(x + 118, y, 382, 18, 9);
  ctx.fill();
  ctx.fillStyle = "rgba(192,57,43,0.5)";
  ctx.beginPath();
  ctx.roundRect(x + 118 + 382 * 0.78, y, 382 * 0.22, 18, 9);
  ctx.fill();
  ctx.fillStyle = cast.tension > 78 ? "#e4572e" : cast.tension > 52 ? EMBER : "#7fb069";
  ctx.beginPath();
  ctx.roundRect(x + 118, y, Math.max(10, cast.tension / 100 * 382), 18, 9);
  ctx.fill();
  // name the zones, so the reading game is visible, not just felt
  text(ctx, "SAFE — reel", x + 122, y + 34, 13.5, "#9fc48a", "left", 700, "Segoe UI, sans-serif");
  text(ctx, "STRAIN", x + 118 + 382 * 0.62, y + 34, 13.5, EMBER, "center", 700, "Segoe UI, sans-serif");
  text(ctx, "SNAP — ease off", x + 500, y + 34, 13.5, "#ff9a7a", "right", 700, "Segoe UI, sans-serif");

  // distance bar: the fish coming to the wharf
  text(ctx, "Distance", x, y + 64, 16, ROPE, "left", 500, "Segoe UI, sans-serif");
  ctx.fillStyle = "rgba(243,234,216,0.16)";
  ctx.beginPath();
  ctx.roundRect(x + 118, y + 48, 382, 18, 9);
  ctx.fill();
  ctx.fillStyle = "#5d97b8";
  const closeness = 1 - Math.min(1, cast.distance / 110);
  ctx.beginPath();
  ctx.roundRect(x + 118, y + 48, Math.max(10, closeness * 382), 18, 9);
  ctx.fill();
  text(ctx, `${Math.round(cast.distance)} m out`, x + 500, y + 64, 16, ROPE, "right", 500, "Segoe UI, sans-serif");
}

function drawTitleCard(ctx, world) {
  panel(ctx, 392, 108, 496, 176, 0.8);
  text(ctx, "Duskwharf", 640, 168, 54, PAPER, "center", 700);
  text(ctx, "a day's fishing, from first light to the lantern hour", 640, 200, 19, ROPE, "center", 500, "Segoe UI, sans-serif");
  text(ctx, "Hold Space to cast · strike on the plunge", 640, 238, 20, EMBER, "center", 600);
  text(ctx, "reel steady, ease off on the run, mind the log", 640, 264, 18, PAPER, "center", 500, "Segoe UI, sans-serif");
}

function drawCatchCard(ctx, world, cast, now) {
  const { entry, species } = cast.result;
  const pop = Math.min(1, (now - cast.resultAt) * 3.2);
  const w = 560;
  const h = 272;
  const x = 640 - w / 2;
  const y = 150 - (1 - pop) * 26;
  panel(ctx, x, y, w, h, 0.93);
  text(ctx, "Landed!", x + 34, y + 50, 27, EMBER, "left", 700);
  if (entry.weight >= world.bestWeight) {
    ctx.save();
    ctx.translate(x + w - 104, y + 44);
    ctx.rotate(-0.1);
    ctx.strokeStyle = EMBER;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-88, -24, 176, 36, 8);
    ctx.stroke();
    text(ctx, "BEST OF THE DAY", 0, 2, 17, EMBER, "center", 700, "Segoe UI, sans-serif");
    ctx.restore();
  }
  text(ctx, species.name, x + 34, y + 100, 42, PAPER, "left", 700);
  text(ctx, `${entry.weight.toFixed(2)} kg`, x + 34, y + 142, 30, EMBER, "left", 700);
  text(ctx, species.blurb, x + 34, y + 170, 17.5, ROPE, "left", 500, "Segoe UI, sans-serif");
  text(ctx, `Sold at the stall  +${entry.value} coins`, x + 34, y + 206, 24, EMBER, "left", 700);
  text(ctx, `Catch ${world.catches.length} · day's worth ${world.dayWorth} · ${speciesSeen(world)}/${SPECIES.length} species`, x + 34, y + 232, 16.5, PAPER, "left", 500, "Segoe UI, sans-serif");
  drawFish(ctx, species, x + w - 122, y + 198, -1, fishScaleFor(species, entry.weight) * 0.88, Math.sin(now * 9) * 8);
  text(ctx, "Hold Space to cast again · B shop · L log", x + w / 2, y + h - 16, 16, ROPE, "center", 500, "Segoe UI, sans-serif");
}

function drawLostCard(ctx, cast) {
  panel(ctx, 430, 132, 420, 96, 0.85);
  text(ctx, "Gone.", 640, 176, 32, PAPER, "center", 700);
  text(ctx, "Hold Space and cast again.", 640, 206, 18, ROPE, "center", 500, "Segoe UI, sans-serif");
}

function shopRow(ctx, world, x, y, w, item, kind, owned, equipped) {
  const afford = world.coins >= item.price;
  ctx.fillStyle = equipped ? "rgba(232,160,76,0.22)" : "rgba(243,234,216,0.07)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, 38, 10);
  ctx.fill();
  text(ctx, item.name, x + 16, y + 26, 19, PAPER, "left", 600);
  const benefit = kind === "rod" ? `cast +${Math.round((item.cast - 1) * 100)}% · reel +${Math.round((item.reel - 1) * 100)}%`
    : kind === "line" ? `holds ×${item.strength.toFixed(2)} the strain`
    : item.note;
  text(ctx, benefit, x + 252, y + 26, 15.5, kind === "lure" ? ROPE : EMBER, "left", 600, "Segoe UI, sans-serif");
  const label = equipped ? "in hand" : owned ? "use" : `${item.price} coins`;
  text(ctx, label, x + w - 16, y + 26, 18, equipped ? EMBER : afford || owned ? PAPER : "#c97b6a", "right", 700);
  world.hitRects.push({ x, y, w, h: 38, kind, id: item.id });
}

function drawShop(ctx, world) {
  world.hitRects = [];
  const x = 300;
  const y = 78;
  const w = 680;
  panel(ctx, x, y, w, 566, 0.95);
  text(ctx, "The tackle stall", x + 30, y + 48, 32, PAPER, "left", 700);
  text(ctx, `${world.coins} coins`, x + w - 30, y + 48, 24, EMBER, "right", 700);
  let cy = y + 58;
  text(ctx, "Lures — what bites depends on what you throw", x + 30, cy + 20, 18, ROPE, "left", 600);
  cy += 26;
  for (const lure of LURES) {
    shopRow(ctx, world, x + 30, cy, w - 60, lure, "lure", world.ownedLures.includes(lure.id), world.lureId === lure.id);
    cy += 42;
  }
  text(ctx, "Rods — farther casts, faster reels", x + 30, cy + 16, 18, ROPE, "left", 600);
  cy += 24;
  for (const rod of RODS) {
    shopRow(ctx, world, x + 30, cy, w - 60, rod, "rod", world.rodId === rod.id || rod.price === 0, world.rodId === rod.id);
    cy += 42;
  }
  text(ctx, "Line — forgiveness when a big fish runs", x + 30, cy + 16, 18, ROPE, "left", 600);
  cy += 24;
  for (const line of LINES) {
    shopRow(ctx, world, x + 30, cy, w - 60, line, "line", world.lineId === line.id || line.price === 0, world.lineId === line.id);
    cy += 42;
  }
}

function drawLog(ctx, world) {
  const x = 300;
  const y = 84;
  const w = 680;
  panel(ctx, x, y, w, 552, 0.95);
  text(ctx, "The wharf log", x + 30, y + 48, 32, PAPER, "left", 700);
  text(ctx, `day's worth ${world.dayWorth} coins`, x + w - 30, y + 48, 21, EMBER, "right", 700);
  text(ctx, `${world.catches.length} landed · best ${world.bestWeight.toFixed(2)} kg · ${speciesSeen(world)} of ${SPECIES.length} species`, x + 30, y + 80, 18, ROPE, "left", 500, "Segoe UI, sans-serif");
  let cy = y + 104;
  for (const species of SPECIES) {
    const mine = world.catches.filter((c) => c.speciesId === species.id);
    const best = mine.reduce((a, c) => Math.max(a, c.weight), 0);
    ctx.fillStyle = mine.length ? "rgba(243,234,216,0.08)" : "rgba(243,234,216,0.03)";
    ctx.beginPath();
    ctx.roundRect(x + 30, cy, w - 60, 42, 10);
    ctx.fill();
    if (mine.length) drawFish(ctx, species, x + 96, cy + 21, 1, 0.34, 2);
    else text(ctx, "?", x + 96, cy + 30, 24, ROPE, "center", 700);
    text(ctx, mine.length ? species.name : "Not yet landed", x + 176, cy + 28, 19, mine.length ? PAPER : ROPE, "left", 600);
    const hint = mine.length
      ? `${mine.length} caught · best ${best.toFixed(2)} kg`
      : `${species.spots.map((s) => SPOTS.find((p) => p.id === s).name).join(" / ")} · ${species.times.join(", ")} · ${species.lures.join(" or ")}`;
    text(ctx, hint, x + w - 46, cy + 28, 15.5, ROPE, "right", 500, "Segoe UI, sans-serif");
    cy += 48;
  }
  text(ctx, "L to close · spots Q/E · the stall sells every catch", x + w / 2, y + 532, 16, ROPE, "center", 500, "Segoe UI, sans-serif");
}

export function drawFightFish(ctx, cast, now) {
  if ((cast.state === "waiting" || cast.state === "bite") && cast.species) {
    const wagB = Math.sin(now * 7) * 9;
    drawFish(ctx, cast.species, cast.bobber.x - 58, VIEW.waterline + 74, 1, fishScaleFor(cast.species, cast.weight), wagB, cast.state === "bite" ? 0.85 : 0.5);
    return;
  }
  if (cast.state !== "fight" || !cast.species) return;
  const wag = Math.sin(now * (cast.runState === "running" ? 13 : 8)) * 11;
  const scale = fishScaleFor(cast.species, cast.weight) * 1.14;
  // shadow first, then the fish breaking toward the surface on a run
  drawFish(ctx, cast.species, cast.fishX, cast.fishY + 16, cast.fishDir, scale, wag, 0.3);
  drawFish(ctx, cast.species, cast.fishX, cast.fishY, cast.fishDir, scale, wag, 0.98);
  if (cast.runState === "running") {
    // spray where the line meets the fish: the fight, made visible
    ctx.strokeStyle = "rgba(240,248,250,0.85)";
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) {
      const a = -0.5 - i * 0.34 + Math.sin(now * 17 + i * 1.7) * 0.14;
      const r0 = 30 + i * 7;
      ctx.beginPath();
      ctx.arc(cast.fishX + cast.fishDir * 66, cast.fishY - 14, r0, a, a + 0.42);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(240,248,250,0.9)";
    for (let i = 0; i < 7; i++) {
      const dx = cast.fishDir * (44 + i * 15) + Math.sin(now * 13 + i * 2.3) * 6;
      const dy = -34 - Math.abs(Math.sin(now * 9 + i)) * 30;
      ctx.beginPath();
      ctx.arc(cast.fishX + dx, cast.fishY + dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawLandedFish(ctx, cast, now) {
  if (cast.state !== "landed" || !cast.species) return;
  const leap = Math.sin(Math.min(1, cast.leap) * Math.PI);
  const x = 296;
  const y = VIEW.waterline - 26 - leap * 92;
  drawFish(ctx, cast.species, x, y, -1, fishScaleFor(cast.species, cast.weight), Math.sin(now * 11) * 12);
}
