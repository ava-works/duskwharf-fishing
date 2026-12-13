// The harbour itself: sky by the hour, the wharf, the fisher, the water,
// and the line that ties the player to whatever is down there.

import { VIEW } from "./world.js";
import { SPECIES } from "./species.js";
import { drawFish } from "./render-fish.js";

const SKY_KEYS = [
  { hour: 4.8, top: "#2c4460", mid: "#c97b4a", low: "#f2c078", water: "#27586b", deep: "#12303e", sun: "#ffd9a0" },
  { hour: 8.5, top: "#5d97b8", mid: "#a8c8d4", low: "#e8e4c8", water: "#2e6b7d", deep: "#173f4e", sun: "#fff3cf" },
  { hour: 15.5, top: "#4d87ac", mid: "#9dbfca", low: "#e3ddba", water: "#2a6476", deep: "#153a49", sun: "#ffedb8" },
  { hour: 18.6, top: "#35486e", mid: "#c96a44", low: "#f0a35e", water: "#2b5568", deep: "#122c3a", sun: "#ffb066" },
  { hour: 20.4, top: "#101c30", mid: "#24354e", low: "#3d4f63", water: "#17394a", deep: "#0a1f2b", sun: "#e8ecdf" },
  { hour: 28.8, top: "#101c30", mid: "#24354e", low: "#3d4f63", water: "#17394a", deep: "#0a1f2b", sun: "#e8ecdf" },
  { hour: 29.6, top: "#2c4460", mid: "#c97b4a", low: "#f2c078", water: "#27586b", deep: "#12303e", sun: "#ffd9a0" },
];

function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paletteForHour(hour) {
  const h = hour < 4.8 ? hour + 24 : hour;
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    const a = SKY_KEYS[i];
    const b = SKY_KEYS[i + 1];
    if (h >= a.hour && h <= b.hour) {
      const t = (h - a.hour) / (b.hour - a.hour);
      const out = {};
      for (const k of ["top", "mid", "low", "water", "deep", "sun"]) out[k] = mixHex(a[k], b[k], t);
      out.night = h > 19.6 || h < 5.2 ? 1 : h > 18.8 ? (h - 18.8) / 0.8 : 0;
      return out;
    }
  }
  return { ...SKY_KEYS[0], night: 0 };
}

function drawSky(ctx, world, pal, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  sky.addColorStop(0, pal.top);
  sky.addColorStop(0.62, pal.mid);
  sky.addColorStop(1, pal.low);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterline);

  if (pal.night > 0.15) {
    ctx.fillStyle = `rgba(240,244,230,${0.85 * pal.night})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % VIEW.w;
      const y = (i * 97) % 210 + 12;
      const tw = 0.5 + 0.5 * Math.sin(now * 2 + i);
      ctx.globalAlpha = pal.night * (0.35 + tw * 0.6);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // sun by day, moon by night, both riding the same arc
  const arc = ((world.hour - 5) / 15) * Math.PI;
  const sx = 150 + Math.max(0, Math.min(1, (world.hour - 5) / 15)) * 980;
  const sy = VIEW.waterline - 40 - Math.sin(Math.max(0, Math.min(Math.PI, arc))) * 190;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
  glow.addColorStop(0, pal.sun);
  glow.addColorStop(0.25, "rgba(255,214,150,0.35)");
  glow.addColorStop(1, "rgba(255,214,150,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(sx, sy, pal.night > 0.6 ? 24 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (pal.night > 0.6) {
    ctx.fillStyle = pal.top;
    ctx.beginPath();
    ctx.arc(sx + 11, sy - 6, 21, 0, Math.PI * 2);
    ctx.fill();
  }

  // clouds, slow and low
  ctx.fillStyle = "rgba(243,234,216,0.5)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + now * (4 + i)) % (VIEW.w + 320)) - 160;
    const cy = 52 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy - 11, 54, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48, cy - 7, 46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // gulls
  ctx.strokeStyle = "rgba(20,35,43,0.65)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const gx = ((i * 311 + now * 26) % (VIEW.w + 120)) - 60;
    const gy = 86 + Math.sin(now * 1.3 + i * 2) * 13 + i * 17;
    const flap = Math.sin(now * 7 + i * 1.8) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }

  // far hills and the lighthouse point
  ctx.fillStyle = "rgba(29,58,72,0.55)";
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterline);
  ctx.quadraticCurveTo(300, 196, 620, 262);
  ctx.quadraticCurveTo(920, 318, 1280, 238);
  ctx.lineTo(1280, VIEW.waterline);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(18,42,54,0.8)";
  ctx.beginPath();
  ctx.moveTo(1010, VIEW.waterline);
  ctx.quadraticCurveTo(1120, 252, 1280, 282);
  ctx.lineTo(1280, VIEW.waterline);
  ctx.closePath();
  ctx.fill();
  drawLighthouse(ctx, 966, 262, pal, now);
}

function drawLighthouse(ctx, x, baseY, pal, now) {
  ctx.save();
  ctx.translate(x, baseY);
  if (pal.night > 0.1 || pal.mid.includes("201")) {
    const sweep = Math.sin(now * 0.45) * 0.5;
    const beam = ctx.createLinearGradient(0, -64, -420, -64 + sweep * 160);
    beam.addColorStop(0, `rgba(255,226,160,${0.4 * Math.max(pal.night, 0.25)})`);
    beam.addColorStop(1, "rgba(255,226,160,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(-430, -96 + sweep * 170);
    ctx.lineTo(-430, -30 + sweep * 170);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#e8e0cc";
  ctx.beginPath();
  ctx.moveTo(-13, 0); ctx.lineTo(-9, -62); ctx.lineTo(9, -62); ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a83e2c";
  ctx.fillRect(-11, -44, 22, 11);
  ctx.fillRect(-10, -22, 20, 11);
  ctx.fillStyle = "#14232b";
  ctx.fillRect(-8, -74, 16, 13);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(-5, -71, 10, 8);
  ctx.beginPath();
  ctx.moveTo(-11, -74); ctx.lineTo(0, -86); ctx.lineTo(11, -74);
  ctx.closePath();
  ctx.fillStyle = "#a83e2c";
  ctx.fill();
  ctx.restore();
}

function drawWater(ctx, world, pal, now) {
  const water = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.h);
  water.addColorStop(0, pal.water);
  water.addColorStop(1, pal.deep);
  ctx.fillStyle = water;
  ctx.fillRect(0, VIEW.waterline, VIEW.w, VIEW.h - VIEW.waterline);

  // sun glitter on the surface
  ctx.strokeStyle = "rgba(255,224,170,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterline + 8 + ((i * 61) % 150);
    const x = ((i * 197 + now * (14 + (i % 5) * 4)) % (VIEW.w + 90)) - 45;
    const len = 16 + (i % 4) * 13;
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(now * 1.6 + i * 2.3));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // layered wave lines
  for (let row = 0; row < 7; row++) {
    const y = VIEW.waterline + 26 + row * 52;
    ctx.strokeStyle = `rgba(220,240,238,${0.14 - row * 0.014})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 16) {
      const yy = y + Math.sin(x * 0.016 + now * (1.1 + row * 0.16) + row * 2) * 4.5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // the wreck's ribs, far out and deep
  ctx.strokeStyle = "rgba(10,26,34,0.5)";
  ctx.lineWidth = 9;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(1046 + i * 34, 660, 66 - i * 6, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(10,26,34,0.45)";
  ctx.beginPath();
  ctx.ellipse(1110, 668, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawAmbientFish(ctx, world, now) {
  const cast = [SPECIES[0], SPECIES[1], SPECIES[7], SPECIES[2]];
  for (let i = 0; i < cast.length; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const speed = 26 + i * 9;
    const span = VIEW.w + 340;
    let x = ((now * speed * dir + i * 420) % span + span) % span - 170;
    const y = 452 + i * 58 + Math.sin(now * 0.9 + i * 2.4) * 17;
    drawFish(ctx, cast[i], x, y, dir, 0.52, Math.sin(now * 6 + i * 2) * 7, 0.34);
  }
}

function drawWharf(ctx, world, now) {
  // pilings
  ctx.fillStyle = "#3d2c20";
  for (const x of [36, 128, 220, 300]) {
    ctx.fillRect(x, VIEW.deckY - 4, 17, 190);
    ctx.fillStyle = "rgba(220,240,238,0.35)";
    ctx.beginPath();
    ctx.ellipse(x + 8, VIEW.waterline + 66 + Math.sin(now * 2 + x) * 2, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3d2c20";
  }
  // deck planks
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(0, VIEW.deckY - 16, 342, 18);
  ctx.fillStyle = "#7d5a3a";
  for (let x = 4; x < 338; x += 42) ctx.fillRect(x, VIEW.deckY - 16, 36, 7);
  ctx.strokeStyle = "rgba(20,35,43,0.4)";
  ctx.lineWidth = 1.6;
  for (let x = 40; x < 342; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, VIEW.deckY - 16); ctx.lineTo(x, VIEW.deckY + 2); ctx.stroke();
  }
  // crates, a bucket, coiled rope, the day's stall sign
  ctx.fillStyle = "#8a683f";
  ctx.fillRect(38, VIEW.deckY - 52, 44, 36);
  ctx.fillRect(48, VIEW.deckY - 84, 38, 32);
  ctx.strokeStyle = "rgba(20,35,43,0.45)";
  ctx.strokeRect(38, VIEW.deckY - 52, 44, 36);
  ctx.strokeRect(48, VIEW.deckY - 84, 38, 32);
  ctx.fillStyle = "#546e7a";
  ctx.beginPath();
  ctx.moveTo(104, VIEW.deckY - 16);
  ctx.lineTo(110, VIEW.deckY - 46);
  ctx.lineTo(140, VIEW.deckY - 46);
  ctx.lineTo(146, VIEW.deckY - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#cfe3e0";
  ctx.beginPath();
  ctx.ellipse(125, VIEW.deckY - 46, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c9b48a";
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(176, VIEW.deckY - 18 - i * 4, 22 - i * 4, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lantern post
  ctx.fillStyle = "#2c2119";
  ctx.fillRect(14, VIEW.deckY - 150, 7, 136);
  ctx.fillRect(14, VIEW.deckY - 150, 34, 6);
  const lampGlow = ctx.createRadialGradient(42, VIEW.deckY - 132, 2, 42, VIEW.deckY - 132, 58);
  lampGlow.addColorStop(0, "rgba(255,205,120,0.75)");
  lampGlow.addColorStop(1, "rgba(255,205,120,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(-20, VIEW.deckY - 196, 130, 130);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(35, VIEW.deckY - 141, 14, 18);
  ctx.strokeStyle = "#2c2119";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(35, VIEW.deckY - 141, 14, 18);

  // reeds at the shallows edge
  ctx.strokeStyle = "#4c6b3a";
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 16; i++) {
    const x = 352 + i * 13 + Math.sin(i * 7) * 5;
    const sway = Math.sin(now * 1.4 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterline + 42);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterline - 34, x + sway, VIEW.waterline - 66 - (i % 4) * 11);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = "#6e4f33";
      ctx.fillRect(x + sway - 3, VIEW.waterline - 84 - (i % 4) * 11, 6, 20);
    }
  }
  // the wreck buoy, bobbing far out
  const buoyY = VIEW.waterline + Math.sin(now * 1.8) * 4;
  ctx.fillStyle = "#a83e2c";
  ctx.beginPath();
  ctx.moveTo(1096, buoyY + 16);
  ctx.lineTo(1112, buoyY - 22);
  ctx.lineTo(1128, buoyY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8e0cc";
  ctx.fillRect(1104, buoyY - 4, 16, 7);
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath();
  ctx.arc(1112, buoyY - 27, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

export function rodTip(cast, now) {
  const base = { x: VIEW.fisherX + 26, y: VIEW.deckY - 108 };
  let angle = -0.62;
  let bend = 0;
  if (cast.state === "charging") angle = -0.62 - cast.power * 0.55;
  if (cast.state === "flying") angle = -0.28;
  if (cast.state === "waiting" || cast.state === "bite") angle = -0.5;
  if (cast.state === "fight") {
    angle = -0.42 - cast.tension * 0.0035;
    bend = cast.tension * 0.55;
  }
  if (cast.state === "landed") angle = -0.95;
  const len = 196;
  return {
    base,
    tip: { x: base.x + Math.cos(angle) * len, y: base.y + Math.sin(angle) * len + bend * 0.32 },
    mid: { x: base.x + Math.cos(angle) * len * 0.55, y: base.y + Math.sin(angle) * len * 0.55 + bend * 0.1 },
    angle,
  };
}

function drawFisher(ctx, cast, now) {
  const x = VIEW.fisherX;
  const deck = VIEW.deckY - 16;
  const lean = cast.state === "fight" ? -cast.tension * 0.06 : cast.state === "charging" ? -cast.power * 7 : 0;
  ctx.save();
  ctx.translate(x, deck);
  ctx.rotate(lean * 0.004);
  // boots and legs
  ctx.fillStyle = "#2e3d46";
  ctx.fillRect(-13, -62, 11, 56);
  ctx.fillRect(5, -62, 11, 56);
  ctx.fillStyle = "#1c262c";
  ctx.fillRect(-16, -9, 18, 9);
  ctx.fillRect(3, -9, 19, 9);
  // oilskin coat
  const coat = ctx.createLinearGradient(0, -132, 0, -52);
  coat.addColorStop(0, "#c96a2e");
  coat.addColorStop(1, "#a85424");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-19, -52);
  ctx.quadraticCurveTo(-23, -104, -12, -128);
  ctx.lineTo(15, -128);
  ctx.quadraticCurveTo(24, -100, 20, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(20,35,43,0.35)";
  ctx.fillRect(-2, -126, 4, 72);
  // head, beard, sou'wester hat
  ctx.fillStyle = "#d9a37e";
  ctx.beginPath();
  ctx.arc(2, -142, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a4632";
  ctx.beginPath();
  ctx.arc(5, -133, 10, 0.15, Math.PI - 0.4);
  ctx.fill();
  ctx.fillStyle = "#e8a04c";
  ctx.beginPath();
  ctx.ellipse(0, -152, 24, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -153, 13, Math.PI, 0);
  ctx.fill();
  // arms to the rod grip
  const rod = rodTip(cast, now);
  const gripX = rod.base.x - x;
  const gripY = rod.base.y - deck;
  ctx.strokeStyle = "#a85424";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(12, -118);
  ctx.quadraticCurveTo(30, -104, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -112);
  ctx.quadraticCurveTo(22, -92, gripX - 12, gripY + 9);
  ctx.stroke();
  ctx.fillStyle = "#d9a37e";
  ctx.beginPath();
  ctx.arc(gripX, gripY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // the rod itself, bending under load
  ctx.strokeStyle = "#4a3421";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(rod.base.x - 16, rod.base.y + 12);
  ctx.quadraticCurveTo(rod.mid.x, rod.mid.y, rod.tip.x, rod.tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#c9b48a";
  ctx.lineWidth = 1.6;
  for (const t of [0.3, 0.55, 0.8]) {
    const gx = rod.base.x + (rod.tip.x - rod.base.x) * t;
    const gy = rod.base.y + (rod.tip.y - rod.base.y) * t + 4;
    ctx.beginPath();
    ctx.arc(gx, gy, 3.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  return rod;
}

function drawLineAndBobber(ctx, cast, rod, now) {
  const tip = rod.tip;
  ctx.lineCap = "round";
  if (cast.state === "ready" || cast.state === "charging") {
    const lureX = tip.x + 6;
    const lureY = tip.y + 44 + Math.sin(now * 2.2) * 3;
    ctx.strokeStyle = "rgba(243,234,216,0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(lureX, lureY);
    ctx.stroke();
    drawBobber(ctx, lureX, lureY, now);
    return;
  }
  if (cast.state === "landed" || cast.state === "lost") return;

  let endX = cast.bobber.x;
  let endY = cast.bobber.y;
  if (cast.state === "fight") {
    endX = cast.fishX + cast.fishDir * cast.species.body.len * 0.42;
    endY = cast.fishY - 8;
  }
  const taut = cast.state === "fight";
  const curve = () => {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    if (taut) {
      const shake = cast.runState === "warning" ? Math.sin(now * 46) * 3.4 : 0;
      ctx.quadraticCurveTo((tip.x + endX) / 2, (tip.y + endY) / 2 + shake, endX, endY);
    } else {
      ctx.quadraticCurveTo((tip.x + endX) / 2, Math.max(tip.y, endY) + 34, endX, endY);
    }
  };
  if (taut) {
    // a soft halo under the taut line, so it survives thumbnail size
    ctx.strokeStyle = "rgba(255,214,150,0.28)";
    ctx.lineWidth = 6.5;
    curve();
    ctx.stroke();
  }
  ctx.strokeStyle = taut && cast.tension > 72 ? "rgba(255,120,90,0.95)" : "rgba(243,234,216,0.95)";
  ctx.lineWidth = taut ? 3.0 : 1.6;
  curve();
  ctx.stroke();

  if (cast.state === "waiting" || cast.state === "bite" || cast.state === "flying") {
    let bobY = cast.bobber.y;
    if (cast.state === "waiting") {
      bobY += Math.sin(now * 2.6) * 2.4 - (cast.nibbling > 0 ? 7 : 0);
    }
    if (cast.state === "bite") bobY += 13;
    drawBobber(ctx, cast.bobber.x, bobY, now);
    if (cast.state === "bite") {
      ctx.strokeStyle = "#ffd98a";
      ctx.lineWidth = 3.4;
      const r = 26 + Math.sin(now * 14) * 5;
      ctx.beginPath();
      ctx.arc(cast.bobber.x, VIEW.waterline, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffd98a";
      ctx.font = "700 40px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("!", cast.bobber.x, VIEW.waterline - 44);
    }
  }
}

function drawBobber(ctx, x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now * 2.4) * 0.14);
  ctx.fillStyle = "#e8e0cc";
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.arc(0, 0, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-1.6, -19, 3.2, 11);
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath();
  ctx.arc(0, -20, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, world, cast, now) {
  const pal = paletteForHour(world.hour);
  drawSky(ctx, world, pal, now);
  drawWater(ctx, world, pal, now);
  drawAmbientFish(ctx, world, now);

  // ripples and splashes
  for (const r of cast.ripples) {
    ctx.strokeStyle = `rgba(230,244,240,${Math.max(0, r.life) * 0.45})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(235,248,246,0.92)";
  for (const p of cast.splashes) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWharf(ctx, world, now);
  const rod = drawFisher(ctx, cast, now);
  drawLineAndBobber(ctx, cast, rod, now);
}
