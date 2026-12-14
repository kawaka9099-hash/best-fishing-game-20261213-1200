// Code-drawn art: sky, water, pier, angler, and a distinct body for every
// species. No images anywhere — gradients, paths and a little patience.
import { DEPTHS } from "./species.js";

export const W = 1280;
export const H = 720;
export const WATER_Y = 452;
export const ROD_TIP = { x: 318, y: 268 };
export const ANGLER = { x: 228, y: 408 };

export const PALETTES = {
  dawn:  { sky: ["#2e4a7a", "#e8907c", "#ffd9a0"], sun: "#ffdf9e", sunY: 330, hill: "#3c5a72", hill2: "#2c465c", water: ["#3f7fa8", "#173f63"], glow: "rgba(255,190,120,.55)", cloud: "rgba(255,220,200,.75)" },
  day:   { sky: ["#4aa3df", "#9fd4f2", "#e8f7ff"], sun: "#fff3b0", sunY: 110, hill: "#5d8a72", hill2: "#40685a", water: ["#2f8fb8", "#14507a"], glow: "rgba(255,244,180,.5)", cloud: "rgba(255,255,255,.9)" },
  dusk:  { sky: ["#3b2d5e", "#c65d7b", "#ffb37c"], sun: "#ffb37c", sunY: 368, hill: "#4a3a5e", hill2: "#342a4a", water: ["#4a6a9e", "#1d3358"], glow: "rgba(255,150,110,.55)", cloud: "rgba(255,190,180,.7)" },
  night: { sky: ["#060d24", "#12244a", "#24406e"], sun: "#f4f6ff", sunY: 104, hill: "#16263f", hill2: "#0e1a2e", water: ["#1d4470", "#081c38"], glow: "rgba(200,220,255,.45)", cloud: "rgba(160,180,220,.35)" },
};

const TAU = Math.PI * 2;
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hill(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath(); ctx.fill();
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 26]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill();
  }
}

export function drawSky(ctx, timeId, t) {
  const p = PALETTES[timeId];
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, p.sky[0]); grad.addColorStop(0.62, p.sky[1]); grad.addColorStop(1, p.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, WATER_Y);

  if (timeId === "night") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 300;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a halo, plus its glitter path on the water later.
  const sunX = timeId === "night" ? 1050 : 980;
  const halo = ctx.createRadialGradient(sunX, p.sunY, 8, sunX, p.sunY, 190);
  halo.addColorStop(0, p.glow); halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, p.sunY - 200, 400, 400);
  ctx.fillStyle = p.sun;
  ctx.beginPath(); ctx.arc(sunX, p.sunY, timeId === "night" ? 34 : 44, 0, TAU); ctx.fill();
  if (timeId === "night") {
    ctx.fillStyle = "rgba(180,195,225,.5)";
    for (const [dx, dy, r] of [[-12, -6, 7], [10, 12, 5], [14, -14, 4]]) {
      ctx.beginPath(); ctx.arc(sunX + dx, p.sunY + dy, r, 0, TAU); ctx.fill();
    }
  }
  cloud(ctx, 240 + Math.sin(t * 0.05) * 14, 92, 1.05, p.cloud);
  cloud(ctx, 640 + Math.sin(t * 0.04 + 2) * 18, 64, 0.8, p.cloud);
  cloud(ctx, 1120 + Math.sin(t * 0.045 + 4) * 12, 150, 0.9, p.cloud);

  hill(ctx, 392, 120, p.hill, 1.3);
  hill(ctx, 430, 74, p.hill2, 4.1);

  // Far shore pines.
  ctx.fillStyle = p.hill2;
  for (let i = 0; i < 26; i++) {
    const x = 470 + i * 33 + Math.sin(i * 7.3) * 8;
    const hgt = 34 + ((i * 37) % 30);
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 6); ctx.lineTo(x + 9, WATER_Y - 6 - hgt); ctx.lineTo(x + 18, WATER_Y - 6);
    ctx.closePath(); ctx.fill();
  }
  // Birds by day, fireflies by night.
  if (timeId === "day" || timeId === "dawn") {
    ctx.strokeStyle = "rgba(30,50,80,.7)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const x = 520 + i * 90 + Math.sin(t * 0.3 + i) * 16, y = 120 + (i % 3) * 34 + Math.sin(t * 2 + i * 2) * 4;
      const flap = Math.sin(t * 7 + i * 1.9) * 5;
      ctx.beginPath();
      ctx.moveTo(x - 13, y + flap); ctx.quadraticCurveTo(x - 4, y - 5, x, y);
      ctx.quadraticCurveTo(x + 5, y - 5, x + 13, y + flap);
      ctx.stroke();
    }
  }
}

export function drawWater(ctx, timeId, t, spotId) {
  const p = PALETTES[timeId];
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, p.water[0]); grad.addColorStop(1, p.water[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Light rays slanting into the depths.
  ctx.save();
  ctx.globalAlpha = timeId === "night" ? 0.05 : 0.13;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + Math.sin(t * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 46, WATER_Y); ctx.lineTo(x - 60, H); ctx.lineTo(x - 130, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Sun/moon glitter path.
  const gx = timeId === "night" ? 1050 : 980;
  ctx.fillStyle = p.glow;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 8 + i * 10;
    const wdt = 26 + i * 7 + Math.sin(t * 3 + i * 2.4) * 14;
    ctx.globalAlpha = Math.max(0, 0.5 - i * 0.018);
    rr(ctx, gx - wdt / 2 + Math.sin(t * 1.6 + i) * 10, y, wdt, 3.4, 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Surface wavelets.
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const y = WATER_Y + 4 + row * 16;
    ctx.globalAlpha = 0.65 - row * 0.13;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.03 + t * 2.2 + row * 1.7) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  drawLakeBed(ctx, t, spotId);
}

function drawLakeBed(ctx, t, spotId) {
  // Sand, rocks and weed beds along the bottom.
  ctx.fillStyle = "rgba(20,40,60,.55)";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - Math.sin(x * 0.008 + 2) * 14);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

  for (let i = 0; i < 12; i++) {
    const x = 380 + i * 78 + Math.sin(i * 9.1) * 20;
    const r = 16 + ((i * 29) % 26);
    ctx.fillStyle = i % 2 ? "rgba(70,95,115,.85)" : "rgba(52,76,98,.9)";
    ctx.beginPath(); ctx.ellipse(x, H - 18, r, r * 0.55, 0, Math.PI, TAU); ctx.fill();
  }
  // Weeds sway with the current; thicker at the Reed Shallows.
  const weedCount = spotId === "reeds" ? 46 : 26;
  ctx.lineCap = "round";
  for (let i = 0; i < weedCount; i++) {
    const x = 360 + ((i * 197.3) % 900);
    const hgt = 60 + ((i * 53) % 110);
    const sway = Math.sin(t * 1.3 + i * 1.4) * 12;
    ctx.strokeStyle = i % 3 ? "rgba(46,140,100,.75)" : "rgba(70,175,120,.8)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, H - 14);
    ctx.quadraticCurveTo(x + sway * 0.4, H - 14 - hgt * 0.6, x + sway, H - 14 - hgt);
    ctx.stroke();
    if (spotId === "reeds" && i % 4 === 0) { // cattail heads above the surface
      ctx.strokeStyle = "rgba(80,150,95,.9)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 26); ctx.quadraticCurveTo(x + sway * 0.3, WATER_Y - 40, x + sway * 0.6, WATER_Y - 92); ctx.stroke();
      ctx.fillStyle = "#7a4a2b";
      rr(ctx, x + sway * 0.6 - 4, WATER_Y - 118, 8, 30, 4); ctx.fill();
    }
  }
  // Bubbles drifting up.
  ctx.fillStyle = "rgba(220,245,255,.5)";
  for (let i = 0; i < 22; i++) {
    const x = 400 + ((i * 149.7) % 840) + Math.sin(t * 1.8 + i * 2.2) * 6;
    const y = H - 30 - ((t * 26 + i * 61) % 210);
    ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, TAU); ctx.fill();
  }
}

export function drawPier(ctx, t, lanternTier) {
  // Pilings into the water, then the deck the angler stands on.
  ctx.fillStyle = "#5a4230";
  for (const x of [58, 168, 278]) ctx.fillRect(x, 400, 20, 210);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  for (const x of [58, 168, 278]) ctx.fillRect(x + 13, 400, 7, 210);
  // Deck planks.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? "#8a6844" : "#7a5a3a";
    rr(ctx, 18 + i * 38, 392, 35, 18, 3); ctx.fill();
  }
  ctx.fillStyle = "#65482c"; ctx.fillRect(14, 408, 348, 9);
  // A bucket, a tackle box, and the pier lantern on its post.
  ctx.fillStyle = "#b8574a";
  ctx.beginPath(); ctx.moveTo(96, 392); ctx.lineTo(104, 356); ctx.lineTo(140, 356); ctx.lineTo(148, 392); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#8c3d33"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(122, 356, 20, Math.PI, TAU); ctx.stroke();
  ctx.fillStyle = "#3f7d6b"; rr(ctx, 286, 362, 58, 30, 5); ctx.fill();
  ctx.fillStyle = "#2f5f52"; rr(ctx, 286, 362, 58, 9, 4); ctx.fill();
  ctx.strokeStyle = "#24483e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(315, 362, 13, Math.PI, TAU); ctx.stroke();

  ctx.fillStyle = "#4c3826"; ctx.fillRect(40, 250, 9, 144);
  ctx.fillRect(40, 250, 46, 8);
  const glowR = 46 + lanternTier * 26 + Math.sin(t * 6) * 3;
  const glow = ctx.createRadialGradient(80, 292, 4, 80, 292, glowR * 1.9);
  glow.addColorStop(0, "rgba(255,205,110,.75)"); glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow; ctx.fillRect(80 - glowR * 2, 292 - glowR * 2, glowR * 4, glowR * 4);
  ctx.strokeStyle = "#33302c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(80, 258); ctx.lineTo(80, 272); ctx.stroke();
  ctx.fillStyle = "#ffd98a"; rr(ctx, 66, 272, 28, 40, 7); ctx.fill();
  ctx.strokeStyle = "#33302c"; ctx.lineWidth = 3; rr(ctx, 66, 272, 28, 40, 7); ctx.stroke();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.ellipse(80, 292, 6, 11 + Math.sin(t * 9) * 1.6, 0, 0, TAU); ctx.fill();
}

// The angler: hat, coat, boots, and a rod that bends with line tension.
export function drawAngler(ctx, t, bend, charging, charge) {
  const { x, y } = ANGLER;
  const bob = Math.sin(t * 1.8) * 1.6;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs and boots.
  ctx.fillStyle = "#33506e";
  rr(ctx, -17, -58, 14, 52, 5); ctx.fill();
  rr(ctx, 5, -58, 14, 52, 5); ctx.fill();
  ctx.fillStyle = "#2b2b30";
  rr(ctx, -21, -10, 24, 10, 4); ctx.fill();
  rr(ctx, 3, -10, 24, 10, 4); ctx.fill();
  // Coat.
  const coat = ctx.createLinearGradient(0, -138, 0, -48);
  coat.addColorStop(0, "#e08a3c"); coat.addColorStop(1, "#c96f24");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -52); ctx.quadraticCurveTo(-30, -118, -13, -134);
  ctx.lineTo(17, -134); ctx.quadraticCurveTo(30, -112, 25, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-3, -134, 6, 82);
  // Scarf.
  ctx.fillStyle = "#b84a5e";
  rr(ctx, -14, -140, 34, 13, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, -128); ctx.lineTo(-30 - Math.sin(t * 3) * 4, -96); ctx.lineTo(-14, -94); ctx.closePath(); ctx.fill();
  // Head and hat.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(3, -152, 19, 0, TAU); ctx.fill();
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.ellipse(3, -166, 30, 8, -0.06, 0, TAU); ctx.fill();
  rr(ctx, -14, -192, 36, 28, 9); ctx.fill();
  ctx.fillStyle = "#b84a5e"; ctx.fillRect(-14, -172, 36, 7);
  ctx.fillStyle = "#33302c";
  ctx.beginPath(); ctx.arc(13, -152, 2.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#b0714a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(10, -144, 7, 0.25, 1.5); ctx.stroke();
  // Arms reaching to the rod grip.
  ctx.strokeStyle = "#c96f24"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(14, -120); ctx.quadraticCurveTo(44, -108, 62, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -104); ctx.quadraticCurveTo(34, -92, 50, -84); ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(62, -96, 7.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(50, -84, 7, 0, TAU); ctx.fill();
  ctx.restore();

  // Rod: a tapered curve from grip to tip; bend grows with tension/charge.
  const grip = { x: x + 56, y: y - 92 + bob };
  const lift = charging ? -charge * 46 : 0;
  const tip = { x: ROD_TIP.x - bend * 30, y: ROD_TIP.y + bend * 46 + lift };
  ctx.strokeStyle = "#6b4a2f"; ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const t0 = i / 12, t1 = (i + 1) / 12;
    const px = (u) => (1 - u) * (1 - u) * grip.x + 2 * (1 - u) * u * (grip.x + 96) + u * u * tip.x;
    const py = (u) => (1 - u) * (1 - u) * grip.y + 2 * (1 - u) * u * (grip.y - 96 + bend * 30) + u * u * tip.y;
    ctx.lineWidth = 6.5 - i * 0.42;
    ctx.beginPath(); ctx.moveTo(px(t0), py(t0)); ctx.lineTo(px(t1), py(t1)); ctx.stroke();
  }
  // Reel.
  ctx.fillStyle = "#3c4653";
  ctx.beginPath(); ctx.arc(grip.x + 12, grip.y + 13, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = "#c8d4de";
  ctx.beginPath(); ctx.arc(grip.x + 12, grip.y + 13, 5.5, 0, TAU); ctx.fill();
  return tip;
}

export function drawLine(ctx, tip, end, sag, tension) {
  ctx.strokeStyle = tension > 0.85 ? "rgba(255,120,110,.95)" : "rgba(245,250,255,.88)";
  ctx.lineWidth = tension > 0.5 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const mx = (tip.x + end.x) / 2, my = Math.max(tip.y, end.y) + sag;
  ctx.quadraticCurveTo(mx, my, end.x, end.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip, bite) {
  const yy = y + dip * 13 + (bite ? 16 : 0);
  ctx.fillStyle = "#e84a4a";
  ctx.beginPath(); ctx.arc(x, yy, 11, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x, yy, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "rgba(40,40,50,.55)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, yy, 11, 0, TAU); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 1.6, yy - 24, 3.2, 14);
  ctx.beginPath(); ctx.arc(x, yy - 26, 4, 0, TAU); ctx.fill();
  return yy - 26;
}

export function drawRipples(ctx, x, y, t, strength = 1) {
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.55 + i / 3) % 1;
    ctx.globalAlpha = (1 - phase) * 0.75 * strength;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 14 + phase * 62 * strength, 4 + phase * 13 * strength, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawSplash(ctx, x, y, t, big = false) {
  ctx.fillStyle = "rgba(235,250,255,.92)";
  const n = big ? 26 : 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI;
    const speed = (big ? 130 : 80) * (0.55 + ((i * 37) % 10) / 14);
    const px = x + Math.cos(a) * speed * 0.32 * Math.sin(t * 9 + i);
    const py = y - Math.abs(Math.sin(a)) * speed * 0.42 * (0.7 + 0.3 * Math.sin(t * 11 + i * 2));
    ctx.beginPath(); ctx.arc(px, py, big ? 4.2 : 3, 0, TAU); ctx.fill();
  }
}

// One fish, drawn facing left (toward the pier) unless flip is set.
// size is body length in px; wiggle animates the tail.
export function drawFish(ctx, sp, x, y, size, t, { flip = false, alpha = 1, silhouette = false } = {}) {
  const s = size / 100;
  const wig = Math.sin(t * 7 + x * 0.01) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((flip ? -1 : 1) * s, s);
  ctx.globalAlpha = alpha;
  const body = silhouette ? "#20344a" : sp.body;
  const belly = silhouette ? "#2a425c" : sp.belly;
  const fin = silhouette ? "#182a3e" : sp.fin;
  const long = sp.shape === "long" || sp.shape === "eel";
  const halfLen = long ? 62 : 50;
  const halfH = sp.shape === "round" ? 34 : sp.shape === "deep" || sp.shape === "cat" ? 30 : sp.shape === "eel" ? 16 : 22;

  // Tail.
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(halfLen - 4, 0);
  ctx.rotate(wig);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(30, -halfH * 0.95); ctx.quadraticCurveTo(22, 0, 30, halfH * 0.95);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-8, -halfH + 4);
  ctx.quadraticCurveTo(14, -halfH - 13, 34, -halfH + 8);
  ctx.quadraticCurveTo(12, -halfH + 2, -8, -halfH + 4);
  ctx.fill();
  // Body.
  const grad = ctx.createLinearGradient(0, -halfH, 0, halfH);
  grad.addColorStop(0, body); grad.addColorStop(0.72, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-halfLen, 0);
  ctx.quadraticCurveTo(-halfLen * 0.45, -halfH * 1.12, halfLen * 0.35, -halfH * 0.82);
  ctx.quadraticCurveTo(halfLen, -halfH * 0.3, halfLen, 0);
  ctx.quadraticCurveTo(halfLen, halfH * 0.3, halfLen * 0.35, halfH * 0.82);
  ctx.quadraticCurveTo(-halfLen * 0.45, halfH * 1.12, -halfLen, 0);
  ctx.fill();
  // Belly sheen.
  ctx.fillStyle = belly;
  ctx.globalAlpha = alpha * 0.75;
  ctx.beginPath();
  ctx.ellipse(-4, halfH * 0.42, halfLen * 0.62, halfH * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha;

  if (!silhouette) drawPattern(ctx, sp, halfLen, halfH, t);
  if (!silhouette && sp.id === "lanternfish") {
    // The little sun on its stalk, drawn outside the body's clip.
    ctx.strokeStyle = "#4a4e8c"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-halfLen * 0.55, -halfH * 0.75);
    ctx.quadraticCurveTo(-halfLen * 1.0, -halfH * 1.45, -halfLen * 0.78, -halfH * 1.28); ctx.stroke();
    const lg = ctx.createRadialGradient(-halfLen * 0.78, -halfH * 1.28, 2, -halfLen * 0.78, -halfH * 1.28, 32);
    lg.addColorStop(0, "rgba(255,240,180,.98)"); lg.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(-halfLen * 0.78, -halfH * 1.28, 32, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath(); ctx.arc(-halfLen * 0.78, -halfH * 1.28, 7, 0, TAU); ctx.fill();
  }
  // Pectoral fin.
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(-halfLen * 0.28, halfH * 0.3);
  ctx.rotate(0.5 + wig * 0.7);
  ctx.beginPath(); ctx.ellipse(8, 8, 17, 7, 0.7, 0, TAU); ctx.fill();
  ctx.restore();
  // Gill curve, eye, mouth.
  ctx.strokeStyle = "rgba(30,40,55,.4)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-halfLen * 0.52, 0, halfH * 0.72, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = silhouette ? "#101f30" : "#ffffff";
  ctx.beginPath(); ctx.arc(-halfLen * 0.72, -halfH * 0.28, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = "#1c2733";
  ctx.beginPath(); ctx.arc(-halfLen * 0.74, -halfH * 0.28, 3.4, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(-halfLen * 0.78, -halfH * 0.4, 1.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = "rgba(30,40,55,.65)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-halfLen + 3, halfH * 0.16, 8, 0.4, 2.2); ctx.stroke();
  if (sp.shape === "cat") {
    ctx.strokeStyle = "rgba(230,240,248,.85)"; ctx.lineWidth = 2.6;
    for (const dy of [-6, 2, 10]) {
      ctx.beginPath(); ctx.moveTo(-halfLen + 4, dy);
      ctx.quadraticCurveTo(-halfLen - 26, dy - 4, -halfLen - 44, dy + (dy - 2)); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPattern(ctx, sp, halfLen, halfH, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-halfLen, 0);
  ctx.quadraticCurveTo(-halfLen * 0.45, -halfH * 1.12, halfLen * 0.35, -halfH * 0.82);
  ctx.quadraticCurveTo(halfLen, -halfH * 0.3, halfLen, 0);
  ctx.quadraticCurveTo(halfLen, halfH * 0.3, halfLen * 0.35, halfH * 0.82);
  ctx.quadraticCurveTo(-halfLen * 0.45, halfH * 1.12, -halfLen, 0);
  ctx.clip();
  if (sp.pattern === "bands") {
    ctx.fillStyle = "rgba(120,60,20,.45)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-halfLen * 0.35 + i * halfLen * 0.34, -halfH, halfLen * 0.15, halfH * 2);
  } else if (sp.pattern === "stripe") {
    ctx.fillStyle = "rgba(30,60,40,.4)";
    ctx.fillRect(-halfLen, -halfH * 0.14, halfLen * 2, halfH * 0.3);
  } else if (sp.pattern === "spots" || sp.pattern === "stars") {
    ctx.fillStyle = sp.pattern === "stars" ? "rgba(255,230,160,.9)" : "rgba(40,50,60,.45)";
    for (let i = 0; i < 16; i++) {
      const x = -halfLen * 0.7 + ((i * 37) % 100) / 100 * halfLen * 1.5;
      const y = -halfH * 0.7 + ((i * 53) % 100) / 100 * halfH * 1.25;
      ctx.beginPath(); ctx.arc(x, y, sp.pattern === "stars" ? 3.2 : 4.4, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === "scales") {
    ctx.strokeStyle = "rgba(255,240,210,.65)"; ctx.lineWidth = 2.4;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
      ctx.beginPath();
      ctx.arc(-halfLen * 0.55 + col * halfLen * 0.27 + (row % 2) * 8, -halfH * 0.55 + row * halfH * 0.38, halfLen * 0.15, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  } else if (sp.pattern === "diamonds") {
    ctx.fillStyle = "rgba(240,250,210,.55)";
    for (let i = 0; i < 5; i++) {
      const x = -halfLen * 0.5 + i * halfLen * 0.3;
      ctx.beginPath(); ctx.moveTo(x, -halfH * 0.5); ctx.lineTo(x + 11, 0); ctx.lineTo(x, halfH * 0.5); ctx.lineTo(x - 11, 0); ctx.closePath(); ctx.fill();
    }
  } else if (sp.pattern === "patches") {
    ctx.fillStyle = "#e07856";
    for (const [x, y, r] of [[-18, -12, 20], [22, 8, 24], [-38, 14, 13], [40, -16, 14]]) {
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.68, 0.4, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === "glow") {
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.fillStyle = `rgba(150,240,255,${0.85 * pulse})`;
    for (let i = 0; i < 7; i++) {
      const x = -halfLen * 0.62 + i * halfLen * 0.22;
      const glow = ctx.createRadialGradient(x, halfH * 0.18, 1, x, halfH * 0.18, 17);
      glow.addColorStop(0, `rgba(170,245,255,${0.9 * pulse})`); glow.addColorStop(1, "rgba(170,245,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, halfH * 0.18, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = "#dffaff";
      ctx.beginPath(); ctx.arc(x, halfH * 0.18, 3.4, 0, TAU); ctx.fill();
    }
    if (sp.id === "lanternfish") { // the little sun on its stalk
      ctx.strokeStyle = "#4a4e8c"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-halfLen * 0.6, -halfH * 0.7);
      ctx.quadraticCurveTo(-halfLen * 1.05, -halfH * 1.7, -halfLen * 0.82, -halfH * 1.55); ctx.stroke();
      const lg = ctx.createRadialGradient(-halfLen * 0.82, -halfH * 1.55, 2, -halfLen * 0.82, -halfH * 1.55, 34);
      lg.addColorStop(0, "rgba(255,240,180,.98)"); lg.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(-halfLen * 0.82, -halfH * 1.55, 34, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// Ambient fish shadows cruising at their depths while you wait.
export function drawAmbientFish(ctx, t, speciesPool) {
  for (let i = 0; i < 5; i++) {
    const sp = speciesPool[i % speciesPool.length];
    const depth = DEPTHS.find((d) => d.id === sp.depth);
    const speed = 14 + (i % 3) * 7;
    const span = 980;
    const raw = ((t * speed + i * 263) % (span * 2));
    const goingRight = raw < span;
    const x = 360 + (goingRight ? raw : span * 2 - raw);
    const y = WATER_Y + 34 + depth.y * (H - WATER_Y - 90) + Math.sin(t * 1.4 + i * 2.1) * 9;
    drawFish(ctx, sp, x, y, 74 + (i % 3) * 26, t + i, { flip: goingRight, alpha: 0.34, silhouette: true });
  }
}

// The far buoy marking the deep spot.
export function drawBuoy(ctx, t, active) {
  const x = 1092, y = WATER_Y + Math.sin(t * 1.7) * 5;
  ctx.fillStyle = active ? "#e84a4a" : "#c9554a";
  ctx.beginPath(); ctx.moveTo(x - 26, y + 8); ctx.lineTo(x + 26, y + 8); ctx.lineTo(x + 14, y - 26); ctx.lineTo(x - 14, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 19, y - 10, 38, 8);
  ctx.fillStyle = "#5a4230"; ctx.fillRect(x - 3, y - 58, 6, 34);
  const pulse = 0.55 + Math.sin(t * 3.2) * 0.45;
  const glow = ctx.createRadialGradient(x, y - 66, 2, x, y - 66, 52);
  glow.addColorStop(0, `rgba(255,215,130,${0.85 * pulse})`); glow.addColorStop(1, "rgba(255,215,130,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 66, 52, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(x, y - 66, 8, 0, TAU); ctx.fill();
  drawRipples(ctx, x, y + 10, t, 0.8);
}
