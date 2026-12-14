// Interface drawn over the lake: HUD chips, tension gauge, catch card,
// tackle shop, catch log and help. Big type, because it must read at a glance.
import { W, H, rr, drawFish } from "./art.js";
import { SPECIES, GEAR, QUESTS, RARITY_LABEL, RARITY_COLOR, TIMES, DEPTHS } from "./species.js";
import { questProgress, spotOf } from "./engine.js";

const FONT = '"Segoe UI", system-ui, sans-serif';
export function text(ctx, str, x, y, size, color = "#ffffff", align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(6,20,38,.55)";
  ctx.fillText(str, x + 1.6, y + 1.6);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function chip(ctx, x, y, label, value, accent = "#ffd98a") {
  ctx.font = `700 19px ${FONT}`;
  const wdt = Math.max(ctx.measureText(label).width, ctx.measureText(value).width) + 30;
  ctx.fillStyle = "rgba(8,28,50,.78)";
  rr(ctx, x, y, wdt, 58, 14); ctx.fill();
  ctx.strokeStyle = "rgba(160,210,255,.4)"; ctx.lineWidth = 1.6; rr(ctx, x, y, wdt, 58, 14); ctx.stroke();
  text(ctx, label, x + 15, y + 17, 13.5, "#a9cbe8", "left", 650);
  text(ctx, value, x + 15, y + 40, 21, accent);
  return wdt;
}

export function drawHud(ctx, g, t) {
  const time = TIMES[g.timeIdx];
  let x = 18;
  x += chip(ctx, x, 16, `DAY ${g.day} · ${time.icon} ${time.label.toUpperCase()}`, spotOf(g).name, "#ffffff") + 10;
  x += chip(ctx, x, 16, "COINS", `🪙 ${g.coins}`) + 10;
  x += chip(ctx, x, 16, "CAUGHT", `🐟 ${g.caught}  ·  score ${g.score}`, "#b8f0c8") + 10;
  const depth = DEPTHS.find((d) => d.id === g.depth);
  chip(ctx, x, 16, "DEPTH", depth.label, "#aee2ff");

  // Quest card, top right.
  const qw = 352, qx = W - qw - 18;
  ctx.fillStyle = "rgba(8,28,50,.78)";
  rr(ctx, qx, 16, qw, 34 + QUESTS.length * 27, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,.45)"; ctx.lineWidth = 1.6; rr(ctx, qx, 16, qw, 34 + QUESTS.length * 27, 14); ctx.stroke();
  text(ctx, "📜 Today's quests", qx + 16, 34, 17, "#ffd98a");
  QUESTS.forEach((q, i) => {
    const done = g.questsDone[q.id];
    const prog = Math.min(questProgress(g, q), q.goal);
    text(ctx, `${done ? "✅" : "▢"} ${q.text}`, qx + 16, 62 + i * 27, 15.5, done ? "#8fe3a8" : "#e6f2ff", "left", 600);
    text(ctx, `${prog}/${q.goal} · +${q.reward}🪙`, qx + qw - 20, 62 + i * 27, 14.5, "#ffd98a", "right", 650);
  });

  // Message banner along the bottom of the sky.
  if (g.message && (g.messageT > 0 || g.phase === "ready")) {
    ctx.font = `700 21px ${FONT}`;
    const wdt = Math.min(1060, ctx.measureText(g.message).width + 44);
    ctx.fillStyle = "rgba(8,28,50,.82)";
    rr(ctx, (W - wdt) / 2, H - 56, wdt, 42, 21); ctx.fill();
    ctx.strokeStyle = "rgba(160,210,255,.4)"; ctx.lineWidth = 1.6; rr(ctx, (W - wdt) / 2, H - 56, wdt, 42, 21); ctx.stroke();
    text(ctx, g.message, W / 2, H - 34, 21, "#ffffff", "center");
  }
  if (g.paused) {
    ctx.fillStyle = "rgba(4,14,28,.55)"; ctx.fillRect(0, 0, W, H);
    text(ctx, "⏸ Paused — press P to keep fishing", W / 2, H / 2, 40, "#ffffff", "center", 800);
  }
  void t;
}

// Charge meter while holding, aim marker on the water while ready.
export function drawAim(ctx, g, waterY) {
  if (g.phase !== "ready" || g.panel) return;
  const targetX = 438 + g.aim * 700;
  ctx.strokeStyle = "rgba(255,217,138,.9)"; ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 7]);
  ctx.beginPath(); ctx.ellipse(targetX, waterY + 6, 44, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, "aim", targetX, waterY - 20, 15, "#ffd98a", "center", 700);
  if (g.charging) {
    const bw = 340, bx = (W - bw) / 2, by = 104;
    ctx.fillStyle = "rgba(8,28,50,.85)"; rr(ctx, bx - 14, by - 34, bw + 28, 74, 16); ctx.fill();
    text(ctx, "CAST POWER — release to throw", W / 2, by - 14, 16, "#ffd98a", "center", 800);
    ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, bx, by + 2, bw, 20, 10); ctx.fill();
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, "#7fd08c"); grad.addColorStop(0.7, "#ffd166"); grad.addColorStop(1, "#ff7b6b");
    ctx.fillStyle = grad; rr(ctx, bx, by + 2, bw * g.charge, 20, 10); ctx.fill();
    // Sweet ring marker.
    ctx.fillStyle = "#ffffff"; ctx.fillRect(bx + bw * 0.62, by - 2, 3, 28);
  }
}

// The fight readout: tension with a safe band, distance, stamina, warnings.
export function drawFightGauges(ctx, g, t) {
  if (g.phase !== "fight" || !g.fight) return;
  const f = g.fight;
  const bw = 520, bx = (W - bw) / 2, by = 122;
  ctx.fillStyle = "rgba(8,28,50,.86)";
  rr(ctx, bx - 20, by - 42, bw + 40, 128, 18); ctx.fill();
  ctx.strokeStyle = f.telegraph > 0 ? "#ff7b6b" : "rgba(160,210,255,.45)";
  ctx.lineWidth = f.telegraph > 0 ? 3.4 : 1.8;
  rr(ctx, bx - 20, by - 42, bw + 40, 128, 18); ctx.stroke();

  const label = f.surge > 0 ? "💨 IT'S RUNNING — ease off!" : f.telegraph > 0 ? "⚠️ Surge coming…" : "🎣 Hold to reel · release to rest the line";
  text(ctx, label, W / 2, by - 18, 21, f.surge > 0 || f.telegraph > 0 ? "#ffb0a3" : "#ffffff", "center", 800);

  // Tension bar: green safe band, red strain zone past the line's limit.
  text(ctx, "TENSION", bx, by + 16, 14, "#a9cbe8", "left", 750);
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, bx + 92, by + 6, bw - 92, 20, 10); ctx.fill();
  ctx.fillStyle = "rgba(127,208,140,.5)"; rr(ctx, bx + 92, by + 6, (bw - 92) * 0.72, 20, 10); ctx.fill();
  ctx.fillStyle = "rgba(255,90,80,.55)"; rr(ctx, bx + 92 + (bw - 92) * 0.8, by + 6, (bw - 92) * 0.2, 20, 10); ctx.fill();
  const tv = Math.min(1, f.tension / 1.25);
  ctx.fillStyle = f.tension > 0.95 ? "#ff5a50" : f.tension > 0.72 ? "#ffd166" : "#7fd08c";
  rr(ctx, bx + 92, by + 6, (bw - 92) * tv, 20, 10); ctx.fill();
  if (f.tension > 0.95 && Math.sin(t * 14) > 0) text(ctx, "LINE STRAINING!", bx + bw, by + 16, 15, "#ff8a80", "right", 850);

  // Distance to the pier.
  text(ctx, "TO PIER", bx, by + 48, 14, "#a9cbe8", "left", 750);
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, bx + 92, by + 38, bw - 92, 16, 8); ctx.fill();
  ctx.fillStyle = "#5db9e8"; rr(ctx, bx + 92, by + 38, (bw - 92) * (1 - Math.min(1, f.dist)), 16, 8); ctx.fill();
  text(ctx, "🐟", bx + 92 + (bw - 92) * Math.min(1, f.dist), by + 46, 19, "#ffffff", "center");

  // Fish stamina.
  text(ctx, "STAMINA", bx, by + 74, 14, "#a9cbe8", "left", 750);
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, bx + 92, by + 65, bw - 92, 13, 7); ctx.fill();
  ctx.fillStyle = "#c792ea"; rr(ctx, bx + 92, by + 65, (bw - 92) * Math.min(1, f.stamina / 1.4), 13, 7); ctx.fill();
}

export function drawBiteAlert(ctx, g, x, y, t) {
  if (g.phase !== "bite") return;
  const pulse = 1 + Math.sin(t * 16) * 0.14;
  ctx.save();
  ctx.translate(x, y - 78);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b87a12"; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, "!", 0, 2, 46, "#5c3a00", "center", 900);
  ctx.restore();
  text(ctx, "BITE! Press Space / click NOW", x, y - 132, 26, "#ffcf4d", "center", 900);
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(4,16,32,.62)"; ctx.fillRect(0, 0, W, H);
  const pw = 920, ph = 560, px = (W - pw) / 2, py = (H - ph) / 2 - 8;
  const grad = ctx.createLinearGradient(0, py, 0, py + ph);
  grad.addColorStop(0, "#12395e"); grad.addColorStop(1, "#0a2745");
  ctx.fillStyle = grad; rr(ctx, px, py, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,.6)"; ctx.lineWidth = 2.4; rr(ctx, px, py, pw, ph, 22); ctx.stroke();
  text(ctx, title, px + 36, py + 42, 34, "#ffd98a", "left", 850);
  text(ctx, subtitle, px + 36, py + 76, 17.5, "#b9d6f2", "left", 600);
  text(ctx, "Esc / click outside to close", px + pw - 30, py + 42, 15, "#8fb4d8", "right", 600);
  return { px, py, pw, ph };
}

// Returns clickable rows so main.js can map mouse clicks to purchases.
export function drawShop(ctx, g) {
  const { px, py, pw } = panelShell(ctx, "🛒 Tackle shop", `Coins: 🪙 ${g.coins}   ·   better gear changes the cast, the bite window and the fight`);
  const rows = [];
  GEAR.forEach((track, i) => {
    const y = py + 118 + i * 104;
    const tier = g.gear[track.id];
    const next = track.tiers[tier + 1];
    ctx.fillStyle = "rgba(255,255,255,.07)"; rr(ctx, px + 28, y, pw - 56, 90, 16); ctx.fill();
    text(ctx, `${track.icon} ${track.name}`, px + 52, y + 28, 23, "#ffffff", "left", 800);
    text(ctx, track.blurb, px + 52, y + 58, 14.5, "#b9d6f2", "left", 600);
    // Tier pips with names.
    track.tiers.forEach((tr, j) => {
      const tx = px + 372 + j * 102;
      ctx.fillStyle = j <= tier ? "#ffd166" : "rgba(255,255,255,.18)";
      ctx.beginPath(); ctx.arc(tx, y + 30, 11, 0, Math.PI * 2); ctx.fill();
      text(ctx, j <= tier ? "✓" : String(j + 1), tx, y + 30, 13, j <= tier ? "#5c3a00" : "#cfe6ff", "center", 850);
      text(ctx, tr.name, tx, y + 60, 12.5, j === tier ? "#ffd98a" : "#9dbfdd", "center", 650);
    });
    const bx = px + pw - 196, by = y + 20;
    if (next) {
      const afford = g.coins >= next.price;
      ctx.fillStyle = afford ? "#2e8b6e" : "rgba(255,255,255,.14)";
      rr(ctx, bx, by, 152, 50, 14); ctx.fill();
      text(ctx, `Buy · 🪙 ${next.price}`, bx + 76, by + 25, 18, afford ? "#ffffff" : "#8fa9c4", "center", 800);
      rows.push({ gearId: track.id, x: bx, y: by, w: 152, h: 50 });
    } else {
      text(ctx, "★ Best in shop", bx + 76, by + 25, 17, "#ffd166", "center", 800);
    }
  });
  text(ctx, "Sell nothing, keep everything: every catch pays coins the moment it lands.", px + pw / 2, py + 548, 16, "#b9d6f2", "center", 600);
  return rows;
}

export function drawLog(ctx, g, t) {
  const found = SPECIES.filter((sp) => g.log[sp.id]).length;
  const totalKg = SPECIES.reduce((sum, sp) => sum + (g.log[sp.id]?.bestKg || 0), 0);
  const { px, py, pw } = panelShell(ctx, "📖 Catch log",
    `${found} of ${SPECIES.length} species found · ${g.caught} fish landed · best-of-each totals ${totalKg.toFixed(1)} kg · score ${g.score}`);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = px + 28 + col * ((pw - 56) / 4), y = py + 108 + row * 142;
    const wdt = (pw - 56) / 4 - 12;
    const entry = g.log[sp.id];
    ctx.fillStyle = entry ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.04)";
    rr(ctx, x, y, wdt, 130, 14); ctx.fill();
    ctx.strokeStyle = entry ? RARITY_COLOR[sp.rarity] : "rgba(255,255,255,.14)";
    ctx.lineWidth = entry ? 2 : 1.2; rr(ctx, x, y, wdt, 130, 14); ctx.stroke();
    drawFish(ctx, sp, x + wdt / 2, y + 40, sp.shape === "eel" ? 150 : 104, t + i * 0.7, { alpha: entry ? 1 : 0.5, silhouette: !entry });
    text(ctx, entry ? sp.name : "???", x + wdt / 2, y + 86, 17, entry ? "#ffffff" : "#7e97b2", "center", 800);
    text(ctx, entry ? `${"★".repeat(sp.rarity)} ${RARITY_LABEL[sp.rarity]} ×${entry.count} · ${entry.bestKg >= 10 ? entry.bestKg.toFixed(1) : entry.bestKg.toFixed(2)}kg`
                     : `${"★".repeat(sp.rarity)} ${RARITY_LABEL[sp.rarity]} · ???`,
      x + wdt / 2, y + 110, 12.5, RARITY_COLOR[sp.rarity], "center", 700);
  });
}

export function drawHelp(ctx) {
  const { px, py, pw } = panelShell(ctx, "❓ How to fish Lantern Tide", "Read the water, not the button: nibbles lie, surges are telegraphed, tension tells the truth");
  const lines = [
    ["Aim", "← → or move the mouse. The dashed ring is where the bobber wants to land."],
    ["Cast", "Hold Space / mouse / touch to charge power, release to throw. The white tick is the sweet ring."],
    ["Wait", "Small dips are nibbles — striking then scares the fish. The real bite dunks the bobber with a !"],
    ["Hook", "Press Space / click inside the bite window. Better rods forgive slower hands."],
    ["Reel", "Hold to reel, release to rest. When the fish telegraphs a surge, ease off or the line strains and snaps."],
    ["Slack", "Too little tension for too long and it shakes free. Keep the gauge in the green."],
    ["Where & when", "Z changes spot, 1·2·3 set depth, T turns the clock. Species keep their own hours and depths."],
    ["Coins & quests", "Every catch pays at once. Spend in the shop (B), admire the log (L), finish today's quests."],
    ["Keys", "P pause · M sound · H help · Esc closes panels. Progress saves in this browser."],
  ];
  lines.forEach(([head, body], i) => {
    const y = py + 128 + i * 46;
    text(ctx, head, px + 40, y, 19, "#ffd98a", "left", 850);
    text(ctx, body, px + 196, y, 17.5, "#e6f2ff", "left", 600);
  });
  void pw;
}

export function drawCatchCard(ctx, g, t) {
  if (g.phase !== "caught" || !g.lastCatch) return;
  const c = g.lastCatch;
  ctx.fillStyle = "rgba(4,16,32,.45)"; ctx.fillRect(0, 0, W, H);
  const pw = 640, ph = 470, px = (W - pw) / 2, py = (H - ph) / 2 - 16;
  const grad = ctx.createLinearGradient(0, py, 0, py + ph);
  grad.addColorStop(0, "#17456e"); grad.addColorStop(1, "#0a2745");
  ctx.fillStyle = grad; rr(ctx, px, py, pw, ph, 24); ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[c.sp.rarity]; ctx.lineWidth = 3.4; rr(ctx, px, py, pw, ph, 24); ctx.stroke();

  text(ctx, `🎉 Catch #${c.number} landed!`, W / 2, py + 44, 30, "#ffffff", "center", 900);
  if (c.isNew) text(ctx, "✨ NEW SPECIES for the log!", W / 2, py + 80, 19, "#ffd166", "center", 850);
  else if (c.isRecord) text(ctx, "🏆 New personal best!", W / 2, py + 80, 19, "#ffd166", "center", 850);

  // The fish itself, big, over a ripple.
  const fy = py + 212 + Math.sin(t * 2.4) * 5;
  ctx.strokeStyle = "rgba(160,220,255,.6)"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(W / 2, fy + 74, 190, 22, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(W / 2, fy + 74, 130, 14, 0, 0, Math.PI * 2); ctx.stroke();
  drawFish(ctx, c.sp, W / 2, fy, 252, t);

  text(ctx, c.sp.name, W / 2, py + 308, 38, "#ffffff", "center", 900);
  text(ctx, `${"★".repeat(c.sp.rarity)} ${RARITY_LABEL[c.sp.rarity]}`, W / 2, py + 342, 20, RARITY_COLOR[c.sp.rarity], "center", 850);
  text(ctx, `${c.kg.toFixed(2)} kg · ${c.lengthCm} cm · +🪙 ${c.coins} coins`, W / 2, py + 376, 24, "#ffd98a", "center", 850);
  text(ctx, c.sp.note, W / 2, py + 408, 17.5, "#b9d6f2", "center", 600);
  const pulse = 0.75 + Math.sin(t * 5) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, "Press Space / click to keep fishing", W / 2, py + 442, 18, "#ffffff", "center", 750);
  ctx.globalAlpha = 1;
}

// Title card for the opening frame (and the cover screenshot's cousin).
export function drawTitle(ctx, t) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(6,20,38,.65)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.font = `900 92px ${FONT}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("🏮 Lantern Tide", W / 2, 168 + Math.sin(t * 1.4) * 4);
  ctx.shadowBlur = 10;
  ctx.font = `700 27px ${FONT}`;
  ctx.fillStyle = "#ffe9bd";
  ctx.fillText("a day on the pier — cast, wait, read the bite, land the legend", W / 2, 222);
  ctx.restore();
}
