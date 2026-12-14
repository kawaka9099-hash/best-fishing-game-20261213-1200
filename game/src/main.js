// Lantern Tide — entry point: input, the frame loop, scene composition,
// saved progress, and the deterministic ?shot= scenes used for screenshots.
import { makeRng, seedFromQuery } from "./rng.js";
import { SPECIES } from "./species.js";
import {
  PHASE, newGame, step, startCharge, releaseCast, pressHook, dismissCatch,
  cycleSpot, setDepth, advanceClock, buyGear,
} from "./engine.js";
import {
  W, H, WATER_Y, drawSky, drawWater, drawPier, drawAngler, drawLine,
  drawBobber, drawRipples, drawSplash, drawFish, drawAmbientFish, drawBuoy,
} from "./art.js";
import {
  drawHud, drawAim, drawFightGauges, drawBiteAlert, drawShop, drawLog,
  drawHelp, drawCatchCard, drawTitle, text,
} from "./panels.js";
import { makeAudio } from "./audio.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const rng = makeRng(seedFromQuery(location.search));
const g = newGame(rng);
const audio = makeAudio();
let shopRows = [];
let held = false;
let splashT = 0;
let toast = null;

const SAVE_KEY = "lantern-tide-save-v1";
function save() {
  if (shot) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: g.coins, score: g.score, caught: g.caught, casts: g.casts,
      day: g.day, gear: g.gear, log: g.log, spot: g.spot, depth: g.depth,
    }));
  } catch { /* private mode: the pier forgets, the fishing goes on */ }
}
function load() {
  if (shot) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    Object.assign(g, {
      coins: s.coins ?? g.coins, score: s.score ?? 0, caught: s.caught ?? 0,
      casts: s.casts ?? 0, day: s.day ?? 1, gear: { ...g.gear, ...s.gear },
      log: s.log || {}, spot: s.spot || g.spot, depth: s.depth || g.depth,
    });
    if (g.caught > 0) g.message = `Welcome back to the pier. ${g.caught} fish in the log so far — cast when ready.`;
  } catch { /* a corrupt save never sinks the boat */ }
}
load();

// --- deterministic screenshot scenes -------------------------------------
function seedLog(entries) {
  for (const [id, count, bestKg] of entries) g.log[id] = { count, bestKg };
}
function setupShot(name) {
  g.coins = 486; g.score = 1240; g.caught = 14; g.casts = 19; g.day = 2;
  g.gear = { rod: 1, line: 1, lure: 1, lantern: 1 };
  g.today = { caught: 4, rare: 1, heavy: 1, earned: 262, species: { perch: 1, trout: 1, pike: 1, salmon: 1 } };
  seedLog([["minnow", 3, 0.24], ["perch", 4, 0.81], ["carp", 2, 2.9], ["trout", 2, 1.7],
    ["pike", 1, 3.8], ["salmon", 1, 4.6], ["bass", 1, 2.4]]);
  if (name === "cover") {
    // Mid-fight with a Star Sturgeon leaping on the line at dusk.
    g.timeIdx = 2; g.spot = "buoy"; g.depth = "deep";
    g.phase = PHASE.FIGHT;
    const sp = SPECIES.find((s) => s.id === "sturgeon");
    g.fish = { sp, kg: 11.4, lengthCm: 118, sizeT: 0.45 };
    g.fight = { dist: 0.52, tension: 0.78, stamina: 0.72, power: 1.7, surge: 0.5, surgeT: 2, telegraph: 0, slackT: 0, strainT: 0, reelHeld: false };
    g.bobber = { x: 742, y: WATER_Y, landedX: 742 };
    g.message = "A Star Sturgeon! Ease off the surge — keep tension in the green.";
    g.messageT = 99;
  } else if (name === "bite") {
    g.timeIdx = 0; g.spot = "pier"; g.depth = "mid";
    g.phase = PHASE.BITE; g.biteWindow = 0.8;
    g.bobber = { x: 846, y: WATER_Y, landedX: 846 };
    g.pendingFish = { sp: SPECIES.find((s) => s.id === "trout"), kg: 1.4, lengthCm: 46, sizeT: 0.5 };
    g.message = "The bobber dunks — that is the real bite, not a nibble!";
    g.messageT = 99;
  } else if (name === "catch") {
    g.timeIdx = 3; g.spot = "buoy"; g.depth = "deep";
    const sp = SPECIES.find((s) => s.id === "lanternfish");
    g.phase = PHASE.CAUGHT;
    g.lastCatch = { sp, kg: 1.18, lengthCm: 38, sizeT: 0.65, coins: 589, isNew: true, isRecord: true, number: 15 };
    g.caught = 15; g.coins = 1075;
    seedLog([["eel", 1, 1.9], ["koi", 1, 2.8], ["lanternfish", 1, 1.18]]);
    g.message = ""; g.messageT = 0;
  } else if (name === "log") {
    g.timeIdx = 2; g.spot = "reeds"; g.depth = "mid";
    g.phase = PHASE.READY; g.panel = "log";
    seedLog([["eel", 2, 2.4], ["koi", 1, 3.6], ["catfish", 1, 6.8], ["sturgeon", 1, 11.4]]);
    g.caught = 23; g.coins = 842; g.score = 2310;
    g.message = ""; g.messageT = 0;
  } else if (name === "shop") {
    g.timeIdx = 1; g.phase = PHASE.READY; g.panel = "shop";
    g.message = ""; g.messageT = 0;
  }
}
if (shot) setupShot(shot);

// --- input ----------------------------------------------------------------
function press() {
  audio.unlock();
  if (g.panel || g.paused) return;
  held = true;
  if (g.phase === PHASE.CAUGHT) { dismissCatch(g); save(); return; }
  if (g.phase === PHASE.READY) startCharge(g);
  else if (g.phase === PHASE.WAITING || g.phase === PHASE.BITE) pressHook(g);
}
function release() {
  held = false;
  if (g.charging) releaseCast(g, { x: 318, y: 268 }, WATER_Y, W - 40);
}
function togglePanel(name) {
  g.panel = g.panel === name ? null : name;
  audio.unlock();
}

canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width * W;
  const y = (e.clientY - rect.top) / rect.height * H;
  if (g.panel === "shop") {
    const row = shopRows.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (row) { buyGear(g, row.gearId); save(); }
    else if (x < 180 || x > W - 180 || y < 60 || y > H - 60) g.panel = null;
    return;
  }
  if (g.panel) { g.panel = null; return; }
  canvas.setPointerCapture?.(e.pointerId);
  press();
});
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width * W;
  if (g.phase === PHASE.READY) g.aim = Math.max(0, Math.min(1, (x - 438) / 700));
});

const castBtn = document.getElementById("btn-cast");
castBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); castBtn.classList.add("held"); press(); });
castBtn.addEventListener("pointerup", () => { castBtn.classList.remove("held"); release(); });
castBtn.addEventListener("pointerleave", () => castBtn.classList.remove("held"));
document.getElementById("btn-spot").addEventListener("click", () => { if (g.phase === PHASE.READY) cycleSpot(g); });
document.getElementById("btn-depth").addEventListener("click", () => {
  const order = ["shallow", "mid", "deep"];
  setDepth(g, order[(order.indexOf(g.depth) + 1) % 3]);
});
document.getElementById("btn-time").addEventListener("click", () => { if (g.phase === PHASE.READY) advanceClock(g, 1); });
document.getElementById("btn-shop").addEventListener("click", () => togglePanel("shop"));
document.getElementById("btn-log").addEventListener("click", () => togglePanel("log"));
document.getElementById("btn-help").addEventListener("click", () => togglePanel("help"));
const soundBtn = document.getElementById("btn-sound");
soundBtn.addEventListener("click", () => { soundBtn.textContent = audio.toggle() ? "🔇 Sound " : "🔊 Sound "; });

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === " " || k === "arrowup") { e.preventDefault(); if (!e.repeat) press(); }
  else if (k === "arrowleft") g.aim = Math.max(0, g.aim - 0.045);
  else if (k === "arrowright") g.aim = Math.min(1, g.aim + 0.045);
  else if (k === "z" && g.phase === PHASE.READY) cycleSpot(g);
  else if (k === "1") setDepth(g, "shallow");
  else if (k === "2") setDepth(g, "mid");
  else if (k === "3") setDepth(g, "deep");
  else if (k === "t" && g.phase === PHASE.READY) advanceClock(g, 1);
  else if (k === "b") togglePanel("shop");
  else if (k === "l") togglePanel("log");
  else if (k === "h") togglePanel("help");
  else if (k === "p") g.paused = !g.paused;
  else if (k === "m") soundBtn.click();
  else if (k === "escape") { g.panel = null; g.paused = false; }
});
window.addEventListener("keyup", (e) => {
  if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); release(); }
});

// --- sound cues from the engine -------------------------------------------
function drainEvents() {
  for (const ev of g.events.splice(0)) {
    if (ev.name === "cast") audio.cast();
    else if (ev.name === "splash") { audio.splash(); splashT = 0.7; }
    else if (ev.name === "nibble") audio.nibble();
    else if (ev.name === "bite") { audio.bite(); splashT = 0.9; }
    else if (ev.name === "hook") audio.hook();
    else if (ev.name === "reelClick") audio.reelClick();
    else if (ev.name === "surge") audio.surge();
    else if (ev.name === "snap") audio.snap();
    else if (ev.name === "escape") audio.escape();
    else if (ev.name === "catch") { audio.catchFanfare(ev.data?.rare); save(); }
    else if (ev.name === "quest") { audio.coin(); toast = { text: `🏆 Quest: ${ev.data.text} (+${ev.data.reward}🪙)`, t: 3.6 }; }
    else if (ev.name === "buy") { audio.buy(); save(); }
    else if (ev.name === "denied") audio.denied();
    else if (ev.name === "newday") save();
  }
}

// --- scene composition ------------------------------------------------------
function fishFightPos(t) {
  const f = g.fight;
  const x = 372 + f.dist * 640;
  const depthY = WATER_Y + 56 + (g.depth === "deep" ? 150 : g.depth === "mid" ? 92 : 40);
  const leap = f.surge > 0 ? Math.max(0, Math.sin((0.9 - f.surge) * 4.2)) * 205 : 0;
  return { x, y: depthY - leap + Math.sin(t * 5) * 6, leap };
}

function render(t) {
  const timeId = ["dawn", "day", "dusk", "night"][g.timeIdx];
  drawSky(ctx, timeId, t);
  drawWater(ctx, timeId, t, g.spot);
  drawBuoy(ctx, t, g.spot === "buoy");
  const pool = SPECIES.filter((sp) => sp.times.includes(timeId));
  drawAmbientFish(ctx, t, pool.length ? pool : SPECIES);
  drawPier(ctx, t, g.gear.lantern);

  const tension = g.fight ? g.fight.tension : 0;
  const bend = g.phase === PHASE.FIGHT ? Math.min(1, tension) : g.charging ? g.charge * 0.45 : 0.06;
  const tip = drawAngler(ctx, t, bend, g.charging, g.charge);

  if (g.phase === PHASE.READY && g.casts === 0 && !g.panel) drawTitle(ctx, t);

  if (g.phase === PHASE.FLYING && g.bobber) {
    drawLine(ctx, tip, g.bobber, 26, 0);
    drawBobber(ctx, g.bobber.x, g.bobber.y, 0, false);
  } else if ((g.phase === PHASE.WAITING || g.phase === PHASE.BITE) && g.bobber) {
    const dip = (g.nibbleDip || 0) + Math.sin(t * 2.6) * 0.14;
    const topY = drawBobber(ctx, g.bobber.x, WATER_Y + Math.sin(t * 2.2) * 3, dip, g.phase === PHASE.BITE);
    drawLine(ctx, tip, { x: g.bobber.x, y: topY }, 58, 0);
    drawRipples(ctx, g.bobber.x, WATER_Y + 4, t, g.phase === PHASE.BITE ? 1.7 : 1);
    if (g.phase === PHASE.BITE) drawSplash(ctx, g.bobber.x, WATER_Y, t, true);
    // The deciding fish circles under the bobber, closer as the bite nears.
    if (g.pendingFish) {
      const closeness = g.phase === PHASE.BITE ? 1 : Math.min(1, g.waitT / Math.max(0.1, g.biteAt));
      const fx = g.bobber.x + Math.sin(t * 0.9) * (150 - closeness * 105);
      const fy = WATER_Y + 62 + (1 - closeness) * 60;
      drawFish(ctx, g.pendingFish.sp, fx, fy, 104, t, { flip: Math.cos(t * 0.9) > 0, alpha: 0.55, silhouette: true });
    }
    drawBiteAlert(ctx, g, g.bobber.x, WATER_Y, t);
  } else if (g.phase === PHASE.FIGHT && g.fish && g.fight) {
    const pos = fishFightPos(t);
    const size = 128 + g.fish.sizeT * 150 + Math.min(60, g.fish.kg * 4);
    drawLine(ctx, tip, { x: pos.x - size * 0.42, y: pos.y - 6 }, Math.max(4, 46 - tension * 44), tension);
    if (pos.leap > 24) {
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(0.4 + Math.sin(t * 6) * 0.08);
      drawFish(ctx, g.fish.sp, 0, 0, size, t);
      ctx.restore();
      drawSplash(ctx, pos.x, WATER_Y, t, true);
      drawRipples(ctx, pos.x, WATER_Y + 4, t, 1.8);
    } else {
      drawFish(ctx, g.fish.sp, pos.x, pos.y, size, t, { flip: g.fight.surge > 0 });
      drawRipples(ctx, pos.x, WATER_Y + 4, t, 1.2);
      if (g.fight.telegraph > 0) text(ctx, "⚠️", pos.x, WATER_Y - 34, 34, "#ffcf4d", "center", 900);
    }
  } else if (g.phase === PHASE.READY || g.phase === PHASE.LOST || g.phase === PHASE.CAUGHT) {
    // Idle line: hook and bobber dangle from the rod tip.
    const dangle = { x: tip.x + 16 + Math.sin(t * 1.7) * 7, y: tip.y + 96 };
    drawLine(ctx, tip, dangle, 6, 0);
    drawBobber(ctx, dangle.x, dangle.y + 14, 0, false);
  }
  if (splashT > 0 && g.bobber && g.phase === PHASE.WAITING) drawSplash(ctx, g.bobber.x, WATER_Y, t, false);

  drawAim(ctx, g, WATER_Y);
  drawHud(ctx, g, t);
  drawFightGauges(ctx, g, t);
  if (toast && toast.t > 0) {
    ctx.fillStyle = "rgba(46,98,60,.92)";
    const wdt = 560;
    ctx.beginPath(); ctx.roundRect((W - wdt) / 2, 196, wdt, 48, 24); ctx.fill();
    text(ctx, toast.text, W / 2, 220, 21, "#ffffff", "center", 800);
  }
  if (g.panel === "shop") shopRows = drawShop(ctx, g);
  else if (g.panel === "log") drawLog(ctx, g, t);
  else if (g.panel === "help") drawHelp(ctx);
  drawCatchCard(ctx, g, t);
}

// --- loop -------------------------------------------------------------------
let last = performance.now();
let clock = shot ? 2.35 : 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    clock += dt;
    step(g, dt, { reelHeld: held }, { waterY: WATER_Y });
    drainEvents();
    audio.waves(dt);
    if (splashT > 0) splashT -= dt;
    if (toast) toast.t -= dt;
  }
  render(clock);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
