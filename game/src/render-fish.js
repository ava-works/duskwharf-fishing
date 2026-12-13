// Drawing each species from its body plan, so a pike never reads as a bream.

function bodyPath(ctx, len, depth, snout) {
  const nose = snout === "long" ? len * 0.62 : len * 0.5;
  const tailBase = -len * 0.42;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.quadraticCurveTo(len * 0.18, -depth * 0.62, tailBase, -depth * 0.16);
  ctx.quadraticCurveTo(tailBase - len * 0.04, 0, tailBase, depth * 0.16);
  ctx.quadraticCurveTo(len * 0.18, depth * 0.62, nose, 0);
  ctx.closePath();
}

function tailPath(ctx, len, depth, tail, wag) {
  const x = -len * 0.42;
  const spread = depth * (tail === "eel" ? 0.34 : 0.78);
  const reach = len * (tail === "eel" ? 0.2 : 0.24);
  ctx.beginPath();
  ctx.moveTo(x, 0);
  if (tail === "fork") {
    ctx.lineTo(x - reach, -spread + wag);
    ctx.lineTo(x - reach * 0.55, wag * 0.4);
    ctx.lineTo(x - reach, spread + wag);
  } else if (tail === "eel") {
    ctx.quadraticCurveTo(x - reach, wag, x - reach * 1.25, wag * 1.4);
    ctx.quadraticCurveTo(x - reach * 0.5, depth * 0.2, x, depth * 0.14);
  } else {
    ctx.quadraticCurveTo(x - reach, -spread + wag, x - reach * 1.05, wag);
    ctx.quadraticCurveTo(x - reach, spread + wag, x, depth * 0.14);
  }
  ctx.closePath();
}

function paintPattern(ctx, species, len, depth) {
  const b = species.body;
  ctx.save();
  bodyPath(ctx, len, depth, b.snout);
  ctx.clip();
  if (b.pattern === "stripes") {
    ctx.fillStyle = "rgba(20,35,43,0.35)";
    for (let i = 0; i < 5; i++) {
      const x = len * 0.3 - i * len * 0.15;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.035, depth * 0.55, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.pattern === "spots" || b.pattern === "mottle") {
    ctx.fillStyle = b.pattern === "spots" ? "rgba(20,35,43,0.4)" : "rgba(20,35,43,0.28)";
    const rows = b.pattern === "spots" ? 14 : 22;
    for (let i = 0; i < rows; i++) {
      const x = len * 0.38 - ((i * 37) % 100) / 100 * len * 0.78;
      const y = (((i * 53) % 100) / 100 - 0.5) * depth * 0.8;
      ctx.beginPath();
      ctx.ellipse(x, y, len * 0.028, depth * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.pattern === "scales") {
    ctx.strokeStyle = "rgba(20,35,43,0.22)";
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(len * 0.34 - c * len * 0.11, -depth * 0.3 + r * depth * 0.2, depth * 0.14, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  } else if (b.pattern === "glowspots") {
    ctx.fillStyle = "#b8ffe9";
    ctx.shadowColor = "#7dfcd8";
    ctx.shadowBlur = 9;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(len * 0.36 - i * len * 0.09, Math.sin(i * 1.7) * depth * 0.18, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Draws a fish centred at (x, y), facing +x when dir is 1, -x when dir is -1.
// scale multiplies the species' 1 kg body; wag is the tail-beat offset.
export function drawFish(ctx, species, x, y, dir, scale, wag, alpha = 1) {
  const b = species.body;
  const len = b.len * scale;
  const depth = b.depth * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(wag * 0.006);

  ctx.fillStyle = b.fin;
  tailPath(ctx, len, depth, b.tail, wag);
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  grad.addColorStop(0, b.back);
  grad.addColorStop(0.55, b.back);
  grad.addColorStop(1, b.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, depth, b.snout);
  ctx.fill();
  // a warm rim along the back, so the fish reads at thumbnail size
  ctx.strokeStyle = "rgba(255,216,160,0.65)";
  ctx.lineWidth = Math.max(1.6, depth * 0.045);
  bodyPath(ctx, len, depth, b.snout);
  ctx.stroke();
  paintPattern(ctx, species, len, depth);

  // dorsal fin
  ctx.fillStyle = b.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -depth * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -depth * 0.86, -len * 0.3, -depth * 0.3);
  ctx.quadraticCurveTo(-len * 0.05, -depth * 0.38, len * 0.16, -depth * 0.42);
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.ellipse(len * 0.2, depth * 0.22, len * 0.09, depth * 0.16, 0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fill();

  // gill curve and eye
  ctx.strokeStyle = "rgba(20,35,43,0.45)";
  ctx.lineWidth = Math.max(1.4, depth * 0.035);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, depth * 0.34, -1.1, 1.1);
  ctx.stroke();
  const eyeX = b.snout === "long" ? len * 0.42 : len * 0.36;
  ctx.fillStyle = "#f6f1e2";
  ctx.beginPath();
  ctx.arc(eyeX, -depth * 0.14, Math.max(2.6, depth * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#14232b";
  ctx.beginPath();
  ctx.arc(eyeX + 1, -depth * 0.14, Math.max(1.5, depth * 0.05), 0, Math.PI * 2);
  ctx.fill();

  if (b.snout === "barbel") {
    ctx.strokeStyle = b.fin;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(len * 0.46, depth * 0.12);
    ctx.quadraticCurveTo(len * 0.56, depth * 0.3, len * 0.5, depth * 0.44);
    ctx.stroke();
  }
  if (b.snout === "wide") {
    ctx.strokeStyle = "rgba(20,35,43,0.55)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(len * 0.44, depth * 0.1, depth * 0.16, -0.4, 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

export function fishScaleFor(species, weightKg) {
  return 0.72 + 0.5 * Math.cbrt(weightKg / species.weight[1]);
}
